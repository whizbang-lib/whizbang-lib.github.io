---
title: Superseding Events
pageType: concept
description: >-
  Declare an event type [Superseding] when every event holds the whole state for its key. Once a newer event of the
  same type and key is stored on the stream and every consumer has processed the older one, the older one is treated
  by its type's layout: EnvelopeOnly keeps its envelope and gives up its body, RemoveOlder removes it, and a type that
  names no layout keeps every copy whole. Integrity digests count the key once, so no layout changes one. Covers
  layouts and the startup report, the key, the reaper and its gates, rebuilds and rewinds, integrity digests, received
  copies, the history stored before a type was declared superseding, upgrading, and the WHIZ135 and WHIZ136 build rules.
version: 1.0.0
category: Core Concepts
order: 18
tags: 'events, superseding, latest-wins, full-state, layouts, EnvelopeOnly, RemoveOlder, reaper, maintenance, storage, embeddings, WHIZ135, WHIZ136'
codeReferences:
  - src/Whizbang.Core/Attributes/SupersedingAttribute.cs
  - src/Whizbang.Core/Attributes/SupersedingKeyAttribute.cs
  - src/Whizbang.Core/Lifecycle/SupersedingEvents.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayout.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayouts.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayoutStartupReport.cs
  - src/Whizbang.Core/Configuration/SupersedingLayoutOptions.cs
  - src/Whizbang.Data.Postgres/SupersedeLayoutStep.cs
  - src/Whizbang.Core/Messaging/EventFlags.cs
  - src/Whizbang.Core/Messaging/EventFlagsDeriver.cs
  - src/Whizbang.Core/EventMarkerResolver.cs
  - src/Whizbang.Core/Observability/EnvelopeMetadata.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Workers/ReceivedInboxMessageBuilder.cs
  - src/Whizbang.Data.Postgres/DirectAppendKind.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreEventStore.cs
  - src/Whizbang.Data.Dapper.Postgres/EventEnvelopeJsonbAdapter.cs
  - src/Whizbang.Data.Postgres/Migrations/295_SupersedingEvents.sql
  - src/Whizbang.Data.Postgres/Migrations/454_RedeliveredCopiesKeepTheOriginsOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/461_SupersedingTypesCountTheKey.sql
  - src/Whizbang.Core/Messaging/CompositeInboxFanout.cs
  - src/Whizbang.Generators/MessageTypeCatalogGenerator.cs
  - src/Whizbang.Generators/SupersedingEventAnalyzer.cs
  - src/Whizbang.Generators/Utilities/SupersedingResolver.cs
  - src/Whizbang.Core/Configuration/SupersedingOptions.cs
  - src/Whizbang.Data.Postgres/SupersedingHistoryReconcileStep.cs
  - src/Whizbang.Data.Postgres/Migrations/345_SupersedingHistoryReconcile.sql
  - src/Whizbang.Data.Postgres/TypeHistoryWalker.cs
  - src/Whizbang.Data.Postgres/Migrations/380_HistoryWalksReadTheirOwnType.sql
  - src/Whizbang.Data.Postgres/Migrations/358_StreamsRememberWhenTheyStarted.sql
  - src/Whizbang.Core/Perspectives/PerspectiveRowStart.cs
  - src/Whizbang.Data.Postgres/StreamStartSql.cs
  - src/Whizbang.Data.Postgres/Migrations/455_StaleCopiesAboveTheNewestAreRewalked.sql
  - src/Whizbang.Data.Postgres/Migrations/532_ACursorOnASupersededCopyIsHandedOn.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingEventReaperSqlTests.Layouts.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingCountsTheKeySqlTests.Layouts.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/SupersedeLayoutsTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ProcessWideOptionsBindingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingCountsTheKeySqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RedeliveredSupersedingChildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RedeliveredSupersedingCopySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SupersedingOrderGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TypeHistoryWalkSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/TypeHistoryWalkGuardTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/SupersedingEventsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventFlagsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventFlagsDeriverTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DirectAppendKindTests.cs
  - tests/Whizbang.Core.Tests/EventMarkerResolverCoverageTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeMetadataSlimFormTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherSupersedingKeyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedInboxMessageBuilderSupersedingKeyTests.cs
  - tests/Whizbang.Generators.Tests/MessageTypeCatalogGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/SupersedingEventAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingEventReaperSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperSupersedingKeyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingHistoryReconcileSqlTests.cs
  - tests/Whizbang.Generators.Tests/MessageTypeCatalogFingerprintTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowStartTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamStartedAtSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/RebuildCreatedAtIntegrationTests.cs
---

# Superseding Events

Some event types never describe a change: each event carries the whole current state of one thing. A document's
embedding is recomputed and published in full; a user's permission set is replaced wholesale. For such a type, every
event but the newest of each key is redundant once it has been consumed, and keeping its body costs storage forever.

Declare the type `[Superseding]` and Whizbang treats the newest event of each key on each stream as the current one.
An older event is superseded once a newer event of the same type and key is stored on the same stream and every
consumer has processed the older one. What happens to it then is the type's [layout](#layouts):

- **`EnvelopeOnly`**: it keeps its envelope (its id, version, time, metadata and position in the stream) and gives up
  its body.
- **`RemoveOlder`**: it is removed, row and body.
- **No layout named**: it is kept whole. Nothing is saved until the type is given a layout.

The stream's integrity digest counts the key, not each copy, so no layout ever changes it.

{verified: SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync, SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync, SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync}

:::warning
**Changed in this release.** Before layouts, every superseding type removed its older copies. A superseding type that
names no layout now keeps them whole. See [Upgrading](#upgrading).
:::

```csharp{
title: "A superseding event keyed by its embedding model"
description: "Each event holds the whole embedding of one document for one model; a newer event for the same document and model replaces the older one."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["events", "superseding", "latest-wins", "embeddings"]
tests: ["SupersedingEventsTests.AttributedTypesInThisAssembly_AreRegisteredByTheGenerator_WithTheirKeyAsync", "DispatcherSupersedingKeyTests.PublishAsync_ASupersedingEvent_CarriesTheFlagAndItsKey_AnOrdinaryEventNeitherAsync"]
}
[Superseding]
public sealed record DocumentEmbeddingUpdated(
    [property: StreamId] Guid DocumentId,
    [property: SupersedingKey] string Model,
    float[] Vector) : IEvent;
```

## Layouts {#layouts}

A layout says what becomes of the older copy of a key. It is set per event type, and the
[reaper](#the-reaper) applies it only after every one of its gates holds.

| Layout | The older copy | A read at the older position returns | Space saved | In this release |
|---|---|---|---|---|
| `EnvelopeOnly` | Keeps its row: id, version, time, metadata (hops, correlation, causation) and stream position. Its body is given up and becomes a [Superseded marker](./body-locator#superseded) that points at the newer copy | The newest value of the key, with the [marker context](./body-locator#marker-replay) set | The older body | Built |
| `RemoveOlder` | Removed, row and body, which leaves a hole in the stream | Nothing | The older body and row | Built. An explicit opt-in only, never a default |
| `Default` | Kept whole, and kept queued for the layout the type is given later | The original value | None | Built, see [the default](#the-default-layout) |
| `Archive`, `Layered`, `ReplaceInPlace` | | | | [Not in this release](#layouts-not-in-this-release): naming one fails the start |

{verified: SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync, SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync, SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync}

### Declaring a layout {#declaring-a-layout}

Declare it on the type:

```csharp{
title: "A superseding event that keeps its envelope"
description: "An older embedding keeps its id, version, time and position in the stream and gives up its vector once a newer one for the same document and model is stored and consumed."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["events", "superseding", "layouts", "envelope-only"]
tests: ["MessageTypeCatalogGeneratorTests.Generator_ASupersedingLayout_IsDeclaredForItsType_AndTheDefaultDeclaresNoneAsync", "SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync"]
}
[Superseding(Layout = SupersedeLayout.EnvelopeOnly)]
public sealed record DocumentEmbeddingUpdated(
    [property: StreamId] Guid DocumentId,
    [property: SupersedingKey] string Model,
    float[] Vector) : IEvent;
```

Or set it in configuration, under `Whizbang:EventStore:Superseding:Types:<Type>:Layout`, where `<Type>` is the type's
full name, with or without its assembly. A nested type is written `MyApp.Outer+Nested`.

```json{
title: "Setting a superseding type's layout in configuration"
description: "Gives one event type the EnvelopeOnly layout without a build; the entry wins over what the type's attribute declares."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["superseding", "layouts", "configuration", "envelope-only"]
tests: ["ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync"]
}
{
  "Whizbang": {
    "EventStore": {
      "Superseding": {
        "Types": {
          "MyApp.Documents.DocumentEmbeddingUpdated": {
            "Layout": "EnvelopeOnly"
          }
        }
      }
    }
  }
}
```

The same entry takes `MarkerReplay` (`Deliver` or `Skip`), which says what a read does with the type's markers
([marker replay](./body-locator#marker-replay)). Both keys are listed in the
[configuration reference](../../operations/configuration/configuration-reference#superseding-layout-options).

| Choice | Reason | Verified |
|---|---|---|
| Configuration wins over the attribute, which wins over `Default`. | An operator changes a layout without a build. Setting the key to `Default` returns a type to the default whatever its attribute says. | {verified: SupersedeLayoutsTests.Resolve_ConfigurationWinsOverTheAttribute_WhichWinsOverTheDefaultAsync} |
| Each type has its own layout, in a [superseding group](#superseding-groups) too: an older copy is treated by the layout of its own type, whatever type the newer copy is. | The layout describes what a type's stored rows become, and a group's types are stored under their own names. | {verified: SupersedingEventReaperSqlTests.Reap_TypesOfTwoLayoutsInOneBatch_EachFollowsItsOwnAsync} |
| Two configuration entries that name one type (one with its assembly, one without) fail the start. | Which of the two applies would depend on their order. | {verified: ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync} |
| An entry that names no superseding event type of the service is a Warning in the [startup report](#startup-report), not a failure. | One configuration may serve several services, and the entry does nothing in a service that does not declare the type. | |
| A changed layout reaches the reaper one maintenance cycle after the service starts or its configuration changes. | The maintenance step `supersede-layouts` writes the resolved layouts to the table the reaper reads (`wh_supersede_layouts`), after the built-in housekeeping. Until then a type with no row keeps its copies whole. | {verified: SupersedingEventReaperSqlTests.SetLayouts_WritesOnlyTheRowsThatDiffer_AndRemovesATypeNoLongerGivenAsync, DapperSupersedingKeyTests.TheRegisteredLayoutStep_WritesTheResolvedLayout_AndTheReaperKeepsTheEnvelopeAsync} |

### The default keeps every copy whole {#the-default-layout}

A type that names no layout, in its attribute or in configuration, is on `SupersedeLayout.Default`. The default is
meant to resolve to a layout that keeps the older value readable (`Archive` when an archive store is registered,
`Layered` otherwise), and neither is in this release. So in this release a type on `Default` **keeps every copy
whole**: nothing is converted, nothing is removed, and **no space is saved**.

Its older copies stay queued. When the type is later given a layout, the reaper applies that layout to them on the
next maintenance cycle: they are converted under `EnvelopeOnly`, and removed only under `RemoveOlder`.

{verified: SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync, SupersedingEventReaperSqlTests.Reap_ALayoutTheReaperDoesNotActOn_KeepsTheOlderCopyWholeAsync}

| Choice | Reason | Verified |
|---|---|---|
| `Default` gives nothing up in this release. | Both layouts the default stands for keep the older value readable. Converting or removing copies now would give up what a later default would have kept, and a body that was given up cannot be brought back. | {verified: SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync} |
| `RemoveOlder` is never a default. | It leaves a hole in the stream, which rewrites history; a type loses rows only when its author or operator says so. | {verified: SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync} |

### Layouts not in this release {#layouts-not-in-this-release}

`Archive` (the older body moves to the archive store), `Layered` (the newer copy stores its difference from the older
one) and `ReplaceInPlace` (the older copy takes the newer body) are named by the `SupersedeLayout` enum and are not
built in this release. Naming one, in configuration or on the attribute, **fails the start**, and the failure names
the setting. See
[a superseding layout that is not built](../../operations/diagnostics/error-reference#superseding-layout-not-built).

{verified: ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync}

### Startup report {#startup-report}

At start, the service logs one Information line for each of its superseding event types:

```text
Superseding layout of {EventType}: {Layout}, marker replay {MarkerReplay} ({Reason})
```

The reason says where the layout came from and what it means:

| Source | The reason begins | And says |
|---|---|---|
| Configuration | `set by Whizbang:EventStore:Superseding:Types:<Type>:Layout` | what the layout does with an older copy |
| The attribute | `declared on the type` | what the layout does with an older copy |
| Neither | `no layout is declared or configured` | that older copies are kept whole and stay queued, and that `EnvelopeOnly` or `RemoveOlder` saves space |

A configuration entry under `Whizbang:EventStore:Superseding:Types` that names no superseding event type of this
service is logged at Warning: the entry does nothing here. It is not a failure, since one configuration may serve
several services. Check the name first: it is the type's full name, with or without its assembly.

## Upgrading {#upgrading}

A superseding type that names no layout now keeps its older copies whole. Before this release every superseding type
removed them. Choose per type:

- **`EnvelopeOnly`** to save the body and keep every position in the stream.
- **`RemoveOlder`** for the previous behavior.

What else to know before the upgrade:

- **Upgrade every instance before setting a type to `EnvelopeOnly`.** An instance of an earlier release reads a
  marker as an event with no body, and its perspective worker reports it as a missing body
  ([limits](#limits)).
- **Copies already queued are not lost.** The older copies a type had queued before the upgrade stay queued and are
  treated by the layout the type is given. Copies an earlier release removed stay removed.
- **Rolling the migration back is lossy.** It adds the [body locator](./body-locator) to the stored events and rewrites
  no existing row; its reverse restores removal and drops the locator, so a copy already converted keeps its envelope
  and is read as an event with no body.

The change is also listed in the [upgrade guide](../../upgrading/upgrade-guide#superseding-layouts).

## Full-state payloads only {#full-state-payloads-only}

`[Superseding]` is a promise about the payload: every event carries everything a consumer needs for its key, so
nothing is lost when an older event gives up its body or goes. Use it only when that is true, whatever layout the
type has today: the layout can be changed in configuration, the promise cannot.

What the promise costs:

- **State as of an earlier point cannot be reconstructed for this type** once older copies have been given up. Under
  `EnvelopeOnly` a rebuild or a rewind reads an older copy as the newest value of its key, at the older position;
  under `RemoveOlder` it reads nothing there. Either way a perspective rebuilt from the log ends in the current
  state, but nothing can show what the state was before the newest event of a key
  ([what a rebuild keeps](#what-a-rebuild-keeps)).
- **Nothing else may depend on an older event.** A perspective that derives something from an intermediate state (a
  count of updates, a value that another event combined with the older payload) would compute a different answer
  after a rebuild. Keep such derivations off superseding types.

{verified: EventFlagsTests.EventFlags_Superseding_BitPositionLocked_AndItIsNotStateBasedAsync}

| Choice | Reason | Verified |
|---|---|---|
| A superseding event is **not** StateBased: the rebuild and rewind guards replay it like any Sourced event. | The newest event of each key stays in the log with its body, so replaying what the log holds reproduces the current state. Counting it StateBased would make a rebuild skip every stream holding one, and the mixed-stream guard (WHIZ133) refuse a superseding event on a stream of ordinary events, which is exactly where an embedding or a permission snapshot lives. | {verified: EventFlagsTests.EventFlags_Superseding_BitPositionLocked_AndItIsNotStateBasedAsync} |
| The flag is `EventFlags.Superseding`, bit 7 (`128`). | Bits 0 to 6 were taken (bit 5 by `AtMostOnce`, bit 6 by `Terminal`); the SQL write paths and the reaper test `flags & 128`. | {verified: EventFlagsTests.EventFlags_Superseding_BitPositionLocked_AndItIsNotStateBasedAsync} |

## The key {#the-key}

The key names what an event holds the state of. A newer event supersedes an older one only when both are on the same
stream, of the same type (or the same [superseding group](#superseding-groups)), with the same key.

- Mark one property `[SupersedingKey]`, on a property or on a record's primary-constructor parameter (which marks the
  property of the same name). A key on a base type is the derived type's key.
- A type with no `[SupersedingKey]` has one key per stream: its newest event on each stream supersedes every older one.
- The key is stored in `wh_event_store.supersede_key` as invariant text.

{verified: SupersedingEventsTests.KeyText_IsInvariantText_WhateverTheCurrentCultureAsync, MessageTypeCatalogGeneratorTests.Generator_SupersedingEvent_StampsTheEntryAndRegistersTheKeyAsync}

| Choice | Reason | Verified |
|---|---|---|
| The key is stamped when the event is stored, from the payload, on every write path: the dispatcher's outbox row, a received inbox row, and a direct `IEventStore.AppendAsync` on both drivers. It travels in the stored metadata as `sk`, and the SQL copies it only onto a row flagged superseding. | One key, computed once by a generated accessor and never by reflection, reaches the event store whatever path stored the event. A stray `sk` on another row is never read. | {verified: DispatcherSupersedingKeyTests.PublishAsync_ASupersedingEvent_CarriesTheFlagAndItsKey_AnOrdinaryEventNeitherAsync, DispatcherSupersedingKeyTests.Cascade_ASupersedingEventAReceptorReturns_CarriesItsKeyAsync, SupersedingEventReaperSqlTests.Emit_Outbox_StampsTheKeyOnlyOnASupersedingEvent_AndQueuesTheOlderOneAsync, SupersedingEventReaperSqlTests.DirectAppend_StampsTheKey_AndQueuesTheOlderOneAsync, DapperSupersedingKeyTests.AppendAsync_ASupersedingEvent_IsKeyed_AndTheOlderOfItsKeyIsQueuedAsync} |
| The key is invariant text: a string as is, a number, `Guid` or date in its invariant form, anything else by `ToString()`. | A host's culture must never split one key into two (`1,5` and `1.5`). | {verified: SupersedingEventsTests.KeyText_IsInvariantText_WhateverTheCurrentCultureAsync} |
| A type with no key property has the empty key, so one event per stream is current. | Many full-state types describe the stream itself (a profile, a permission set); requiring a key for them would only add a constant. | {verified: SupersedingEventsTests.AttributedTypesInThisAssembly_AreRegisteredByTheGenerator_WithTheirKeyAsync, MessageTypeCatalogGeneratorTests.Generator_SupersedingEvent_StampsTheEntryAndRegistersTheKeyAsync} |
| An event whose key property is `null` is stored with no key, and is never superseded and never supersedes another. | An unknown key must not merge with every other unknown key of its type; keeping the event is the recoverable direction. | {verified: SupersedingEventsTests.KeyOf_AKeyPropertyThatIsNull_IsNull_SoTheEventIsNeverSupersededAsync, SupersedingEventReaperSqlTests.Emit_Outbox_StampsTheKeyOnlyOnASupersedingEvent_AndQueuesTheOlderOneAsync} |
| Only an event can be superseding; `[Superseding]` on a command is ignored. | Only an event is stored on a stream. | {verified: MessageTypeCatalogGeneratorTests.Generator_SupersedingEvent_StampsTheEntryAndRegistersTheKeyAsync} |
| The flag name parser that reads `Flags` written as names (`"Superseding"`) knows the new bit. | A name it does not know is refused (22P02), which would refuse every superseding event written by a host that serializes enums as names. | {verified: SupersedingEventReaperSqlTests.Emit_FlagsWrittenAsNames_StampTheKeyOfASupersedingEventAsync} |

### A key missing from the payload {#a-key-missing-from-the-payload}

When a received message or a stored event is read from JSON, the key is taken from the payload. If the payload does
not carry the key property at all, or carries it as `null`, the event has **no key**: it is still marked superseding,
but it is never superseded and never supersedes another, so no layout is ever applied to it.

This matters for a key of a value type such as `Guid` or `int`. Reading the payload as the event type would turn an
absent key into the type's default (`00000000-0000-0000-0000-000000000000`, `0`), so every such event on a stream would
share one key and all but the newest would be converted or removed. It happens in two places:

- **History stored before the key property existed.** The [history reconcile](#history-stored-before-the-declaration)
  stamps those events without a key and logs each one at Information ("has no superseding key in its payload"). They
  are kept.
- **A rolling deploy.** A message from an older producer that lacks the key is stored on the receiver without a key,
  and kept.

To bring such events under the superseding rule, give them a key first (for example with an upcaster). Until then they
are kept.

{verified: SupersedingEventsTests.KeyOf_AValueTypeKeyMissingFromTheJson_IsNull_ButAPresentDefaultIsAKeyAsync, ReceivedInboxMessageBuilderSupersedingKeyTests.Build_AReceivedEventMissingItsValueTypeKey_IsFlaggedButUnkeyed_APresentDefaultIsAKeyAsync, SupersedingHistoryReconcileSqlTests.Reconcile_AValueTypeKeyMissingFromThePayload_IsStampedUnkeyed_KeptAndLogged_APresentDefaultIsAKeyAsync, DapperSupersedingKeyTests.HistoryMissingAValueTypeKey_IsReconciledUnkeyed_AndNoneIsReapedAsync}

| Choice | Reason | Verified |
|---|---|---|
| Absence decides, not the value. A key that is present is a real key even when it equals the type's default: two events that both carry `RegionId = Guid.Empty` supersede each other. | Only the payload knows whether the key was written. A default value can be a legitimate key; a missing one is unknown, and giving up history on an unknown key cannot be undone. | {verified: SupersedingEventsTests.KeyOf_AValueTypeKeyMissingFromTheJson_IsNull_ButAPresentDefaultIsAKeyAsync, ReceivedInboxMessageBuilderSupersedingKeyTests.Build_AReceivedEventMissingItsValueTypeKey_IsFlaggedButUnkeyed_APresentDefaultIsAKeyAsync} |
| The check applies only to payloads read from JSON (receive and history). A typed event dispatched in process is unchanged. | A typed event always has its key property, so its value, default or not, was set by the code that raised it. | {verified: DispatcherSupersedingKeyTests.PublishAsync_ASupersedingEvent_CarriesTheFlagAndItsKey_AnOrdinaryEventNeitherAsync} |
| The key is looked for under the name the serializer writes: its `[JsonPropertyName]`, or the naming policy's name, matched case-insensitively when the serializer options are (the framework's are). | A check under the wrong name would call every key missing, and no older copy would ever be superseded. | {verified: SupersedingEventsTests.KeyOf_AKeyWithAJsonPropertyName_IsLookedForUnderThatNameAsync, SupersedingEventsTests.KeyOf_AContractWithAttributeProviders_HonorsItsNamingPolicyAsync} |
| A nullable key behaves the same way: missing or `null` means no key. | One rule for every key type. | {verified: SupersedingEventsTests.KeyOf_ANullableKey_IsNullWhenMissingOrNull_AndItsValueWhenPresentAsync} |
| The history reconcile logs a missing key at Information, the receive path does not log it. | Old history without the key is expected and can number in the thousands; the event is kept either way, so neither is a warning. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_AValueTypeKeyMissingFromThePayload_IsStampedUnkeyed_KeptAndLogged_APresentDefaultIsAKeyAsync} |
| Code generated before this change (no registered key name) reads the payload as before. Rebuild against the current generator to get the check. | Older generated registrations carry only the key accessor, not the key's JSON name. | {verified: SupersedingEventsTests.KeyOf_ARegistrationWithoutAMappableKeyMember_ReadsThePayloadAsBeforeAsync} |

## Superseding groups {#superseding-groups}

Without a group, superseding works per stream, event type and key: the newest event of each superseding type
supersedes the older ones of that type. When several types each carry the whole state of the same thing (a created and an updated event that both hold the
full value), put them in one **superseding group**:

```csharp{title="Two event types in one superseding group" description="The newest of either type replaces the older events of both." framework="NET10" category="Events" difficulty="INTERMEDIATE" tags=["superseding", "groups"] tests=["SupersedingGroupSqlTests.Emit_ANewerEventOfAnotherTypeInTheGroup_QueuesTheOlder_InEitherOrderAsync"]}
[Superseding(Group = "document-embedding")]
public sealed record DocumentEmbeddingCreated([property: StreamId] Guid DocumentId, float[] Vector) : IEvent;

[Superseding(Group = "document-embedding")]
public sealed record DocumentEmbeddingUpdated([property: StreamId] Guid DocumentId, float[] Vector) : IEvent;
```

The newest event of **any** type in the group supersedes the older events of **every** type in it, per stream, group and
key. The created event is superseded once a later updated event exists and every consumer has processed it, and it is
then treated by the [layout](#layouts) of its own type: each type of a group has its own layout.

{verified: SupersedingGroupSqlTests.Emit_ANewerEventOfAnotherTypeInTheGroup_QueuesTheOlder_InEitherOrderAsync, SupersedingGroupSqlTests.Reap_AnEventSupersededByAnotherTypeOfItsGroup_IsDeleted_TheNewestIsKeptAsync, DapperSupersedingKeyTests.AppendAsync_GroupedTypes_SupersedeEachOther_AndTheOlderIsReapedAsync, SupersedingEventReaperSqlTests.Reap_TypesOfTwoLayoutsInOneBatch_EachFollowsItsOwnAsync}

**Full state across types.** The [full-state rule](#full-state-payloads-only) now applies across the group. Every event
of every type in the group must carry everything a consumer needs for its key, because only the newest event of the
group is sure to keep its own value, whatever its type. A perspective or receptor that handles several types of a group
must produce the same state from whichever of them is newest, and must not depend on having seen the created event
before an updated one. After the reaper runs, a rebuild or rewind reads the newest value of the group: under
`EnvelopeOnly` at every older position too, as the newest copy's type (a converted created event is read as the
updated event that replaced it, see [the read path](./body-locator#the-read-path)), and under `RemoveOlder` only at
the newest copy's own position.

| Choice | Reason | Verified |
|---|---|---|
| The group is an explicit string, global, never derived from a type name. Types in different assemblies with the same name are in one group. An empty name means no group. | The group is stored with every event (`wh_event_store.supersede_group`, metadata `sg`), so renaming a class must not move its events to another group. | {verified: SupersedingEventsTests.GroupOf_AGroupedType_IsItsDeclaredGroup_AnUngroupedOrUnregisteredTypeHasNoneAsync, MessageTypeCatalogGeneratorTests.Generator_SupersedingEvent_StampsTheEntryAndRegistersTheKeyAsync} |
| Every write path stamps the group: the dispatcher's outbox row, a received inbox row, and a direct append on both drivers. | One group, whatever path stored the event, the same as the key. | {verified: DispatcherSupersedingKeyTests.PublishAsync_AGroupedSupersedingEvent_CarriesItsGroup_AnUngroupedOneNoneAsync, ReceivedInboxMessageBuilderSupersedingKeyTests.Build_AReceivedGroupedEvent_CarriesItsGroup_AnUngroupedOneNoneAsync, SupersedingGroupSqlTests.Emit_Inbox_StampsTheGroup_AndQueuesAcrossTypesAsync, SupersedingGroupSqlTests.DirectAppend_StampsTheGroup_AndQueuesAcrossTypesAsync} |
| A type without a group is its own group, exactly as before: two ungrouped types never supersede each other, and a grouped type never supersedes an ungrouped one or a type in another group. Events stored before groups existed need no migration. | Matching is on the group, falling back to the event type, so existing behavior and existing rows are unchanged. | {verified: SupersedingGroupSqlTests.Emit_UngroupedTypes_StillSupersedeOnlyTheirOwnTypeAsync, SupersedingGroupSqlTests.Emit_AGroupedAndAnUngroupedType_NeverSupersedeEachOtherAsync, SupersedingGroupSqlTests.Reap_AQueuedEventWhoseOnlyNewerEventIsOutsideItsGroup_IsKeptAsync} |
| Keys still divide a group, and every type in a group must have no `[SupersedingKey]` or a key of the same type ([WHIZ138](../../operations/diagnostics/whiz138)). A `Guid?` key agrees with a `Guid` key. | An event replaces only older events of the group with the same key, so the key must mean the same thing for every type. A nullable key and its value type are stored as the same text. | {verified: SupersedingGroupSqlTests.Emit_KeysStillPartitionAGroupAsync, SupersedingEventAnalyzerTests.AGroupWhoseTypesDisagreeOnTheKey_ReportsWHIZ138OnEachAsync, SupersedingEventAnalyzerTests.AGroupWhoseTypesAgree_OrTypesOutsideAnyGroup_NoWHIZ138Async} |
| An event whose key is [missing or null](#a-key-missing-from-the-payload) is never superseded, in a group or not. | A group never widens what an unknown key can give up. | {verified: SupersedingGroupSqlTests.Emit_AMissingKeyInAGroup_IsNeverSupersededAsync} |
| When a type joins, leaves or changes a group, the [history reconcile](#history-stored-before-the-declaration) walks the type's stored events again and stamps them with the new group, so older events of the group from either type are queued for the reaper behind the newest. | The walk records its group; a different group restarts it. This does not depend on the type-definition registry. | {verified: SupersedingGroupSqlTests.Reconcile_TypesThatJoinAGroupLater_AreReStamped_AndTheOlderEventOfTheGroupIsReapedAsync, SupersedingGroupSqlTests.Reconcile_HistoryStoredBeforeAGroupedTypeWasSuperseding_IsStampedWithItsGroupAsync, SupersedingGroupSqlTests.Ensure_AChangedGroup_RestartsTheWalk_TheSameGroupDoesNotAsync} |
| The group lookup is served by an index on `(stream_id, COALESCE(supersede_group, event_type), supersede_key, version)` for keyed rows. | The queue and the reaper probe for a newer event of the same group on every superseding write and reap. | {verified: SupersedingGroupSqlTests.TheGroupProbe_IsServedByTheGroupIndexAsync} |

**Limits.** WHIZ138 checks the types of one compilation; types in other assemblies that share a group name are not
compared. A group named exactly like an ungrouped type's stored type name (`"Ns.Type, Assembly"`) would match that type,
so do not use a type name as a group name.

## The reaper {#the-reaper}

Storing an event with a key queues the older events of its stream, type and key in `wh_superseded_events`. The
maintenance pass (`perform_maintenance`, task `reap_superseded_events`, function `wh_reap_superseded_events`) works
through the queue, oldest first, and applies the [layout](#layouts) of a queued event's own type when every gate below
holds. An event that fails a gate stays queued and is judged again on the next pass.

```mermaid{caption="A superseding event is stored, the older event of its key is queued, and once every gate holds the maintenance pass applies the layout of the older event's type: it keeps the envelope, removes the event, or leaves it whole and queued." tests=["SupersedingEventReaperSqlTests.Emit_Outbox_StampsTheKeyOnlyOnASupersedingEvent_AndQueuesTheOlderOneAsync", "SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync", "SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync", "SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync"]}
sequenceDiagram
  participant W as Write path (emit chain or direct append)
  participant E as wh_event_store and wh_event_body
  participant Q as wh_superseded_events
  participant M as perform_maintenance (reap_superseded_events)
  participant L as wh_supersede_layouts
  W->>E: store event v2 (key k), supersede_key = 'k'
  W->>Q: queue v1 (older event of stream, type and key k)
  M->>L: read the layout of each stored type
  M->>Q: read the oldest queued events (batch of 5000)
  M->>E: lock their streams, check every gate
  alt v1's type is EnvelopeOnly
    M->>E: set v1's body to NULL, write its locator (Superseded, target v2), set its flag
    M->>Q: remove v1 from the queue
  else v1's type is RemoveOlder
    M->>E: hand v1's place in the digest on to v2, delete v1's row and body
    M->>Q: remove v1 from the queue
  else v1's type has no layout, or Default
    M->>Q: leave v1 whole and queued
  end
```

### What the reaper does, by layout {#what-the-reaper-does}

The reaper reads each type's layout from `wh_supersede_layouts`: one row per stored type name, written by the
maintenance step `supersede-layouts` from the layouts the service [resolved at start](#declaring-a-layout). The
[former names](#history-under-former-names) of a renamed type get rows too.

| The older copy's type is | The reaper | Verified |
|---|---|---|
| `EnvelopeOnly` | **Converts** the copy: its body is set to NULL, its [locator](./body-locator#kinds) is written (Superseded, naming the newer copy), its envelope is flagged `BodyNotInline`, and it leaves the queue. The row stays, so it is still the place its key is [counted at](#the-digest-counts-the-key) and nothing is handed on | {verified: SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync, SupersedingCountsTheKeySqlTests.Reap_EnvelopeOnly_LeavesTheDigestTheSealsAndTheGenerationAsTheyWereAsync} |
| `RemoveOlder` | **Removes** the copy, row and body, and hands its key's place in the digest on to the copy left behind | {verified: SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync, SupersedingEventReaperSqlTests.Reap_SupersededAndConsumed_IsDeletedWithItsBodyAndItsDigestContribution_TheNewestIsKeptAsync} |
| `Default`, or a type with no row | **Leaves it whole and queued**, for the layout the type is given later | {verified: SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync, SupersedingEventReaperSqlTests.Reap_ALayoutTheReaperDoesNotActOn_KeepsTheOlderCopyWholeAsync} |

| Choice | Reason | Verified |
|---|---|---|
| The layouts are a table the step writes, and the step writes only the rows that differ. | The reaper is SQL and runs in the maintenance pass, where the service's configuration is not at hand. A cycle that finds the table as it should be writes nothing. | {verified: SupersedingEventReaperSqlTests.SetLayouts_WritesOnlyTheRowsThatDiffer_AndRemovesATypeNoLongerGivenAsync, DapperSupersedingKeyTests.TheRegisteredLayoutStep_WritesTheResolvedLayout_AndTheReaperKeepsTheEnvelopeAsync} |
| With no type on `EnvelopeOnly` or `RemoveOlder`, the reaper does not read its queue at all. | A service whose types are all on `Default` has nothing the reaper could act on, so the pass costs it nothing. | {verified: SupersedingEventReaperSqlTests.Reap_WithNoTypeWhoseLayoutActs_ReadsNoQueue_AndReportsOkAsync} |
| `EnvelopeOnly` waits at the same gates as `RemoveOlder`. | A perspective that has not applied the older copy must still read its own value; the body is given up only after every consumer is done with it. | {verified: SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_WaitsAtTheSameGates_APendingPerspectiveKeepsTheBodyAsync} |
| A copy that is already converted and is queued again (by a history walk, or by an earlier release) just leaves the queue. If its type is later set to `RemoveOlder`, its row is removed. | Converting twice would do nothing; `RemoveOlder` means no older row stays, converted or not. | {verified: SupersedingEventReaperSqlTests.Reap_ACopyAlreadyConverted_QueuedAgain_LeavesTheQueue_AndIsRemovedOnlyUnderRemoveOlderAsync} |
| A new copy of a key queues the older copies that are still stored whole, never one that is already converted. | A converted copy has nothing more to give up. | {verified: SupersedingEventReaperSqlTests.Emit_AThirdCopyOfAKey_QueuesTheCopyStillInline_NeverTheOneAlreadyConvertedAsync} |

### The gates {#the-gates}

The gates are the same for every layout.

| Gate | Reason | Verified |
|---|---|---|
| A newer event of the same stream, type and key is stored, checked again under the stream's lock. | The newest event of each key is never converted or removed, whatever the queue says. | {verified: SupersedingEventReaperSqlTests.Reap_TheNewestOfItsKey_IsKept_EvenWhenQueuedAsync, SupersedingEventReaperSqlTests.Reap_ADifferentTypeOrKeyInTheSameStream_IsUntouchedAsync} |
| No perspective work for the event is unprocessed. | Every perspective that consumes it has applied it. | {verified: SupersedingEventReaperSqlTests.Reap_UnprocessedPerspectiveWork_KeepsIt_UntilItIsProcessedAsync} |
| No perspective cursor rests on the event, after the reaper has [handed on](#cursor-hand-on) any cursor whose perspective already applied the newer copy. | A cursor reads from its event onward, and the EF Core schema's foreign key from the cursor to the event is `RESTRICT`. | {verified: SupersedingEventReaperSqlTests.Reap_ACursorOnIt_KeepsIt_UntilTheCursorMovesOnAsync, SupersedingEventReaperSqlTests.Reap_ACursorOnTheOlderCopy_WhoseNewerCopyItsPerspectiveApplied_MovesOnToIt_AndTheOlderIsReapedAsync} |
| No perspective snapshot rests on the event. | A rewind restores a snapshot and moves the cursor onto its event, which must still exist with its own value. The event is released once snapshot retention replaces that snapshot. | {verified: SupersedingEventReaperSqlTests.Reap_ASnapshotOnIt_KeepsIt_UntilTheSnapshotIsGoneAsync} |
| No destruction hold on the event is active; a lapsed one is removed with it. | A PreDestruction hook's Cancel or Defer is honored here as by every other path that removes an event or its content. | {verified: SupersedingEventReaperSqlTests.Reap_AnActiveDestructionHold_KeepsIt_ALapsedOneDoesNotAsync} |
| The commit-sequence stamper has reached the event. | The stamped order is what epoch digests and ordered reads walk; an event is converted or removed only after it has its place in it. | {verified: SupersedingEventReaperSqlTests.Reap_AnEventTheStamperHasNotReached_IsKeptAsync} |
| The event is still flagged superseding and is Sourced (not ephemeral, not a compaction origin). | Ephemeral events have their own reaper; WHIZ135 refuses the combination at build time and the reaper refuses it at run time. | {verified: SupersedingEventReaperSqlTests.Reap_AnEphemeralRowCarryingTheFlag_IsLeftToTheEphemeralReaperAsync} |
| `debug_mode` is off. | Debug mode keeps every event for forensics, as every other reaper does. | {verified: SupersedingEventReaperSqlTests.Reap_DebugMode_KeepsEverythingAsync} |

| Choice | Reason | Verified |
|---|---|---|
| Superseded events are queued when the newer event is stored, and the reaper reads only the queue. | An idle database pays nothing: the reaper never scans the event store for candidates. Storing a superseding event costs one probe of a partial index that holds only keyed rows (`idx_event_store_superseding_group`, keyed on stream, group, key and version, where an ungrouped event's group is its type); a batch with no superseding event skips it entirely. | {verified: SupersedingEventReaperSqlTests.Emit_Outbox_StampsTheKeyOnlyOnASupersedingEvent_AndQueuesTheOlderOneAsync, SupersedingEventReaperSqlTests.Emit_TwoEventsOfOneKeyInOneBatch_QueueTheOlderAsync} |
| The queue is written after the batch is stored, so an older event stored in the same batch is queued too. | Two events of one key can arrive together; a probe in the same statement as the insert would not see the first. | {verified: SupersedingEventReaperSqlTests.Emit_TwoEventsOfOneKeyInOneBatch_QueueTheOlderAsync} |
| At most 5,000 queued events per pass, oldest queued first. | One pass never becomes one long statement; a backlog drains over passes in the order it was superseded. There is no setting for the batch size. | {verified: SupersedingEventReaperSqlTests.Reap_TakesAtMostTheBatchSize_OldestQueuedFirstAsync} |
| A queued event that something else already removed (a prefix truncate, an archive, a purge) is dropped from the queue. | The queue stays bounded by the events actually waiting. | {verified: SupersedingEventReaperSqlTests.Reap_AQueuedEventAlreadyGone_IsForgottenAsync} |
| The reaper takes the event store's per-stream locks for the streams it judges, in stream id order. | Nothing is appended to, truncated from or archived out of those streams while their events are judged and converted or removed. | {verified: SupersedingEventReaperSqlTests.Reap_SupersededAndConsumed_IsDeletedWithItsBodyAndItsDigestContribution_TheNewestIsKeptAsync} |
| The task runs last in the maintenance pass and leaves the processed perspective work rows of the copies it acted on to the next pass's purge. | The maintenance pass visits the work tables once each in one canonical order; touching one again at the end would break that order. | {verified: SupersedingEventReaperSqlTests.Reap_SupersededAndConsumed_IsDeletedWithItsBodyAndItsDigestContribution_TheNewestIsKeptAsync} |

### A cursor on an older copy is handed on {#cursor-hand-on}
{verified: SupersedingEventReaperSqlTests.Reap_ACursorOnTheOlderCopy_WhoseNewerCopyItsPerspectiveApplied_MovesOnToIt_AndTheOlderIsReapedAsync, SupersedingEventReaperSqlTests.Reap_ACursorOnTheOlderCopy_WhoseNewerCopyIsStillPending_StaysAndKeepsItAsync, SupersedingEventReaperSqlTests.Reap_ACursorFlaggedForARewind_IsLeftToTheRewindAsync, SupersedingEventReaperSqlTests.Reap_ACursorOnAnOlderCopyStoredAboveTheNewest_MovesBackToTheNewest_AndTheOlderIsReapedAsync}

A cursor that lags behind its perspective can still name a queued older copy after the perspective has applied the
newer one (for example a cursor flushed before its own run's work, see
[perspective cursors](../work-coordinator/batched-flushers#cursor-before-its-own-rows)). The cursor gate would then keep
that older copy whole for good. So, just as under `RemoveOlder` the key's [digest slot](#the-digest-counts-the-key) is
handed on to the copy left behind, the reaper hands such a cursor on before it judges the gates. It moves the cursor to
the stream's last event at or before the later of the two copies, never to another copy being reaped:

- **The newest copy**, when it is stored after the older one (the usual case).
- **The event before the older copy**, when a [restored older copy is stored above the newest](#stale-copies-already-stored).

The cursor moves only when all of these hold:

| Condition | Reason |
|---|---|
| The cursor's perspective consumes the newest copy's type. | Only then has applying the newer copy replaced what the older one gave that perspective. |
| The perspective has no work pending for the stream at or before the position the cursor moves to. | Pending work there means the newer copy (or an event before it) is not applied yet; the cursor stays, and so does the older copy. |
| The cursor is not flagged for a rewind (`RewindRequired`). | A rewind places the cursor itself; the reaper leaves it to the rewind. |

A cursor that fails a condition keeps the older copy queued, and the pass judges it again next time. Cursors already
parked this way on a database that ran an earlier release are released by the next maintenance pass after
migration 532; nothing needs to be run by hand.

## Integrity digests {#integrity-digests}

### The digest counts the key {#the-digest-counts-the-key}

{verified: SupersedingCountsTheKeySqlTests.Emit_CopiesOfAKey_AreCountedOnce_AsTheKeysSlotAsync, SupersedingCountsTheKeySqlTests.Reap_DeletesOlderCopies_AndLeavesTheDigestTheSealsAndTheGenerationAsTheyWereAsync}

A superseding type is declared as "only the newest copy matters", so its integrity digest counts each key once, never
each copy. A key's **slot** (an identity made of the stream, the group and the key, the same on every service) is
folded once, while any copy of the key is held, at the place its first copy was stored: that copy's type bucket and its
lane position. Whatever the layout, the reaper never touches a digest, a seal or the origin generation: under
`EnvelopeOnly` the converted copy keeps its row and stays the place the key is counted at, and under `RemoveOlder` the
copy left behind inherits that place. So it does not matter which service reaps first, or which layout each service
chose: a service on `EnvelopeOnly`, one on `RemoveOlder` and one that keeps every copy whole fold the same digest for
the same keys ([body locator: integrity](./body-locator#integrity)).

{verified: SupersedingCountsTheKeySqlTests.Reap_EnvelopeOnly_LeavesTheDigestTheSealsAndTheGenerationAsTheyWereAsync, SupersedingCountsTheKeySqlTests.AfterAnEnvelopeOnlyReap_TheHealAndTheSealRecheckFindNoDrift_AndStillFindALossAsync, SupersedingCountsTheKeySqlTests.AKeyKeptAsAnEnvelope_CountsAsOneRemovedAndAsOneKeptWholeAsync}

| Choice | Reason | Verified |
|---|---|---|
| Count the key, not the newest copy. | Counting the newest copy would move a sealed epoch on every update, the seal churn the epochs exist to end. A slot counted once never moves. | {verified: SupersedingCountsTheKeySqlTests.Reap_DeletesOlderCopies_AndLeavesTheDigestTheSealsAndTheGenerationAsTheyWereAsync} |
| The slot stays where its first copy sat: when the reaper removes that copy (`RemoveOlder`), the copies it leaves inherit its lane position and type bucket (`supersede_slot_at`, `supersede_slot_type`). A copy converted under `EnvelopeOnly` keeps its row, so nothing is inherited. | A re-check of a sealed epoch recomputes it from the rows still held; without the inherited place the slot would move to the newer copy's epoch, and the re-check would find drift in two epochs. | {verified: SupersedingCountsTheKeySqlTests.AfterAReap_TheHealAndTheSealRecheckFindNoDrift_AndStillFindALossAsync, SupersedingCountsTheKeySqlTests.AKeyOfAGroup_StaysCountedUnderItsFirstCopysType_WhenANewerCopyIsAnotherTypeAsync} |
| A cut that removes a key's every copy carries its slot; one that leaves a newer copy hands the place on. | The key is counted while it is held, and a cut [carries](../../resilience/stream-integrity#cuts-carry-their-digest) what it removes. | {verified: CleanupIntegrityMatrixTests.CleanupAndIntegrity_Converge_AndAGenuineLossBesideTheCleanupIsStillRepairedAsync} |
| The layout is not part of the integrity rule fingerprint, and layouts did not change the rule-semantics version. | Storage is local: every layout folds to the same digest, so two services may choose different layouts for one type and still compare equal, and no pair halts over it. | {verified: SupersedingCountsTheKeySqlTests.AKeyKeptAsAnEnvelope_CountsAsOneRemovedAndAsOneKeptWholeAsync} |
| On the upgrade to the release that first counted the key, the stored digests of every stream holding a superseding row are recounted once, the sealed epochs holding one are refolded, and the generation is bumped once when this service's own epochs moved. | Digests stored by an earlier release counted every copy; consumers re-verify from the epochs once. During a rolling deploy the pair guard halts a pair whose two sides count differently. | {verified: SupersedingCountsTheKeySqlTests.TheUpgrade_RecountsStoredDigestsAndSealsByTheKey_AndBumpsTheGenerationOnceAsync} |

What it gives up: once the open window has passed, a service that holds an older copy of a key and lost the newest one
is not found by the digest. A whole key lost still is, and continuity checkpoints cover every copy's arrival inside the
window.

### Each lane counts its own copy {#each-lane-counts-its-own-copy}

{verified: MixedOriginSlotSqlTests.AKeyReceivedFromTwoOrigins_IsCountedInEachOriginsLaneAsync, MixedOriginSlotSqlTests.AKeyThisServiceWrites_AfterReceivingItFromAnOrigin_IsCountedInItsOwnLane_AsItsOwnAnswerAsync, MixedOriginSlotSqlTests.TheReaper_RemovesACopyOnlyForANewerOneOfItsOwnLane_AndNeitherLanesCountMovesAsync, MixedOriginSlotSqlTests.ACutThatRemovesALanesLastCopy_CarriesThatLanesCount_WhileTheOtherLanesNewerCopyStaysAsync, MixedOriginSlotSqlTests.ANewCopyAfterACutCarriedItsKey_IsNotCountedAgain_AndLaterCutsOfItMoveNothingAsync, MixedOriginSlotSqlTests.TheUpgrade_RecountsTheStreamsOfMixedLaneKeys_AndBumpsTheGenerationOnce_WhenThisServicesLaneIsAmongThemAsync, MixedOriginSlotSqlTests.TheUpgrade_OfReceivedLanesOnly_LeavesTheGenerationAloneAsync, MixedOriginSlotSqlTests.TheUpgrade_WithNoMixedLaneKey_RecountsNothingAsync, OriginPlaceCheckSqlTests.TheOrigin_AnswersTheKeysPlaceInItsOwnLane_ForEveryCopyItHoldsAsync, OriginPlaceCheckSqlTests.TheAsk_TakesUnconfirmedInheritedPlaces_OncePerInterval_OneOriginABatchAsync, OriginPlaceCheckSqlTests.AnAnsweredPlace_MovesTheCopyThere_RefoldsBothEpochs_AndIsConfirmedAsync, TwoServiceInheritedPlaceTests.ACopyAtAPlaceInheritedFromAnotherLane_IsBroughtToCleanByTheAuditAndRepairAsync, TwoServiceInheritedPlaceTests.ANewerCopyCountedTwiceBeforeCarriedKeysWereRecorded_IsBroughtToCleanByTheAuditAsync, DoubleCountedSlotSqlTests.AKeyCountedTwice_IsRecognizedByTheOriginsDifference_AndCountedOnceAsync, DoubleCountedSlotSqlTests.ADifferenceOfAnyOtherShape_TouchesNothingAsync, DoubleCountedSlotSqlTests.TheCoordinator_AsksTheStore_AndSaysWhetherItRecognizedTheKeyAsync, IntegrityManifestReceptorTests.ManifestReceptor_OneEventAboveTheOrigin_IsOfferedAsAKeyCountedTwice_AndReportedOnlyWhenItIsNotAsync}

A superseding key's copies can come from more than one service: this service's own, and copies received from other
origins. Each lane (this service's own, and one per origin) counts the key once, by that lane's oldest copy, at its
position, whatever the other lanes hold (rule semantics 4, #2865, migration 987). That is what each origin answers for
its own lane, so every lane here agrees with its origin. The rules above apply within a lane:

- **An inherited place** passes only to a copy of the same lane: when a lane's anchor is removed and a newer copy of
  that lane stays, the newer copy is counted at the anchor's place.
- **The reaper** converts or removes a copy only when a newer copy of its own lane stays. A lane's last copy is kept
  whole, even when a newer copy of another lane supersedes it for reading: reaping is local timing and never moves a
  digest.
- **A cut** (truncate, archive, purge) that removes a lane's last copy of a key carries that lane's count, as it carries
  any removed event.
- **A carried key** (migration 989; migration 992 keeps the rule in both emit chains alongside the subjects of a
  [protected event](../security/subject-data-protection#how-it-works)) is recorded per lane (`wh_carried_slots`): the
  record stands for the lane's oldest copy, so a newer copy of the lane arriving after the cut is not counted again, and
  a later cut of it carries nothing more. Restoring the carried copy removes the record. A newer copy counted before 989
  (its key counted twice) is recognized by the stream-level compare (migration 991): two equal slots cancel, so the
  bucket differs from the origin's by exactly that slot's lanes while counting one event more; the key is then recorded
  carried and counted once, the stream's digests are healed and the copy's sealed epoch is refolded, so the bucket
  matches its origin's with nothing reported or repaired. One Information line per stream says so (`stream ... counted a
  superseding key of ... twice, its carried copy and a newer one; the key is now recorded carried and counted once`). A
  difference of any other shape is left to the audit's usual taxonomy.
- **The upgrade** (migration 988) recounts, once, the streams holding a key in more than one lane, and bumps the origin
  generation when this service's own lane moved, so its consumers re-verify.
- **A place taken from the origin** (migration 990). A copy that inherited a place from another lane before rule
  semantics 4 sits at a position its origin never counts the key at, and nothing in the store tells it from a place
  inherited within the lane. The origin-position exchange carries the answer: an origin answers, for a superseding event
  it holds, where it counts the key in its own lane (`OriginPosition.SlotPlace`); the maintenance cycle's
  [position fill](../../resilience/stream-integrity#filling-missing-origin-positions) asks for every copy counted at an
  inherited place its origin has not confirmed (once per `OriginPositionFill:UnknownRecheckAfter`, default 1 day), and
  moves a copy counted elsewhere to the origin's place, refolding the sealed epochs of both places. The audit then finds
  the pair clean. An origin on an older release answers no place; nothing moves until it upgrades.

```mermaid{caption="A key held in two lanes is counted once in each, by that lane's oldest copy; the reaper and the inherited place stay inside a lane." tests=["MixedOriginSlotSqlTests.AKeyReceivedFromTwoOrigins_IsCountedInEachOriginsLaneAsync", "MixedOriginSlotSqlTests.TheReaper_RemovesACopyOnlyForANewerOneOfItsOwnLane_AndNeitherLanesCountMovesAsync"]}
flowchart LR
  subgraph LA["Origin A's lane"]
    A1["copy 1 (oldest): counts the key"] --> A2["copy 3: converted or removed only for a newer A copy"]
  end
  subgraph LB["Origin B's lane"]
    B1["copy 2 (oldest): counts the key"]
  end
  A1 -.->|"never inherits from"| B1
  class A1,B1 layer-core
  class A2 layer-read
```

Changing what a key counts in each lane changes what every digest of a mixed-lane stream means, so the integrity
rule semantics moved to version 4 and the older versions were dropped
([rule semantics 4 and the version floor](../../resilience/stream-integrity#rule-semantics-4-and-the-version-floor)).

## Across services {#across-services}

A service that receives a superseding event stores it with the same flag and key its producer used: the flag comes from
the receiving service's message catalog by type name, and the key from the received payload read as its registered
type. Each service reaps its own copies by its own gates and its own [layouts](#layouts), and since the digest
[counts the key](#the-digest-counts-the-key), the producer and a subscriber agree about a stream's digest whichever has
reaped what, under whichever layout. Reaping never waits for a subscriber to acknowledge. The layout never travels:
another service always receives a whole event ([body locator: other services](./body-locator#other-services)).

{verified: ReceivedInboxMessageBuilderSupersedingKeyTests.Build_AReceivedSupersedingEvent_IsFlaggedAndKeyed_AnOrdinaryEventIsNotAsync, SupersedingEventReaperSqlTests.Emit_Inbox_StampsTheKey_AndQueuesTheOlderOneAsync}

| Choice | Reason | Verified |
|---|---|---|
| A received payload of a superseding type with a key property is deserialized once, with the service's `JsonSerializerOptions` (or the combined registered contexts when none is registered), so the generated accessor can read the key. | The producer's accessor and the receiver's are the same code, so both store the same key; reading JSON property names directly would depend on the naming policy. Only superseding types with a key pay for it. | {verified: SupersedingEventsTests.KeyOf_AReceivedJsonPayload_IsReadThroughItsTypeName_AsTheTypedPayloadIsAsync, ReceivedInboxMessageBuilderSupersedingKeyTests.Build_WithNoOptionsGiven_ReadsTheKeyThroughTheRegisteredContextsAsync} |

### Redelivered copies {#redelivered-copies}

{verified: RedeliveredSupersedingChildTests.ARedeliveredSupersedingChild_CarriesTheKeyAndGroupItsOriginStoredAsync, RedeliveredSupersedingChildTests.ATypedCompositesSupersedingChild_CarriesItsKeyAndGroup_AsADirectDeliveryDoesAsync, RedeliveredSupersedingCopySqlTests.ARedeliveredOlderCopy_IsNeverStored_IsRecordedSatisfied_AndNoPerspectiveSeesItAsync, RedeliveredSupersedingCopySqlTests.ARedeliveredCopyNewerThanTheHeldOne_IsRestoredAsBeforeAsync, RedeliveredSupersedingCopySqlTests.AnOlderCopyArrivingForTheFirstTime_AfterTheNewest_IsNeverStored_AndIsRecordedSatisfiedAsync, TwoServiceIntegrityConvergenceTests.AnOlderRedeliveredCopy_IsNeverStoredOrApplied_AndThePairConvergesWithNoFurtherResendAsync, RedeliveredSupersedingCopySqlTests.CopiesWithoutTheOriginsSequence_AreStillOrderedByVersion_AsBeforeAsync, RedeliveryReconcilerTests.Reconcile_ACopyANewerHeldCopySupersedes_IsCountedSatisfied_AndNotADeficitAsync, SupersedingOrderGuardTests.NoFunctionOrdersTheCopiesOfASupersedingKey_ByTheirStoredVersionAsync}

When a subscriber removes an older copy (`RemoveOlder`) before its producer does, the integrity comparison reads the
subscriber as short and a [redelivery](../../resilience/stream-integrity) carries the copy again. Three rules keep that
copy from ever becoming the newest:

- **It carries its key and group.** A redelivery bundle's children are stamped with the superseding key and group the
  way the live receive path stamps them, read from the carried payload, and so are the children of a typed composite.
- **A copy older than the one held is never stored.** When the subscriber already holds a newer copy of the same key,
  an older copy is settled in the inbox as satisfied (`repair satisfied: a newer copy of its superseding key is held`)
  instead of stored. That holds whichever path brings it and whether or not it arrived before: an integrity
  redelivery, an operator's redelivery, or a live receive that arrives after the newest. Nothing claims, copies or applies it, so no perspective is offered it after the newest.
  The bundle reconcile counts a redelivered one as present (never a deficit) and apart, in `superseded_satisfied_count`
  (`wh_reconcile_redelivered_bundles_counting_satisfied`, a new function so the result of the earlier reconcile never
  changes), and the reconciler counts it on `whizbang.stream_integrity.redelivered_copies_superseded`. A redelivered copy newer than the
  held one is restored as before.
- **Newer means the origin's order.** Which copy is newer is decided by `_wh_supersedes`: for two copies received from
  the same origin, both carrying the origin's commit sequence, the origin's order; otherwise the stored version, as for
  every locally written event. The restore check, the queue, the history walk and the reaper all ask it.

```mermaid{caption="A subscriber on RemoveOlder removes the older copy first; the redelivered copy keeps its key and origin sequence, is settled as satisfied instead of stored, and the newest copy stays." tests=["RedeliveredSupersedingCopySqlTests.ARedeliveredOlderCopy_IsNeverStored_IsRecordedSatisfied_AndNoPerspectiveSeesItAsync", "RedeliveredSupersedingChildTests.ARedeliveredSupersedingChild_CarriesTheKeyAndGroupItsOriginStoredAsync"]}
sequenceDiagram
  participant O as Origin
  participant S as Subscriber
  O->>S: copy 1 (key k, origin seq 10), copy 2 (key k, origin seq 20)
  S->>S: reaper removes copy 1
  S-->>O: digest compare reads a deficit, asks for the stream
  O->>S: redelivery: copy 1 with key k and origin seq 10
  S->>S: copy 2 (seq 20) is held, so copy 1 is settled as satisfied, not stored
  S->>S: no perspective is offered copy 1; copy 2 stays the newest
```

| Choice | Reason | Verified |
|---|---|---|
| A copy older than the held one is settled, not stored. | Stored, it would sit above the newest by version and be applied after it, so a perspective would show the stale state. Settled as satisfied, it is neither applied nor read as missing. | {verified: RedeliveredSupersedingCopySqlTests.ARedeliveredOlderCopy_IsNeverStored_IsRecordedSatisfied_AndNoPerspectiveSeesItAsync} |
| Without the origin's sequence on both copies, the stored version decides. | A local event, or a received one whose sequence is not known yet, has no origin order to compare; for them the stored order is the write order, as before. | {verified: RedeliveredSupersedingCopySqlTests.CopiesWithoutTheOriginsSequence_AreStillOrderedByVersion_AsBeforeAsync} |
| One comparison function, enforced by a guard. | The queue, the history walk and the reaper each compared versions themselves; one of them disagreeing would reap the newest copy. A function that orders the copies of a key by comparing versions fails the build. | {verified: SupersedingOrderGuardTests.NoFunctionOrdersTheCopiesOfASupersedingKey_ByTheirStoredVersionAsync} |

Streams that already hold a stale copy stored above the newest, by an earlier version, are not changed by this rule;
they need the one-time repair tracked separately.

### Stale copies already stored {#stale-copies-already-stored}

{verified: SupersedingHistoryReconcileSqlTests.Repair_AStreamHoldingOlderCopiesAboveItsNewest_QueuesTheCopies_OnceTheWalkRestartsAsync}

Before migration 454, a redelivered older copy was stored at the end of the consumer's stream, above the newest copy
by version, and the history walk of its type had already completed under the version order. Migration 455 restarts
every completed superseding walk (`wh_restart_superseding_history_walks()`), so the
[history reconcile](#history-stored-before-the-declaration) walks each type once more under the origin's order: it
stamps the key on any copy that lacks one and queues every copy a held copy supersedes, wherever it sits by version.
The reaper then applies their type's layout past its usual gates. Nothing needs to be run by hand.

- **The walker, not a new scan.** The walk is already paced, bounded per window, resumable after a crash and shared
  across instances, and the ordering rule lives in one function (`_wh_supersedes`), so the repair is the walk run
  again rather than a second walker that could disagree with it.
- **A stream looping on a rewind recovers either way.** Until the reaper has acted on the copies, a perspective asked to rewind
  the same stream again for the same trigger, with nothing stored since, settles the repeat instead of replaying it
  ([rewind](../perspectives/rewind#a-repeated-rewind-is-settled)).

## History stored before the declaration {#history-stored-before-the-declaration}

The write paths stamp the flag and the key when an event is stored, so the events a type stored before it was declared
`[Superseding]` carry neither, and no newer event ever queues them. Maintenance brings them under the same rule: the
`superseding-history-reconcile` step walks each superseding type's stored events, reads each event's key from its stored
payload with the generated accessor the write paths use, stamps the flag and the key, and queues every event but the
newest of each stream, type and key. From there the [reaper](#the-reaper) takes over: an old event is converted or
removed, by its type's [layout](#layouts), only past every one of its gates, and, as for any other superseded event, no
digest changes. The step itself converts and removes nothing.

{verified: SupersedingHistoryReconcileSqlTests.Reconcile_HistoryStoredBeforeTheDeclaration_IsReapedDownToTheNewestOfEachKey_OnceConsumedAsync, DapperSupersedingKeyTests.HistoryStoredBeforeTheDeclaration_IsReconciledByTheRegisteredStep_AndReapedToTheNewestAsync}

It is on by default. Set `Whizbang:Superseding:ReconcileHistory` to `false` to keep the history as it was stored
([configuration](../../operations/configuration/configuration-reference#superseding-options)).

```json{
title: "Keeping the history stored before the declaration"
description: "Turns the history reconcile off; events stored after the declaration are still superseded as usual."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["superseding", "configuration", "maintenance"]
tests: ["ProcessWideOptionsBindingTests.Superseding_Unconfigured_ReconcilesHistory_AndTheKeyTurnsItOffAsync"]
}
{
  "Whizbang": {
    "Superseding": {
      "ReconcileHistory": false
    }
  }
}
```

### Former names {#history-under-former-names}

A type renamed, or moved from another assembly, keeps its former names in the
[pinned-type ledger](../identity/pinned-type-ledger), and its older events stay stored under them. They are one logical
type, so an event under a type's current name supersedes one with the same key stored under any of its former names.
The reconcile walks each former name as well as the current one, in the form the store holds it (a former name from
another assembly keeps that assembly; a bare one takes the type's own), and reads every event's key with the type's own
accessor. An event under a former name is stamped with the type's [group](#superseding-groups), or, for an ungrouped
type, with its current stored name as the group, so the reconcile and the write paths, which match on the group or else
the event type, judge supersession across all of the type's names. A group spans former names the same way. A host
with no message type catalog knows no former names and walks the current name only.
{verified: SupersedingFormerNameReconcileSqlTests.Reconcile_AnOlderEventUnderAFormerAssemblyQualifiedName_IsSupersededByTheNewerOneUnderTheCurrentNameAsync, SupersedingFormerNameReconcileSqlTests.Reconcile_AnEventUnderABareFormerName_IsWalkedUnderTheTypesOwnAssembly_AndSupersededAsync, SupersedingFormerNameReconcileSqlTests.Reconcile_ANewerEventUnderTheCurrentName_LeavesAnotherKeyUnderAFormerNameAsync, SupersedingFormerNameReconcileSqlTests.Reconcile_WithoutTheCatalog_WalksOnlyTheCurrentNameAsync}

### What it costs {#history-reconcile-cost}

The walk reads the type's own events and nothing else. Each batch takes the type's next 5,000 stamped events in commit
order, read in the index on `(event_type, commit_sequence)`, so a type with N events is reconciled in about
N / 5,000 batches whatever the size of the event store, and a store with many other types costs the walk nothing extra.
A cycle runs at most 20 batches across all superseding types; a type whose walk is complete, or that another instance
is walking, spends none of them. A complete walk costs one row read per type per cycle.

{verified: TypeHistoryWalkSqlTests.Reconcile_CostTracksTheTypesOwnEvents_NotTheStoreAsync, TypeHistoryWalkSqlTests.TheWalk_ReadsTheTypeThroughItsIndex_NeverTheStoreAsync, TypeHistoryWalkSqlTests.Reconcile_SeveralTypesInOneCycle_ShareTheBatchBudget_AndACompleteTypeSpendsNoneOfItAsync}

### A batch that times out {#a-batch-that-times-out}

5,000 events is the size a walk starts each cycle with. A batch that runs past the connection's command timeout rolls
back and is retried with half the events it read, down to one. A batch that takes more than half the timeout is followed
by a smaller one, and the size grows back once batches are cheap. A batch that timed out counts as one of the cycle's
20. An event that times out alone leaves its type for the next cycle; the other types are still walked, and the step
then fails with that timeout, so maintenance reports it. Every history walk works this way, and there is nothing to
configure beyond the connection's `Command Timeout`.

{verified: TypeHistoryWalkTimeoutSqlTests.ABatchThatTimesOut_IsRetriedSmaller_AndTheWalkFinishesAsync, TypeHistoryWalkTimeoutSqlTests.ASlowBatch_IsFollowedByAHalfOne_AndACheapOneByADoubledOneAsync, TypeHistoryWalkTimeoutSqlTests.AnEventThatTimesOutAlone_FailsTheCycle_AfterTheOtherTypesWereWalkedAsync}

The index is built concurrently after the migrations, by the maintenance cycle
([indexes built after the migrations](../../operations/infrastructure/migrations#indexes-built-after-the-migrations)).
Until it is valid the walk gives the same answer through the index on the event type alone, reading the type's events to
put them in order: still the type's own cost, never the store's.

{verified: TypeHistoryWalkSqlTests.Reconcile_BeforeTheTypeIndexIsBuilt_AnswersTheSameAsync}

| Choice | Reason | Verified |
|---|---|---|
| On by default: a type that becomes superseding has its earlier history reconciled with no setting. | The reconcile only stamps and queues; the reaper's gates (consumed, no cursor or snapshot on it, no destruction hold, stamped, not debug mode) and the type's layout stay the only path to giving anything up, so nothing is converted or removed that the reaper would not convert or remove for an event stored after the declaration. Declaring the type superseding is the promise that its older events are redundant, and a type that names no layout keeps them whole anyway. | {verified: ProcessWideOptionsBindingTests.Superseding_Unconfigured_ReconcilesHistory_AndTheKeyTurnsItOffAsync, SupersedingHistoryReconcileSqlTests.Reconcile_OldEventsTheGatesProtect_StayAsync} |
| The key is read from the stored payload by the same generated accessor and invariant-text rules as on the write paths; a null key is stamped without a key, and a payload whose key cannot be read is kept and logged. | A historical event must be keyed exactly as the same event stored today, or it would supersede, or be superseded by, the wrong events. Keeping an event whose key is unknown is the recoverable direction. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_ANullKey_IsStampedUnkeyed_AndNeverQueued_AKeylessTypeKeepsOnePerStreamAsync, SupersedingHistoryReconcileSqlTests.Reconcile_AnUnreadablePayload_IsStampedUnkeyed_AndLoggedAsync} |
| An old event is queued whether it is stamped before or after the newer event of its key. | A newer event stored after the declaration was already keyed when the old one had no key, so it queued nothing; the old event queues itself when it is stamped. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_AnOldEventStampedAfterTheNewerOneOfItsKey_IsQueuedAsync} |
| A maintenance step, not startup work. | It runs only once the service has settled (or the deferral limit forces the cycle), only after the maintainer turn, and in bounded batches, like every other step that rewrites stored rows. | {verified: SupersedingHistoryReconcileSqlTests.ThePostgresDriver_RegistersTheStepAsync, DapperSupersedingKeyTests.HistoryStoredBeforeTheDeclaration_IsReconciledByTheRegisteredStep_AndReapedToTheNewestAsync} |
| The walk reads the type's own events, in commit order, through the index on `(event_type, commit_sequence)`: 5,000 per batch, each batch one transaction, at most 20 batches a cycle. A cursor per type (`wh_type_history_walks`) lets the next cycle, or a restart after a crash, continue where the last committed batch stopped. | The walk used to read the whole store by event id for every type, so it cost the store's size times the number of types: on a store of a few million events, a type with a few hundred events took most of a day. The index already exists for the paced backfill, so reading the type through it adds nothing to the write path; the primary key was chosen only to avoid a new index. | {verified: TypeHistoryWalkSqlTests.Reconcile_CostTracksTheTypesOwnEvents_NotTheStoreAsync, TypeHistoryWalkSqlTests.TheWalk_ReadsTheTypeThroughItsIndex_NeverTheStoreAsync, SupersedingHistoryReconcileSqlTests.Reconcile_RunsInBoundedBatches_AndResumesFromItsCursor_AfterACrashAsync} |
| One mechanism: every change to a type's stored history (this reconcile, and [reclassifying the history of a type made ephemeral](./ephemeral-events#making-an-existing-type-ephemeral)) goes through the same per-type walker, and no type-scoped history function may walk the store by event id. | A second walk would be a second place to get the cost model, the cursor and the completion rule wrong. A guard reads every such function's latest definition and fails on an event-id range, and a plan test fails if the walk stops using the type's index. | {verified: TypeHistoryWalkGuardTests.NoTypeScopedHistoryFunction_WalksTheStoreByEventIdAsync, TypeHistoryWalkSqlTests.TheWalk_ReadsTheTypeThroughItsIndex_NeverTheStoreAsync} |
| A walk completes only once it has read past the type's newest event and none of the type's events is still waiting for the commit-order stamper. An event not yet stamped is reconciled once it is stamped. | The reaper only acts on stamped events, and the one stamper numbers an event after every sequence the walk has passed, so walking in commit order sees it on a later batch; a walk that completed early would never read it. | {verified: TypeHistoryWalkSqlTests.Reconcile_EventsUnstampedAtTheStart_AreReconciledOnceStamped_AndHoldTheWalkOpenAsync, TypeHistoryWalkSqlTests.Begin_AWalkPastTheEnd_WaitsForUnstampedEvents_ThenFinishesAsync} |
| One instance per type: the type's walk is taken with `SKIP LOCKED`, and an event row another transaction holds is left for the next batch, which stops the cursor just before it. | Two instances never do the same work, and the walk never waits on a writer or the reaper. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_WhileAnotherInstanceHoldsTheType_SkipsWithoutWaiting_AndDoesNoWorkAsync, SupersedingHistoryReconcileSqlTests.Reconcile_ARowAnotherTransactionHolds_IsLeftForTheNextBatch_WithoutWaitingAsync} |
| Stamping takes the per-stream locks the write paths take, in stream id order. | A newer event of the same key stored at the same moment is either seen by the stamp or sees it, so no old event is left unqueued. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_AnOldEventStampedAfterTheNewerOneOfItsKey_IsQueuedAsync} |
| A second run changes nothing. | A stamped event is never read again and a queued event is never queued twice. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_ASecondRun_ChangesNothingAsync} |
| Only the types registered as superseding are walked, and only their Sourced events. | A type that is not, or is no longer, superseding keeps every event; an ephemeral event belongs to the ephemeral reaper. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_ATypeThatIsNotSuperseding_IsNotTouchedAsync, SupersedingHistoryReconcileSqlTests.Reconcile_AnEphemeralEventOfTheType_IsLeftToTheEphemeralReaperAsync} |
| `[Superseding]` is part of a type's settings hash, and a walk starts again from the first event when the type-definition registry holds a newer definition of the type than the walk started under, or when its group changes. | Becoming superseding is then recorded in the registry as a definition change, and a type that was briefly something else, and stored unflagged events meanwhile, is walked again. Every type that is not superseding keeps the hash it had. | {verified: MessageTypeCatalogFingerprintTests.SettingsHash_ChangesWhenATypeBecomesSuperseding_AndASourcedTypeKeepsItsHashAsync, SupersedingHistoryReconcileSqlTests.Reconcile_ANewerDefinitionOfTheType_WalksItAgainFromTheStartAsync, SupersedingGroupSqlTests.Ensure_AChangedGroup_RestartsTheWalk_TheSameGroupDoesNotAsync} |
| Upgrading clears the cursors of the earlier walk by event id, so each superseding type is walked once more from its first event. | Those cursors mean nothing in commit order. Walking a type again re-reads only its own events and changes nothing already stamped. | {verified: TypeHistoryWalkSqlTests.CursorRowsThe345WalkLeft_AreCleared_AndEveryTypeIsWalkedAgainFromItsFirstEventAsync} |
| Each service reconciles its own store. | A received copy is reaped by the receiver's own gates and layout, as on the live path. | {verified: SupersedingHistoryReconcileSqlTests.Reconcile_ReceivedCopies_AreReconciledInTheReceivingStoreAsync} |

The step logs, per type and cycle, the events it stamped and queued and how many of the type's events are left to
read, and one line when a type's walk completes.

{verified: SupersedingHistoryReconcileSqlTests.Step_ReportsProgress_AndOneLineWhenATypeFinishesAsync}

---

## Build rules {#build-rules}

| Diagnostic | Severity | When |
|---|---|---|
| [WHIZ135](../../operations/diagnostics/whiz135.md) | Error | An event type is both `[Ephemeral]` and `[Superseding]`. |
| [WHIZ136](../../operations/diagnostics/whiz136.md) | Error | A superseding event type marks more than one `[SupersedingKey]`. |

| Choice | Reason | Verified |
|---|---|---|
| A type either rule refuses is not registered as superseding, even when the error is suppressed. | The generator cannot tell which key was meant, or whether the type belongs to the ephemeral reaper; keeping every event is the recoverable direction. | {verified: MessageTypeCatalogGeneratorTests.Generator_ASupersedingTypeAnAnalyzerRefuses_IsNotRegistered_SoEveryEventIsKeptAsync} |

## What a rebuild keeps {#what-a-rebuild-keeps}

A rebuild or a rewind replays what the log holds. What it reads where an older copy of a key was stored depends on the
layout of that copy's type:

| Layout | A rebuild or rewind reads, at the older position |
|---|---|
| `EnvelopeOnly` | The newest value of the key, with the [marker context](./body-locator#marker-replay) set. A superseding type is latest-wins, so applying the newest value there and again at its own position gives the same model |
| `RemoveOlder` | Nothing: the stream has a hole there |
| `Default` | The original value: the copy is stored whole |

State as of a point before the newest event of a key cannot be reconstructed once older copies have been given up,
under either layout that gives them up.

### A row's `CreatedAt` {#a-rows-created-at}

A perspective row's `CreatedAt` is business time: the first event folded into the row. The runner folds a batch and
writes the row once, and the write's own time, the last folded event's, is `UpdatedAt`. A row inserted by a write that
folded several events is dated at the first of them, live or in a rebuild, so the value does not depend on batching. An
update never moves `CreatedAt`.

Under `RemoveOlder` the reaper removes an older event outright, the stream's first event included, so the store also
remembers when each stream started. (Under `EnvelopeOnly` the first event keeps its row and its time, so there is
nothing to remember.) When the reaper or a prefix truncate removes a stream's first event (version 0 or 1), it first records
that event's business time on the stream's ledger row (`wh_stream_lifecycle.first_event_at`). A row whose fold no longer
begins its stream is dated at that start. The row's data still comes from the surviving events.

| When | Event | Row `CreatedAt` |
|---|---|---|
| Mar 1 | v1 | Mar 1 |
| Jun 5 | v2 (same key) | Mar 1 |
| Jun 6 | reaper removes v1 (`RemoveOlder`), records Mar 1 | Mar 1 |
| Nov 8 | perspective rebuilt | Mar 1 |

| Choice | Reason | Verified |
|---|---|---|
| A row a write inserts is dated at the first event the write folded, not the write's own time (the last folded event's, which is `UpdatedAt`). | `CreatedAt` is when the entity came into being; dated at the last event of its first batch, it depended on how events were batched and moved on every blue-green rebuild. | {verified: PerspectiveRowStartTests.ResolveAsync_AFoldThatBeginsTheStream_IsTheFirstEventsTime_NotTheLastsAsync, RebuildCreatedAtIntegrationTests.RebuildBlueGreen_AFullHistoryStream_DatesTheRowAtItsFirstEvent_AndUpdatedAtAtItsLastAsync, RebuildCreatedAtIntegrationTests.RebuildInPlace_AFullHistoryStream_InsertsTheRowDatedAtItsFirstEventAsync, RebuildCreatedAtIntegrationTests.LiveFirstBatch_OfSeveralEvents_DatesTheRowAtTheFirstAsync} |
| The start is recorded when the first event is removed, not when it is appended. | No write path changes, so the append hot path pays nothing; only the reaper and the prefix truncate, both maintenance, do the extra write. | {verified: StreamStartedAtSqlTests.Reap_TheStreamsFirstEvent_RecordsItsBusinessTimeOnTheLedgerAsync, StreamStartedAtSqlTests.Reap_ALaterEvent_RecordsNothingAsync, StreamStartedAtSqlTests.Truncate_ThroughTheFirstEvent_RecordsItsBusinessTimeOnTheLedgerAsync} |
| It is the first event's business time, not `first_appended_at`. | `first_appended_at` is the database clock when the event was stored; an imported or replayed event carries a business time well before it. The value is cut to the microsecond as the driver cuts a .NET time, so it equals what the row would have held. | {verified: StreamStartedAtSqlTests.BusinessTime_IsTheLastStoredHopsTimestamp_CutToTheMicrosecondAsync, StreamStartedAtSqlTests.BusinessTime_WithNoHop_IsNullAsync} |
| A first event removed before this was recorded falls back to `first_appended_at`. | It is the closest start the ledger knows; the oldest surviving event is further from it. | {verified: StreamStartedAtSqlTests.StartedAt_AFirstEventRemovedWithNothingRecorded_IsTheFirstAppendAsync} |
| A stream that still holds its first event is dated by the first event its row folds; the ledger is not consulted. | The record exists only for a removed first event. | {verified: StreamStartedAtSqlTests.StartedAt_AStreamHoldingItsFirstEvent_IsNullAsync, RebuildCreatedAtIntegrationTests.RebuildBlueGreen_AFullHistoryStream_DatesTheRowAtItsFirstEvent_AndUpdatedAtAtItsLastAsync} |
| The store is asked only for a row that may be inserted and whose fold does not begin the stream. | An existing row keeps its `CreatedAt` on update, and a fold that holds the first event already dates the row; neither needs a round trip. | {verified: PerspectiveRowStartTests.ResolveAsync_ARowThatExists_AsksNothingAsync, RebuildCreatedAtIntegrationTests.RebuildInPlace_AnExistingRow_KeepsItsCreatedAtAsync} |
| The start dates only the row it was resolved for, and only its insert. | One rebuild flow writes many rows; another stream's start never dates this one, and an update never moves `CreatedAt`. | {verified: PerspectiveRowStartTests.Begin_DatesThatRowOnly_UntilTheHandleIsDisposedAsync, BitemporalWritePathTests.Insert_InAFlowDatingAnotherRow_IsDatedByItsEventAsync, BitemporalWritePathTests.Insert_InAFlowDatingTheRowAtItsStreamsStart_TakesThatStart_AndAnUpdateKeepsItAsync} |
| Blue-green and in-place rebuilds both apply it, after a reap and after a prefix truncate. | Both write the row through the same runner write. | {verified: RebuildCreatedAtIntegrationTests.RebuildBlueGreen_AfterTheFirstEventIsReaped_DatesTheRowAtTheStreamsStartAsync, RebuildCreatedAtIntegrationTests.RebuildInPlace_ARowItInserts_AfterTheFirstEventIsReaped_DatesTheRowAtTheStreamsStartAsync, RebuildCreatedAtIntegrationTests.RebuildBlueGreen_AfterAPrefixTruncate_DatesTheRowAtTheStreamsStartAsync} |
| An event with no hop carries no business time; a row whose first event has none keeps the write's own time. | The runner reads business time from the last hop, as for every event. | {verified: PerspectiveRowStartTests.ResolveAsync_AFirstEventWithNoHop_LeavesTheRowToTheWritesOwnTimeAsync} |

The start is the stream's, not the perspective's: once the first event is gone, a perspective that never folded that
event is dated at the stream's start too.

## Limits {#limits}

- **An archive and restore does not carry the locator yet.** When a stream that holds converted copies (markers) is
  archived and then restored, a restored marker has no locator, so it is read as an event with no body and passed
  over.
- **A key with very many converted copies is read in full by each new copy of it.** When the emit chain queues the
  older copies of a key, the converted ones are filtered out, not skipped by an index.
- **A rolling deploy.** An instance of an earlier release reads a marker as an event with no body, and its perspective
  worker reports it as a [missing body](../../operations/workers/perspective-worker#unreadable-stored-events). Upgrade
  every instance before setting a type to `EnvelopeOnly`.
- **Rolling back the migration that adds the locator is lossy**: a copy already converted keeps its envelope and loses
  its locator.
- **`Default` saves no space in this release**, and `Archive`, `Layered` and `ReplaceInPlace` are
  [not in this release](#layouts-not-in-this-release).
- **A row already stored keeps the date it was given.** Only a blue-green rebuild, which writes every row afresh,
  re-dates rows written before rows were dated at their first event. A row resurrected from a snapshot after eviction is
  dated at the first event after the snapshot.
- **A stream archived through a prefix** records no first-event time; a row rebuilt from its snapshot is dated at the
  time the stream's first event was stored.
- **An archived and restored event loses its key.** The archive stores (`wh_event_archive` and the Azure Blob objects)
  do not carry `supersede_key`, so an event restored from an archive is never superseded. It is kept whole, which is
  the recoverable direction.
- **The key property must be readable by generated code** in the event's assembly (public or internal).
- **An event stored by an instance that did not yet know the type is superseding, after the walk passed it** (for
  example, by a replica still running the earlier code during a rolling deploy) stays unflagged and is kept whole. It is never
  reaped wrongly, only kept. Deleting the type's row in `wh_superseding_history` walks the type again.
- **A key property added after events were stored** reads as the property's default from those events (`null` for a
  reference type, which keeps them, but the default value for a value type such as a `Guid`, which gives them all one
  key per stream).
- **Events stored under a former name of the type** are not walked: a newer event of the current name never supersedes
  them.

## Related

- [Event Body Locator](./body-locator.md), for where an event's content is stored and how a marker is read
- [Event Store](./event-store.md)
- [Ephemeral Events](./ephemeral-events.md), for events that are deleted once consumed and never kept in the log
- [Upgrade Guide](../../upgrading/upgrade-guide.md#superseding-layouts)
- [Stream End of Life](./stream-end-of-life.md)
- [Archive Store](./archive-store.md)
- [Stream integrity](../../resilience/stream-integrity.md)

---
title: Sequence Integrity
pageType: concept
verifiedDate: 2026-11-24
order: 10
description: >-
  Whether the outbox publishes an event at once or holds it until the
  commit-order stamper has given it its position, decided per event at the
  origin. Three modes (None, Bounded, UntilStamped), set per dispatch, on the
  event type or by configuration; the default holds each event up to one
  second. An ambient scope sets it for everything dispatched inside, and what a
  receptor produces inherits its parent's explicit setting, as priority does. A
  held event holds its stream behind it, the stamp releases it at once, and a
  gauge reports how long the oldest held event has waited. An UntilStamped event
  also names its stream's previous published event, and a receiver that
  consumes that event's type holds it for a bounded gap wait until the
  predecessor arrives.
tags: 'sequence integrity, commit sequence, stamper, outbox, ordering, origin position, hold, bounded, ambient scope, inheritance, gap wait, ordered delivery, predecessor'
codeReferences:
  - src/Whizbang.Core/Messaging/SequenceIntegrity.cs
  - src/Whizbang.Core/Messaging/SequenceIntegrityPolicy.cs
  - src/Whizbang.Core/Messaging/SequenceIntegrityContext.cs
  - src/Whizbang.Core/Attributes/SequenceIntegrityAttribute.cs
  - src/Whizbang.Core/Dispatch/DispatchOptions.cs
  - src/Whizbang.Core/Configuration/WhizbangCoreOptions.cs
  - src/Whizbang.Core/Configuration/ProcessWideOptionsBinding.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Observability/SequenceHoldWorker.cs
  - src/Whizbang.Core/Observability/SequenceHoldMetrics.cs
  - src/Whizbang.Generators/MessageTypeCatalogGenerator.cs
  - src/Whizbang.Data.Postgres/Migrations/558_EventsWaitForTheirCommitOrderStamp.sql
  - src/Whizbang.Core/Messaging/SequenceGapWaitPolicy.cs
  - src/Whizbang.Core/Workers/ReceivedInboxMessageBuilder.cs
  - src/Whizbang.Data.Postgres/Migrations/850_TheStampRecordsEachEventsPublishedPredecessor.sql
  - src/Whizbang.Data.Postgres/Migrations/851_AnOrderCriticalEventCarriesItsPredecessor.sql
  - src/Whizbang.Data.Postgres/Migrations/852_AReceivedEventRecordsWhatItWaitsFor.sql
  - src/Whizbang.Data.Postgres/Migrations/853_AReceivedEventWaitsForItsPredecessor.sql
  - src/Whizbang.Data.Postgres/Migrations/909_ACompletionRecordsAnEventSentWithoutItsPosition.sql
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SequenceIntegrityPolicyTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DispatcherSequenceIntegrityTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SequenceIntegrityContextTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DispatcherSequenceIntegrityInheritanceTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatch/DispatchOptionsSequenceIntegrityTests.cs
  - tests/Whizbang.Generators.Tests/MessageTypeCatalogGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SequenceIntegritySqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperSequenceHoldTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/SequenceHoldWorkerTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ProcessWideOptionsBindingTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SequenceGapWaitPolicyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedInboxMessageBuilderGapWaitTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopePredecessorWireTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StampPredecessorSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxPredecessorWireSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxGapWaitSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OrderedDeliveryE2ETests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PublishedWithSequenceRecordsWhatWasSentSqlTests.cs
---

# Sequence Integrity

Every event a service stores gets a position in that service's commit order: its **commit
sequence**. The commit-order stamper writes it shortly after the event's transaction commits (see
[commit sequence](../work-coordinator/commit-sequence)). A receiver stores that number as the
event's **origin position**, and every ordering decision downstream (replay order, coalesced
children, archive cuts, digest comparison) relies on it.

The outbox and the stamper run independently. When the outbox publishes an event before the stamper
has reached it, the event leaves without a commit sequence and the receiver stores it with no origin
position. Measured on a deployed environment, 16 to 22 percent of received events arrived that way in
steady state. Each one costs approximate ordering at the receiver (event id order, which follows time,
not the stream), and a wrong order costs a perspective rebuild.

**Sequence integrity** is the per-event choice of whether the outbox waits for the stamp. It is
decided **only at the origin**, the service that stores and publishes the event, and it is separate
from [message priority](message-priority): sequence integrity decides which messages are ready to
publish, and priority orders the ones that are.

## The three modes {#the-three-modes}

| Mode | What the outbox does | Why you would choose it |
|---|---|---|
| `None` | Publishes at once, racing the stamp. | The event's order does not matter to anyone who receives it (a heartbeat, a notification nobody replays), and the lowest publish latency matters more than an origin position. This is how every event was published before sequence integrity existed. |
| `Bounded` | Holds the event until it is stamped or its hold time passes, then publishes it anyway. **The default, holding up to 1 second.** | Almost every event. The stamp normally lands within milliseconds, and the stamper wakes the outbox the moment it does, so the hold costs only as long as stamping takes. The hold time caps the cost when the stamper is slow or stopped: the event is published anyway, without its position, rather than waiting indefinitely. |
| `UntilStamped` | Holds the event until it is stamped, however long that takes, and names the stream's previous published event on the wire, so a receiver [waits for it](#ordered-delivery) when the transport delivers the two out of order. | Events whose position is a correctness requirement at the receiver: a ledger posting, anything a receiver folds in order and cannot afford to rebuild, or whose handlers must run in order across separate deliveries. The cost is that under a bulk import the stamper can fall hours behind, and these events wait with it ([watch the held age](#watching-held-messages)), and that a receiver may hold the event for up to its gap wait. |

Only an event that is published can be held. A command is never held (it has no commit sequence), and
neither is an event that is only stored and never sent.

## Where it is set {#precedence}

{verified: SequenceIntegrityPolicyTests.TheDispatchsSetting_BeatsTheTypeAndTheDefaultAsync, SequenceIntegrityPolicyTests.TheAmbientScope_BeatsTheTypeAndTheDefault_AndTheDispatchBeatsTheScopeAsync, SequenceIntegrityPolicyTests.TheAmbientHoldTime_SitsBetweenTheDispatchsAndTheTypesAsync, SequenceIntegrityPolicyTests.TheTypesAttribute_BeatsTheConfiguredDefaultAsync, SequenceIntegrityPolicyTests.TheConfiguredDefault_AppliesToATypeThatDeclaresNoneAsync, SequenceIntegrityPolicyTests.OutOfTheBox_AnEventIsHeldBoundedForOneSecondAsync, DispatcherSequenceIntegrityTests.Publish_TheConfiguredDefault_TheTypesAttribute_AndTheDispatch_InOrderOfPrecedenceAsync}

The most specific setting wins:

1. **The dispatch**, for an event whose need depends on the call (`DispatchOptions.WithSequenceIntegrity`).
2. **The ambient scope, or the setting inherited from the parent dispatch**, for a whole flow
   ([below](#ambient-scope)).
3. **The event type**, with `[SequenceIntegrity]`.
4. **The configured default**, `Whizbang:Core:SequenceIntegrity`.
5. **Out of the box**: `Bounded`, holding up to 1 second.

The hold time of a `Bounded` hold follows the same order on its own: the dispatch's hold time, else
the scope's, else the one the type's attribute names, else `Whizbang:Core:SequenceHoldTime`. So a dispatch can shorten
the hold of a type that sets `Bounded` without naming the mode again.

### Per dispatch {#per-dispatch}

```csharp{title="Choose sequence integrity for one dispatch" description="A dispatch overrides the type and the configured default" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging","Sequence Integrity"] tests=["DispatchOptionsSequenceIntegrityTests.WithSequenceIntegrity_SetsTheMode_AndTheHoldTimeOnlyWhenGivenAsync","SequenceIntegrityPolicyTests.TheDispatchsSetting_BeatsTheTypeAndTheDefaultAsync"]}
// This one posting must reach the ledger in order, whatever its type says.
await dispatcher.PublishAsync(
    new LedgerPosted(ledgerId),
    new DispatchOptions().WithSequenceIntegrity(SequenceIntegrity.UntilStamped));

// Hold briefly, but no longer than 400 ms.
await dispatcher.PublishAsync(
    new OrderPlaced(orderId),
    new DispatchOptions().WithSequenceIntegrity(SequenceIntegrity.Bounded, TimeSpan.FromMilliseconds(400)));
```

`WithSequenceIntegrity` sits beside `WithPriority`. A negative hold time is refused. A batch call
(`PublishManyAsync`) applies the setting to every event in the batch.

### On the event type {#on-the-event-type}

```csharp{title="Choose sequence integrity on the event type" description="The attribute, with an optional hold time in milliseconds" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging","Sequence Integrity"] tests=["SequenceIntegrityPolicyTests.TheTypesAttribute_BeatsTheConfiguredDefaultAsync","MessageTypeCatalogGeneratorTests.Generator_StampsSequenceIntegrityOnEntriesAsync"]}
[SequenceIntegrity(SequenceIntegrity.UntilStamped)]
public record LedgerPosted([property: StreamId] Guid LedgerId) : IEvent;

[SequenceIntegrity(SequenceIntegrity.None)]
public record HeartbeatRecorded([property: StreamId] Guid MonitorId) : IEvent;

// Bounded, holding up to 2.5 seconds instead of the configured hold time.
[SequenceIntegrity(SequenceIntegrity.Bounded, 2500)]
public record ShipmentDispatched([property: StreamId] Guid ShipmentId) : IEvent;
```

The attribute is read at compile time into the message type catalog, so there is no reflection at
run time. It is inherited: a type derived from `LedgerPosted` holds until stamped too. The second
argument is the hold time in milliseconds; zero or less (the default) takes the configured hold time.

### The configured default {#the-configured-default}

```json{title="Configure the default sequence integrity" description="The service-wide default and hold time" category="Configuration" difficulty="BEGINNER" tags=["Messaging","Sequence Integrity","Configuration"] tests=["SequenceIntegrityPolicyTests.TheConfiguredDefault_AppliesToATypeThatDeclaresNoneAsync","SequenceIntegrityPolicyTests.OutOfTheBox_AnEventIsHeldBoundedForOneSecondAsync"]}
{
  "Whizbang": {
    "Core": {
      "SequenceIntegrity": "Bounded",
      "SequenceHoldTime": "00:00:01"
    }
  }
}
```

Or `Whizbang__Core__SequenceIntegrity` and `Whizbang__Core__SequenceHoldTime` as environment
variables. Both are in the [configuration reference](../../operations/configuration/configuration-reference#whizbangcoreoptions).
Setting the default to `None` restores the behavior from before sequence integrity, for every type
that does not ask for more.

### For a whole flow: the ambient scope and inheritance {#ambient-scope}

{verified: SequenceIntegrityContextTests.Enter_SetsTheModeAndHoldTime_AndDisposingClearsThemAsync, SequenceIntegrityContextTests.NestedScope_ReplacesTheOuterOne_AndDisposingRestoresItAsync, SequenceIntegrityContextTests.NestedScope_WithNoHoldTime_KeepsTheOuterHoldTimeAsync, SequenceIntegrityContextTests.TheScope_FlowsIntoWorkItStartsAsync, DispatcherSequenceIntegrityInheritanceTests.Publish_InsideTheScope_TakesTheScopesSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Publish_AfterANestedScopeIsDisposed_TakesTheOuterOneAsync, DispatcherSequenceIntegrityInheritanceTests.Publish_ItsOwnSetting_BeatsTheScopeAsync}

A per-dispatch setting covers one call, and an attribute covers every use of a type. Neither says
"this one flow is live": the same event type can be raised by an interactive request, where it must go
out at once, and by a bulk import, where the hold is right. Sequence integrity follows the same
pattern as [message priority](message-priority#hooks) for this, in two pieces.

**The ambient scope.** `SequenceIntegrityContext.Enter` sets a mode, and optionally a hold time, for
every dispatch inside the scope that does not set one itself. It is the counterpart of
`PriorityContext.Enter`: it flows with the async context into the work a handler starts, and disposing
it restores what was there before, so a nested scope replaces the outer one only until it ends.

```csharp{title="Set sequence integrity for a whole flow" description="Every dispatch inside the scope that names no setting itself takes the scope's" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging","Sequence Integrity"] tests=["DispatcherSequenceIntegrityInheritanceTests.Publish_InsideTheScope_TakesTheScopesSettingAsync","DispatcherSequenceIntegrityInheritanceTests.Publish_AfterANestedScopeIsDisposed_TakesTheOuterOneAsync","DispatcherSequenceIntegrityInheritanceTests.Publish_ItsOwnSetting_BeatsTheScopeAsync","SequenceIntegrityContextTests.NestedScope_WithNoHoldTime_KeepsTheOuterHoldTimeAsync"]}
// An interactive request: publish what this flow produces at once.
using (SequenceIntegrityContext.Enter(SequenceIntegrity.None)) {
    await dispatcher.SendAsync(new CreateItem(itemId));

    // A dispatch's own setting still wins over the scope.
    await dispatcher.PublishAsync(
        new LedgerPosted(ledgerId),
        new DispatchOptions().WithSequenceIntegrity(SequenceIntegrity.UntilStamped));
}

// A bounded hold with its own deadline. A nested scope that names no hold time keeps this one.
using (SequenceIntegrityContext.Enter(SequenceIntegrity.Bounded, TimeSpan.FromMilliseconds(250))) {
    await dispatcher.PublishManyAsync(importedEvents);
}
```

A negative hold time is refused. A scope that names no hold time takes the enclosing scope's, else
the type's or the configured one: the hold time comes from the most specific level that names one.

**Inheritance.** What a receptor produces inherits its parent dispatch's setting when the parent's
was **explicit**: set on the parent's `DispatchOptions`, or by an ambient scope around it. This covers
an event the receptor returns, a further event that event's own receptor cascades (a chain of any
length), and anything the receptor dispatches while it handles the parent. A priority declared on a
parent passes to its children the same way. The dispatcher runs the parent's handling inside a scope
carrying the parent's explicit setting, so inheritance is the ambient scope again, not a second
mechanism.

{verified: DispatcherSequenceIntegrityInheritanceTests.Cascade_InheritsItsParentsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_InheritsItsParentsHoldTimeAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_AChainOfTwo_InheritsTheRootsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_InheritsTheAmbientScopeAsync, DispatcherSequenceIntegrityInheritanceTests.ADispatchMadeWhileHandling_InheritsTheParentsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.ADispatchMadeWhileHandling_ItsOwnSettingWinsOverTheParentsAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_FromALocalInvoke_InheritsItsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_FromALocalInvokeWithReceipt_InheritsItsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_FromABatch_InheritsTheBatchsExplicitSettingAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_WithNothingExplicit_TakesTheTypesAttributeAndTheDefaultAsync, DispatcherSequenceIntegrityInheritanceTests.Cascade_OnceTheParentsDispatchReturns_NoLongerInheritsAsync, DispatcherSequenceIntegrityInheritanceTests.ACommand_IsNeverHeld_InsideAScopeOrUnderAnExplicitSettingAsync}

```csharp{title="A cascade inherits its parent's explicit setting" description="The command is never held, but the event its receptor returns, and that event's own cascades, take the command's setting" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging","Sequence Integrity","Cascade"] tests=["DispatcherSequenceIntegrityInheritanceTests.Cascade_InheritsItsParentsExplicitSettingAsync","DispatcherSequenceIntegrityInheritanceTests.Cascade_AChainOfTwo_InheritsTheRootsExplicitSettingAsync","DispatcherSequenceIntegrityInheritanceTests.ADispatchMadeWhileHandling_ItsOwnSettingWinsOverTheParentsAsync","DispatcherSequenceIntegrityInheritanceTests.Cascade_WithNothingExplicit_TakesTheTypesAttributeAndTheDefaultAsync"]}
public class CreateItemReceptor : IReceptor<CreateItem, ItemInitialized> {
    public ValueTask<ItemInitialized> HandleAsync(CreateItem command, CancellationToken ct = default) =>
        ValueTask.FromResult(new ItemInitialized(command.ItemId));
}

// The interactive path: ItemInitialized, and whatever its own receptors cascade, go out at once.
await dispatcher.SendAsync(
    new CreateItem(itemId),
    new DispatchOptions().WithSequenceIntegrity(SequenceIntegrity.None));

// The bulk path sets nothing, so ItemInitialized keeps its type's setting or the configured default.
await dispatcher.SendAsync(new CreateItem(itemId));
```

The rules, which match priority's:

- **Only an explicit setting is inherited.** When the parent set nothing, its children resolve exactly
  as before: their own type's attribute, then configuration, then `Bounded`.
- **A child's own setting wins.** A receptor that dispatches with its own `WithSequenceIntegrity`
  overrides what it inherited, and that setting is in turn what its own cascades inherit.
- **A command is still never held.** It passes the setting on to what its receptor produces; it
  carries no commit sequence to wait for itself.
- **Inheritance covers the parent's handling only.** Once the parent's dispatch returns, the next
  dispatch starts from nothing again.
- **It stays in this service.** The setting is decided at the origin and is not written onto the
  wire, so a message handled by another service's inbox (or by this service's inbox after transport)
  starts from that service's own rules. Priority, which consumers also order by, is the one carried
  across. Set the scope or the options in the service that publishes the events that need it.

## How the hold works {#how-the-hold-works}

{verified: SequenceIntegritySqlTests.Store_WritesEachModesHoldOntoAnEventsRow_AndNeverOntoACommandsAsync, SequenceIntegritySqlTests.Fetch_AnUnstampedEventWithNoHold_IsPublishedAtOnceAsync, SequenceIntegritySqlTests.Fetch_AnUnstampedEventWithinItsHold_IsHeld_AndPublishedOnceStampedAsync, SequenceIntegritySqlTests.Fetch_ABoundedHoldThatRanOut_IsPublishedUnstampedAsync, SequenceIntegritySqlTests.Fetch_AHoldWithNoStoredEvent_HoldsNothingAsync, SequenceIntegritySqlTests.Continue_StopsAStreamAtItsHeldEvent_AsTheFetchDoesAsync}

The dispatcher decides the hold when it writes the event to the outbox, and the row carries it as
`wh_outbox.sequence_hold_until`: empty for no hold, `infinity` for a hold until stamped, and
otherwise the instant a bounded hold runs out, taken from the database's clock when the row is
stored.

The outbox drain fetches a stream's rows with the event store row each one already joins. An event is
**held** while its hold has not run out and its event store row has no commit sequence. The fetch
returns the stream's rows up to its first held event and stops there; the held rows stay leased to
the instance and come back with the next offer. A row with no event store row is never held, because
nothing would ever stamp it.

The test costs nothing extra: the fetch already reads the event store row by its key to carry the
commit sequence onto the wire, and the cut is a window over the rows it returns. No new index and no
new scan was added to the drain.

### A held event holds its stream {#a-held-event-holds-its-stream}

{verified: SequenceIntegritySqlTests.Fetch_ARowBehindAHeldEvent_IsHeldWhateverItsOwnSettingAsync}

Every row after a held event in the same stream waits with it, **whatever its own mode**: an event
set to `None` and a command alike. A receiver must never see a stream out of order, and publishing a
later event ahead of a held one would do exactly that. Other streams are not affected.

### Released by the stamp {#released-by-the-stamp}

{verified: SequenceIntegritySqlTests.Stamp_AStreamWithPendingOutboxRows_RingsItsOutboxOwnerAsync, SequenceIntegritySqlTests.Stamp_AStreamWithNoPendingOutboxRows_DoesNotRingTheOutboxAsync}

The stamper already rings the perspective doorbell of each stream it stamps. It now also rings the
**outbox** doorbell of each stamped stream that still has pending outbox rows, which wakes the
instance holding them. A held event therefore goes out as soon as its stamp lands, not when its hold
runs out: a `Bounded` hold's deadline is the fallback for a stamper that is slow or stopped, not the
normal path. The probe is one index lookup per stamped stream.

#### What the flag records {#what-the-flag-records}

{verified: PublishedWithSequenceRecordsWhatWasSentSqlTests.Complete_AnEventTheStampMarkedAfterTheDrainFetchedIt_IsRecordedAsSentWithoutItsPositionAsync, PublishedWithSequenceRecordsWhatWasSentSqlTests.Complete_AnEventSentWithoutItsPosition_ThatNoStampMarked_IsNotWrittenAsync, PublishedWithSequenceRecordsWhatWasSentSqlTests.Complete_ThatMarksNoRow_StillRecordsWhatWasSentWithoutItsPositionAsync, PublishedWithSequenceRecordsWhatWasSentSqlTests.ThePreviousReleasesForms_StillCompleteTheRows_AndLeaveTheFlagAsync, PublishedWithSequenceRecordsWhatWasSentSqlTests.Coordinator_CompletesTheRows_AndRecordsTheEventsSentWithoutTheirPositionAsync, OutboxDrainWorkerGapTests.OutboxDrainWorker_CompletesEachRow_SayingWhetherItLeftWithoutItsPositionAsync}

`wh_event_store.published_with_sequence` says whether an event left carrying its commit sequence, and the stamp of the
stream's next event continues the published chain from it. The stamper sets it when it stamps an event whose outbox row
is still waiting, because such a row normally goes out after the stamp, with its sequence. The outbox drain, though,
reads the sequence when it fetches the row. A stamp that landed after that fetch and before the completion marked an
event that had already been built without its sequence, so a consumer held no position for an event its origin called
positioned ([#2825](https://github.com/whizbang-lib/whizbang/issues/2825)).

So the drain now reports, with each completion, whether the message left without its sequence (an event written here
that was not stamped when fetched; a received event carries its origin's position instead). The completion statement,
the one that already removes the outbox rows (`wh_complete_outbox_published_as_sent`, migration 909), unmarks each such
event the stamp had marked. It is recorded even when the completion marks no row (fenced to another owner, or completed
by an earlier flush): the message left all the same. A stamp that already recorded the raced event as the next event's
predecessor keeps that record; later stamps of the stream continue from the corrected flag.

**Cost.** No new statement and no round trip. One primary-key probe of the event store per event sent without its
position, and a write only on an event the stamp marked in that window. Events sent with their position are never
named, so they are never read.

**Custom implementations.** `IOutboxCompletionChannel.EnqueueAsync(id, sentWithoutPosition, cancellationToken)` and
`IWorkCoordinator.CompleteOutboxPublishedAsync(ids, epochs, sentWithoutPosition, debugMode, cancellationToken)` default
to the existing overloads, so a custom channel or coordinator keeps working and simply does not record it.

**Rolling deploys.** An instance of the previous release completes through the earlier functions, which are left as
they were, and leaves the flag as the stamp wrote it.

## Ordered delivery at the receiver {#ordered-delivery}

{verified: StampPredecessorSqlTests.Stamp_EachEventRecordsTheStreamsPreviousPublishedEvent_InOneBatchAsync, StampPredecessorSqlTests.Stamp_AnEventThatIsNotPublished_IsPassedOver_InTheBatchAndAcrossBatchesAsync, StampPredecessorSqlTests.Stamp_AnEventPublishedBeforeItsStamp_IsNotAPredecessorAsync, OutboxPredecessorWireSqlTests.Fetch_AnEventHeldUntilStamped_CarriesItsRecordedPredecessorAsync, OutboxPredecessorWireSqlTests.Fetch_AnEventOfTheNormalFlow_CarriesNoPredecessorAsync, InboxGapWaitSqlTests.Reordered_TheEventWaits_UntilItsPredecessorArrives_ThenBothAreStoredInTheOriginsOrderAsync, OrderedDeliveryE2ETests.InOrder_ThenReordered_TheConsumerStoresEachStreamInTheProducersOrderAsync}

Holding an event until it is stamped gives it a position, and the outbox publishes a stream in order. Neither stops a
**transport** from delivering two separate messages out of order: a broker can redeliver, a consumer can scale out,
and a later event of a stream can reach the receiver first. In the normal flow that is fine. The receiver stores the
late event after the ones that arrived before it, a replay folds the origin's order, and the late event triggers a
[rewind](../perspectives/rewind#detection) that corrects the read model. The scheduled
[re-sequence](../../operations/infrastructure/resequencing-received-streams#on-a-schedule) then stores the stream in
that order too.

For an `UntilStamped` event that is not enough when its handlers must also run in order. So such an event carries one
more thing: its stream's **previous published event**.

1. **The producer records it with the stamp.** When the commit-order stamper stamps an event, it also records the
   commit sequence and type of the stream's previous event that went out carrying its own sequence (written here, and
   still waiting in the outbox for a destination). An event that raced its stamp went out with no position and an event
   that is only stored never reaches a receiver, so neither is a predecessor. This rides on the update the stamper
   already makes: no extra write.
2. **The wire carries it beside the event's position**, as `pseq` (the predecessor's commit sequence) and `ptyp` (its
   type). Only an `UntilStamped` event written by this service carries them. `None` and `Bounded` events put nothing new
   on the wire.
3. **The receiver waits only for what it consumes.** On receive, the consumer asks its
   [consumer registry](../../extending/internals/receptor-registry-query#what-a-service-consumes) whether it consumes the
   predecessor's type. If not, the predecessor never arrives here, and the event is stored at once. If it does, the inbox
   row records the predecessor and the longest wait.
4. **The wait is bounded.** The step that copies received events into the event store holds the row, unstored and
   undispatched, until an event of the same origin at the predecessor's position is stored, or the gap wait runs out,
   whichever comes first. The rows of the stream behind it wait with it, so the stream is stored in order. At the bound
   the event proceeds, and when the predecessor arrives later the normal rewind corrects the read model. A lost,
   at-most-once or filtered predecessor never stalls a stream.

```csharp{title="Give an order-critical type its own gap wait" description="The receiver holds an event of this type for at most 5 seconds for its missing predecessor" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging","Sequence Integrity","Ordering"] tests=["MessageTypeCatalogGeneratorTests.Generator_StampsTheGapWaitOnEntriesAsync","SequenceGapWaitPolicyTests.TheEventTypesOwnGapWait_WinsOverTheConfiguredOneAsync"]}
[SequenceIntegrity(SequenceIntegrity.UntilStamped, GapWaitMilliseconds = 5000)]
public record LedgerPosted([property: StreamId] Guid LedgerId) : IEvent;
```

The gap wait comes from the event type's own `GapWaitMilliseconds`, read from the receiver's catalog, else
`Whizbang:Core:SequenceGapWait` (default 30 seconds; zero or less turns the wait off). It counts from the event's
arrival, on the claim's clock.

{verified: SequenceGapWaitPolicyTests.OutOfTheBox_AnEventWaitsThirtySecondsForAConsumedPredecessorAsync, SequenceGapWaitPolicyTests.APredecessorOfATypeThisServiceDoesNotConsume_IsNotWaitedForAsync, SequenceGapWaitPolicyTests.NoPredecessor_IsTheNormalFlowAsync, OrderedDeliveryE2ETests.APredecessorOfATypeTheConsumerDoesNotConsume_HoldsNothingAsync, OrderedDeliveryE2ETests.APredecessorThatNeverArrives_ProceedsAtTheBound_AndTheRewindCorrectsTheReadModelAsync, OrderedDeliveryE2ETests.MixedModesOnOneStream_OnlyTheOrderCriticalEventWaits_ForThePublishedEventBeforeItAsync, OrderedDeliveryE2ETests.ARollingDeploy_WhereTheProducerSendsNoPredecessor_IsTheNormalFlowAsync}

**Mixed modes on one stream.** The predecessor is the previous *published* event whatever its own mode: an
`UntilStamped` event behind a `Bounded` one waits for the `Bounded` one. A `None` event that raced its stamp went out
without a position, so the stamper passes over it and names the published event before it instead.

**A rolling deploy.** A producer that predates the field sends no predecessor, and a receiver treats a missing field as
the normal flow. A receiver that predates it ignores the field. Either side can be upgraded first.

**What an operator sees.** A row waiting for its own predecessor shows `MessageFailureReason.AwaitingPredecessor` (32)
on `wh_inbox_state`, with an error naming the predecessor's position and when the wait ends; the rows behind it show
[`AwaitingStreamHead`](../work-coordinator/claim-loop#a-row-waiting-for-its-stream-head). The wait is charged no attempt,
and both states clear when the row is stored.

**Cost.** The stamper reads one primary-key probe of the outbox per stamped event and one probe of the stream index per
stamped stream, and writes nothing more than the rows it already stamps. The drain reads the values from the
event-store row its fetch already joins. On the receiver, a row that records no predecessor reads nothing new; a
waiting row reads one index probe per claim until it is stored.

## Watching held messages {#watching-held-messages}

{verified: SequenceHoldWorkerTests.OnItsInterval_ReadsThisInstancesOldestHold_AndPublishesItsAgeAsync, SequenceHoldWorkerTests.AHoldOlderThanTheWarningAge_IsLoggedAsAWarningAsync, SequenceHoldWorkerTests.NothingHeld_ReadsZero_AndAFailedReading_ReportsNothingAsync, SequenceIntegritySqlTests.OldestHeld_IsTheArrivalOfTheOldestEventThisInstanceHoldsForItsStampAsync, SequenceIntegritySqlTests.OldestHeld_StopsAtItsBoundAsync}

Each instance measures how long the oldest outbox event it holds for its stamp has waited:

| Instrument | Meter | Unit | Meaning |
|---|---|---|---|
| `whizbang.outbox.sequence_hold.oldest_age_seconds` | `Whizbang.SequenceIntegrity` | `s` | Age of the oldest event this instance holds for its stamp; `0` when it holds none; no value when the reading failed |

Past `Whizbang:Core:SequenceHoldWarningAge` (default 1 minute) the instance logs a warning. A
healthy service reads near zero: `Bounded` events wait milliseconds and the stamp releases them. A
rising value means the stamper is behind or not running, and `UntilStamped` events, and every stream
they hold, are waiting for it.

The reading is taken every `Whizbang:Core:SequenceHoldSampleInterval` (default 15 seconds; zero
turns it off). It walks only the instance's own pending rows, in arrival order through the index the
claim already uses, and stops after 1,000 rows, so it costs the same whatever the outbox holds. The
first held row in that order is the oldest one.

## Configuration {#configuration}

| Key | Type | Default | Meaning |
|---|---|---|---|
| `Whizbang:Core:SequenceIntegrity` | `None`, `Bounded`, `UntilStamped` | `Bounded` | The mode of an event whose type and dispatch set none |
| `Whizbang:Core:SequenceHoldTime` | `TimeSpan` | `00:00:01` | The longest a `Bounded` event is held when nothing more specific names a hold time |
| `Whizbang:Core:SequenceHoldWarningAge` | `TimeSpan` | `00:01:00` | The held age past which the instance logs a warning |
| `Whizbang:Core:SequenceHoldSampleInterval` | `TimeSpan` | `00:00:15` | How often each instance measures the held age; zero or less turns it off |
| `Whizbang:Core:SequenceGapWait` | `TimeSpan` | `00:00:30` | The longest a received `UntilStamped` event waits for its missing predecessor when its type names no gap wait; zero or less turns the wait off |

## What it does not do {#what-it-does-not-do}

- **It does not position events published without a stamp.** An event set to `None`, a `Bounded`
  hold that ran out, and history published before sequence integrity existed still arrive without an
  origin position. The receiver places such an event among its origin's events by its id, which is only
  an estimate (events of one millisecond carry ids in no particular order), and a perspective that applied
  later events of the origin first is rewound whenever the replay places the late event before them
  ([detection](../perspectives/rewind#detection)). The true position is filled in afterwards through the
  integrity engine's request and answer exchange, and a perspective whose replay order that changes is
  rewound again ([filling missing origin positions](../../resilience/stream-integrity#filling-missing-origin-positions)).
  Until then a perspective can hold a fold in the estimated order: an event whose order matters to a read
  model (a stream's creating event, say) is better published with `Bounded` or `UntilStamped`.
- **It is not decided at the receiver.** A receiver cannot ask an origin to wait; the origin knows
  what its events need. The receiver decides only whether to wait for a predecessor it consumes, and for how long.
- **It does not wait for an unpositioned predecessor.** A predecessor is matched by its origin position, so an event
  published without one is passed over, and the bound covers a predecessor that never comes.
- **It is not inherited across services.** A [scope or a parent's setting](#ambient-scope) passes to
  what the handling produces in the same service, never to a message after it crosses the transport.

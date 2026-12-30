---
title: Stream version ordering
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Fundamentals
order: 1
description: >-
  A stream's version is its position, and an id is never one. The event store numbers a stored batch in the order its
  events were emitted and a received stream in its origin's order (origin stream version, and the commit sequence where
  an event carries no version), and every read, claim and worker hands a stream on by the position each event or message
  carries.
tags: 'event-store, stream-order, versions, emission-order, receive-order, dispatch-order, StreamOrder, uuidv7, origin-stream-version, precedence, StreamOrderRule, event-categories'
codeReferences:
  - src/Whizbang.Core/Messaging/StreamOrder.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Workers/SlidingWindowOutboxBatchStrategy.cs
  - src/Whizbang.Core/Workers/CoalescingOutboxBatchStrategy.cs
  - src/Whizbang.Core/Workers/SlidingWindowInboxBatchStrategy.cs
  - src/Whizbang.Data.Postgres/Migrations/573_StreamsAreVersionedInEmissionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/574_ReceivedStreamsAreVersionedInReceiveOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/575_StreamReadsFollowStreamOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/576_LiveReadsCarryTheirStreamOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/578_StoredPerspectiveWorkJudgesLatenessByStreamOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/579_TheOutboxDrainsInEmissionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/897_AScheduledMessageDoesNotHoldItsStream.sql
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
  - src/Whizbang.Data.Postgres/Migrations/912_EveryEventGoesOutWithItsOriginStreamVersion.sql
  - src/Whizbang.Data.Postgres/Migrations/913_AReceivedEventIsPlacedByItsOriginStreamVersion.sql
  - src/Whizbang.Data.Postgres/Migrations/922_QueuedPerspectiveWorkCarriesItsStreamVersion.sql
  - src/Whizbang.Data.Postgres/Migrations/923_APerspectiveClaimFollowsItsStreamsVersions.sql
  - src/Whizbang.Core/Perspectives/StreamOrderRule.cs
  - src/Whizbang.Data.Postgres/Migrations/1201_AReceivedStreamIsStoredInItsOriginsVersionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1800_TheInboxDrainDispatchesAStreamOnlyAsAPrefix.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EmissionOrderVersioningSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveOrderVersioningSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FetchInboxBatchStreamOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDrainPrefixSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StreamOrderNeverByIdGuardTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamOrderTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/StreamOrderSourceGuardTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SlidingWindowOutboxBatchStrategyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/CoalescingOutboxBatchStrategyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SlidingWindowInboxBatchStrategyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDrainWorkerGapTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveWorkerOrderingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReconcileRewindDeclarationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxEmissionOrderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RecoveredWorkReentrySqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerStreamRunTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperOutboxStreamContinuationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduledRowStreamOrderSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperScheduledRowStreamOrderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveOriginVersionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxOriginVersionSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderOriginVersionTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeOriginVersionWireTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveClaimStreamOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveWorkStreamVersionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/QueuedPerspectiveWorkCarriesItsStreamVersionGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventCategoryMatrix/SequencingByEventCategoryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderVersionFirstTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/OriginVersionBeforeSequenceGuardTests.cs
---

# Stream version ordering

A stream's **version** is its position: the order its events were written in, which is the order a replay folds them
in. An event or message **id** is time-ordered and never a position
([#2551](https://github.com/whizbang-lib/whizbang/issues/2551)). An id derived inside a handling
([#2520](https://github.com/whizbang-lib/whizbang/issues/2520), [#2543](https://github.com/whizbang-lib/whizbang/issues/2543))
sorts at its cause, so the event a cause's local receptor emits can sort ahead of the cause itself. A store that
numbered a stream by id would then give the effect the lower version.

So every layer orders a stream by a position, and only by a position:

```mermaid{caption="Where each position comes from and who follows it: the producer's batch order versions an emitted stream, the origin's order versions a received one, and the reads hand each event or message on with its position." tests=["EmissionOrderVersioningSqlTests.Store_ACauseAndItsDerivedEffectInOneBatch_TheCauseTakesTheLowerVersionAsync", "ReceiveOrderVersioningSqlTests.OverManyArrangements_TheStoredOrderIsTheReplaysOrder_SoTheTwoDefinitionsCannotDriftAsync", "FetchInboxBatchStreamOrderSqlTests.AStreamsEventsAndCommands_EachKindKeepsItsOrder_InTheArrivalSlotsItHoldsAsync", "FetchInboxBatchStreamOrderSqlTests.GetStreamEvents_CarriesEachEventsVersion_InStreamOrderAsync"]}
flowchart LR
    P[Producer batch<br/>emission order] -->|position in the batch| V[(wh_event_store.version)]
    O[Received events<br/>origin order, arrival slots] -->|receive order| V
    V -->|stream_position| I[Inbox drain<br/>InboxBatchRow.StreamPosition]
    A[Commands<br/>wh_inbox.arrival_position] -->|stream_position| I
    V -->|out_version| W[Perspective drain<br/>LocalStreamVersion]
    P -->|wh_outbox.emission_position| D[Outbox drain<br/>OutboxBatchRow.StreamPosition]
    D --> S
    I --> S[StreamOrder.InStreamOrder]
    W --> S
```

| Where | Position it orders by | Section |
|---|---|---|
| Storing a batch the producer wrote | The event's place in the batch | [Emission order](#emission-order) |
| Storing a received stream | The origin's stream version, and its commit sequence where an event carries no version, dealt into arrival slots | [Receive order](#receive-order), [the precedence](#the-precedence) |
| Claiming a stream's perspective work | The stream version each queued row carries | [Claiming perspective work](#claiming-perspective-work) |
| The perspective reads | The stored version | [Reads](#reads) |
| The inbox and outbox fetches, and the workers | The position each row or envelope carries | [Dispatch order](#dispatch-order) |

## Emission order {#emission-order}
{verified: EmissionOrderVersioningSqlTests.Store_ACauseAndItsDerivedEffectInOneBatch_TheCauseTakesTheLowerVersionAsync, EmissionOrderVersioningSqlTests.CommitHandlerResult_ACauseAndItsDerivedEffect_TheCauseTakesTheLowerVersionAsync, EmissionOrderVersioningSqlTests.EmitChain_EventsListedAgainstTheirIdOrder_AreVersionedInTheOrderListedAsync, EmissionOrderVersioningSqlTests.EmitChain_AnIdListedTwice_KeepsItsFirstPositionAsync, SlidingWindowOutboxBatchStrategyTests.AppendAsync_SameStream_SingleBatchKeepsTheOrderAppendedAsync, CoalescingOutboxBatchStrategyTests.WithinAFlush_MessagesAreGroupedByStream_EachInTheOrderAppendedAsync, StreamSealingSqlTests.OutboxBatch_EventsAfterATerminalEvent_AreDeadLettered_AndTheOnesBeforeItAreStoredAsync}

A batch of events stored together is versioned **in the order the producer emitted them**: each event's position in
the batch it is stored in (migration 573).

- **The producer keeps the batch in emission order.** Each outbox strategy flushes a stream's messages in the order
  they were appended, and none sorts them by id. The outbox follows emission order end to end: what is stored, and what
  is published, is the order the stream was written in ([the outbox drain](#outbox-dispatch-order)).
- **The store numbers by position.** `store_outbox_messages` takes each element's position in the array it is handed
  (`WITH ORDINALITY`) once, at its entry, and `_emit_event_store_chain` numbers each stream by that position. An id
  listed twice keeps its first position. `commit_handler_result` stores through `store_outbox_messages`, so a
  handler's commit is versioned the same way.
- **The refusals judge by position too.** "After the first terminal event" (a [sealed stream](../events/stream-end-of-life#a-sealed-stream-refuses-appends)),
  "the first event decides the stream's kind" (a mixed stream), and the order an archived stream's refusals are
  reported in, are all read by position, not by id.

**Why no position field is added.** The array the producer stores already holds the order. A field beside it would be
a second source that could disagree with it, and the order only has to live for the one call that stores the batch.
Nothing is added to the wire or to `wh_outbox`.

**Cost.** The same rows are read. The store adds one in-memory sort of the arrays it already holds, and only when it
inserted more than one event.

## Receive order {#receive-order}
{verified: ReceiveOrderVersioningSqlTests.OneClaim_AnOriginsEvents_AreVersionedByTheOriginsSequence_NotByIdAsync, ReceiveOrderVersioningSqlTests.AnUnpositionedEvent_TakesTheReplaysPlace_AmongItsOriginsPositionedEventsAsync, ReceiveOrderVersioningSqlTests.TwoOrigins_KeepTheirArrivalSlots_EachDealtInItsOwnOrderAsync, ReceiveOrderVersioningSqlTests.AnOriginsEarlierEvent_HeldElsewhere_HoldsBackTheLaterOne_WhateverTheIdsAsync, ReceiveOrderVersioningSqlTests.ALaterArrivalHeldElsewhere_DoesNotHoldBackAnEarlierArrivalOfAnotherOriginAsync, ReceiveOrderVersioningSqlTests.OverManyArrangements_TheStoredOrderIsTheReplaysOrder_SoTheTwoDefinitionsCannotDriftAsync}

A stream a service receives from other services is versioned **in its origin's order** (migration 574), the same order
a replay folds a received stream in, so the store and the replay agree:

1. **Each origin's events in the origin's order:** by the positions each event carries from the service that wrote it,
   in [the precedence](#the-precedence) of the stream order rule in force. Under rule 2 that is the origin stream
   version for two events that both carry one, and the commit sequence where either lacks a version (migration 1201).
   Under rule 1, the rule of every earlier release, it is the commit sequence first.
2. **Between origins, by arrival:** each origin's events are dealt into the arrival slots that origin holds in the
   batch, so one origin never jumps another's earlier arrival. This is the same under both rules.
3. **An event that lacks the position the rule reads first** (received before versions traveled, published before its
   stamp, a fan-out child, or a redelivery that lost it) goes before the first of its origin's events that it precedes
   by the next position both carry, and by id only when no position can compare them. See
   [the precedence](#the-precedence).

**The hold-back uses the same order.** A claim that does not hold an earlier event of the stream
([received streams keep the producer's order](../events/event-store#received-stream-order)) compares that head with its
rows by the strict total key (arrival, origin, origin position, id), so two claims never wait for each other, and a row
that waits holds back every row after it in receive order, whatever the ids.

**A straggler is found by the same order.** An event stored below a perspective cursor flags that cursor for a rewind.
Between two positioned events it is judged against the origin's latest event at or below the cursor's version, by
origin position, never by id. When either event has no origin position, it is judged against every applied event of
the origin by the replay's own rule (#2788, migrations 901 and 903), read from the cursor's
[origin marks](../perspectives/rewind#origin-marks) ([rewind detection](../perspectives/rewind#detection)). Under rule 2,
with every applied event of the origin versioned, a versioned newcomer is late exactly when an applied version is after
its own, whatever the commit sequences say (migration 1201).
{verified: ReconcileRewindDeclarationSqlTests.InboxEmitChain_LateEventBelowCursor_DeclaresRewindOnTheCursorAsync, ReconcileRewindDeclarationSqlTests.InboxEmitChain_EventAboveCursor_DoesNotDeclareRewindAsync, UnpositionedStragglerDeclarationSqlTests.UnpositionedLateEvent_WhoseIdSortsBetweenTheAppliedEvents_DeclaresTheRewindAsync, CursorOriginMarksSqlTests.TheMarks_DeclareExactlyWhenTheReplayNeedsIt_AndAs898sWalkDoesAsync, CursorOriginMarksSqlTests.UnderRuleTwo_AnUpdateArrivingAfterItsCreatingEvent_IsNoStraggler_ThoughItsSequenceIsLowerAsync, CursorOriginMarksSqlTests.UnderRuleTwo_TheMarks_DeclareWhenTheReplayNeedsIt_AndExactlyThatWhenEveryEventIsVersionedAsync}

**One definition, tested against the other.** A test stores many arrangements of origins, positions and arrivals, and
fails when the stored order differs from the order the replay (`ReplayEventOrder`) folds the same events in. A second
does the same under each rule, over streams whose commit sequences run against their versions.
{verified: ReceiveOrderVersioningSqlTests.OverManyArrangements_TheStoredOrderIsTheReplaysOrder_SoTheTwoDefinitionsCannotDriftAsync, ReceiveOrderVersioningSqlTests.OverManyArrangementsWithRetroactiveStamps_TheStoredOrderIsTheReplaysOrder_UnderEachRuleAsync, ReceiveOrderVersioningSqlTests.OneClaim_ACreatingEventStampedAfterItsUpdate_IsStoredFirst_OnceRuleTwoIsInForceAsync}

## The precedence {#the-precedence}
{verified: ReplayEventOrderOriginVersionTests.Order_EventsPublishedBeforeTheirStamp_ArePlacedByTheirOriginVersion_NoIdInvolvedAsync, ReplayEventOrderOriginVersionTests.Order_AnEventPublishedAheadOfItsStreamsEarlierEvents_TakesItsPlaceAmongThemByVersionAsync, ReplayEventOrderOriginVersionTests.Order_WhenPositionsDisagreeWithIds_PositionsWinAsync, ReplayEventOrderOriginVersionTests.Order_AnOlderProducersEventWithoutAVersion_StillOrdersByIdAsync, ReplayEventOrderOriginVersionTests.Order_UnpositionedEventsBeforeTheSamePositionedEvent_PutThoseWithoutAVersionFirst_ThenByVersionAsync, ReplayEventOrderOriginVersionTests.Order_AnotherOriginsVersions_NeverPlaceThisOriginsEventsAsync, ReplayEventOrderOriginVersionTests.Order_OverManyRandomBatches_EqualsTheRuleAsWrittenAsync, ReceiveOriginVersionSqlTests.OneClaim_UnstampedEventsOfACascade_AreVersionedByTheirOriginVersion_NotByIdAsync, ReceiveOriginVersionSqlTests.OneClaim_AnUnstampedEvent_TakesItsPlaceAmongStampedOnesByVersionAsync, ReceiveOriginVersionSqlTests.AnUnstampedCascadeArrivingInItsOriginsOrder_DeclaresNoRewind_WhateverItsIdsAsync, ReceiveOriginVersionSqlTests.AnEventArrivingAfterALaterVersionWasApplied_DeclaresTheRewindAsync, EnvelopeOriginVersionWireTests.AnEventPublishedBeforeItsStamp_CarriesItsOriginVersion_ThroughEveryShapeAsync, EnvelopeOriginVersionWireTests.AnOlderProducer_WithoutTheVersion_IsReceivedWithNoneAsync, OutboxOriginVersionSqlTests.Fetch_AnEventWrittenHere_ReturnsItsStreamVersion_StampedOrNotAsync, OutboxOriginVersionSqlTests.Fetch_AReceivedEventForwardedFromHere_ReturnsItsOriginsVersion_NotThisStoresAsync}

An event id is identity: unique, repeatable on a retry (a retried handling derives the same ids, so the store turns the
repeat into a no-op), and shaped as a version 7 id so the store's indexes keep their locality. It is never a stream
position. Ids derived inside a cascade keep the root's millisecond and counter and replace the ordinal at every level,
so below the first level they sort by hash bits, which are random. A stream's order is therefore decided only by
positions ([#2800](https://github.com/whizbang-lib/whizbang/issues/2800),
[#2801](https://github.com/whizbang-lib/whizbang/issues/2801)).

Where a stream is written, its order is the version each event is appended at, in the order the handling emitted them
([emission order](#emission-order)). Where a stream is received, each event carries two positions from the service that
wrote it:

| Position | Wire field | Assigned | Present when |
|---|---|---|---|
| Origin commit sequence | `sseq` | by the origin's commit-order stamper, after the commit | the event was stamped before it was published |
| Origin stream version | `sver` | in the transaction that appended the event | always, from a producer of this release |

Within one origin, which of the two decides first is the **stream order rule** in force
([origin version order](origin-version-order), [#2994](https://github.com/whizbang-lib/whizbang/issues/2994)):

| Rule | In force | Precedence within one origin |
|---|---|---|
| 2, `StreamOrderRule.VersionFirst` | Once every live instance of the service has reached it ([the rule version](origin-version-order#the-rule-version)) | Origin stream version, then origin commit sequence, then event id |
| 1, `StreamOrderRule.SequenceFirst` | Until then. The rule of every earlier release | Origin commit sequence, then origin stream version, then event id |

### Rule 2: the origin stream version first {#rule-2}
{verified: ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ReplaysFirst_ByItsOriginVersionAsync, ReplayEventOrderVersionFirstTests.Order_AStreamWhoseEventsCarryNoOriginVersions_StillOrdersByTheOriginsSequenceAsync, ReplayEventOrderVersionFirstTests.Order_AMixedStream_VersionedEventsInVersionOrder_TheOthersPlacedAmongThemByTheirSequenceAsync, ReplayEventOrderVersionFirstTests.Order_TwoOriginsOnOneStream_KeepTheirInterleaving_EachInItsOwnVersionOrderAsync, ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync}

| Precedence | Compares | Used for |
|---|---|---|
| 1 | Origin stream version | two events that both carry one: every event from a producer of this release, and history that was [given its version](origin-version-order#history-is-given-its-versions) |
| 2 | Origin commit sequence | when either event lacks a version: history received before versions traveled |
| 3 | Event id | when no position can compare the two |

```mermaid{caption="Rule 2, within one origin: two events that both carry an origin stream version are ordered by it, the commit sequence decides only when either lacks a version, and the id only when no position can compare them." tests=["ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync", "ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ReplaysFirst_ByItsOriginVersionAsync"]}
flowchart TD
  A[Two events of one origin] --> B{both carry an<br/>origin stream version?}
  B -- yes --> C[order by origin stream version]
  B -- no --> D{both carry a<br/>commit sequence?}
  D -- yes --> E[order by commit sequence]
  D -- no --> F[order by event id]
```

**The two positions can disagree.** The stamper has stamped a stream in version order since migration 197. Commit
sequences stamped before it, history stamped after the fact included, can be inverted within a stream: a creating event
at version 1 holding a higher sequence than an update at version 49. Rule 1 read the sequence first, so the update was
stored and replayed ahead of the event that creates its row. The version is the order the origin wrote the stream in,
so rule 2 reads it first.

The origin's versioned events are the backbone, in version order. An event without a version keeps, among the others
without one, the order rule 1 gives it, and goes before the first backbone event it precedes: by commit sequence when
both carry one, by id otherwise, and after the backbone when it precedes none. So a stream with no versions orders
exactly as before, a fully versioned stream is in pure version order, and a mixed stream has one total order.
[Origin version order](origin-version-order#the-rule) has the worked example, what is deliberately not changed, and
the reason for each choice.

### Rule 1: the commit sequence first {#rule-1}

The rule in force while an instance of an earlier release is live, and the order rule 2 keeps for the events without
a version. An event's place is decided by the first of these that both events carry:

| Precedence | Compares | Used for |
|---|---|---|
| 1 | Origin commit sequence | events stamped before they were published |
| 2 | Origin stream version | an event published before its stamp (the default bounded hold ran out, or `SequenceIntegrity.None`) |
| 3 | Event id | history from before positions, and a producer that sends no version |

```mermaid{caption="Rule 1, within one origin: two events are compared by the first position both carry: the commit sequence, then the origin stream version, and the id only when neither is there." tests=["ReplayEventOrderOriginVersionTests.Order_OverManyRandomBatches_EqualsTheRuleAsWrittenAsync", "ReplayEventOrderOriginVersionTests.Order_WhenPositionsDisagreeWithIds_PositionsWinAsync"]}
flowchart TD
  A[Two events of one origin] --> B{both carry a<br/>commit sequence?}
  B -- yes --> C[order by commit sequence]
  B -- no --> D{both carry an<br/>origin stream version?}
  D -- yes --> E[order by origin stream version]
  D -- no --> F[order by event id:<br/>history before positions]
```

An event without a commit sequence goes before the first stamped event of its origin that it precedes (by version when
both carry one, by id otherwise); events placed before the same stamped event go those without a version first, then by
version, then by id.

### Under either rule {#under-either-rule}

Another origin's versions never place this origin's events. `SequenceIntegrity` decides only when an event is
published, never whether it has a position. Origin commit sequences are never renumbered.

Every place that decides a stream position takes the rule in force: the receive chain (the version a received event is
stored at, migrations 913 and 1201), the replay (`ReplayEventOrder`), the straggler check that declares a rewind (the
cursor keeps each origin's highest applied version beside its [origin marks](../perspectives/rewind#origin-marks)), the
received-stream [re-sequence](../../operations/infrastructure/resequencing-received-streams#the-order), the
origin-position fill (migration 914) and the fan-out late-apply check. The full list, with the code and the test for
each, is [every place that decides a position](origin-version-order#every-place-that-decides-a-position). Archived and
restored history (921) and coalesced composite children are ordered by the same positions. The fan-out refile (920),
which moves events from several streams onto one, keeps the commit sequence first: it is the only position events of
different streams share ([what is not changed](origin-version-order#what-is-not-changed)).

Two guard tests hold this. One fails any store, receive or replay path, in SQL or C#, that orders a stream by id or
compares two ids as positions, and fails an allowed id fallback that is not preceded by the commit sequence and the
version. The other fails a path that orders by an origin commit sequence ahead of a known origin stream version, or
that decides a position without reading the rule in force
([locked by a test](origin-version-order#locked-by-a-test)).
{verified: OriginVersionBeforeSequenceGuardTests.NoFunction_OrdersByAnOriginsCommitSequence_AheadOfAKnownOriginStreamVersion_InItsLatestDefinitionAsync, OriginVersionBeforeSequenceGuardTests.EveryFunctionThatDecidesAPositionByTheRuleInForce_ReadsTheSwitchAsync, OriginVersionBeforeSequenceGuardTests.NoRunnerOrDriver_OrdersAStreamByAnOriginsCommitSequence_OutsideTheRuleAsync}

**Across origins.** Two services write a shared stream independently, and there is no true order between their writes.
A receiver keeps the order it received the origins' events in: each origin's events are dealt, in that origin's order,
into the places that origin's events hold in the stream, and the interleaving between origins is the arrival order. No
id of one origin is compared with an id of another to decide which came first.

**Not detected: gaps.** A receiver does not detect that an event of an origin is missing. Subscriptions filter by type,
so a skipped version is normal at a receiver; detecting a missing event would need the producer to state the previous
version it sent, which is a separate feature.

**A repaired event carries its version too** ([#2932](https://github.com/whizbang-lib/whizbang/issues/2932)). An
event an origin redelivers for an [integrity repair](../../resilience/stream-integrity#redelivery-ships-only-what-the-origin-wrote)
travels in a redelivery bundle, which now carries the version each child was appended at in its stream
(`RedeliveryComposite.InnerStreamVersions`), so the receiver stores it with its origin stream version, exactly as the
same event delivered live. Before, a repaired event arrived without it and was placed by its commit sequence or its id.
{verified: TwoServiceRedeliveredEventOriginStreamVersionTests.ARepairedEvent_IsStoredWithTheVersionTheOriginAppendedItAt_AsALiveOneIsAsync, RedeliveryPumpAnswerBundlingTests.InnerStreamVersions_RoundTripOnTheWire_AndAreAbsentFromAnOlderOriginsBundleAsync}

**Rolling deploys.** A producer of an older release sends no version: its events order by commit sequence and then by
id, exactly as before. A consumer of an older release ignores `sver`. Either side can be upgraded first. The same holds
for a redelivery bundle: one from an older origin carries no versions and its events are placed as before, and an older
receiver ignores them. Which rule a service's own instances order by is settled within the service: all of them keep
rule 1 until every live instance has reached rule 2, so one store never holds a stream in two orders
([the rule version](origin-version-order#the-rule-version)).

### Claiming a stream's perspective work {#claiming-perspective-work}
{verified: PerspectiveClaimStreamOrderSqlTests.TheClaim_TakesAStreamsWorkInItsVersionOrder_WhateverTheIdsAsync, PerspectiveClaimStreamOrderSqlTests.AnEventBehindALeasedEarlierVersion_IsNotClaimed_ThoughItsIdSortsFirstAsync, PerspectiveClaimStreamOrderSqlTests.WorkQueuedWithoutAVersion_IsClaimedBeforeTheStreamsVersionedWorkAsync, PerspectiveClaimStreamOrderSqlTests.WorkQueuedWithoutAVersion_IsClaimedAmongItselfByIdAsync, PerspectiveClaimStreamOrderSqlTests.TheRowBound_TakesAPrefixOfEachStream_NeverALaterEventWithoutAnEarlierOneAsync, PerspectiveClaimStreamOrderSqlTests.AnAppliedEarlierRow_DoesNotBlock_EvenWithItsLeaseStillLiveAsync, PerspectiveWorkStreamVersionSqlTests.TheOutboxChain_QueuesEachEventsWork_AtTheVersionTheEventIsStoredAtAsync, PerspectiveWorkStreamVersionSqlTests.TheInboxChain_QueuesEachReceivedEventsWork_AtTheVersionTheEventIsStoredAtAsync, PerspectiveWorkStreamVersionSqlTests.TheResequence_MovesTheQueuedCopies_WithTheVersionsItRenumbersAsync, PerspectiveWorkStreamVersionSqlTests.TheRefile_RenumbersTheQueuedCopiesOfTheEventsItLeavesBehindAsync, QueuedPerspectiveWorkCarriesItsStreamVersionGuardTests.EveryFunctionThatQueuesPerspectiveWork_WritesItsEventsStreamVersionAsync, QueuedPerspectiveWorkCarriesItsStreamVersionGuardTests.EveryFunctionThatRenumbersEvents_KeepsTheQueuedCopiesOfTheirVersionsAsync}

A stream's queued perspective work is claimed in the stream's order. Each work row carries its event's stream version,
written by the statement that queues it (migration 922) and updated by everything that renumbers the stream (the
received-stream re-sequence and the fan-out refile); a guard test fails a function that queues work without it or
renumbers events without moving it. The claim (migration 923) walks a stream's pending work by version, holds an event
back while an earlier event of the same perspective is leased or scheduled for later, and when its row bound cuts a
batch takes a prefix of each stream, never a later event without the earlier ones. The event id decides only between
rows of one version. A row already applied (debug mode keeps them) holds nothing back.

A row queued by an instance of an earlier release has no version: it is claimed before the stream's versioned work, and
such rows among themselves by id, which is how every row was claimed before, so instances can be upgraded in any order.

The stream-order claim reads two indexes built concurrently after the migrations
([indexes built after the migrations](../../operations/infrastructure/migrations#indexes-built-after-the-migrations)).
Until both are valid the claim keeps the query it ran before this release; see
[the claim loop](../work-coordinator/claim-loop#the-claim-runs-only-what-can-find-work).

## Reads {#reads}
{verified: StreamOrderNeverByIdGuardTests.NoStoreReceiveOrReplayFunction_OrdersAStreamById_InItsLatestDefinitionAsync, StreamOrderNeverByIdGuardTests.TheGuard_FlagsEachWayOfOrderingAStreamById_AndPassesPositionalOrdersAsync, PerspectiveWorkerOrderingTests.GroupAndDedupe_GivenShuffledEventsForOneStream_ReturnsTheGroupInVersionOrder_NotByIdAsync}

The perspective reads return a stream's events **by version** (migration 575):

| Read | Order |
|---|---|
| `get_stream_events`, `wh_collective_sink_queue` | Commit sequence, then version. The version breaks the tie the commit sequence leaves for the unstamped events the reads admit past the stamp cutoff, where the id used to |
| `fetch_events_by_ids`, `fetch_pending_perspective_events`, `claim_and_fetch_pending_perspective_events` | Version |

Only the `ORDER BY` changed, and each key is a column of a row already in hand, so the sort costs what it did.

**Stored perspective work is judged late by version too** (migration 578). `store_perspective_events`, the perspective
work store, flags a cursor for rewind when a newly stored event is behind the cursor's last applied event **by stream
version**, and keeps the earliest trigger by version. It compared ids before, so an event emitted earlier whose id
sorted later was applied out of order with no replay, and one emitted later whose id sorted earlier forced a needless
replay. The check is two primary-key probes of `wh_event_store` per newly stored event.
{verified: RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_BehindItsCursorInStreamOrder_ThoughItsIdSortsAfter_FlagsTheRewindAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_AheadOfItsCursorInStreamOrder_ThoughItsIdSortsBefore_IsNotARewindAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_BehindItsCursor_FlagsTheCursorForRewindAsync}

A guard
test reads the latest definition of every store, receive and replay function in the migrations, and fails on one that
orders a stream by id.

## Dispatch order {#dispatch-order}
{verified: FetchInboxBatchStreamOrderSqlTests.ReceivedEvents_AreFetchedInTheirStoredOrder_WithTheirStreamPositionAsync, FetchInboxBatchStreamOrderSqlTests.Commands_AreFetchedInTheOrderTheyArrived_NotByIdAsync, FetchInboxBatchStreamOrderSqlTests.AStreamsEventsAndCommands_EachKindKeepsItsOrder_InTheArrivalSlotsItHoldsAsync, FetchInboxBatchStreamOrderSqlTests.GetStreamEvents_CarriesEachEventsVersion_InStreamOrderAsync, StreamOrderTests.InboxRows_AreOrderedByTheirStreamPosition_NotByIdAsync, StreamOrderTests.InboxRows_WithoutAPosition_KeepTheFetchsOrder_AfterThePositionedOnesAsync, StreamOrderTests.Events_AreOrderedByTheirVersion_NotByIdAsync, InboxDrainWorkerGapTests.ExecuteAsync_AStreamsRows_AreDispatchedByTheirStreamPosition_NeverByIdAsync}

The live paths hand a stream on in the same order, and the rank travels with each item, so no worker has to work it
out again (migration 576).

**The inbox fetch ranks a stream by kind.** The drain calls `fetch_inbox_batch_stored`, which ranks a stream's
**received events by their stored version** and its **commands by their arrival**, and deals each kind into the arrival
slots it holds. It returns the rank as `stream_position`, which the drivers read into `InboxBatchRow.StreamPosition`; the byte budget's
running total follows the same order. A command has no version, so its position is its arrival:
`wh_inbox.arrival_position`, a value from the sequence `wh_inbox_arrival_seq` that `store_inbox_messages` takes for
each element in the order it is handed the delivery, so the lock order of its inserts decides nothing.

For example, a stream whose rows arrived in the order E2, C1, E1 (events E1 and E2 at versions 1 and 2, command C1):

| Arrival slot | 1 | 2 | 3 |
|---|---|---|---|
| Kind that holds it | event | command | event |
| Dispatched | E1 (version 1) | C1 | E2 (version 2) |

The events keep their version order in the slots events hold, and the command keeps its arrival slot.

**The inbox fetch returns only a prefix of each kind.** The drain's fetch returns a stream's commands, and its events, each
only up to the first pending row of that kind this instance does not hold under a live lease, and ranks what it returns
as above. So a failed message is retried before the later messages of its kind on its stream are fetched. What releases
them, and the limit for rows already handed to the dispatcher, are in
[an inbox stream is dispatched only as a prefix](../work-coordinator/per-stream-drain#an-inbox-stream-is-dispatched-only-as-a-prefix).
{verified: InboxDrainPrefixSqlTests.Fetch_TheHeadOfALeasedRunFails_ReturnsNothingAheadOfItsRetryAsync, InboxDrainPrefixSqlTests.Fetch_AFailedRow_HoldsBackOnlyItsOwnKindAsync}

**The perspective read carries each event's version.** `get_stream_events_in_stream_order` returns each event's version
(`out_version`), which the drivers carry as `StreamEventData.Version` onto the envelope's `LocalStreamVersion`, so the
perspective drain applies a stream by the version each event carries.

**New names, because a function's result never changes under its name.** `fetch_inbox_batch` and `get_stream_events`
keep their results, now read through the new functions in the same order, for a caller built before them. The
drivers call the new ones.

### The outbox drains in emission order {#outbox-dispatch-order}
{verified: OutboxEmissionOrderTests.AStreamsRows_AreFetchedInEmissionOrder_WithTheirPositions_ThoughTheirIdsSortOtherwiseAsync, OutboxEmissionOrderTests.TheContinuation_ResumesAfterTheLastPositionPublished_NotTheLargestIdAsync, OutboxEmissionOrderTests.AFailure_ReleasesTheRestOfItsRun_InEmissionOrderAsync, StreamOrderTests.OutboxRows_AreOrderedByTheirEmissionPosition_NotByIdAsync, OutboxDrainWorkerStreamRunTests.AStream_IsPublishedInEmissionOrder_AndContinuedFromItsLastPosition_WhateverItsIdsAsync, OutboxDrainWorkerStreamRunTests.ABulkTransportReportingResultsOutOfOrder_StillContinuesFromTheStreamsLastRowAsync, DapperOutboxStreamContinuationTests.ContinueOutboxStreamsAsync_LeasesAndReturnsTheRunAfterTheCursorAsync}

Each outbox row takes an **emission position** as it is stored (migration 579): `wh_outbox.emission_position`, from the
sequence `wh_outbox_emission_seq`. `store_outbox_messages` reserves one per element in the order the producer listed
them, before its inserts (which still run in lock order), so the rows one call writes, which share their `created_at`,
are no longer ordered by id. Everything that walks a stream's outbox rows follows that position, through
`idx_outbox_stream_emission`:

- **The claim's run** (`claim_orphaned_outbox`) leases a stream's next rows in emission order.
- **The fetch**, `fetch_outbox_batch_in_stream_order`, returns them in that order with each row's position, which the
  drivers read into `OutboxBatchRow.StreamPosition`.
- **The continuation**, `wh_continue_outbox_streams_in_emission_order`, leases a stream's next page after its cursor,
  `OutboxStreamCursor.LastPublishedPosition`: the position of the last row the drain published, not the largest id.
- **A failure** releases the rows after the failed one in emission order (`process_outbox_failures`, and
  `flush_completions`).
- **A message scheduled for later is not in the walk** until it comes due (migration 897): see
  [scheduled messages](#scheduled-messages).

Rows are still locked in the canonical (stream, created time, id) order, the order every writer of the outbox takes
them in, so the change adds no deadlock. The old `fetch_outbox_batch` and `wh_continue_outbox_streams` keep their
results for a binary built before this one, mid-rollout; the drivers call the new ones. Rows already queued take their
positions once, during the migration, in the order they had been drained in until then. A custom `IWorkCoordinator`
that implements `ContinueOutboxStreamsAsync` continues a stream after `OutboxStreamCursor.LastPublishedPosition` and
fills `OutboxBatchRow.StreamPosition` on the rows it fetches; the drain publishes rows without one in the order they
are returned.

#### A message scheduled for later {#scheduled-messages}
{verified: ScheduledRowStreamOrderSqlTests.ClaimOrphanedOutbox_ADueRowBehindARowNotYetDue_IsClaimedAsync, ScheduledRowStreamOrderSqlTests.ClaimOrphanedOutbox_ARunWalksPastARowNotYetDue_InEmissionOrderAsync, ScheduledRowStreamOrderSqlTests.ClaimOrphanedOutbox_ARetryDeferredAfterAFailure_StillHoldsTheRowsAfterItAsync, ScheduledRowStreamOrderSqlTests.ClaimWork_ARowNotYetDue_TakesItsPlaceWhenItComesDue_AndDueRowsKeepTheirOrderAsync, ScheduledRowStreamOrderSqlTests.ClaimWork_AStreamWhoseOnlyRowsAreNotYetDue_YieldsNothingAsync, ScheduledRowStreamOrderSqlTests.ContinueOutboxStreams_WalksPastARowNotYetDue_InEmissionOrderAsync, ScheduledRowStreamOrderSqlTests.CountServiceBacklog_AnOutboxRowNotYetDue_IsNotPendingWork_AndADueOneIsAsync, DapperScheduledRowStreamOrderTests.ClaimWork_DueRowsBehindARowNotYetDue_AreClaimedInTheirOrderAsync, DapperScheduledRowStreamOrderTests.ContinueOutboxStreamsAsync_WalksPastARowNotYetDueAsync, DapperScheduledRowStreamOrderTests.CountServiceBacklogAsync_AnOutboxRowNotYetDue_IsNotPendingWorkAsync}

A message dispatched with `DispatchOptions.WithScheduledFor` is stored on its stream like any other, at the emission
position it was dispatched at, with `wh_outbox.scheduled_for` set to when it becomes due. **Until then it is not part of
its stream's publish order.** The claim's run and the continuation skip it: it is neither a gap that ends the run nor a
blocker for the rows emitted after it, so they publish as soon as they are due. When it comes due, the claim finds it
like any other due row and it is published then, after the rows that went out while it waited. Ordering among due
rows is unchanged.

For example, a saga schedules its abandon deadline on its run stream, days ahead, and then emits its hook and
completion events on the same stream:

| Emission position | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Row | started | abandon deadline (due in 3 days) | hook completed | saga completed |
| Published | now | when due | now, after 1 | now, after 3 |

Before migration 897 the deadline was a gap, so rows 3 and 4 waited the three days with it.

**A retry is different.** When a publish fails, `process_outbox_failures` sets the row's Failed status bit, moves its
`scheduled_for` to the backoff and releases the rest of its run behind it. That row already had its turn in the
stream's order, so it still holds every row after it until the retry goes out, and the stream stays in order through a
transient failure. "Scheduled for later" is therefore `scheduled_for` in the future on a row that has never failed; a
deferred retry keeps holding its stream
([until it is sent or dead-lettered](../work-coordinator/per-stream-drain#a-message-that-can-never-be-sent-holds-its-stream)).

**A row parked for good is not a retry.** An at-most-once schedule occurrence whose publish failed is never sent again
(`scheduled_for` is `infinity`), so since migrations 1690 to 1692 it holds back nothing. Before them it held the rest of
its stream forever.
{verified: OutboxDrainPrefixSqlTests.Claim_ARowParkedForever_HoldsBackNothingAsync, OutboxDrainPrefixSqlTests.Fetch_ARowParkedForever_HoldsBackNothingAsync, OutboxDrainPrefixSqlTests.Continue_ARowParkedForever_HoldsBackNothingAsync}

**What a consumer sees.** A scheduled message can reach a receiver after messages its producer emitted later on the
same stream. That is what scheduling it means; a message that must not be overtaken should not be scheduled ahead on
the stream it orders.

**Housekeeping.** The service backlog that housekeeping reads (`CountServiceBacklogAsync`) counts only due outbox rows,
so a timer days ahead never reads as pending work. Before migration 897 the due rows held behind such a timer did,
which kept the service reading busy and deferred the maintenance sweep until its forced pass.

**Cost.** None added, and less work on a stream with a timer. The run walk reads the outbox rows it already reads and
filters a skipped row on the tuple it already fetches, so the row no longer takes a place in the stream's share; the
walk no longer reads a run only to cut it at the timer and read it again on every poll. A stream whose only open rows
are not yet due is never a candidate: the claim's window already leaves out rows that are not due.

**Every worker orders through `StreamOrder`.** `StreamOrder.InStreamOrder` orders fetched inbox rows by
`StreamPosition`, fetched outbox rows by their `StreamPosition`, or one stream's envelopes by `LocalStreamVersion`. Both are stable: an item with no position keeps
the order the read returned it in, after the positioned ones. The inbox and perspective drains, the runners and the
batch strategies take that order or the order the read returned; none re-sorts a stream by message id. A source guard
(`StreamOrderSourceGuardTests`) reads every worker, runner, the messaging layer and every driver, and fails on any sort
or comparison of ids outside the documented fallbacks
([event ordering](../../extending/internals/event-ordering-invariant#documented-fallbacks)).
{verified: StreamOrderSourceGuardTests.NoWorkerRunnerOrDriver_OrdersAStreamById_OutsideTheReplaysFallbackAsync, StreamOrderSourceGuardTests.TheGuard_FlagsEachWayOfOrderingById_AndPassesAPositionOrderAndACommentAsync}

```csharp{title="Order a stream by its position" description="StreamOrder.InStreamOrder replaces OrderByMessageId: it orders by the position each item carries, never by id" category="API" difficulty="INTERMEDIATE" tags=["Event store", "Stream order", "Inbox"] tests=["StreamOrderTests.InboxRows_AreOrderedByTheirStreamPosition_NotByIdAsync", "StreamOrderTests.Events_AreOrderedByTheirVersion_NotByIdAsync"]}
// Inbox rows of one stream, by the position the fetch ranked them at.
List<InboxBatchRow> rows = StreamOrder.InStreamOrder(fetched);

// One stream's events, by the version each envelope carries.
List<MessageEnvelope<IEvent>> events = StreamOrder.InStreamOrder(envelopes);
```

**Cost.** The store adds one sequence value per element and one column per row, with no index. The fetch adds one
primary-key probe of `wh_event_store` per leased row and three window passes over the rows it already reads. The
stream read returns a column it already reads.

## Every category of event {#every-category-of-event}
{verified: SequencingByEventCategoryTests.QueuedWork_CarriesItsEventsStreamVersion_AndIsClaimedFromTheHead_LockInAsync, SequencingByEventCategoryTests.AStreamsWork_WaitsBehindItsHeadRow_WhileThatRowIsScheduledForLater_LockInAsync, SequencingByEventCategoryTests.EveryEvent_KeepsThePositionTheReplayOrdersItBy_LockInAsync, SequencingByEventCategoryTests.AStrictRowWrite_PreparedBeforeARewindOfItsStream_IsFenced_LockInAsync, SequencingByEventCategoryTests.ACollectiveEvent_IsNotFenced_ItIsRefusedForAStrictPerspective_ByDesign_LockInAsync, SequencingByEventCategoryTests.AFlagWithNoQueuedWork_IsCarried_AtItsTriggersStreamVersion_LockInAsync, SequencingByEventCategoryTests.AStreamInItsReplayOrder_IsNotRewoundByTheCatchUp_LockInAsync, IntegrityByEventCategoryTests.ARecheckByStreams_AnswersTheStreamAsThePagedAuditDoes_LockInAsync, IntegrityByEventCategoryTests.AnEventTheStampMarked_ThatTheDrainSentWithoutItsPosition_IsRecordedSo_LockInAsync}

The precedence holds for every kind of event that queues perspective work: emitted, collective (the collective sink's
rows), ephemeral (including a stream whose earlier bodies were reaped), superseding, coalesced (at the producer, and the
children a coalesced composite or a redelivery bundle fans out into on receive), saga run-stream events, a schedule's
occurrences, a message dispatched for a later time, events restored from an archive, upcast history, and work a rewind,
a refile or a re-sequence queues or renumbers.

Each feature of the sequencing and integrity changes is proven for each category by a matrix of tests
(`SequencingByEventCategoryTests`, `IntegrityByEventCategoryTests`), beside each change's own category tests.

**Legend.** **M**: a matrix test. **B**: the change's own category test. **F**: found failing by the matrix and fixed.
**x**: excluded by design, and the exclusion asserted. **n/a**: does not apply (notes below). **Gap**: a known limit,
noted below.

**Categories.** Emit: emitted here. Coal: coalesced singles. CompC: composite children fanned out on receive. RedC:
redelivery-bundle children. Coll: collective. Temp: a schedule's occurrences. Sched: dispatched for a later time, stored
once due. Eph: ephemeral. EphR: ephemeral with a reaped body. Sup: superseding (keyed). Saga: a saga run stream. Rest:
restored from an archive. Upc: upcast (stored under an earlier type name). Rew: rewound. Ref: refiled. Reseq:
re-sequenced.

| Feature | Emit | Coal | CompC | RedC | Coll | Temp | Sched | Eph | EphR | Sup | Saga | Rest | Upc | Rew | Ref | Reseq |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Queued work carries its stream version; claimed from the head | M B | M B | M B | M B | M B | M B | M | M B | M B | M B | M B | M B | M | M B | M B | M B |
| A stream's work waits behind its head row while that row is scheduled for later | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M |
| Every event keeps the position the replay orders it by | M | M | M B | M | M | M | M | M | M | M | M | M B | M | M | M B | M B |
| A strict row write is fenced by a rewind of its stream | M | M | M | M | x | M | M | M | M | M | M | M | Gap | M B | M | M |
| A collective is refused for a strict perspective (WHIZ301 and at startup) | n/a | n/a | n/a | n/a | B M | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| A flag with no queued work is carried at its trigger's version | M B | M | M | M | x M | M | M | M | M B | M | M | M | Gap | M B | M | M |
| Replay-order catch-up: a stream in replay order is not rewound | M | M | M | M | x M | M | M | M | M | M | M | M | M | M | M | M |
| The catch-up places unstamped received events by origin stream version | n/a | n/a | F | B | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | Gap | n/a | n/a | n/a |
| A re-check by streams answers as the paged audit | M | M | M x | M x | M | M | M | M x | M x | M | M | M | M | M | M | M |
| One-chunk window, quiet ownership, consumer seal | B | B | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| An unknown answer is resolved | n/a | n/a | B | B | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| The position fill catches up | n/a | n/a | B | B | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| The restore wait and closing the books | B | B | B | B | B | B | B | B | B | B | B | B | B | B | B | B |
| Object-store archive windows | n/a | n/a | B | B | n/a | n/a | n/a | x B | x B | x B | n/a | B | n/a | n/a | n/a | n/a |
| A derived-id collision is refused, a retry is a no-op, no fingerprint deduplicates | B | B | B | B | B | n/a | B | B | B | B | B | B | B | B | n/a | n/a |
| An event sent without its position is recorded | M | M | n/a | n/a | M | M | M | M | M | M | M | M | M | M | M | M |

Notes:

- **x in the re-check row.** Ephemeral events are never counted in a digest, and a received event is audited in its
  origin's lane, not this service's. The matrix asserts both folds agree and that these categories are absent from the
  local lane.
- **x for collective (fence, carry, catch-up).** A collective is applied by predicate through the collective sink,
  outside any stream's cursor. The fence refuses the pair ([WHIZ301](../../operations/diagnostics/whiz301) at build,
  the startup check for the service-wide option); the carry and the catch-up leave the sink's cursor alone.
- **One-chunk window, quiet ownership, consumer seal.** These act on digest answers (counts per window and type), so a
  category reaches them only through digest eligibility, which the re-check row proves per category.
- **Unknown resolution and the fill's catch-up.** These apply only to received events: an event written here always has
  its own position.
- **Restore wait.** The guard derives every path that archives, cuts, ends or seals a stream from the migrations
  themselves, so the rule holds for every category's stream.
- **Object-store archive windows.** Received events only; ephemeral is never counted, and superseding counts its key's
  slot, which an object cannot name.
- **Derived-id collision.** A schedule's occurrence ids are minted by the database, not derived, so there is no
  derivation to collide; a refile and a re-sequence renumber stored events and derive no ids.
- **Sent without its position.** A received event is sent on by its origin with the origin's position.
- **Gap (upcast).** A rewind starts only from an event the perspective's association rows name
  ([the read floor](../perspectives/rewind#read-floor)), and a type-change upcaster's source type is never among them,
  though the replay reads it through the read seam. A rewind declared from upcast history (a straggler, the fill, the
  carry, the catch-up or the strict fence) is therefore skipped. This predates these changes.

## Upgrading {#upgrading}

- **`MessageOrderingExtensions` is removed.** Order a stream with `StreamOrder.InStreamOrder`, or keep the order the
  read returned. See the [upgrade guide](../../upgrading/upgrade-guide#stream-order).
- **Stored streams keep their versions.** Nothing is renumbered by the upgrade itself.
- **Origin version order takes effect by itself.** Once every live instance of a service runs this release, rule 2 is
  in force. Received history is then asked for its origin stream versions, and each received stream the rule reorders
  is stored in its version order and its perspectives rewound, a bounded number per maintenance pass. Nothing has to be
  configured, a service and its origins can be upgraded in either order, and a dry run is available first
  ([what an operator sees](origin-version-order#what-an-operator-sees)).
- **A mixed deploy.** A stream written after the upgrade by a producer still on the previous release is versioned in
  the order its batches are listed.
- **Inbox rows already queued** take their arrival position once, during the migration, in the order they were
  dispatched in until now (received time, then id), so a backlog drains as it would have.

## Related

- [Origin version order](origin-version-order): the rule within one origin's stream, its version, and its repair
- [Event store: stream versions](../events/event-store#stream-versions)
- [Event ordering invariant](../../extending/internals/event-ordering-invariant): the rule in the workers and runners
- [Perspective rewind: one order for a stream](../perspectives/rewind#one-order-for-a-stream)
- [Resequencing received streams](../../operations/infrastructure/resequencing-received-streams)

---
title: Integrity Exclusions
pageType: guide
version: 1.0.0
category: Resilience
order: 5
description: Exclude received events from integrity checks with a reason, an author and a time, and reverse it. An escape hatch for events a defect made unresolvable, never a repair.
tags: 'stream-integrity, exclusions, escape-hatch, operator, audit, eligibility-rule, rolling-upgrade'
codeReferences:
  - src/Whizbang.Core/Messaging/IntegrityExclusions.cs
  - src/Whizbang.Core/Messaging/EventFlags.cs
  - src/Whizbang.Core/Messaging/OriginPositions.cs
  - src/Whizbang.Data.Postgres/PostgresIntegrityExclusions.cs
  - src/Whizbang.Data.Postgres/IntegrityExclusionStep.cs
  - src/Whizbang.Data.Postgres/IntegrityExclusionStore.cs
  - src/Whizbang.Data.EFCore.Postgres/IntegrityExclusionAdjustment.cs
  - src/Whizbang.Hosting.AspNet/IntegrityExclusionEndpoints.cs
  - src/Whizbang.Rules/EligibilitySql.cs
  - src/Whizbang.Rules/RuleSemantics.cs
  - src/Whizbang.Data.Postgres/Migrations/662_TheEligibilityRuleLeavesOutExcludedEvents.sql
  - src/Whizbang.Data.Postgres/Migrations/663_AnOperatorCanExcludeReceivedEventsFromIntegrity.sql
  - src/Whizbang.Data.Postgres/Migrations/1400_LegacyCompositeChildrenAreIdentifiedAndTheirDuplicatesClearedNow.sql
  - src/Whizbang.Data.Postgres/Migrations/1670_AnExcludedEventTheOriginStillCountsIsMarkedInItsEpoch.sql
  - src/Whizbang.Data.Postgres/Migrations/1671_TheExcludedEventsAnEpochStillCountsAreFoundByDigest.sql
  - src/Whizbang.Rules/RuleNegotiation.cs
  - src/Whizbang.Rules/rule-versions.txt
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityExclusionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/VerifiedPlacementSqlTests.Excluded.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceHeldSealTests.ExcludedEvents.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LegacyCompositeChildOptionsTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/IntegrityExclusionEndpointsTests.cs
---

# Integrity exclusions

An operator can mark received events so the [stream integrity](/v1.0.0/resilience/stream-integrity) engine stops
resolving them: no comparison, no origin-position request, no hold, no heal, no "unknown" answer. Each mark records a
reason, who asked and when, is written to an audit log, and can be reversed.

## An escape hatch, not a fix {#an-escape-hatch-not-a-fix}

An exclusion repairs nothing. It stops the engine from working on, holding or alarming about events it cannot resolve,
so that what is left on the dashboards is news. Use it:

- **to fence off a defect until its fix ships**, when a bug makes a set of events unresolvable and the engine would
  otherwise keep asking, holding and healing around them;
- **to draw a line under old history**, recorded under earlier rules, that has no value worth resolving.

Never use it when a fix is possible. When a release can repair the events (as the one-off restoration of
[events written here](/v1.0.0/resilience/stream-integrity#events-written-here-returned) does), let it: the API refuses
to mark an event whose first hop names this service, which that restoration returns to the local lane.

## What can be excluded {#what-can-be-excluded}

Only **received history this service stores**. A mark is refused, with its reason in the outcome, for:

| Outcome | Why |
| --- | --- |
| `own_event` | The event is this service's own (no origin, or this service's id). Its consumers compare against what it answers, so excluding it here would show as a mismatch at every consumer. A selection naming this service as its origin is refused outright. |
| `written_here` | The event is recorded under another origin, but its first hop names this service: it was written here. |
| `not_stored` | This service does not store the event. Excluding events a service is missing is an open question, [#2616](https://github.com/whizbang-lib/whizbang/issues/2616); until it is decided, a missing event stays counted. |
| `superseding` | A superseding event's digest counts its key, not the event, so the event alone cannot be removed from its origin's answer. |
| `ephemeral` | Neither side counts an ephemeral event: the eligibility rule leaves it out of every fold. A mark on it would remove from the origin's answer an event the origin never counted, so the pair could never agree (#3289). |
| `already_excluded` | Nothing to do. |

A mark is local to the service that made it. An envelope's flags are not part of what goes on the wire, so a mark
never reaches another service, and nothing another service sends can mark an event here.

## How both sides agree {#cross-service-agreement}

Both sides of a comparison fold the same events by identity: an event's digest lanes depend on its id only. An
exclusion is made on the receiving side and the origin is told nothing, so the receiver removes the event from **both**
sides of every comparison itself:

- **Its own side.** The row carries `EventFlags.IntegrityExcluded` (256), and the one
  [eligibility rule](/v1.0.0/resilience/stream-integrity#one-eligibility-rule) every fold reads leaves it out: stream
  digests, sealed epochs, the held fold and checkpoint counts. Marking refolds exactly what it changed.
- **The origin's side.** The mark records where the origin holds the event, and every origin answer has the event's
  lanes and count removed before it is compared. This happens in one place,
  `IntegrityExclusionAdjustment`, which every comparison goes through (a source guard test fails one that does not):
  type roll-ups, windowed answers (only the marks the origin holds inside the window), the stream drill-down, the
  full-history compare, re-checks, heals, and checkpoint counts.

### Where the origin holds it {#where-the-origin-holds-it}

Where the origin holds the event is one of five states:

| State | Meaning | What the comparison does |
| --- | --- | --- |
| held | The row carries the origin's commit sequence, and the origin has not answered that it lost the event. | Removes the event from the origin's answer. |
| unknown | The origin answered that it does not know the event (the shape of #2573), or answered a [surplus check](/v1.0.0/resilience/stream-integrity#an-event-the-origin-lost) that it lost the event although this side received it with a position (#3292), and nothing shows that it counts it. | Nothing is removed. |
| counted | The origin answered unknown, but a digest proved that its sealed epoch [still counts the event](#an-excluded-event-the-origin-still-counts) (#3321). The mark records the epoch, never a position. | Removes the event from every type window that holds the epoch whole, and from the whole history. |
| purged | The origin proved that it [purged the event with its whole stream](/v1.0.0/resilience/stream-integrity#an-event-of-a-stream-the-origin-purged) and no longer counts it (#3345). | Nothing is removed, as for unknown, and the search for excluded events a short epoch still counts never reads it. The summary counts it with the unknown ones. |
| pending | Neither yet. The mark is asked of the origin through the [origin-position exchange](/v1.0.0/resilience/stream-integrity#filling-missing-origin-positions), and the answer settles it. | The bucket is undecided: compared, never repaired, never sealed. |

**The origin's answer decides the state, never this side's copy alone** (#3292). An event the origin lost still carries
the position it was received with; marked held, it would be subtracted from an origin answer that never counted it, and
its window could never match. {verified: IntegrityExclusionAgreementTests.EventsTheOriginLost_AreMarkedNotHeldThere_SoTheirEpochComparesClean_AndTheSealPassesItAsync}

An origin's answer names the bucket it counts each event in (`OriginPosition`'s optional `TenantScope`, `EventType` and
`StreamId`), so a mark is removed from the bucket the origin actually counts it in. An origin on a release before
these fields leaves them out, and the mark takes the bucket of the stored row. An excluded event's own position is not
filled by the answer, because a fill can reorder a stream and rewind its perspectives.

In `wh_integrity_exclusions.origin_state` the states are 0 (pending), 1 (held), 2 (unknown), 3 (counted) and
4 (purged).

### An excluded event the origin still counts {#an-excluded-event-the-origin-still-counts}

{verified: ConvergenceHeldSealTests.ASealHeldByExcludedEventsTheOriginStillCounts_ProvesThemByDigest_LeavesTheNeverCountedOnesUnknown_AndReachesTheHeadAsync, VerifiedPlacementSqlTests.Subset_ExcludedEventsTheOriginStillCounts_AreFoundByDigest_AndMarkedCountedInTheEpochAsync, VerifiedPlacementSqlTests.Subset_AnExcludedEventTheOriginNeverCounted_StaysUnknown_BesideOneItCountsAsync, VerifiedPlacementSqlTests.Adjustment_RemovesACountedMark_FromAWindowHoldingItsEpochWhole_AndFromTheWholeHistory_ButNoWindowedStreamAsync}

An origin answers unknown for two different kinds of event: one it never counted, and one it purged before it kept
per-event positions ([#3321](https://github.com/whizbang-lib/whizbang/issues/3321)). A purge never changes a sealed epoch's
digest, so the origin still counts the second kind. Excluding it takes it out of this side's fold only, which on its own
would leave the epoch short by it.

The two cannot be told apart by the answer, but the origin's digest tells them apart. When the audit compares a sealed
epoch and finds a bucket short, the
[held-subset search](/v1.0.0/resilience/stream-integrity#a-held-subset-is-found-by-its-digest-past-the-caps) looks for the
missing events among those held without a position first, then with the bucket's unknown marks beside them. The marks
whose count and 128-bit digest are exactly the epoch's difference are proven counted there: they become `counted`, the
audit log gets a `counted` entry, and the epoch matches in the same comparison. The events stay excluded. A mark no
digest names stays unknown, and nothing is removed for it.

```mermaid{caption="How the audit tells an excluded event the origin still counts from one it never counted: only an exact, unique digest match changes a mark." tests=["VerifiedPlacementSqlTests.Subset_ExcludedEventsTheOriginStillCounts_AreFoundByDigest_AndMarkedCountedInTheEpochAsync", "VerifiedPlacementSqlTests.Subset_AHeldEventThatIsTheDifference_IsPlaced_WithoutReadingTheExcludedOnesAsync", "VerifiedPlacementSqlTests.Subset_AnExcludedEventTheOriginNeverCounted_StaysUnknown_BesideOneItCountsAsync"]}
flowchart TD
  A[A sealed epoch's bucket is short] --> B{Do held or carried events<br/>explain the difference?}
  B -- yes --> C[Placed as before;<br/>the marks are not read]
  B -- no --> D{Do unknown marks, beside them,<br/>explain it exactly?}
  D -- one match --> E[Those marks become counted in the epoch,<br/>and it matches in the same comparison]
  D -- none, or more than one --> F[Every mark stays unknown;<br/>the difference is reported]
```

This also corrects marks made before this release. No ids are needed and nothing has to be run: the audit finds them at
the epoch the seal stands at.

An event already placed by verification when it is excluded is marked counted at once, in the epoch of its placement.
{verified: VerifiedPlacementSqlTests.Exclude_AnEventPlacedByVerification_IsMarkedCountedInItsEpoch_AndUnexcludePlacesItBackAsync}

**Bounds.** One or two missing events are found among any number of marks. Three or four read pairs, at most
`Whizbang:StreamIntegrity:OriginPositionFill:HeldSubsetMaxPairs`; past it, as many marks as the bound allows are searched,
those nearest the epoch in id order, which is time order. If they hold no match, the seal's stop says so
([`excluded_events`](/v1.0.0/resilience/stream-integrity#health-report-reasons)) and the `held_subset_search_over_bound`
[health fact](/v1.0.0/resilience/stream-integrity#health-facts) counts the epoch: raise the setting. More than four
missing events are found only when they are all of the bucket's candidates, all but four or fewer of them, one stream's,
or the oldest or newest of them.
{verified: VerifiedPlacementSqlTests.Subset_MoreExcludedEventsThanThePairBound_AreSearchedNearestTheEpochFirst_AndSayWhenNoneOfThoseMatchAsync}

| Choice | Why | Locked by |
| --- | --- | --- |
| A mark becomes counted only by a digest proof | The origin's answer is the same for both kinds, and removing an event the origin never counted would break an epoch that matched | `VerifiedPlacementSqlTests.Subset_AnExcludedEventTheOriginNeverCounted_StaysUnknown_BesideOneItCountsAsync` |
| The mark records the epoch, never a position | Only the epoch is proven, so a window that cuts through it cannot say which side the event is on | `VerifiedPlacementSqlTests.Adjustment_RemovesACountedMark_FromAWindowHoldingItsEpochWhole_AndFromTheWholeHistory_ButNoWindowedStreamAsync` |
| Held events are tried before the marks | A held event that explains the difference is placed as it always was; a mark is an operator's decision and is looked at only when nothing else explains it | `VerifiedPlacementSqlTests.Subset_AHeldEventThatIsTheDifference_IsPlaced_WithoutReadingTheExcludedOnesAsync` |

**Rolling deploys.** The answer and the request do not change, so any origin release will do. An instance of the previous
release compares through the same functions and removes a counted mark too.

### Excluded by rule {#excluded-by-rule}

{verified: ConvergencePurgedSurplusTests.AStreamTheOriginPurged_WhoseEventsItNoLongerCounts_IsExcludedByRule_AndTheSealReachesTheHeadAsync, ConvergencePurgedSurplusTests.AnEventAnOperatorUnexcludes_IsNotExcludedByTheRuleAgainAsync}

Two rules exclude an event without an operator, both marked `integrity (by rule)`:

- a duplicate whose stream holds the origin's copy (#2818);
- an event its origin [purged with its whole stream](/v1.0.0/resilience/stream-integrity#an-event-of-a-stream-the-origin-purged) (#3345).

Both are in the exclusion log and are undone like any other mark. The purge rule decides an event once
(`wh_origin_purge_exclusions`): after an operator unexcludes the event, the rule never excludes it again. The event is
counted again, its epoch no longer matches, and it is reported for the operator as `origin_lost_positioned_events`.

### Marking and unmarking {#marking-and-unmarking}

Marking sets the flag, takes the event out of its stream digest (an emptied bucket is removed), refolds the sealed
epochs of its origin lane that counted it, records where the origin holds it, and removes its recorded unknown answer
(the event is resolved by decision). Both marking and unmarking run under the streams' append locks.

**Unmarking is the exact inverse.** An event whose mark was `counted` is placed by verification in the epoch the mark
records, at once, so the epoch stays matched (if the origin's epoch width has changed since, it is held like the others).
Any other event without a position is held again and resolved from scratch: it is asked of its origin again within a lap
of the position walk (`OriginPositionFill:LapPause`, 30 minutes), and it becomes a candidate for placement only after
`OriginPositionFill:UnknownAnswersBeforeResolution` (3) unknown answers, `OriginPositionFill:UnknownRecheckAfter` (one day)
apart. The next audit (`AuditIntervalMinutes`, one day) then places it. With the defaults that is two to three days, and
the seal stays below the event until then.
{verified: VerifiedPlacementSqlTests.Exclude_AnEventPlacedByVerification_IsMarkedCountedInItsEpoch_AndUnexcludePlacesItBackAsync, VerifiedPlacementSqlTests.Unexclude_ACountedMark_WhoseLanesEpochWidthChanged_LeavesTheEventHeldAsync}

Marking also removes the repair-ledger rows of the buckets it touched, so the repair drain never asks again for an
excluded event; the next comparison records a divergence only if one remains after the adjustment.

### How long a mark lives {#how-long-a-mark-lives}

A mark lives exactly as long as the difference it records (#3289).

- **An ordinary purge or reap leaves it.** When this service purges or reaps the stream of an excluded event, the
  origin's sealed count still holds the event. The held mark is what keeps removing it from the origin's answer, so it
  stays, and the window that held the event still compares clean and seals.
- **A retired type ends it.** Once the retired-type purge has removed an excluded event of a
  [retired type](/v1.0.0/fundamentals/events/retired-event-types), neither side counts the type any more, so the mark has
  nothing left to remove. The purge removes those marks (`wh_integrity_exclusion_forget_retired`), logs them per origin
  with the action `forget`, and rewrites the per-origin counts. A mark of a retired type whose event is still stored stays
  until the purge reaches it.
- **An operator's unexclude ends it**, as the exact inverse of the mark.

A history-generation change at the origin re-verifies from the lowered seal, as for every comparison. Compacting old
marks into one correction per type and epoch was considered and not taken: the digest lanes combine, but the by-stream
drill-down still needs each event, so it saves little at operator-scale volumes. Because the comparison reads only the
marks inside its window, the count of marks costs storage, not speed; its growth is visible as a [metric](#metrics).

| Choice | Why | Locked by |
| --- | --- | --- |
| A held mark survives an ordinary purge | The origin still counts the event; without the mark the pair diverges | `IntegrityExclusionAgreementTests.AnExcludedEvent_WhoseStreamThisServicePurged_KeepsItsMark_AndThePairStillAgreesAsync`, `IntegrityExclusionsApiTests.AHeldMark_SurvivesAnOrdinaryPurgeOfItsEventsStreamAsync` |
| A retired type's marks go with their purged events | Neither side counts the type, so the difference has ended | `IntegrityExclusionsApiTests.AMarkOfARetiredType_GoesOnceThePurgeRemovedItsEvent_AndEveryOtherMarkStaysAsync` |
| An ephemeral event is refused | Neither side counts it, so a mark would make the pair disagree | `IntegrityExclusionsApiTests.Exclude_RefusesAnEphemeralEvent_WhichNeitherSideCountsAsync` |
| The marks are a reading, never a health fault | Many exclusions point at an upstream defect to look at, not a broken pair | `IntegrityExclusionMarksReadingTests.TheHealthReport_StatesEachPairsMarks_ZeroForAnOriginWithNone_AndNotReadBeforeTheyAreReadAsync` |

## The API {#the-api}

`IIntegrityExclusions` is registered by both Postgres drivers.

```csharp{title="Exclude, reverse and summarize" description="A dry run of everything unresolved before a time, reversing one request, and the summary" category="Operations" difficulty="INTERMEDIATE" tags=["Stream Integrity", "Exclusions", "Operations"] tests=["IntegrityExclusionSqlTests.DryRun_CountsWhatWouldBeMarkedAndRefused_AndMarksNothingAsync", "IntegrityExclusionSqlTests.AnUnexcludeRequest_ForAnEarlierRequest_UnmarksEveryMarkItMadeAsync", "IntegrityExclusionSqlTests.Summary_CountsEachOriginsMarksByState_AndAnOriginWithNoneHasNoRowAsync"]}
var result = await exclusions.ExcludeAsync(new IntegrityExclusionRequest {
  Reason = "pre-1.0 history recorded under older rules",
  RequestedBy = "operator-a",
  Selection = new IntegrityExclusionSelection {
    Unresolved = IntegrityUnresolvedKinds.All,
    Until = new DateTimeOffset(2026, 11, 1, 0, 0, 0, TimeSpan.Zero),
  },
  DryRun = true,
});

await exclusions.UnexcludeAsync(new IntegrityUnexclusionRequest {
  Reason = "the fix shipped",
  RequestedBy = "operator-a",
  RequestId = earlierRequestId,
});

var summary = await exclusions.SummarizeAsync();
```

- **By ids or by selection, never both.** A reason and who asked are required.
- **Up to `InlineLimit` ids are marked at once** and the outcomes returned. More ids, and every selection, are queued;
  the call returns the request id and the maintenance step applies it.
- **A dry run** counts what would be marked and refused, per origin, and marks nothing (see
  [a dry run first](#a-dry-run-first)).
- **Unexclude** by ids, by the request that made the marks, or by origin (optionally narrowed to types). It is the
  exact inverse of a mark: the flag goes, the events are folded back, the marks and their ledger rows go, and the
  engine resolves the events again from scratch.

### Selections {#selections}

A selection names an origin, stored event types and a `From`/`Until` range of when the events were stored, and, as a
set of `IntegrityUnresolvedKinds` flags, what is currently unresolved ([below](#the-past-everything-unresolved-before-a-time)).
Every condition given must hold. Selections never pick this service's own events, and never an event already excluded.
A selection is walked by event id in bounded batches (`wh_integrity_exclusion_select`), and a flag the database function
does not know picks nothing.
{verified: IntegrityExclusionSqlTests.Select_ByOriginTypeAndTime_WalksInBoundedBatches_AndNeverPicksOwnEventsAsync, LegacyCompositeChildSqlTests.Select_AnEarlierReleasesKinds_PickAsBefore_AndABitItDoesNotKnowPicksNothingAsync}

The [cleanup of this service's own events a consumer sent back](stream-integrity#an-event-this-service-wrote-comes-back)
(`IReturnedOwnEventCleanup`, #3246) is a selection of this kind: the stored types whose namespace this service owns, of
every origin or one, read from the store for the operator so the types need not be listed by hand.
{verified: ReturnedOwnEventCleanupApiTests.Clear_ByDefault_ReportsThisServicesOwnEventsStoredAsReceived_PerOrigin_AndChangesNothingAsync}

### The past: everything unresolved before a time {#the-past-everything-unresolved-before-a-time}

`Unresolved` selects what the engine currently cannot resolve, before `Until`:

| Flag | Selects |
| --- | --- |
| `UnknownAnswers` | Events whose origin answered that it does not know them, recorded before `Until`. |
| `Undecided` | Events held without their origin's commit sequence, stored before `Until`. |
| `Unhealed` | The stored events of repair-ledger stream buckets marked unhealable or exhausted, first seen before `Until`. The events such a bucket is missing are not stored here and stay counted ([#2616](https://github.com/whizbang-lib/whizbang/issues/2616)). |
| `All` | All three. It keeps its value (7): `LegacyDuplicates` is not in it. |
| `LegacyDuplicates` (8) | [Legacy composite children](legacy-composite-children) held without their origin's position whose stream holds the origin's copy: the duplicates the #2818 rule excludes once the origin has answered them unknown, by [the same predicate](legacy-composite-children#one-predicate). What the [legacy duplicate cleanup](legacy-composite-children#clearing-the-duplicates) selects; it is a kind of its own so a selection saved before it picks what it picked then. |

An event its origin keeps answering unknown is resolved without an operator when its stream holds the origin's own copy
of it: it is excluded by rule, `marked_by` `integrity (by rule)`, after `OriginPositionFill:UnknownAnswersBeforeResolution`
answers. The rest are reported with the selection to use (`Unresolved = UnknownAnswers`); see
[an event the origin never stored is resolved](stream-integrity#an-event-the-origin-never-stored-is-resolved).

### A dry run first {#a-dry-run-first}

Run a selection as a dry run first, read the counts per origin and outcome, then repeat it without `DryRun`. A dry run
reads the selection (bounded windows of the store, as the step does) and stops at 100,000 events, saying so with
`Capped`.

### The summary {#the-summary}

`SummarizeAsync` (and `GET {prefix}`) answers, per origin with any mark, how many events are excluded, how many are
pending an answer from the origin, how many the origin does not know (`UnknownToOrigin`), how many it still counts though
it cannot name them (`CountedWithoutPosition`), when the last mark was made, and how many
requests are still queued.

## The operator endpoints {#the-operator-endpoints}

Opt-in, beside the [dead-letter](/v1.0.0/operations/dead-letter-queue/operator-api) and
[redelivery](/v1.0.0/resilience/stream-integrity#operator-redelivery) endpoints, and like them unauthenticated until the
host requires authorization on the returned group:

```csharp{title="Mapping the operator endpoints" description="The opt-in exclusion endpoints, behind the host's authorization" category="Operations" difficulty="BEGINNER" tags=["Stream Integrity", "Exclusions", "ASP.NET Core"] tests=["IntegrityExclusionEndpointsTests.Get_AnswersTheSummary_ForEveryOriginOrOne_AndRefusesAnOriginThatIsNotAnIdAsync"]}
app.MapWhizbangIntegrityExclusionEndpoints()          // "/whizbang/integrity/exclusions"
   .RequireAuthorization("operators");
```

| Endpoint | Body | Answer |
| --- | --- | --- |
| `POST /whizbang/integrity/exclusions` | `{ "reason", "requestedBy", "eventIds"?, "selection"?, "dryRun"? }` | `200` with the outcomes (applied at once, or a dry run), `202` with the request id (queued), `400` with the reason |
| `POST /whizbang/integrity/exclusions/unmark` | `{ "reason", "requestedBy", "eventIds"?, "requestId"?, "originServiceId"?, "eventTypes"? }` | the same |
| `GET /whizbang/integrity/exclusions?origin={id}` | | the summary |

```json{title="A dry run over HTTP" description="The body that counts everything unresolved before a time, marking nothing" category="Operations" difficulty="BEGINNER" tags=["Stream Integrity", "Exclusions", "HTTP"]}
{ "selection": { "unresolved": "All", "until": "2026-11-01T00:00:00Z" },
  "reason": "pre-1.0 history recorded under older rules", "requestedBy": "operator-a", "dryRun": true }
```

### Requests and the maintenance step {#requests-and-the-maintenance-step}

Queued requests are applied by `IntegrityExclusionStep`, as archive restore requests are: in the maintenance cycle,
under the maintainer duty, idle-gated, oldest request first, at most ten batches of `BatchSize` events a cycle. A
request whose batch fails is marked `Failed` with the error and the others go on. Marking is never on a receive path.

## The audit log {#the-audit-log}

Every mark and unmark writes `wh_integrity_exclusion_log`: the action, the origin, the request, how many events, the
reason and who asked, per origin and batch. It is append-only; rows older than `LogRetention` are removed by the step.
Each batch also logs a **Warning** per origin naming the count, the reason and who asked; refusals are logged with
their reasons. Exclusions are not emitted as audited system events.

A search that proves excluded events counted at their origin writes a `counted` entry, asked by `held-subset-search`.

## Metrics {#metrics}

| Instrument | Kind | Meaning |
| --- | --- | --- |
| `whizbang.stream_integrity.excluded_events` | Gauge, per `origin_service_id` | Received events excluded, from the per-origin counts |
| `whizbang.stream_integrity.exclusions_pending` | Gauge, per `origin_service_id` | Marks whose place at the origin is not known yet; their buckets are undecided |
| `whizbang.stream_integrity.exclusions_marked` | Counter, per `origin` | Events marked |
| `whizbang.stream_integrity.exclusions_unmarked` | Counter, per `origin` | Marks reversed |
| `whizbang.stream_integrity.exclusion_marks` | Gauge, per `origin_service_id` and `state` (`held`, `pending`, `unknown`) | The marks in each state, published by the exclusion step each cycle; an origin's three series sum to its marks. `held` includes the marks counted in a proven epoch (#3321). Growth points at an upstream defect (#3289) |

The [integrity health report](/v1.0.0/resilience/stream-integrity#integrity-health-report) states each pair's marks the
same way (`IntegrityPairReport.ExclusionMarks`, and "N exclusion marks (H held at the origin, P pending its answer, U
unknown to it)" in an unhealthy pair's log line). It is information: marks never make a pair unhealthy. Before the
exclusion step has read them, the report says they were not read yet, never 0.

## Cost {#cost}

- **Folds** pay one more bit test inside the eligibility expression they already evaluate. No index changed, no join.
- **Comparisons** issue one indexed read of the marks per origin answer; for an origin with no marks it is one index
  probe that returns nothing.
- **A comparison of one sealed epoch** probes one index per short bucket for an unknown mark. Only a bucket that has one
  is searched again.
- **Marking** is batched, bounded and idle-gated.

## Services on different rules versions {#the-mixed-version-pause}

Testing the flag changes the eligibility rule, so `RuleSemantics.ELIGIBILITY_SQL_VERSION` moved from 1 to 2 and the
rules library's own version track (`src/Whizbang.Rules/rules-version.txt`) moved to `4.0.0`. The
[pair guard](/v1.0.0/resilience/stream-integrity#the-pair-guard) compares what the rules mean (the rules versions and
each shared type's rule hash), never the package version, so an ordinary upgrade pauses nothing. Only a real change in
the rules, like this one, does.

All instances of one service deploy together; different services may not. Since #2615 a pair whose services run
different rules versions compares under the highest version both support
([rule version negotiation](/v1.0.0/resilience/stream-integrity#rule-version-negotiation)). Eligibility SQL 2 changes
only what a receiver leaves out of its own comparison (an origin never excludes its own events), so a service on this
release still compares with one on eligibility SQL 1 from the same stored digests. **A pair is paused** only when the
two share no version: one runs a release older than the other's floor, or newer than everything the other supports.
Nothing is compared, verified, repaired or redelivered across a paused pair, so nothing is falsely repaired, and it
resumes on its own with the first message after the two share a version. This is an expected state between services
that upgrade separately, not a fault, so it is reported apart from a real halt:

- one **Warning** per paused pair, "Integrity paused for the pair with '...'", naming the versions each side supports
  and which side must upgrade;
- `whizbang.stream_integrity.pair_rules_version_pauses` counting the pause (tagged by side), and
  `whizbang.stream_integrity.pair_state` reporting the pair `paused` (a real halt reports `halted`);
- once the pause outlasts `PairGuard:HaltedAlertAfter` (two hours by default), one more **Warning**, "still paused", and
  `whizbang.stream_integrity.pair_rules_version_pause_alerts`. **Never** the Critical pair-halt alert or
  `pair_halt_alerts`, which stay for pairs that disagree on a type's rules or send no rules at all.

A release from before #2615 compares only one version, so between it and a release on a different version it is the
older release that pauses (a release before integrity exclusions halts instead) until the newer one learns its version: see
[rule version negotiation](/v1.0.0/resilience/stream-integrity#rule-version-negotiation). Shipping the rules library on
its own version, so a rules change can be rolled out ahead of everything else, is the remaining packaging step:
[#2378](https://github.com/whizbang-lib/whizbang/issues/2378).

### Rolling a consumer back past this release {#rolling-back-with-exclusions}

Unmark every exclusion before rolling a consumer back to a release before this one. The schema keeps the eligibility
SQL 2 rule (migrations do not roll back), but the older binary does not subtract the exclusion adjustment, so a bucket
holding an excluded event the origin still holds compares as mismatched. Unmarking first puts the events back in every
fold before the older binary reads them.

## Configuration {#configuration}

`Whizbang:StreamIntegrity:Exclusions`:

| Key | Default | Meaning |
| --- | --- | --- |
| `BatchSize` | `1000` | Events one maintenance batch marks or unmarks. At least 1. |
| `InlineLimit` | `100` | The most ids a call marks at once; more are queued. `0` queues every call. |
| `LogRetention` | `365.00:00:00` | How long the audit log and finished requests are kept. Must be positive. |

See the [configuration reference](/v1.0.0/operations/configuration/configuration-reference).

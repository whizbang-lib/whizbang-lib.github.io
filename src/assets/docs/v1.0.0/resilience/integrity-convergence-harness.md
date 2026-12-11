---
title: Integrity Convergence Harness
pageType: guide
version: 1.0.0
category: Resilience
order: 6
description: >-
  How a stream-integrity change is proven before it merges: the convergence harness runs the whole engine over real
  service pairs to a fixed point and names every remaining blocker, and the era matrix holds, for every mechanism and
  every historical data era, a test or the reason none is needed.
tags: 'stream-integrity, convergence, harness, snapshot, era-matrix, liveness, testing, contributors'
codeReferences:
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Core/Workers/RepairDrainWorker.cs
  - src/Whizbang.Core/Workers/IntegrityLedgerRecheckWorker.cs
  - src/Whizbang.Data.Postgres/OriginPositionFillStep.cs
  - src/Whizbang.Data.Postgres/VerifiedPlacementStep.cs
  - src/Whizbang.Data.Postgres/IntegrityExclusionStep.cs
  - scripts/integrity/Export-ConvergenceSnapshot.ps1
  - scripts/integrity/convergence-snapshot-export.sql
  - scripts/integrity/convergence-snapshot-tables.json
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceScenarioTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceSnapshotTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceSnapshotSpecGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEraMatrixGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEraFixtureTests.cs
---

# Integrity convergence harness

[Stream integrity](/v1.0.0/resilience/stream-integrity) seals a consumer against an origin only when every check
agrees, so a deployed pair shows only the first thing holding it. For a while, defects were found one layer at a
time: ship a fix, deploy, see what blocks next. The convergence harness closes that loop in a test. It loads a pair of
services, runs every integrity mechanism of the engine on an injected clock until nothing changes, and reports, per
pair, either "sealed to the origin's head" or every remaining blocker with its reason.

Every stream-integrity change is proven by it before it merges: the harness converges on the scenario set with the
change, and did not without it. The [era matrix](#the-era-matrix) holds the other half: every integrity mechanism
meets every historical data shape an earlier release wrote, in a test or with a written reason it cannot.

## What a run does {#what-a-run-does}

```mermaid{caption="A convergence run: the cycle repeats a day apart until the pair is quiescent or the run is spent; the census then says where the pair ended and why." tests=["ConvergenceScenarioTests.Scenario_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync"]}
flowchart LR
  load["Load a pair<br/>(scenario or snapshot)"] --> cycle
  subgraph cycle["One cycle (clock + 1 day)"]
    direction TB
    a["origin: close epochs, checkpoint"] --> b["consumer: close epochs, audit"]
    b --> c["repair drain"] --> d["ledger re-check"]
    d --> e["origin-position fill"] --> f["verified placement"] --> g["exclusions"]
  end
  cycle --> q{"progress or churn<br/>this cycle?"}
  q -- "yes, cycles left" --> cycle
  q -- "quiet twice / run spent" --> census["Census of both stores"]
  census --> verdict["Verdict + report"]
```

1. **Load a pair.** An origin and a consumer over two real PostgreSQL stores, with the real integrity receptors
   between them. A scenario builds the pair from synthetic data through the engine's own write paths; a snapshot loads
   one exported from a real system ([below](#exporting-a-snapshot)).
2. **Run the cycle.** Each mechanism runs once through its own entry point: the maintenance worker's epoch closure,
   the checkpoint, the audit worker, the repair drain, the ledger re-check, the origin-position fill, verified
   placement and the exclusion step, then, on both sides, metadata distillation and every maintenance step that settles
   old data (written-here restoration, misattributed-origin correction, the archived position index, the purge-marker backfill, the
   received-stream re-sequence, the superseding and ephemeral history steps, the lifecycle and id-lane backfills), the
   archive restore step and the stream disposition. Whatever a step sends travels the wire to the other side, where it
   is recorded in the integrity delivery queue and handled by that side's drain, as a deployed service handles it, until
   the wire is quiet. A side can archive to the table or to an in-memory object store through the engine's object
   archive coordinator. The clock moves a day per cycle, so every daily re-ask, back-off and
   re-check falls due exactly when its cycle runs. Nothing waits on real time.
3. **Repeat to a fixed point.** After each cycle the harness hashes both stores, table by table, into **progress**
   (an event stored, a position filled, a placement made, a ledger row opened or given up, the seal advanced) and
   **churn** (an attempt counter, an answer count, an ask's time, a walk's cursor). Columns that change every cycle by
   design, such as a received checkpoint's time, are **heartbeat** and count as neither. A position walk that rewrites
   its row on a lap that asks nothing is churn, by the owner's ruling: a lap with nothing to do should leave no write. A state the pair has been in
   before is not progress either: a repair that gives up, is re-armed and gives up again returns the pair to where it
   was, and counts as churn. Two cycles in a row with
   neither progress nor churn: the pair is quiescent. A run that never goes quiet stops after 20 cycles and is judged
   by its last three.
4. **Take the census.** An oracle over the two stores' rows, independent of the engine's own bookkeeping, matches every
   event the origin wrote (live, archived, or purged with its position kept) to what the consumer holds, by id, by
   legacy composite-child identity and by purge, and classifies everything above the seal that does not match. Below
   the seal it must find nothing: a difference there is a seal over a mismatch, the one outcome that is never allowed.
   An event the census cannot position (purged before positions were kept, and never placed) that the seal has passed
   anyway is listed as unsettled rather than blocking: the engine's own folds accounted for it, and the report says so.

## The verdict {#the-verdict}

Each run ends in a verdict with four parts.

| Part | Values |
|---|---|
| Outcome | **Sealed** (the seal reached the origin's sealable head: the end of its closed epochs) or **Stopped** |
| First blocker | for a stopped pair, the lowest blocking position's kind, from the table below |
| Liveness | **NoFixedPoint**, **RepeatsWithoutProgress**, **RepeatedAsk**, **DuplicateAskWithinACycle**, **AskedPastTheBound**, **EscalatedMoreThanOnce**, **IntegrityTrafficBecameHandlerWork** |
| Sealed over a difference | must be false: a difference below the seal, or an event the seal passed that nobody positioned, placed or excluded with a recorded reason (#3014) |

A pair **converges** when it is sealed to the origin's head, nothing is sealed over, and liveness is clean. Every
scenario asserts exactly that.

### Blocker kinds {#blocker-kinds}

| Kind | What the census found | Issues |
|---|---|---|
| NeverReceived | The origin wrote the event; the consumer holds nothing for it. | |
| MissingFromArchivedStream | As above, and the consumer archived the stream, so a redelivery is refused. | #2993 |
| HeldWithoutPosition | The consumer holds the event without the origin's position. | #2544 |
| PositionMismatch | The consumer holds the event at a position the origin did not write it at. | |
| LegacyChildUnplaced | The consumer holds a composite child under the id it derived before #2266, unpositioned. | #2962 |
| LegacyChildUnplacedBesideExcludedDuplicate | As above, beside an excluded duplicate of the same composite. | #2991 |
| LegacyChildPlacedUnderItsLegacyId | Placed at the origin's position, but every fold hashes the legacy id. | #2991 |
| PurgedBeforePositionsKeptUnplaced | An event of a stream the origin purged before it kept positions, neither positioned nor placed. | #2967, #2979 |
| UnknownToOrigin | An event the origin never stored under any id the census can relate it to. | #2818 |
| Unexplained | No difference in the stores, yet the seal stopped short. Always a defect in the engine or the harness. | |

### Liveness findings {#liveness-findings}

- **NoFixedPoint**: progress still changed at the end of the run.
- **RepeatsWithoutProgress**: at the end of the run, churn still moved while nothing progressed: a retry, a re-ask or
  a walk that neither advances nor escalates.
- **RepeatedAsk**: the same ask (kind, range, cursor and subjects) sent in more than one of the last cycles. The
  audit's scheduled windowed ask is a heartbeat and does not count; drill-downs, position asks, redeliveries,
  narrowing and re-checks do.
- **DuplicateAskWithinACycle**: the same request (origin, subjects, kind) sent more than once in one cycle (#3016). A
  cycle's requests are counted kind by kind: manifest asks, redeliveries and position asks each past their own count
  before the cycle. Counted from one combined list, earlier cycles' requests were read as new, and no scenario has sent
  a request twice in a cycle since that was corrected.
- **AskedPastTheBound**: an event asked of its origin more often than the unknown-answer bound allows. After
  `UnknownAnswersBeforeResolution` unknown answers, a run of N cycles may ask it at most log2(N) + 1 more times, which a
  limit or an exponential back-off satisfies and a daily re-ask does not (#3015).
- **EscalatedMoreThanOnce**: the same escalation to an operator raised in more than one cycle; an event escalates once
  (#3015).
- **IntegrityTrafficBecameHandlerWork**: a redelivered event the consumer already stored was queued as new,
  dispatchable inbox work (#3007).

### Reading a report {#reading-a-report}

A failing scenario prints its report. It names the verdict, the seal and how far the origin can be sealed, every
blocker grouped by kind with up to three examples and what the engine recorded about each (answers, placements,
exclusions), repeated and duplicate asks, the ledger's open rows, a line per cycle naming the tables that progressed or
churned, and the last cycle's engine log, so the engine's own account ("the first unproven position lies in [20, 30)")
sits next to the census's.

## The scenario set and the gate {#the-scenario-set}

Each scenario reproduces, from synthetic data through real types, a shape deployed pairs were found stuck in, and
asserts that the pair converges. A scenario whose fixes have not landed is red, by the owner's decision; the harness
branch merges together with the fixes that turn it green. That is the definition of done for an integrity change: the
harness converges on the set with the change, and did not without it.

| Scenario | Shape | Converges once | Fails today because |
|---|---|---|---|
| `purged-before-positions-kept` | An origin purged item streams before it kept positions; one held event lies between neighbours of two epochs | #2967, #2979, #3014, #3015 | the seal passes an event nobody can position (#3014); on develop the event is also escalated once per audit past the unknown-answer bound (#3015) |
| `legacy-children-beside-an-excluded-duplicate` | A consumer holds a composite's children under ids it derived before #2266, and one of them as an excluded duplicate | #2962, #2991, #3015 | the held set names the excluded duplicate, so the children stay unplaced (#2991) |
| `legacy-children-placed-under-their-legacy-ids` | The same children placed at the origin's positions, still folding under their legacy ids | #2962, #2991 | the folds hash the legacy ids |
| `stream-archived-before-its-history-arrived` | A consumer archived a stream while it lacked an origin event of it | #2993 | the repair is refused, given up, re-armed and given up again |
| `seal-re-answer-older-than-the-deduplication-window` | An epoch of 4,400 events, 1,200 missing at the consumer, every deduplication row of the rest past retention, at the default bulk threshold | #3007 | the 2,799 redelivered events the consumer already stored become dispatchable inbox work |
| `seal-re-answer-at-a-lowered-bulk-threshold` | The same shape, small, with the bulk threshold lowered to its one missing event | #3007 | as above, for 9 events |

### An origin that rewrites its history {#an-origin-that-rewrites-its-history}

A rewrite of an origin's folded history (a refold or a reclassification) changes its history generation and drops
every consumer's seal to the lowest position it rewrote (#2262); the consumer then re-verifies from there, one audit a
day, each audit at most `MaxAuditWindowsPerAudit` windows of `MaxAuditWindowSequences` positions (2,500,000 at the
defaults). A deployed origin changed its generation twice in four hours. The harness models it at a scale where one
audit re-verifies 50 positions of a 130-position history:

| Day | Rewritten from | Seal after the day's audit |
|---|---|---|
| 1 | 0 and 65 | 0 of 130 |
| 2 | 0 and 65 | 50 of 130 |
| 3 | 0 and 65 | 0 of 130 |
| 4 to 6 | 0 and 65 | 50, 0, 50 of 130 |

With a rewrite before every audit the seal never reaches the head again: a history longer than one audit's reach
cannot catch up while the origin rewrites its start at least once per audit interval. That is a blocker, and the
scenario asserts the seal reaches the head between rewrites
{verified: ConvergenceRewriteTests.AnOriginRewritingItsHistoryTwiceADay_LeavesTheConsumersSealAtTheHeadAfterEveryAuditAsync}.
Once the origin stops, the seal returns in one audit more than the history needs: the first audit after a rewrite
learns of it and drops the seal, and re-verification starts with the next
{verified: ConvergenceRewriteTests.OnceTheOriginStopsRewriting_TheSealReturnsToTheHead_InTheAuditsItsHistoryNeedsAsync}.

## Exporting a snapshot {#exporting-a-snapshot}

A snapshot is one service database's integrity state as JSON lines: event stores, archives and their position
indexes, purge records, digests and epochs, integrity tables, deduplication and inbox rows. Export every service of the
pairs you want to replay, each origin and each consumer, with the same salt:

```powershell{
title: "Export one service's integrity state as an anonymized snapshot"
description: "Runs the read-only export against one database; repeat for every service of the pairs, with the same salt."
category: "Diagnostics"
difficulty: "ADVANCED"
tags: ["stream-integrity", "snapshot", "export", "psql"]
}
$env:PGPASSWORD = '...'
$salt = '<a fresh secret, the same for every database of this snapshot>'
pwsh scripts/integrity/Export-ConvergenceSnapshot.ps1 -ConnectionString 'host=db user=reader dbname=orders' `
  -Salt $salt -OutputPath ./snapshot/origin.ndjson
pwsh scripts/integrity/Export-ConvergenceSnapshot.ps1 -ConnectionString 'host=db user=reader dbname=billing' `
  -Salt $salt -OutputPath ./snapshot/consumer.ndjson
```

- **Read-only.** The session is set read-only before anything runs; a read-only role is enough.
- **Scrubbed, in both modes.** Payload bodies are never exported. Type names, tenants, service and operator names, business keys and
  free text become aliases derived from the salt: equal names alias equally on every database exported with the same
  salt, so the two sides still compare, and an alias cannot be read back without the salt. Version suffixes of type
  names are kept, so version-free comparisons still hold.
- **Refuses what it does not know.** A text or document column that `convergence-snapshot-tables.json` does not
  classify stops the export with an error naming it, so a column a later release adds can never leak a name.

The first line of a snapshot is its manifest: the format version, whether it is anonymized, the service's id, a check
of the salt (so two files exported with different salts are noticed) and the highest migration the database ran.

### Snapshot policy {#snapshot-policy}

The owner's decision on #3010:

- **Anonymized snapshots may be committed**, and only those. An anonymized export (the default) remaps every id (event,
  stream, message, service) through one mapping derived from the salt, moves every time and the time inside every id by
  one offset derived from the salt, aliases every name, drops every payload, and recomputes every stream digest over the
  remapped ids. It holds no id of its source and replays to the verdict the source reaches
  {verified: ConvergenceAnonymizedSnapshotTests.AnAnonymizedExport_ReplaysToTheVerdictOfTheRawOne_AndHoldsNoIdOfItsSourceAsync}.
- **What no remap can recompute blocks it.** A digest is an XOR fold over a hash of each event id and the id's two halves,
  so a fold over events the snapshot does not hold cannot be recomputed under new ids, and a single-event fold's id lanes
  are the id itself. The anonymized export refuses, naming the tables and rows, when the database holds: carried folds
  of cut, purged or archived history (`wh_stream_digests` carried lanes), stream buckets that fold events it does not
  hold, sealed epochs and removed-history folds (`wh_digest_epochs`, `wh_digest_epoch_removed`), derived composite-child
  ids (events sharing the first 80 bits of their id), and any other table with a fold or derived id the export does not
  recompute {verified: ConvergenceAnonymizedSnapshotTests.AnAnonymizedExport_OfAShapeNoRemapCanRecompute_IsRefused_NamingWhatBlockedItAsync}.
- **Those shapes are covered by synthetic scenarios**, built from real types with fresh ids: purged history, archived
  history and legacy composite children each have one.
- **A raw export stays possible for local diagnosis** (`-Raw`): the source's ids and times, names aliased, payloads
  dropped. Its manifest says it must never be committed, the script refuses to write it inside a git repository, and a
  guard fails if one is ever added to the repository
  {verified: ConvergenceAnonymizedSnapshotTests.NoRawSnapshot_IsEverInTheRepository_AndEveryCommittedOneIsAnonymizedAsync}.

### Replaying a snapshot {#replaying-a-snapshot}

`ConvergencePair.FromSnapshotAsync` loads an origin's and a consumer's snapshot into fresh, migrated stores, with
triggers off so nothing is folded twice and every sequence moved past the rows that use it, and the pair consumes every
type it holds from the origin. The replayed origin owns the namespaces of the types it wrote, as a live origin owns
its contracts' namespace: an origin with owned domains reports only the types inside them, so an origin owning a
namespace the snapshot's renamed types are not in would answer every window empty, and the consumer would seal what it
never compared. Domain claims are not exported for the same reason; the origin's checkpoint announces them again on the
first cycle. `ConvergenceRunner.RunAsync` then runs it like any scenario. A pair exported and
replayed reaches the verdict it reached where it was taken
{verified: ConvergenceSnapshotTests.APairExportedAndLoaded_ReachesTheVerdictItReachedWhereItWasTakenAsync}, and an
export holds no payload or name while equal names alias equally on both sides
{verified: ConvergenceSnapshotTests.TheExport_HoldsNoPayloadOrName_AndAliasesEqualNamesEquallyOnBothSidesAsync}.

## Adding a scenario {#adding-a-scenario}

1. Build the pair in `ConvergenceScenarios` from the [era fixtures](#the-era-matrix): each writes one historical shape
   through the engine's own write paths, or by undoing exactly what a later release added.
2. Write payloads as real records and take type names from the framework's own rendering. Never write JSON or a type
   name by hand.
3. Add it to `ConvergenceScenarios.All` with the issues it reproduces and run it once: the failure prints the report.
   Record the verdict the issue describes. Name it by its shape, never by a service.

## The era matrix {#the-era-matrix}

An **era** is a shape an earlier release wrote that the current one no longer writes: commit sequences stamped before
migration 197, received events with no origin stream version, legacy composite-child ids, purges before positions were
kept, streams archived before their history arrived, deduplication rows past retention, excluded duplicates, and more.
Each era has a definition: where the change that stopped it is, what was written, how to recognize it in data (a query
over one store, or the census for a shape only a pair shows), and a fixture that writes it, proven by its recognizer
{verified: IntegrityEraFixtureTests.EachEraFixture_WritesTheShapeItsRecognizerCounts_OnAPairThatHeldNoneOfItAsync}.

The era list is derived by machine where it can be. Every column a later migration added to a history table names the
era its absence opens, or says why it opens none, and a new column fails a guard until it does
{verified: IntegrityEraFixtureTests.EveryColumnOfEveryHistoryTable_NamesTheEraItsAbsenceOpens_OrWhyItOpensNoneAsync}.
Every maintenance step that settles old data names the era it settles.

A **mechanism** is a part of the engine that moves integrity state: folds, the checkpoint, the audit with its seal and
re-answer, repair and redelivery, the ledger re-check, the origin-position fill, placement and exclusion. The list is
derived from the code: every maintenance step, hosted worker and receptor of the shipped engine is found by reflection
and classified, and an unclassified one fails a guard
{verified: IntegrityEraMatrixGuardTests.EveryEntryPointOfTheEngine_IsClassified_AndNoClassificationIsStaleAsync}.

The matrix holds, for every mechanism and every era, a linked test, a written "cannot occur, because", or a counted
gap. A guard fails when a row or a cell is missing, when a linked test does not exist, and when the number of gaps
changes without the count being changed with it
{verified: IntegrityEraMatrixGuardTests.TheGaps_AreTheOnesKnown_SoClosingOneLowersTheCountAndNoneIsAddedSilentlyAsync}.

Every one of the 22 eras has a fixture, proven by its recognizer. The two declaration eras run against a declared
catalog (a type declared ephemeral, and a type declared superseding by the engine's registry) that the harness gives
the pair, since a store does not hold the catalog's declarations. Each era is also run through the whole engine, every
mechanism at once, and must converge {verified: IntegrityEraFixtureTests.EachEra_RunThroughTheWholeEngine_ConvergesAsync};
that run is the matrix's test for every cell that had no focused one. The matrix holds 22 eras and 8 mechanisms: 35
cells that cannot occur, each with its reason, no recorded gap, and a test for every other cell.

The pair runs as a deployed one does: the origin's checkpoint worker sends real checkpoints, announcing the domains the
origin owns, which the consumer's checkpoint receptor records for the misattribution correction; every event's first
hop names the service that wrote it, and metadata distillation turns it into the route written-here restoration reads
as its proof; and the consumer keeps one audit worker across cycles, so the opt-in checks come due on their count.

Twelve eras converge through the whole engine today, among them the lane-split era once the pair ran as a host runs.
Ten do not, each red with its reason:

| Era | Where the run ends |
|---|---|
| Streams archived before their history arrived; archived before cuts carried their digest | stopped at the missing event: the repair is refused, given up and re-armed, and the drill-down is asked again every audit (#2993) |
| Legacy composite-child ids | placed under the legacy ids and sealed past them (#2991, #3014) |
| Purged before positions were kept | sealed; on develop the unplaceable event is escalated to an operator once per audit instead of once (#3015) |
| Received without an origin position; integrity-excluded duplicates; misattributed origin; written here, stored under another origin | sealed, but the consumer's position walk rewrites its row on every lap though it asks nothing, so the pair repeats without progress (#3015). The pair itself settles: the misattribution correction and written-here restoration both run, once the origin's owned domains arrive by its checkpoints and the writer's hop rides the envelope |
| Origin history only in its archive; object archives before positions were kept | stopped at the event the consumer never received: the windowed stream comparison leaves archived history out, so the daily drill-down finds no stream to repair and nothing asks for the event (#3034) |

Some of what once held eras red was the harness's own: requests counted from one combined list read earlier cycles'
position asks and redeliveries as new. Counted kind by kind, no era sends a request twice in a cycle.

## Limits {#limits}

- The database measures some waits on its own clock, which no injected clock moves. The harness zeroes the ones shorter
  than a cycle (the divergence report cooldown and the repair back-off), which on a day-long cycle is what the defaults
  give. Longer waits, such as the deduplication retention, are reached by the era fixtures.
- Sealed epochs are refused by the anonymized export as a whole, though only those that fold removed events strictly
  need to be: telling the two apart needs the eligibility rule each epoch was folded under. A snapshot is therefore
  best taken before its epochs close, or exported raw for local diagnosis.

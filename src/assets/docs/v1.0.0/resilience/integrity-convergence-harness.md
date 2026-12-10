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
   placement and the exclusion step. Whatever a step sends travels the wire to the other side's receptor, and its
   answer comes back, until the wire is quiet. The clock moves a day per cycle, so every daily re-ask, back-off and
   re-check falls due exactly when its cycle runs. Nothing waits on real time.
3. **Repeat to a fixed point.** After each cycle the harness hashes both stores, table by table, into **progress**
   (an event stored, a position filled, a placement made, a ledger row opened or given up, the seal advanced) and
   **churn** (an attempt counter, an answer count, an ask's time, a walk's cursor). Columns that change every cycle by
   design, such as a received checkpoint's time, are **heartbeat** and count as neither. A state the pair has been in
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
| Liveness | **NoFixedPoint**, **RepeatsWithoutProgress**, **RepeatedAsk**, **DuplicateAskWithinACycle**, **IntegrityTrafficBecameHandlerWork** |
| Sealed over a difference | must be false |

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
- **DuplicateAskWithinACycle**: the same ask sent more than once in one cycle (#2992's duplicate follow-ups).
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
records the verdict the harness reaches on it today. A scenario whose fix has not landed records the blocker its issue
describes, so the suite is green without the fix and fails the moment anything moves the pair. The change that fixes it
turns the recorded verdict into "converges" in the same pull request. That is the definition of done for an integrity
change: the harness converges on the set with the change, and did not without it.

| Scenario | Shape | Issues | Verdict recorded before the fix |
|---|---|---|---|
| `legacy-children-beside-an-excluded-duplicate` | A consumer holds a composite's children under ids it derived before #2266, and one of them as an excluded duplicate | #2962, #2991 | Stopped at LegacyChildUnplacedBesideExcludedDuplicate; repeats without progress, repeated asks, duplicate asks |
| `legacy-children-placed-under-their-legacy-ids` | The same children placed at the origin's positions, still folding under their legacy ids | #2962, #2991 | Stopped at LegacyChildPlacedUnderItsLegacyId; repeats without progress, repeated asks, duplicate asks |
| `stream-archived-before-its-history-arrived` | A consumer archived a stream while it lacked an origin event of it | #2993 | Stopped at MissingFromArchivedStream; the repair is refused, given up, re-armed and given up again |
| `purged-before-positions-kept` | An origin purged item streams before it kept positions; one held event lies between neighbours of two epochs | #2967, #2979 | Sealed, but the event no placement can verify is asked of the origin every day, without end |
| `seal-re-answer-older-than-the-deduplication-window` | The consumer stores the history a re-answer redelivers, its deduplication rows past retention | #3007 | Sealed, but the redelivered history became dispatchable inbox work |

{verified: ConvergenceScenarioTests.Scenario_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync}

The seal re-answer scenario lowers the bulk-backfill threshold to its one missing event, so a deficit of one takes the
path a deficit of thousands takes on a deployed system: the origin redelivers the whole window of the type.

## Exporting a snapshot {#exporting-a-snapshot}

A snapshot is one service database's integrity state as JSON lines: event stores, archives and their position
indexes, purge records, digests and epochs, integrity tables, deduplication and inbox rows. Export every service of the
pairs you want to replay, each origin and each consumer, with the same salt:

```powershell{
title: "Export one service's integrity state as a scrubbed snapshot"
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
- **Scrubbed.** Payload bodies are never exported. Type names, tenants, service and operator names, business keys and
  free text become aliases derived from the salt: equal names alias equally on every database exported with the same
  salt, so the two sides still compare, and an alias cannot be read back without the salt. Version suffixes of type
  names are kept, so version-free comparisons still hold.
- **Refuses what it does not know.** A text or document column that `convergence-snapshot-tables.json` does not
  classify stops the export with an error naming it, so a column a later release adds can never leak a name.
- **Ids are kept.** Event and stream ids are what integrity compares, and legacy composite-child ids are derived from
  them. Keep a snapshot of a real system with the access you would give its database, never in a repository.

The first line of a snapshot is its manifest: the format version, the service's id, a check of the salt (so two files
exported with different salts are noticed) and the highest migration the database ran.

### Replaying a snapshot {#replaying-a-snapshot}

`ConvergencePair.FromSnapshotAsync` loads an origin's and a consumer's snapshot into fresh, migrated stores, with
triggers off so nothing is folded twice and every sequence moved past the rows that use it, and the pair consumes every
type it holds from the origin. `ConvergenceRunner.RunAsync` then runs it like any scenario. A pair exported and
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

At the start, the matrix holds 22 eras and 8 mechanisms: 54 cells with a test (existing tests and the convergence
scenarios), 35 that cannot occur, each with its reason, and 87 recorded gaps. The gaps are the program's backlog: most
are in eras derived from the schema and the era-settling maintenance steps, which no test reached before.

## Limits {#limits}

- The database measures some waits on its own clock, which no injected clock moves. The harness zeroes the ones shorter
  than a cycle (the divergence report cooldown and the repair back-off), which on a day-long cycle is what the defaults
  give. Longer waits, such as the deduplication retention, are reached by the era fixtures.
- The cycle does not yet run the integrity delivery queue, the stream disposition, the archive restore step, or the
  steps that settle an era (the guard lists each, with why).
- The harness has no object store, so the era of object-store archives before positions were kept has no fixture yet.

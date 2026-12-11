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
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceCapabilityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceWarningsTests.cs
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
| Liveness | **NoFixedPoint**, **RepeatsWithoutProgress**, **RepeatedAsk**, **DuplicateAskWithinACycle**, **AskedPastTheBound**, **EscalatedMoreThanOnce**, **WarnsWithoutProgress**, **IntegrityTrafficBecameHandlerWork** |
| Sealed over a difference | must be false: a difference below the seal, or an event the seal passed that nobody positioned, placed or excluded with a recorded reason (#3014) |
| Capability findings | what a run's [capabilities](#capabilities) found; none without them |

A pair **converges** when it is sealed to the origin's head, nothing is sealed over, liveness is clean and no capability
found anything. Every scenario asserts exactly that.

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
- **WarnsWithoutProgress**: the same warning logged in two or more cycles that moved nothing
  ([the repeated-warning detector](#the-repeated-warning-detector)).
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

## Capabilities {#capabilities}

A replayed history is static: once the pair is built, nothing writes, restarts or upgrades. A deployed pair converges
while all of that happens. A **capability** adds one such condition to any era or scenario, through hooks the runner
calls around each cycle and each step. It disturbs the pair in the run's first cycles only, and those cycles never count
toward quiescence; the runner then runs the pair to its fixed point as usual, so convergence is judged on the state the
disturbance left. Each capability is deterministic: its schedule is fixed by cycle and its choices by a seed.

| Capability | What it does | A run must reach |
|---|---|---|
| `live-traffic` | Before the consumer's audit in each of the first 6 cycles, the origin writes 12 events (entries on streams its history holds, entries on streams of its own, short-lived item streams) and delivers them live with their position and stream version; the consumer writes 4 events of its own | convergence, and no live event redelivered or asked for by position |
| `earlier-origin`, `earlier-consumer` | One side runs the release before the convergence round for the whole run | convergence, or a stop at a named blocker; never a seal over a difference, never a loop |
| `rolling-deploy` | Both sides start on the release before the round; this build joins the origin in cycle 3, the earlier origin instance stops in cycle 5, this build joins the consumer in cycle 5, the earlier consumer instance stops in cycle 7 | convergence; each store on rule 1 while an earlier instance is live on it, and on rule 2 once none is |
| `tenants` | Three tenants: a broken one whose middle event the consumer never received and the origin then purged, and two healthy ones each missing one event, written past the audit's reach from the broken one | the healthy tenants repaired, the broken one recorded somewhere an operator sees it; nothing sealed over, no loop |
| `clock-skew` | The origin's clock runs two days ahead of the consumer's for cycles 1 to 3, then two days behind for the rest | convergence |
| `restarts` | Each side restarts at the first manifest ask, manifest answer, repair request, redelivery, positions ask and positions answer in flight to it, and between two steps of a cycle; the bus is durable, so the restarted process receives the message, and each side's object store outlives it, as storage outside a service does | convergence |
| `lost-in-flight` | The first manifest answer, repair request, redelivery, positions answer and backfill window answer is lost on the wire | convergence: a lost answer is asked again |

Every era and scenario runs with every capability, one test per capability so each is a slice of its own
{verified: ConvergenceCapabilityTests.EachShape_WithLiveTraffic_ReachesWhatItAcceptsAsync}, except the tenants capability
on the 4,000-wide volume scenario, where placing the healthy tenants past the audit's reach would add 20,000 events to a
shape the small ones already cover; a guard keeps one test per capability
{verified: ConvergenceCapabilityTests.TheMatrix_RunsEveryCapability_ByATestOfItsOwnAsync}. The whole matrix, 223 runs,
takes about twelve minutes on one machine, so nothing is sampled. Each run prints what its capability did, passing or
not, because a disturbance that never fired proves nothing. Each capability is also proven on a pair that converges
without it: the traffic is written and stored as it is written, and one seed writes one traffic
{verified: ConvergenceCapabilityTests.LiveTraffic_TheSameSeed_WritesTheSameTrafficAsync}; the restarts and losses fire
{verified: ConvergenceCapabilityTests.Restarts_RestartEachSideMidAuditAndMidRepair_AndThePairStillConvergesAsync};
an earlier instance beside a current one keeps the stream order gate closed until it stops
{verified: ConvergenceCapabilityTests.AnEarlierReleaseInstance_BesideACurrentOne_KeepsTheStreamOrderGateClosed_UntilItStopsAsync};
and the census names each blocker's tenant
{verified: ConvergenceCapabilityTests.Tenants_WriteABrokenTenantAndTwoHealthyOnes_TheCensusNamesEachBlockersTenantAsync}.

A capability's own findings join the verdict as a fifth part:

| Finding | Meaning |
|---|---|
| LiveTrafficBecameRepair | An event delivered live, with its position, was named by a redelivery request or a position ask, or a stream only traffic wrote was asked to be redelivered. A live event that rides along in the redelivery of a stream repaired for another reason is reported, not found. |
| SealFellBehindTheMovingHead | From the third traffic cycle on, the seal stopped short of the sealable head with nothing in the stores to explain it, and the pair sealed once traffic stopped. |
| GateOpenedBesideAnEarlierRelease | A store latched stream order rule 2 while an instance of the earlier release was live on it (#2994). |
| GateNeverOpened | Every earlier instance had stopped, yet a store never latched rule 2. |
| HealthyTenantBlocked | A healthy tenant still has a blocker at the end: one tenant held the others back. |
| BrokenTenantNotReported | The broken tenant's blocker is in the census, yet the engine recorded nothing about it: no ledger row covering it, no unknown answer, no warning naming it. |

### Where the capability runs end {#where-the-capability-runs-end}

Most runs end where the same shape ends without the capability, so the capability adds nothing to fix. What follows is
what the capabilities found besides.

| Capability | Found | Issue |
|---|---|---|
| `live-traffic` | Nothing new: every shape ends as it does without traffic. On the lane-split era, two live events ride along in the redelivery of the era's stream, which is reported. | |
| `restarts`, `lost-in-flight` | Nothing new: each restart and loss fired (mid-audit in every shape, mid-repair and mid-positions in about half), and every shape ends as it does without them. Nothing held in memory is needed to converge, and a lost answer is asked again. | |
| `clock-skew` | Nothing new. | |
| `rolling-deploy` | The stream order gate held rule 1 on each store while an earlier instance was live there and latched rule 2 once none was, in every shape. The legacy composite-child shapes stop at the children instead of sealing over them, as with an earlier peer below. | #2994 |
| `earlier-origin`, `earlier-consumer` | With either side on the earlier release, the legacy composite-child shapes stop at `LegacyChildPlacedUnderItsLegacyId` (correctly, without sealing over), because the origin id of a placed child (#2991) is neither sent nor read. But they do not stop quietly: the consumer drills down into the same window, records the same mismatch and logs the same divergence warning every audit, with nothing to repair. | #2991, #3015 |
| `tenants` | The broken tenant holds the seal, and every divergence more than one audit's reach above it is never compared, so the healthy tenants are never repaired. The broken tenant is not recorded either: the stream drill-down of the window holding the purged event finds no stream, and the same drill-down and its warning repeat every audit. Where an unwindowed stream comparison runs (the lane-split and purged-before-positions eras), the healthy tenants are repaired and the broken one gets a ledger row, which is then given up and re-armed without end. | new |

Each finding has a run that reproduces it on a pair that converges without it:
`Tenants_OneBrokenTenant_DoesNotHoldTheHealthyTenantsBackAsync` and
`AnEventTheOriginPurgedBeforeTheConsumerReceivedIt_IsRecorded_AndNotAskedForEveryCycleAsync`; the earlier-peer finding is
the legacy composite-child scenarios' runs with `earlier-origin`. They stay red until fixed.

### What the earlier release is {#the-earlier-release}

The earlier release is the one before the convergence round: develop at the round's merge base. Its profile is derived
from the round's diff of the wire messages, the heartbeat and the engine's steps, so it is exactly what an instance of
that release does differently at the boundaries the harness can see:

- **Simulated.** Its origin-position answers carry no stream version and no origin id for a placed child, and it ignores
  both when it receives them (#2994, #2991). Its heartbeat, written through the same registry function, has no stream
  order marker, so the stream order gate counts it as an instance that orders by commit sequence. It runs no stream order
  gate step.
- **Not simulated.** Its own code for the steps both releases have: the side runs this build's audit, repair, fill and
  maintenance code, over the one schema both releases share. For the re-sequence that is exact while rule 1 is in force,
  because migration 1203 keeps the function an earlier release calls equal to this build's apply of a rule 1 plan. After
  the switch an earlier instance is refused at startup (migration 1207, option A on the round), and that scenario is
  pending in this branch until 1207 is merged into it.

### What else is not simulated {#capability-limits}

- **Events in flight while the consumer audits.** Traffic is delivered as it is written. A delivery that lags the audit
  is protected by the settle window, which the database measures on its own clock; the harness sets it to zero, so a lag
  would ask for events a deployed consumer would wait for.
- **A skewed database clock.** Both stores live on one database server, so `NOW()` is one clock; only the services'
  clocks are skewed.
- **A crash inside a receptor.** A restart happens between two messages or two steps, never while a receptor is handling
  one; a delivery the old process recorded and did not handle is handled by the new one, which registers every
  integrity receptor at startup as a host does.

### The repeated-warning detector {#the-repeated-warning-detector}

A warning (or worse) the engine logs in two or more cycles in which the pair made no progress is a liveness finding,
**WarnsWithoutProgress**, as a repeated write is: the engine says something is wrong and says it again with nothing
changing. A warning repeated beside progress is not flagged, since the work it warns about is moving. Two lines are the
same warning when they come from the same category and read the same once ids and numbers are masked, so a counter that
climbs each cycle is still one warning
{verified: ConvergenceWarningsTests.IdsAndNumbersAreMasked_SoAClimbingCounterIsOneWarningAsync}. Only a warning on the
allowlist is exempt, and each entry names its category, its message and why it repeats by design
{verified: ConvergenceWarningsTests.EveryAllowlistEntry_SaysWhyItRepeatsByDesignAsync}. The allowlist is empty: no
warning the engine logs says that repeating is expected.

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

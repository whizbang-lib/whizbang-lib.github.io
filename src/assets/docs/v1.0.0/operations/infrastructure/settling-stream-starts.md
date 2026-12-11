---
title: Settling Stream Starts
pageType: guide
version: 1.0.0
category: Infrastructure
order: 10
description: >-
  Decide, for a stream held from above version 1, whether its missing start was
  cut on purpose or lost: what the upgrade and the origin settle on their own,
  and the operator command for what neither can
tags: >-
  operations, integrity, repair, truncation, cut floor, runbook, cli,
  stream start, settle-start, unsettled-starts
codeReferences:
  - src/Whizbang.Data.Postgres/PostgresStreamStartSettler.cs
  - src/Whizbang.Data.Postgres/Migrations/1263_AStreamsLostStartIsToldFromACut.sql
  - src/Whizbang.Data.Postgres/Migrations/1264_ARepairIsRefusedOnlyBelowARecordedCut.sql
  - src/Whizbang.Core/Messaging/StreamStarts.cs
  - tools/Whizbang.CLI/Program.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Operations/StreamStartSettlerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamStartSettlementSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceStreamStartTests.cs
---

# Settling Stream Starts

A consumer that holds a stream from a version above 1 is missing the stream's start. Two causes look the same in the
event store: **a cut** removed the prefix on purpose (a [prefix truncate](../../fundamentals/events/event-streams#truncating-a-stream-prefix),
an archive, an end-of-life policy), or the events were **lost** (a failed write, a cleanup, a store restored apart from
its deduplication). A repair of a cut event must be refused, or the cut is undone; a repair of a lost event must be
stored, or the stream never heals.

Since migration 460 every cut records its floor (`wh_stream_lifecycle.truncated_through_version`), so the store decides
from the record: a repair is refused only while the recorded floor reaches the version just below the lowest one held
([stream integrity](../../resilience/stream-integrity#a-lost-first-event-is-told-from-a-cut)). A cut made before 460
recorded no floor, and Whizbang settles those streams in three tiers, each recording its decision through the same
function, `wh_settle_stream_start`.

```mermaid {caption="Three tiers settle a stream held from above version 1 with no recorded cut: the upgrade from local evidence, the origin's answer, and an operator for what neither can" tests=["ConvergenceStreamStartTests.ALostFirstEvent_TheOriginHolds_IsSettledNotTruncated_AndRepairedAsync","ConvergenceStreamStartTests.ACutThatLeftItsArchive_StaysTruncated_FromLocalEvidenceAsync","ConvergenceStreamStartTests.ACutTheOriginMadeToo_IsSettledByTheOriginsFloorAsync","ConvergenceStreamStartTests.ACutNeitherSideRecorded_IsReportedOnce_AndSettledByTheOperatorAsync","ConvergenceStreamStartTests.AnOriginThatPredatesTheQuestion_LeavesTheStartUnknown_AndReportedOnceAsync"]}
flowchart TD
  U[Upgrade to 1263: a stream held from above version 1, no floor] --> E{A trace of a cut here?}
  E -- archive, manifest, carried digest, uncarried cut record, first-event record --> T1[Truncated at that floor<br/>settled_by local_evidence]
  E -- none --> Q[Start open: the origin is asked on the next audit]
  Q --> A{The origin's answer}
  A -- holds version 1, live or archived --> N[Not truncated, floor 0<br/>repair resends what was lost]
  A -- cut it too, floor recorded --> T2[Truncated at the origin's floor<br/>settled_by origin]
  A -- holds neither --> R[Reported once: origin_lacks_it_too]
  A -- no answer field: an older origin --> R2[Reported once: origin_cannot_answer]
  R --> O[Operator: whizbang streams settle-start]
  R2 --> O
```

## What settles on its own {#what-settles-on-its-own}

1. **The upgrade (local evidence).** Migration 1263 classifies once, at the upgrade, every stream with a lifecycle row, a
   received durable event, no recorded floor and its lowest stored version above 1, that is neither archived whole nor
   purged. A trace of a cut settles it truncated: the archive's highest version below what is held, an archive
   manifest's last version below it, the [uncarried cut record](../../resilience/stream-integrity#a-cut-that-carried-nothing-is-announced),
   or the version just below what is held when a digest bucket of the stream was carried or the engine recorded removing
   its first event. A stream with no trace is left **open**. The counts are recorded in `wh_settings`
   (`integrity_stream_starts_unknown_at_upgrade`).
2. **The origin's answer.** The next type-level audit ask to the stream's origin carries the open streams
   (`RequestIntegrityManifest.StreamStartQuestions`, at most 500 an ask, an origin due them is asked even when nothing
   else moved). The origin answers, on every chunk, where it holds each stream from, live or archived, and how far it
   cut it (`IntegrityManifest.StreamStarts`). The consumer records the answer before it compares anything: held from
   version 1 means lost, settled **not truncated** (floor 0), and the same audit's repair resends the events; a recorded
   cut settles it **truncated** at the origin's floor.
3. **Never a guess.** An origin that holds neither, and an origin on a release that predates the question (its answer
   has no `StreamStarts`), leave the start open. Each such stream is reported **once**, with one Warning:
   `the start of stream … from origin '…' cannot be settled: …`. Open starts are asked about again a week later, so an
   origin upgraded since is heard.

While a start is open, a repair into its missing prefix is refused as truncated, as before.

## Runbook: a stream start that cannot be settled {#runbook}

**Symptom.** A Warning `Integrity: the start of stream <id> from origin '<name>' cannot be settled: <reason>`, and the
stream's ledger row marked as one repair cannot change.

**1. List the open starts.**

```bash{title="List the open starts" description="The streams whose start neither the upgrade nor the origin could settle" category="Operations" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Integrity", "CLI"] tests=["StreamStartSettlerTests.Settle_RecordsTheOperatorsFloor_AndTheListNoLongerNamesTheStreamAsync"]}
whizbang streams unsettled-starts -c "Host=...;Database=...;Username=..." [-s <schema>] [-l 100]
```

Each line names the stream, the origin asked, the lowest version held when the question was opened, and why it is
open (`origin_lacks_it_too`, `origin_cannot_answer`, or `not answered yet`).

**2. Decide, per stream.**

| What you find | Decision |
|---|---|
| The prefix was cut on purpose here (a manual cleanup, a retention job, a cut before 460), and the history is not needed | `--truncated-through <n>`: the last version the cut removed |
| The events were lost, and the origin or a backup can still provide them | `--not-truncated`: repair asks again for what the stream lost |
| `origin_cannot_answer` | Upgrade the origin first; its next answer settles the stream without you |

**3. Record it.**

```bash{title="Settle a start" description="Record an operator's decision: truncated through a version, or not truncated" category="Operations" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Integrity", "CLI"] tests=["StreamStartSettlerTests.Settle_RecordsTheOperatorsFloor_AndTheListNoLongerNamesTheStreamAsync"]}
whizbang streams settle-start -c "Host=...;Database=...;Username=..." --stream <id> \
  --truncated-through 2 -r "cut by the 2025 retention job"
whizbang streams settle-start -c "Host=...;Database=...;Username=..." --stream <id> \
  --not-truncated -r "lost in the store restore of the 3rd"
```

The decision is recorded on the stream's start record (`wh_stream_starts`: `settled_by = operator`, the floor, the reason
with who asked) and its lifecycle row's floor is set exactly. Not truncated gives the stream's given-up ledger rows a
fresh repair ladder, so the next audit asks the origin for the lost events instead of waiting out the back-off.

From code, the same two operations are `PostgresStreamStartSettler.ListUnsettledAsync` and
`PostgresStreamStartSettler.SettleAsync` (`Whizbang.Data.Postgres`).

## Design choices {#design-choices}

- **One path for every decision.** The upgrade, the origin's answer and the operator all record through
  `wh_settle_stream_start`, so a floor is set the same way whoever decides. An origin's answer settles only a start
  still open; an operator's floor is exact and can lower one.
- **Unknown is never guessed.** An older origin's silence is not read as "lost" or "cut"; the start stays open and is
  reported. Locked by `ConvergenceStreamStartTests.AnOriginThatPredatesTheQuestion_LeavesTheStartUnknown_AndReportedOnceAsync`.
- **Ordinary redeliveries stay with deduplication.** Only repair traffic is judged against the store; a live transport
  redelivery of an id deduplication remembers is dropped on deduplication alone, as before. Locked by
  `RedeliveredMissingEventRestoreSqlTests.OrdinaryTraffic_DeduplicationRemembers_TheStoreLost_IsDroppedAsBeforeAsync`.

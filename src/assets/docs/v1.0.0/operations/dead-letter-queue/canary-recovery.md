---
title: Canary Recovery — Held Cohorts, Probes, and Verdicts
pageType: concept
verifiedAgainstCommit: 13e9de48cac47ad3753719a70db9fe591c106257
verifiedDate: 2026-09-03
version: 1.0.0
category: Dead Letter Queue
order: 6
description: >-
  How a mass of held dead letters comes back after a fix: an operator sets one flag and
  restarts, the campaign probes a stratified sample of each fingerprint cohort, and a
  cohort releases only when its probes recover — staggered eligibility drained by the
  normal paced scans, with Mixed verdicts reported for operator review instead of
  auto-released.
tags: >-
  dead-letter, canary, cohort, fingerprint, probes, verdict, held, retry-on-startup,
  release, stagger, campaign
codeReferences:
  - src/Whizbang.Core/Workers/DeadLetterRecoveryWorker.cs
  - src/Whizbang.Core/Messaging/IDeadLetterRecoveryService.cs
  - src/Whizbang.Data.Postgres/Migrations/127_DlqCanaryCampaigns.sql
  - src/Whizbang.Data.Postgres/Migrations/1332_ACanaryCampaignOutlivesTheProcessThatStartedIt.sql
  - src/Whizbang.Data.Postgres/Migrations/1334_AnOperatorSettlesAHeldCohort.sql
  - src/Whizbang.Data.Postgres/PostgresDeadLetterRecoveryService.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreDeadLetterRecoveryService.cs
  - src/Whizbang.Hosting.AspNet/DeadLetterOperatorEndpoints.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/DeadLetterCanaryCampaignTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DlqCanaryCampaignSqlTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/DeadLetterOperatorEndpointsTests.cs
---

# Canary Recovery

A mass dead-letter event ends with rows in **HeldForReview**: their recovery budgets are
spent, and re-driving them blindly would replay the failure at full volume. But held rows
are evidence about an old build — when a deploy fixes the bug, thousands of rows are
suddenly recoverable and nobody wants to release them one operator click at a time.

Canary recovery is the bridge: **probe a few, release the cohort only when the probes
prove the fix.**

## The operator lever

```
Whizbang__DeadLetterRecovery__RetryHeldOnStartup=Canary   # or Full
```

Set it, restart the service. On startup (after generation replay) the worker runs the
campaign; the flag binds turnkey from configuration. `Off` is the default — held rows
are an operator decision until an operator makes one.

| Mode | Behavior |
|------|----------|
| `Off` | Held rows stay held (default) |
| `Canary` | Probe each cohort; release only cohorts whose probes all recover |
| `Full` | Release every cohort without probing — a trust shortcut, **never** a pacing shortcut |

## The campaign, step by step

1. **Grandfather gate.** Held rows whose envelope is not a re-drivable JSON object can
   never be recovered by anything — they are marked PermanentlyFailed (visible in the
   operator ledger, never silently skipped). Campaigns operate only on rows the machinery
   can actually re-drive.
2. **Cohorts.** Held rows group by `error_fingerprint` — one campaign unit per failure
   shape. Operator dispositions (`HoldIndefinitely`, `MarkPermanentlyFailed`) are never
   campaign material.
3. **Probes.** `CanaryProbeSize` rows (default 10) per cohort, **stratified across the
   cohort's message types** — a cohort can span dozens of types (34 observed in the
   incident that motivated this design), and an all-one-type probe set would hide a split.
   Probes simply return to Pending due-now; the **normal paced scans re-drive them** under
   housekeeping arbitration. Campaigns never bypass pacing. A probe always gets **at least one recovery attempt**,
   whatever its failure reason's rule allows ([below](#every-probe-gets-an-attempt)).
4. **Verdict.** Evaluated on the scan cadence. A probe that recovered and stayed recovered
   succeeded. A probe whose message **dead-lettered again** after the campaign started
   failed — the round trip is the evidence, and coming back is the failure. Probes still
   in flight keep the verdict `Pending`; a verdict from silence would be a verdict from
   no evidence.
5. **Release.** `Pass` releases the cohort as **staggered eligibility**: rows return to
   Pending with `next_recovery_at` spread across `ReleaseStaggerMinutes` (default 30),
   and the paced scans drain them. `Fail` keeps the cohort held — the bug is still live.
   `Mixed` (some probes recovered, some did not) keeps the cohort held and **reports the
   split**: the cohort likely spans more than one real failure, and auto-releasing would
   re-drive the failing part at full volume.

## Deploys re-test the hypothesis automatically

Attempt counts are evidence about a **build**. When a new build generation is detected at
startup (generation replay found rows from an older build), the campaign runs in Canary
mode automatically even with the flag `Off` — a deploy that fixed the bug self-heals its
cohorts at probe cost. `AutoCanaryOnNewGeneration=false` opts out; an explicit operator
mode always wins. Two boundaries keep this honest:

- **`GenerationBudget`** (default 3): a cohort whose campaigns have *failed* on that many
  distinct generations stops being probed automatically — permanently pending an operator
  decision, said loudly in the log.
- **Observation windows scope to the generation**: a probed message sitting at the
  redelivery observation bound gets a fresh window (same bound) — otherwise its first
  probe redelivery would re-cross the bound and auto-fail, silently excluding exactly the
  poison-quarantine class from recovery.

Failed individual recoveries also back off **exponentially** (policy cooldown × 2^attempts,
capped at 24 hours) instead of metronomically.

## Every probe gets an attempt {#every-probe-gets-an-attempt}

{verified: DeadLetterCanaryCampaignTests.AProbeOfAZeroAttemptReason_IsRedrivenOnceAsync}

A probe is the campaign's evidence, so the recovery scan gives each probe of a running campaign at least one attempt,
even when its failure reason's [recovery rule](./recovery#default-policy-by-failure-reason) allows none. Several
reasons allow none, because retrying them blind would only be refused again: an archived or sealed stream, a mixed
stream, a poison redelivery loop, a receptor denial, a missing security context. Before #3080 the scan's exhaustion
check re-held each such probe before re-driving it, so the probe never ran, the verdict stayed `Pending`, and the
campaign never concluded: a cohort whose cause a deploy had fixed stayed held. Rows that are not probes keep their
reason's rule.

## Every campaign is evaluated by its own generation {#campaigns-outlive-their-process}

{verified: DeadLetterCanaryCampaignTests.APendingCampaignOfAnEarlierGeneration_IsEvaluatedOrClosedAsync, DeadLetterCanaryCampaignTests.APendingCampaignOfTheCurrentGeneration_IsEvaluatedAgain_NotAbandonedAsync, DeadLetterCanaryCampaignTests.ACampaignAnotherWorkerClosedFirst_IsNotReportedAbandonedHereAsync, DlqCanaryCampaignSqlTests.UnresolvedCampaigns_AreListedWithTheirGenerationAndProbes_AndAResolvedOneIsNotAsync, DlqCanaryCampaignSqlTests.AbandoningACampaign_ClosesIt_AndKeepsOneAbandonedCampaignPerCohortAsync, DlqCanaryCampaignSqlTests.AbandoningAResolvedCampaign_ChangesNothingAsync}

The recovery worker used to keep the campaigns it was evaluating in memory, for its own build generation only. A
deploy replaced the process, so every campaign still pending was orphaned: never evaluated again, and kept by the
retention as unfinished work, one more row per held cohort per deploy.

Now each scan reads every campaign with no verdict from the store (`wh_unresolved_canary_campaigns`, migration 1332),
oldest first, with the generation that started it and its probes, and evaluates each **by that generation**:

| The campaign | What the scan does |
|---|---|
| Its probes concluded (any generation) | Acts on the verdict: `Pass` releases the cohort, `Fail` keeps it held, `Mixed` starts the trickle, each in the campaign's own generation. |
| Still pending, of this process's generation | Evaluated again next scan; its probes get their attempt. A campaign whose probe rows were all destroyed is probed again. |
| Still pending, of a generation no longer running | Closed as **`Abandoned`** (`CanaryVerdictKind.Abandoned`, 4): nothing of its generation is left to conclude it. |

An `Abandoned` campaign:

- **spends no generation budget.** Only a `Fail` counts toward `GenerationBudget`, so a cohort is never condemned
  because deploys came faster than its probes concluded;
- **is not a `Pass`,** so its cohort is neither released nor condemned by it, and the new generation's own campaign
  (an automatic canary on a new generation, or an operator's) decides;
- **is finished,** so the retention removes it once its cohort is gone, as any finished campaign. A cohort keeps at
  most one abandoned campaign: closing one removes the cohort's earlier abandoned ones.

An abandoned campaign is logged at Information:
`Canary campaign {Fingerprint} of generation {Generation} was still pending and nothing of its generation is left to conclude it; closed as abandoned by generation {Current} (#3080)`.
A campaign another worker closed first is not reported again.

`IDeadLetterRecoveryService.ListUnresolvedCampaignsAsync` and `AbandonCampaignAsync` carry this. Their defaults, for a
store written before them, return `null` and `false`; the worker then keeps to the campaigns it started itself, as
before. During a rolling deploy an older instance keeps evaluating its own generation's campaigns from memory;
`evaluate_canary_campaign` never overwrites a verdict, so the two never conflict.

## Mixed cohorts: trickle release

A `Mixed` verdict no longer parks the cohort outright — it earns trust in doublings:

1. A probe-sized first wave releases immediately (staggered, like everything else).
2. Each **clean** wave (no new dead letters with the cohort's fingerprint since the wave
   started) doubles the next.
3. Any **washback** halts the trickle: the remainder stays held, the halt is logged at
   Warning with the wave number and washback count, and the cohort is pending an operator.
4. An **empty** wave means the cohort fully drained through clean waves — campaign closed.

Every wave lands on `whizbang.dead_letters.release_waves{cohort, outcome=clean|halted}`.

## Operator endpoints

- `GET /whizbang/dlq/cohorts` — held cohorts (fingerprint, row count, message-type spread):
  the campaign overview.
- `POST /whizbang/dlq/cohorts/{fingerprint}/release?staggerMinutes=30` — releases a cohort
  through the **same staggered-eligibility path** the campaigns use. There is no firehose
  endpoint, by design.
- `POST /whizbang/dlq/cohorts/{fingerprint}/give-up?note=…`: settles every held row of a cohort that will never be
  retried as permanently failed, with the note, in one call
  ([give up a cohort](./operator-api#cohort-give-up)).

## Stack history — trends that outlive the dead letters

Every recorded stack also increments a **rolling daily log** (`wh_stack_daily`: one row per
stack per day) and bumps `wh_stacks.last_seen`. This is what answers "which failure shapes
are trending over time" **after** the underlying dead letters are purged or archived — the
occurrence timeline is decoupled from DLQ retention. Growth is bounded (a storm is a handful
of stacks, not a row per event).

The recovery worker prunes the log on its idle-gated scan:

- `StackHistoryRetentionDays` (default **90**) — daily rows older than this are pruned.
- A **non-positive** value **disables the rolling cleanup**: the log is kept forever, and
  the worker makes no prune round trip at all.

`first_seen`, `last_seen`, and a running `total_occurrences` on `wh_stacks` are the cheap
always-there summary (how-many / first / last in one row-read); the daily table is the
distribution. The backfill records a whole batch of stacks in **one** round trip, and each
prune pass is counted on `whizbang.dead_letters.stack_history_pruned` (and the
`whizbang.housekeeping.items{activity=Maintenance}` volume rollup) so the cleanup is a
visible maintenance facet, not just a log line.

## Restart safety

The campaign record (`wh_dlq_probe_campaigns`, one row per fingerprint x build
generation) is durable. A pod restarting mid-campaign resumes evaluating the existing
probes — starting a campaign is idempotent per generation and never mints a second probe
set. A deploy that replaces the generation leaves no campaign orphaned: the next generation evaluates it by its own
generation, or closes it as `Abandoned` ([above](#campaigns-outlive-their-process)).

## Configuration

| Key (under `Whizbang:DeadLetterRecovery`) | Default | Meaning |
|---|---|---|
| `RetryHeldOnStartup` | `Off` | `Off` / `Canary` / `Full` |
| `CanaryProbeSize` | `10` | Probe rows per cohort; also the first trickle wave size |
| `ReleaseStaggerMinutes` | `30` | Window a release is spread across |
| `AutoCanaryOnNewGeneration` | `true` | New build generation auto-canaries held cohorts; an explicit mode wins |
| `GenerationBudget` | `3` | Distinct generations whose campaigns may FAIL before a cohort is permanently pending operator |
| `StackBackfillBatchSize` | `500` | Dead letters normalized into the stack layer per scan; `0` disables |

## Reading the logs

Campaign lines carry the fingerprint throughout: probes started (with cohort size and
type count), cohort released (with row count and whether canary-pass or full), campaign
failed, and — at Warning — the Mixed split with its succeeded/failed counts, because a
Mixed verdict nobody hears about is a cohort parked silently.

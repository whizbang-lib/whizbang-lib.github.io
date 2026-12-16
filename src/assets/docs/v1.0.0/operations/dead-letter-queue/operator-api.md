---
title: Operator HTTP API
pageType: reference
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Dead-Letter Queue
order: 3
description: >-
  HTTP endpoints in Whizbang.Hosting.AspNet for inspecting and acting on
  wh_dead_letters from operator tooling: list, retry, hold, give-up,
  manual generation sweep, and the held cohorts (list, release, give up).
tags: >-
  dead-letter-queue, operator-api, MapWhizbangDeadLetterEndpoints, http
codeReferences:
  - src/Whizbang.Hosting.AspNet/DeadLetterOperatorEndpoints.cs
  - src/Whizbang.Core/Messaging/IDeadLetterRecoveryService.cs
  - src/Whizbang.Core/Messaging/DeadLetterRecoveryTypes.cs
  - src/Whizbang.Data.Postgres/Migrations/051_DeadLetterRecovery.sql
  - src/Whizbang.Data.Postgres/Migrations/1334_AnOperatorSettlesAHeldCohort.sql
  - src/Whizbang.Data.Postgres/PostgresDeadLetterRecoveryService.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreDeadLetterRecoveryService.cs
testReferences:
  - tests/Whizbang.Hosting.AspNet.Component.Tests/DeadLetterOperatorEndpointsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreDeadLetterRecoveryServiceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DeadLetterRecoverySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DlqCanaryCampaignSqlTests.cs
---

# Operator HTTP API

`MapWhizbangDeadLetterEndpoints` mounts the routes below, which wrap the SQL
functions from migrations 050 and 051 (one row at a time and the generation sweep), 127 (the held cohorts) and
1334 (giving a cohort up). Operators get a JSON surface for
inspecting `wh_dead_letters` and driving recovery — no psql / raw SQL
required.

## Mounting

```csharp{
title: "Mount the DLQ operator endpoints"
description: "Registers the wh_dead_letters HTTP routes on the app, optionally under a custom path prefix, so operators can drive recovery over JSON."
framework: "NET10"
category: "Operations"
difficulty: "BEGINNER"
tags: ["dead-letter", "operator-api", "MapWhizbangDeadLetterEndpoints", "aspnet"]
tests: ["DeadLetterOperatorEndpointsTests.GetDue_ReturnsEntriesAsJsonAsync", "DeadLetterOperatorEndpointsTests.CustomPrefix_RoutesCorrectlyAsync"]
}
using Whizbang.Hosting.AspNet;

var app = builder.Build();
// ...
app.MapWhizbangDeadLetterEndpoints();              // default path "/whizbang/dlq"
app.MapWhizbangDeadLetterEndpoints("/admin/dlq");  // custom prefix
```

The method returns the `RouteGroupBuilder` so you can chain authorization,
host filters, and rate limits — recommended before exposing publicly:

```csharp{
title: "Secure the DLQ endpoints with authorization and host filters"
description: "Chains RequireAuthorization and RequireHost onto the returned RouteGroupBuilder so the recovery surface is locked down before it is exposed publicly."
framework: "NET10"
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["dead-letter", "operator-api", "authorization", "security", "aspnet"]
unverified: "ASP.NET authorization/host-filter wiring illustration — RequireAuthorization/RequireHost are framework built-ins; no Whizbang unit asserts the returned builder's auth chain"
}
app.MapWhizbangDeadLetterEndpoints()
   .RequireAuthorization("WhizbangOperator")
   .RequireHost("admin.example.com");
```

## Endpoints

All responses are JSON; mutation endpoints return `204 No Content` on success.

### `GET /whizbang/dlq/due?max=200`

Returns up to `max` rows ready for recovery (skips terminal states
`Recovered`, `PermanentlyFailed`, `HoldForReview` and rows whose
`operator_disposition` is `HoldIndefinitely` / `MarkPermanentlyFailed`).
Default `max=200`.

Response shape (`DeadLetterEntry` array):

```json{
title: "DeadLetterEntry response from GET /whizbang/dlq/due"
description: "JSON shape returned by the due endpoint for each recoverable wh_dead_letters row, including failureReason, generation, and recovery bookkeeping fields."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["dead-letter", "operator-api", "DeadLetterEntry", "json-response"]
}
[
  {
    "deadLetterId": "019e8b1d-7e90-77cc-a3c7-ff3469de0f33",
    "sourceTable": "wh_inbox",
    "sourceId": "019e8b1d-7e90-77cc-a3d6-0a826384b4fd",
    "streamId": "019e8b1d-7e90-77cc-a3e1-1c5f2a7b9d02",
    "messageType": "MyApp.InventoryAdjustCommand",
    "failureReason": 5,
    "attemptsWhenDlq": 10,
    "deadLetteredAt": "2026-06-02T12:34:56Z",
    "recoveryStatus": 0,
    "recoveryAttempts": 0,
    "generation": "0.502.0-alpha.1"
  }
]
```

`failureReason` is the integer value of `MessageFailureReason`
(e.g. `5 = MaxAttemptsExceeded`, `8 = Throttled`). Consumers should
map the enum on the client side. Null-valued fields (e.g. `streamId`
for singleton-stream messages) are omitted from the JSON — the context
uses `JsonIgnoreCondition.WhenWritingNull`. Rows come back FIFO-ordered
by `dead_lettered_at`.

### `POST /whizbang/dlq/{id}/retry`

Schedules the row for immediate retry — `next_recovery_at = NOW()` and
`recovery_status` back to `Pending`, so it also resurrects a held row.
The `DeadLetterRecoveryWorker` picks it up on the next scan (within
milliseconds when the `DeadLetterReady` NOTIFY signal is wired — migration
056 — otherwise on the next backstop tick). Idempotent — re-issuing the
call just re-sets the timestamp.

### `POST /whizbang/dlq/{id}/hold`

Marks the row `HoldForReview` (terminal). The recovery worker skips it
until an operator explicitly re-issues `retry`. Use when you've identified
a bug that needs a code fix before the row can succeed.

The hold is recorded as the operator's
(`IDeadLetterRecoveryService.MarkHeldByOperatorAsync`, `mark_dead_letter_held_by_operator`),
so nothing automatic makes the row due again: not the restore step's
revival of appends held while their stream was archived, and not the
stream's restore, which releases the row from its restore request's hold
but leaves it held for review. Only `retry` replays it. See
[an operator's hold is the operator's](../../fundamentals/events/archive-store#an-operators-hold-is-the-operators).

### `POST /whizbang/dlq/{id}/give-up`

Marks the row `PermanentlyFailed` (terminal). Use when you've decided the
row is truly unrecoverable. Forensic snapshot stays in the table.

### `POST /whizbang/dlq/scan-now?generation=…`

Manual generation-replay sweep (`reset_dead_letters_for_generation`).
Schedules every DLQ row that hasn't yet been retried on the supplied
generation for immediate retry — excluding `PermanentlyFailed` rows and
rows whose operator disposition is `HoldIndefinitely`. `HoldForReview`
rows ARE included: the sweep returns them to `Pending`, so a new
generation gives held rows one fresh attempt. When the query parameter
is absent, the configured `IGenerationProvider.GetGeneration()` is used
— typically the running build's identity.

Response:

```json{
title: "Response from POST /whizbang/dlq/scan-now"
description: "Reports the generation swept and how many non-terminal DLQ rows were rescheduled for immediate retry by the manual generation-replay sweep."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["dead-letter", "operator-api", "generation-replay", "scan-now"]
}
{ "generation": "0.502.0-alpha.1", "scheduled": 42 }
```

`scheduled` is the number of rows whose `next_recovery_at` got
reset. Idempotent: rows already in `retried_on_generations` for this
generation are skipped.

### `GET /whizbang/dlq/cohorts` {#cohorts}

{verified: DeadLetterOperatorEndpointsTests.GetCohorts_ListsHeldCohortsAsJsonAsync}

Lists the held cohorts: the held dead letters grouped by error fingerprint, each with its row count and how many
message types it spans (`HeldCohort`). This is the overview [canary recovery](./canary-recovery) works from.

### `POST /whizbang/dlq/cohorts/{fingerprint}/release?staggerMinutes=30` {#cohort-release}

{verified: DeadLetterOperatorEndpointsTests.PostCohortRelease_ReleasesStaggered_AndReportsCountAsync}

Releases a held cohort through the same staggered-eligibility path the canary campaigns use: its rows return to
Pending with their `next_recovery_at` spread across `staggerMinutes` (default 30), and the paced recovery scans drain
them. There is no endpoint that releases a cohort all at once, by design. The response names the fingerprint and how
many rows were released: `{ "fingerprint": "…", "released": 42 }`.

### `POST /whizbang/dlq/cohorts/{fingerprint}/give-up?note=…` {#cohort-give-up}

{verified: DeadLetterOperatorEndpointsTests.PostCohortGiveUp_SettlesTheHeldCohort_AndReportsCountAsync, DeadLetterOperatorEndpointsTests.PostCohortGiveUp_WithNoNote_SaysTheOperatorGaveUpAsync, DlqCanaryCampaignSqlTests.GiveUpHeldCohort_SettlesOnlyItsHeldRows_WithTheNoteAsync}

Gives up a whole held cohort in one call (#3077): every dead letter of the cohort that is held for review and not
recovered is marked `PermanentlyFailed`, with the operator's `MarkPermanentlyFailed` disposition and the note
appended to its operator notes. Rows recovery is still working on (Pending, Recovering) are left alone. Without a
`note`, the note says the cohort was given up by an operator through the operator API.

It wraps `IDeadLetterRecoveryService.GiveUpHeldCohortAsync(fingerprint, note)` and the SQL function
`wh_give_up_held_dead_letter_cohort` (migration 1334). A store that cannot do it (a custom recovery service written
before it existed) settles nothing and returns 0.

Use it for a cohort that will never be retried, instead of one `give-up` call per row or SQL written against the
dead-letter table by hand. Two examples:

- Copies of another service's saga triggers, held in every service that stored them before
  [saga triggers were self-addressed](../../fundamentals/messaging/directed-messages#why-saga-triggers-are-self-addressed).
  No saga runs there to act on them.
- Messages refused for a missing security context (`SecurityContextRequired`) whose fix is at the sender: the stored
  copies carry no context and are refused the same way on every retry
  ([remote sends](../../fundamentals/security/message-security#remote-sends)).

```bash{title="Give up a held cohort with a note" description="Settles every held, unrecovered dead letter of one error fingerprint as permanently failed, recording why in each row's operator notes." category="Dead Letter Queue" difficulty="BEGINNER" tags=["dead-letter", "operator-api", "cohort", "give-up"] tests=["DeadLetterOperatorEndpointsTests.PostCohortGiveUp_SettlesTheHeldCohort_AndReportsCountAsync"]}
curl -X POST "https://admin.example.com/whizbang/dlq/cohorts/fp-abc123def45678/give-up?note=stranded%20saga%20triggers"
```

```json{title="Response from POST /whizbang/dlq/cohorts/{fingerprint}/give-up" description="The fingerprint given up and how many held rows were marked permanently failed." category="Dead Letter Queue" difficulty="BEGINNER" tags=["dead-letter", "operator-api", "cohort", "give-up"]}
{ "fingerprint": "fp-abc123def45678", "settled": 91 }
```

## AOT compatibility

The endpoints use a source-generated `JsonSerializerContext`
(`DeadLetterOperatorJsonContext`) — no reflection-based JSON serialization,
so they're safe for Native AOT publication. Custom response types added to
the endpoint group need to be added to the context too.

## See also

- [Internal DLQ table](./internal-dlq)
- [Recovery worker + policy matrix](./recovery)
- [Canary recovery](./canary-recovery)

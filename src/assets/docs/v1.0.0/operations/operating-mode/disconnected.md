---
title: Disconnected
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 9
description: >-
  What an instance does when it cannot reach its database: it stops receiving at once, enters the Disconnected mode
  after the fault window, refuses new work with the reason, leaves the load balancer without being restarted, and
  returns by itself. Covers how a busy database is told from a lost one, the reasons, the metrics and the settings.
tags: >-
  operating-mode, disconnected, outage, database, probe, connection-pool, readiness, backpressure
codeReferences:
  - src/Whizbang.Core/OperatingMode/DatastoreConnection.cs
  - src/Whizbang.Core/OperatingMode/DatastoreConnectionMonitor.cs
  - src/Whizbang.Core/OperatingMode/DatastoreGatedSubscription.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PostgresDatastoreProbe.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PostgresAnswers.cs
---

# Disconnected

An instance that cannot reach its database cannot store what it receives, so it must not receive. Each instance watches
its own database and acts in two steps:

1. **It stops receiving** as soon as the database counts as unreachable. Messages stay with the broker.
2. **It enters `Disconnected`** once the database has been unreachable for the fault window, 30 seconds by default.

In `Disconnected`:

| What | Outcome |
|---|---|
| New commands | Refused with `CapabilityDeniedException`, which names the mode and the reason (WHIZ714) |
| HTTP requests the [availability gate](../../resilience/database-availability-middleware) covers | 503 with `X-Whizbang-Operating-Mode: Disconnected` and `Retry-After` |
| Receiving, the outbox relay, schedules, provisioning | Held |
| External effects (`whizbang.external`) | Allowed: what still runs is work already taken, and holding an effect would have to be recorded in the database that is gone |
| Readiness | Not ready, so the instance leaves the load balancer |
| Liveness | Healthy, so the host is not restarted |

The first answered probe ends it. The instance first reads the operating mode stored in the database, so a mode an
operator requested during the outage applies from that moment, and then it receives and accepts work again.
{verified: DatastoreOutageEndToEndTests.ADatabaseThatGoesAwayAndComesBack_CostsNoMessage_AndNoRestartAsync, DatastoreConnectionMonitorTests.AWholeFaultWindowOfFailedProbes_Disconnects_WithTheReason_InTheMetricsTheLogAndASpanAsync, DatastoreConnectionMonitorTests.TheFirstAnsweredProbe_ReturnsTheInstanceByItself_AndRecordsHowLongItLastedAsync, DatastoreConnectionMonitorTests.AModeAnOperatorRequestedDuringTheOutage_HoldsFromTheMomentTheDatastoreIsBackAsync, OperatingStateDatastoreTests.Health_IsDegradedWhileLost_AndOutOfTrafficButAliveWhileDisconnectedAsync}

The mode belongs to one instance. It is never stored, and no configuration or request can select it. An instance cannot
tell its own fault from a shared one, so **in a shared outage every instance disconnects**.
{verified: OperatingStateDatastoreTests.Nothing_IsPersistedOrAnnouncedToOtherInstancesAsync, OperatingStateDatastoreTests.NobodyCanSelectDisconnectedAsync}

## Probing {#probing}

Each instance keeps one database connection of its own, outside the connection pool, and runs `SELECT 1` on it every
five seconds. The connection is named `whizbang-<instance id>-datastore` in `pg_stat_activity`. Work that meets a
database failure brings the next probe forward.
{verified: DatastoreConnectionMonitorTests.WorkThatMeetsADatabaseFailure_BringsTheNextProbeForward_ButNotCloserThanTheSpacingAsync}

:::warning
**Cost: one more database connection per instance.** Count it when you size `max_connections`. Behind a pooler in
session mode it holds one server connection permanently. Behind one in transaction mode it is only a client connection,
and borrows a server connection for each probe.
:::

## Busy is not disconnected {#busy-is-not-disconnected}

A connection pool with every connection in use changes nothing, because the probe does not use the pool. What a failed
probe means depends on what it proves:

| What the probe meets | What happens |
|---|---|
| Connection refused, host unreachable, server shutting down or starting | The database counts as unreachable at once |
| A timeout, a dropped session, no connection slot left, refused credentials | The probe is made again a second later. It counts after `UnansweredProbes` in a row (3), and not at all while the instance's other statements are answered |

{verified: DatastoreUnderPressureTests.APoolWithEveryConnectionInUse_NeitherPausesPulling_NorDisconnectsAsync, DatastoreUnderPressureTests.APoolWithEveryConnectionInUse_ChangesNeitherPulling_NorTheMode_NorReadinessAsync, DatastoreConnectionMonitorTests.AProbeThatProvesNothing_IsAskedAgain_AndOnlyARunOfThemStopsPullingAsync, DatastoreConnectionMonitorTests.AProbeThatGoesUnanswered_WhileOtherWorkIsAnswered_CountsForNothing_HoweverLongAsync, DatastoreConnectionMonitorTests.ARefusedConnection_IsActedOnAtOnce_WhateverElseWasAnsweredAsync}

**Why not act on one timeout.** A loaded database answers late. Stopping on the first late answer would turn load into an
outage, on every instance at once.

With the defaults, a server that goes silent counts as unreachable about 17 seconds after it stops answering. A pooler in
transaction mode whose every server connection runs a long statement looks the same when nothing at all is answered for
that long; raise `UnansweredProbes` there.

## Receiving stops first {#pulling-stops-first}

Every subscription the [transport guard](framework-behavior#transport-guard) hands out pauses while the database is
unreachable, Whizbang's own topics included, so no consumer has to remember to. A new subscription waits for the
database instead of failing its worker. A pause your code made is kept: neither undoes the other. An outage shorter than
the fault window only pauses receiving and changes no mode.
{verified: DatastoreGatedSubscriptionTests.EverySubscription_ThePlatformsOwnTopicsIncluded_ReceivesOnlyWhileTheDatastoreIsReachableAsync, DatastoreGatedSubscriptionTests.ASubscribe_WaitsForTheDatastore_RatherThanFailingItsWorkerAsync, DatastoreGatedSubscriptionTests.AConsumersOwnPause_AndALostDatastore_DoNotUndoEachOtherAsync, DatastoreConnectionMonitorTests.AShortLoss_ResumesPulling_AndIsNoDisconnectionAsync}

## Reasons {#reasons}

The metrics, the log and every refusal carry one reason from this closed set. The error's own text is only logged.

| Reason | Meaning |
|---|---|
| `connection_refused` | Nothing listens at the database's address |
| `host_unreachable` | The host name does not resolve, or no route leads to it |
| `server_shutting_down` | The server is shutting down, starting up or recovering |
| `connect_timeout` | No connection, or no answer on one, in time |
| `authentication_failed` | The server refused the credentials |
| `pool_exhausted` | A connection pool had no connection to give |
| `server_overloaded` | The server has no connection slot, or another resource, left |
| `connection_lost` | An open connection was lost |
| `other` | Anything else; the log has the error |

{verified: DatastoreFailureReasonsTests.ASqlState_NamesItsReasonAsync, DatastoreFailureReasonsTests.ASocketErrorUnderTheDriversException_NamesItsReasonAsync, DatastoreFailureReasonsTests.OnlyProofThatNothingCanBeReached_IsConclusiveAsync}

The metrics are listed under [operating mode metrics](observability#metrics).

## Settings {#settings}

Under `Whizbang:DatastoreConnection`:

| Setting | Default | Meaning |
|---|---|---|
| `Enabled` | `true` | Watch the database; `false` turns all of this off |
| `ProbeInterval` | `00:00:05` | Time between probes while the database answers |
| `RetryInterval` | `00:00:05` | Time between probes while it does not |
| `ProbeTimeout` | `00:00:05` | How long one probe may take |
| `MinProbeSpacing` | `00:00:01` | Shortest time between two probes, and the time to the next after one that proved nothing |
| `UnansweredProbes` | `3` | Unanswered probes in a row before the database counts as unreachable; at least 1 |
| `FaultWindow` | unset | How long it must stay unreachable, from the first failed probe, before `Disconnected`. Unset uses `Whizbang:Health:FaultAfter` (30 seconds), so the mode and readiness agree |

A value that cannot be honored is refused at start, with its key named.
{verified: DatastoreConnectionOptionsTests.Defaults_AreTheDocumentedOnesAsync, DatastoreConnectionOptionsTests.EverySetting_BindsFromItsKeyAsync, DatastoreConnectionOptionsTests.ASettingThatCannotBeHonored_IsRefused_NamingItsKeyAsync}

## Related {#related}

- [Modes and capabilities](modes-and-capabilities)
- [Transient database failures](../../fundamentals/workers/transient-database-failures)
- [Managed-resource health](../../resilience/managed-resource-health)

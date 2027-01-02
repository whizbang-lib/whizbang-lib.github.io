---
title: Framework Behavior
pageType: reference
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 5
description: >-
  Exactly what Whizbang does at each of its own seams under each outcome: the outbox is never reported sent unless it
  was, Hold keeps rows pending; consumers check before they provision or subscribe; destructive recreate is gated;
  schedules hold; every direct publish passes the transport guard, which lets the operating-mode control topic through
  a hold; receptors that need a capability; outbound HTTP; dead-letter drains and blob stores.
tags: >-
  operating-mode, outbox, hold, transport-guard, consumers, provisioning, subscriptions, schedules, dead-letter,
  archive-store, isolated, read-only
codeReferences:
  - src/Whizbang.Core/OperatingMode/OperatingModeTransportGuard.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Workers/TransportPublishStrategy.cs
  - src/Whizbang.Core/Temporal/ScheduleWorker.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeCommandAcceptance.cs
  - src/Whizbang.Core/Workers/TransportDeadLetterDrainWorker.cs
  - src/Whizbang.Hosting.AspNet/DatabaseAvailabilityMiddleware.cs
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusTransport.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQEntityProvisioning.cs
---

# Framework Behavior

Whizbang enforces the operating state on its own seams. Application code does nothing for any behavior on this page.

## The transport guard {#transport-guard}

Every transport registration goes through `AddWhizbangTransport`, which registers the transport as the one `ITransport`
behind `OperatingModeTransportGuard`. The guard checks `whizbang.messaging.relay` on every **publish, send and batch
publish**, and `whizbang.messaging.consume` on every **subscribe and dead-letter subscribe**. A held operation throws
`CapabilityHeldException` and reaches nothing; a call made before the state is resolved waits for it rather than being
refused for it. Provisioning is checked where it happens: by the [consumer](#consumers) before it provisions, and by
each transport before a [destructive recreate](#provisioning). Every path that reaches the broker resolves the guarded
transport: the outbox relay, and the paths that publish directly (redelivery, redelivery requests, the integrity audit,
checkpoint and ledger-recheck workers, the dispatcher's transport bridge, the transport manager).

**Why a guard around the transport instead of a check in each path.** Seven paths publish without the outbox today, and
the next one will be written by someone who has not read this page. A guard at the one seam they all pass through
covers them all, and a source-guard test fails when any code resolves an unguarded transport.
{verified: TransportRegistrationSourceGuardTests.EveryTransportResolution_IsTheGuardedOne_SourceGuardAsync, OperatingModeTransportGuardTests.DirectPublishPaths_AllPassTheGuardAsync}

Every subscription the guard hands out also pauses while the instance cannot reach its database, before any mode changes
([receiving stops first](disconnected#pulling-stops-first)).

The registered transport is the guard around the [addressed-delivery](../../messaging/addressed-delivery#what-a-publisher-stamps)
stamping decorator, around the transport the factory builds, so every guarded publish is also stamped;
`TransportDecorators.Innermost` unwraps both. A message the caller already addressed (it carries `whizbang.addressed`,
as every addressed-delivery handshake message does) passes the stamping decorator unchanged. Addressed delivery has its
own topic, `whizbang.addressed-delivery`, and is not part of the operating-mode control topic's exemption.
{verified: AddressedStampingTransportTests.EveryRegisteredTransport_IsWrappedByTheStampingDecoratorAsync, AddressedStampingTransportTests.Publish_ADestinationAlreadyAddressed_IsLeftAsItIs_OnEveryPathAsync}

### The operating-mode control topic {#control-topic}

The guard lets one thing through a messaging `Hold`: the operating-mode control topic, `whizbang.operating-mode`, on
which [fleet requests and the events every service emits](system-commands-and-events) travel. A publish to it passes
only when its payload's own type is an operating-mode control message, and the service's subscription to it opens
while messaging is held. It closes when the broker belongs to another environment (a foreign marker, a protected
namespace, or a restored copy on a broker that is not its own).
{verified: OperatingModeControlTopicTests.ControlTopic_IsConsumedWhileMessagingIsHeld_NotOnAForeignBrokerAsync, OperatingModeControlTopicTests.ControlExemption_IsDecidedOnThePayloadsRealType_NotItsWrapperAsync}

**Why the exemption.** An isolated fleet must still be movable without a deploy: further (to `ReadOnly`) or back (to
`Normal`). If the control topic were held with the rest, the only way out of `Isolated` would be configuration.

## The outbox {#outbox}

| Relay outcome | What happens to a row |
|---|---|
| `Allow` | Sent, then marked published |
| `Hold` | Left pending, not leased for sending; its age shows in health ([backlog age](../../resilience/managed-resource-health#backlog-age)) |
| `Suppress` or `Deny` on relay | Not offered by the built-in modes; a custom mode that sets it is refused at start |

When relay returns to `Allow`, held rows are sent in their usual order. A release is idempotent by message id: a row
sent once is never sent again because the state changed twice.

**Why a row is never marked published unless it was sent.** A copy that marks its restored outbox as sent loses those
messages for good the day it is promoted. A message with no destination is different: it is an event-store-only
message, so nothing is relayed for it, and it completes in every mode.
{verified: TransportPublishStrategyTests.OutboxRelay_Held_LeavesRowsPending_AndReleasesThemOnceOnLooseningAsync}

**Why `Suppress` is refused for relay.** Suppressing the outbox is silent data loss with a counter attached. Holding
costs only disk, and the hold is visible.
{verified: OperatingModeMatrixTests.CustomMode_SuppressOnRelay_IsRefusedAtStartAsync}

## Consumers {#consumers}

A transport consumer checks `whizbang.messaging.consume` and `whizbang.provisioning` **before** it provisions or
subscribes. Under `Hold` it does neither and waits for the capability; a runtime tightening pauses subscriptions that
are already open.

**Why before, not after.** A consumer that subscribes and then pauses has a window in which it receives, and on a
shared broker a receive is a message taken from someone else. Checking first closes that window.
{verified: TransportConsumerWorkerProvisioningTests.Consumer_UnderHold_NeitherProvisionsNorSubscribes_FakeTransportSeesZeroCallsAsync}

## Provisioning {#provisioning}

Creating a missing topic, subscription, rule, queue or exchange is `whizbang.provisioning`. When it is not allowed
(`ReadOnly`), the consumer provisions nothing and subscribes to the entities that exist. **Deleting and recreating** an
entity is `whizbang.provisioning.recreate`, `Deny` in every built-in mode but `Normal`: the Azure Service Bus transport
recreates a subscription whose settings no longer match, and the RabbitMQ transport deletes and declares again a queue
whose arguments changed. When the capability is denied, the transport leaves the entity as it is, logs what it would
have recreated, and the work continues on the existing entity.

**Why destructive recreate is denied separately.** Recreating a subscription drops every message in it. On a broker a
copy should not touch, that is production's backlog.
{verified: AzureServiceBusProvisioningPathTests.Isolated_DestructiveRecreate_IsDenied_AndLoggedAsync, RabbitMQDeadLetterUpgradeTests.Isolated_QueueRecreate_IsDenied_TheQueueIsLeft_AndTheWorkContinuesAsync}

## Schedules {#schedules}

`whizbang.schedules` is `Hold` in `Isolated` and `ReadOnly`. The [schedule worker](../../fundamentals/temporal/temporal-engine)
does not claim; overdue schedules stay overdue (reported as usual) and fire under their misfire policy when the
capability returns. A drill that wants schedules to run sets `whizbang.schedules` to `Allow` in configuration.

**Why hold by default.** A restored copy wakes up with every schedule overdue by the age of the backup. Firing them all
at once is a burst of effects nobody planned, and in a drill most of them send something.
{verified: ScheduleWorkerOperatingModeTests.Isolated_Schedules_AreHeld_OverdueSchedulesDoNotFireAsync}

The existing `Whizbang:Temporal:Enabled=false` keeps working as a per-service switch; the operating state is the
fleet-wide, auditable one.

## Command acceptance {#commands}

In `ReadOnly`, `whizbang.commands.accept` is `Deny`. A dispatch-policy hook that `AddWhizbang` registers refuses a
new command on every dispatch path, and the dispatcher throws `CapabilityDeniedException` naming the capability; each
refusal counts on `whizbang.operating_mode.denied` ([metrics](observability#metrics)). A **cascade** (a command a
receptor returns while handling a message already received) and a **system command** are not new commands and go
ahead, so held work is processed and the control plane keeps working. Reads and lenses serve. Outbox rows written
before the change are held, not dropped (relay is `Hold` in `ReadOnly`), and messages already arriving from the broker
are still processed, so the read side catches up during the maintenance window.
{verified: OperatingModeCommandAcceptanceComponentTests.ReadOnly_RefusesNewCommands_ReadsServe_HeldWorkIsKeptAsync, OperatingModeCommandAcceptanceTests.ACascade_IsNotANewCommand_HeldWorkIsProcessedAsync}

Over HTTP, the availability gate (`UseDatabaseAvailabilityGate()`) answers a mutation (any method but `GET`, `HEAD`
and `OPTIONS`) with `503` and the `X-Whizbang-Operating-Mode` header carrying the effective mode, while
`whizbang.commands.accept` is not allowed. Reads, the probe paths (`/alive`, `/health`, `/version`) and exempt
endpoints such as the [operating-state endpoint](observability#endpoint) pass.
{verified: DatabaseAvailabilityMiddlewareModeTests.ReadOnly_AMutationIs503WithTheMode_AReadAndAProbePassAsync}

## Receptors that need a capability {#requires-capability}

A receptor marked [`[RequiresCapability("...")]`](app-hooks#requires-capability) is checked by Whizbang before it runs,
on every invocation path. On inbox delivery a capability on `Hold` [parks the message](app-hooks#parked-messages) on a
lock in the service's database until the capability returns: no attempt is spent, nothing is dead-lettered, and later
messages of its stream wait behind it. The attribute is the application's one line; the rest is the framework's.

## Outbound HTTP {#http-clients}

Every client created through `IHttpClientFactory` passes the operating state before each request, with no code: an
unmapped client is governed by `whizbang.external`, so in `Isolated` its requests are not sent and the caller gets a
`503`. See [the HTTP egress filter](app-hooks#http-egress-filter).
{verified: OperatingModeHttpFilterTests.HttpFilter_UnmappedClient_IsGatedByWhizbangExternal_DefaultDenyInIsolatedAsync}

## Dead-letter recovery {#dead-letter}

The [recovery worker](../dead-letter-queue/recovery) and the operator API's replay republish through the guarded
transport, so in `Isolated` a replay is held with the rest of the relay. Draining a broker's dead-letter queue is a
receive, so it needs `whizbang.messaging.consume`: while that is held, a drain pass takes nothing and the messages stay
on the broker. Inspecting and exporting dead letters is unaffected.
{verified: TransportDeadLetterDrainWorkerTests.DeadLetterReplay_UnderHold_IsHeldNotSentAsync}

## Blob and archive stores {#blob-stores}

Object stores are not gated by the operating mode: they are storage the environment owns, like its database. Their own
[location check](../../fundamentals/events/archive-store#repointing-an-environment) already refuses to read or delete
objects in another environment's container after a restore, and the drill's storage account is part of its bubble.

**Why not gate them.** A drill that cannot read its archived streams does not test the restore. The location check is
the right guard for storage, because it compares the exact thing that can go wrong: which container a record names.

## Per mode at a glance {#at-a-glance}

| Seam | `Normal` | `Isolated` (fenced broker) | `Isolated` (any other broker) | `ReadOnly` |
|---|---|---|---|---|
| Outbox relay | sends | sends inside the copy's broker | holds | holds |
| Consumers | subscribe | subscribe | do not connect or subscribe | subscribe |
| Provisioning | creates, recreates | creates; recreate denied | none | denied; subscribes to what exists |
| Schedules | fire | held | held | held |
| New commands | accepted | accepted | accepted | refused |
| Operating-mode control topic | open | open | open; closed on another environment's broker | open |
| `whizbang.external` (every unmapped `IHttpClientFactory` client) | allowed | suppressed | suppressed | allowed |

## Related {#related}

- [Modes and capabilities](modes-and-capabilities#default-matrix): the matrix behind this table
- [Managed-Resource Run-Control](../../resilience/managed-resource-run-control#who-obeys-the-permit): the run permit the
  operating state projects
- [Observability](observability): how held and suppressed work is reported
- [Application hooks](app-hooks): the same state applied to an application's own effects

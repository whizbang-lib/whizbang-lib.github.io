---
title: "Addressed Delivery"
pageType: concept
version: 1.0.0
category: "Messaging"
order: 10
description: >-
  Services tell each other what they consume in a handshake on their own control topic and keep what they hear in
  their own databases; every publisher stamps each message with the services that consume its type, or a broadcast
  flag. Shipped dark: event subscriptions keep their rules until Addressed mode, so delivery is unchanged.
tags: 'addressed-delivery, consumer-directory, routing, service-bus, rabbitmq, stamping, subscriptions'
codeReferences:
  - src/Whizbang.Core/Addressing/AddressedDeliveryHeaders.cs
  - src/Whizbang.Core/Addressing/AddressedDeliveryOptions.cs
  - src/Whizbang.Core/Addressing/AddressedDeliveryMetrics.cs
  - src/Whizbang.Core/Addressing/AddressedStampingTransport.cs
  - src/Whizbang.Core/Addressing/ConsumerDirectory.cs
  - src/Whizbang.Core/Addressing/IConsumerDirectoryStore.cs
  - src/Whizbang.Core/Addressing/AddressedDeliveryMessages.cs
  - src/Whizbang.Core/Addressing/AddressedDeliveryHandshake.cs
  - src/Whizbang.Core/Addressing/AddressedDeliveryWorker.cs
  - src/Whizbang.Core/Addressing/InMemoryConsumerDirectoryStore.cs
  - src/Whizbang.Core/Addressing/KeepSet.cs
  - src/Whizbang.Core/Addressing/StampedMetadata.cs
  - src/Whizbang.Core/Messaging/IntegrityCheckpoint.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusEntityProvisioning.cs
  - src/Whizbang.Data.Postgres/Addressing/PgConsumerDirectoryStore.cs
  - src/Whizbang.Data.Postgres/Migrations/931_EachServiceKeepsAConsumerDirectory.sql
  - src/Whizbang.Hosting.AspNet/AddressedDeliveryEndpoints.cs
  - src/Whizbang.Core/Addressing/IntegrityCapability.cs
  - src/Whizbang.Core/Messaging/HeartbeatRequest.cs
  - src/Whizbang.Data.Postgres/IntegrityLevelReportStep.cs
  - src/Whizbang.Data.Postgres/Migrations/1309_AnOriginAnnouncesItNamesItsChildIds.sql
  - src/Whizbang.Data.Postgres/Migrations/1338_EachLiveInstanceIsCountedByTheIntegrityLevelItAnnounces.sql
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/KeepSetTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/ConsumerDirectoryTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/AddressedStampingTransportTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/AddressedDeliveryOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/AddressedDeliveryMetricsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/StampedMetadataTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/InMemoryConsumerDirectoryStoreTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/AddressedDeliveryHandshakeTests.cs
  - tests/Whizbang.Core.Component.Tests/Addressing/AddressedDeliveryWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Addressing/AddressedDeliveryRetirementTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/IntegrityCheckpointWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityCheckpointReceptorTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusAddressedRulesTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Integration.Tests/AddressedDeliveryRealNamespaceSpikeTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Messaging/RuntimeRegistrationEnumerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConsumerDirectorySqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperConsumerDirectoryStoreTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/AddressedDeliveryEndpointsTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Integration.Tests/AddressedDeliveryBrokerSpikeTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Integration.Tests/AddressedDeliveryBrokerSpikeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLevelHeartbeatSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PlacedChildReaskSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/HeartbeatRequestStoredFormLevelTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/StartupStatusReporterFleetTests.cs
---

# Addressed Delivery

Today a service receives every event on each topic it subscribes to, and its receive gate drops the ones it does not
consume. Addressed delivery inverts the question: the publisher already knows a message's type, so if it also knows
which services consume that type, it can address the message, and each subscription can keep only what is addressed
to it.

This release ships the first half, **dark**: services tell each other what they consume in a handshake, every service
keeps a consumer directory of what it heard, and every message it publishes is stamped. **No event subscription
changes its rules**, so nothing is delivered differently. A later release adds the Addressed filtering mode, opt-in per
service, which reads these stamps. The whole design, with every decision and the reason for it, is in the
[addressed delivery proposal](../../proposals/addressed-delivery).

```mermaid{caption="The handshake: a new service says hello to every service, each answers it alone, and a keep set travels only to a service whose held hash is stale." tests=["AddressedDeliveryHandshakeTests.TwoServices_ExchangeTheirSets_AndARestartWithAnUnchangedSetMovesOnlyHelloAndReplyAsync","AddressedDeliveryHandshakeTests.Hello_WithAStaleHeldHash_IsAnsweredWithTheSet_AndAnUnknownSenderIsAskedForItsAsync","AddressedDeliveryWorkerTests.TwoServices_ShakeHandsOnTheirOwnTopic_AndEachAddressesWhatTheOtherKeepsAsync"]}
sequenceDiagram
  participant N as New service (maintainer)
  participant T as whizbang.addressed-delivery
  participant L as Each live service
  N->>T: Hello: hash, protocol range, hashes it holds (broadcast)
  T->>L: delivered by the "broadcast" rule
  L->>T: Here: its hash, its set only if N holds a stale hash, "send me yours" if L holds a stale one (to N)
  T->>N: delivered by N's "to me" rule only
  N->>T: its set, only to a service that asked (to L)
  L->>T: Here: the hash it now holds for N (the acknowledgment)
```

## What a service keeps {#what-a-service-advertises}

Each instance enumerates its **keep set**: exactly what its receive gate keeps.

- compiled consumers: receptors, perspectives, lifecycle receptors, notification tag hooks, the composite fan-out and
  the collective sink;
- runtime-registered receptors and runtime event subscriptions;
- absorbed namespaces, kept as namespaces: a namespace entry makes the service a recipient of every type on it.

A service that is not deployed yet since a message was [renamed](../fundamentals/events/message-contract-versions#a-renamed-message)
lists the name it had. The publisher knows its message's earlier names, so that service is a recipient of the new name too
{verified: ConsumerDirectoryTests.AServiceThatListsAFormerName_IsARecipientOfTheRenamedMessage_AndMayBeBehindAsync}.

One function produces it from the same decision the gate makes, so the directory and the gate cannot disagree:
every catalog type is in the set exactly when the gate keeps it
{verified: KeepSetTests.KeepSet_EveryCatalogType_AdvertisedIffTheGateKeepsItAsync}. Two differences only ever
over-deliver: a runtime event subscription is in the set before a receptor for it registers
{verified: KeepSetTests.Enumerate_ARuntimeEventSubscription_IsAdvertisedBeforeItsReceptorRegistersAsync}, and framework
traffic is never in it, because it is always broadcast
{verified: KeepSetTests.Enumerate_FrameworkTypes_AreNeverAdvertised_TheyAreAlwaysBroadcastAsync}.

The set is normalized and fingerprinted, so every instance of one release shares one stored row, and two services
compare fingerprints (the **keep-set hash**) instead of sets
{verified: KeepSetTests.Create_NormalizesDeduplicatesAndSorts_SoTheFingerprintIsTheSetsAsync}.

### Runtime registrations {#runtime-registrations}

A receptor registered after startup changes what the instance keeps. The runtime receptor registry lists the types it
holds and raises `RuntimeRegistrationsChanged` on every registration and removal
{verified: RuntimeRegistrationEnumerationTests.GeneratedRegistry_ListsRuntimeRegisteredTypes_AndRaisesAChangePerRegistrationAsync};
the worker re-enumerates after `ChangeDebounceSeconds` and, when the service's set changed, sends the new set to every
service {verified: AddressedDeliveryWorkerTests.HostedLoop_ARegistrationChange_SendsTheNewSet_AfterTheDebounce_AndNothingElseWakesItAsync}
{verified: AddressedDeliveryHandshakeTests.TypesChanged_BroadcastsTheNewSet_AndEachStoringServiceAcknowledgesItAsync}.

## From instances to one entry {#from-instances-to-one-entry}

Each instance records its keep set in its service's database when it starts and when it changes, never on the
heartbeat, and the service's own set is rebuilt from them:

- the **union** of the keep sets of every live instance, so a rolling deploy never shrinks it
  {verified: ConsumerDirectorySqlTests.Build_IsTheUnionOfLiveInstances_WithTheMinimumProtocolLevelAsync};
- a type no live instance keeps leaves only after `ShrinkDwellMinutes`, measured on the database clock, which covers a
  rolling deploy followed by a rollback; growth is immediate
  {verified: ConsumerDirectorySqlTests.Build_TypeLeavesOnlyAfterDwell_OnTheDatabaseClockAsync}. The rebuild says when
  the next pending shrink is due, and the maintainer instance rebuilds then, once: an event at a known time, not a poll
  {verified: AddressedDeliveryWorkerTests.HostedLoop_AShrinkComingDue_IsRebuiltByTheLoopAsync};
- the protocol level is the lowest among live instances;
- the **generation** moves only when the set does, and only the rebuild that moved it reports the change, so one change
  is sent once whichever instance made it {verified: InMemoryConsumerDirectoryStoreTests.Build_OnlyTheRebuildThatMovedTheGeneration_ReportsTheChangeAsync}.

The same members, with how long ago a live instance last kept each, are what stream-integrity cleanup reads to decide
what no live instance keeps (`IConsumerDirectoryStore.ReadKeepSetMembersAsync`).

## The handshake {#the-handshake}

The directory moves on its own framework topic, `whizbang.addressed-delivery`. Each service subscribes to it once, and
on Service Bus its subscription has two fixed correlation rules, provisioned once and never changed: `addressed-to-self`
(`whizbang.to.<service>` = true) and `addressed-broadcast` (`whizbang.broadcast` = true). Both stand before the
match-all rule is removed, so the subscription is never without a rule
{verified: AzureServiceBusAddressedRulesTests.Subscribe_AnAddressedRecipient_GetsTheTwoCorrelationRules_BeforeTheMatchAllGoesAsync}
{verified: AzureServiceBusAddressedRulesTests.Subscribe_RulesAlreadyInPlace_WritesNothingAsync}; on a real namespace a
hello reaches every service and a reply only its addressee
{verified: AddressedDeliveryRealNamespaceSpikeTests.TheControlTopicRules_AdmitAHelloAtEveryService_AndAReplyAtItsAddresseeAloneAsync}.
The emulator and RabbitMQ deliver every message to every subscription, so the listener also reads the addressee in the
payload and ignores a message for another service
{verified: AddressedDeliveryHandshakeTests.AMessageForAnotherService_ItsOwnEcho_AndANonOverlappingProtocol_AreIgnoredAsync}.
No inbox rows and no receptors: a dedicated listener hands each message to the handshake. The listener obeys the instance's run
permit: its subscription is paused while the permit is closed (a pause, a stand-down, a stop) and resumed when it
reopens {verified: AddressedDeliveryWorkerTests.HostedLoop_TheSubscriptionObeysTheRunPermit_PausedWhileItIsClosed_AndResumedWhenItReopensAsync},
and a stop ends its loop wherever it is {verified: AddressedDeliveryWorkerTests.HostedLoop_AStopDuringAPass_EndsTheLoopAsync}.

| Message | Sent by | To | Carries |
|---------|---------|----|---------|
| `AddressedDeliveryHello` | A starting service's maintainer instance; any service redoing an exchange | Every service, or one | Its keep-set hash and generation; the hash it holds for each peer |
| `AddressedDeliveryHere` | Whichever instance of a live service the broker hands the hello | The hello's sender | Its hash; the hash it now holds for the sender; its set only when the sender holds a stale one; whether it needs the sender's set |
| `AddressedDeliveryKeepSet` | A service whose set a peer asked for, or whose set changed | The asker, or every service | Its hash, generation and set |
| `AddressedDeliveryRetired` | The service whose operator retired an entry | Every service | The retired service, a retirement id |
| `AddressedDeliveryRetirementApplied` | Each service applying it | The retiring service | Whether it held an entry |

- **Start.** The instance that wins the service's maintainer role (the existing role election; every instance when role
  assignment does not manage that duty) says hello once its subscription is open, so no reply arrives before the
  subscription that receives it {verified: AddressedDeliveryWorkerTests.HelloOnAcquisition_WaitsForTheSubscription_ThenSaysHello_AndIsTheMaintainersAsync}
  {verified: AddressedDeliveryHandshakeTests.Start_RecordsItsOwnSet_AndSaysHelloToEveryServiceAsync}
  {verified: AddressedDeliveryWorkerTests.Registration_SaysHelloAtStart_OnlyWhereNoRoleElectionManagesTheMaintainerAsync}.
- **One reply per service**, addressed to the sender alone
  {verified: AddressedDeliveryWorkerTests.TwoServices_ShakeHandsOnTheirOwnTopic_AndEachAddressesWhatTheOtherKeepsAsync}.
- **A set travels only when the hashes differ**
  {verified: AddressedDeliveryHandshakeTests.Hello_WithTheHashThePeerHolds_IsAnsweredWithoutTheSetAsync}
  {verified: AddressedDeliveryHandshakeTests.Hello_WithAStaleHeldHash_IsAnsweredWithTheSet_AndAnUnknownSenderIsAskedForItsAsync}
  {verified: AddressedDeliveryHandshakeTests.Here_AskingForTheSet_IsAnsweredWithTheSetToTheAskerAloneAsync}. A restart
  with an unchanged set moves a hello and one reply per service, nothing more
  {verified: AddressedDeliveryHandshakeTests.TwoServices_ExchangeTheirSets_AndARestartWithAnUnchangedSetMovesOnlyHelloAndReplyAsync}.
- **A service that is down** receives the hello from its subscription when it returns (handshake messages carry no time
  to live) and answers then.
- **A reply whose hash differs** from the one held, with no set attached, redoes the exchange with that service, at
  most once per `HandshakeTimeoutSeconds`
  {verified: AddressedDeliveryHandshakeTests.Here_WithAHashThatDiffersAndNoSet_RedoesTheExchange_OncePerTimeoutAsync}.
- **Mixed releases** negotiate a protocol version, below.

A handshake message needs `whizbang.messaging.relay` to publish, like any other message; it does not pass a Hold.

### Mixed releases {#mixed-releases}

Each handshake message carries its sender's protocol range (`ProtocolMin`, `ProtocolMax`). The receiver uses the
highest version both speak, the way integrity negotiates rule versions; a range that does not overlap is counted
(`whizbang.addressed.handshake.received{outcome="incompatible"}`) and ignored, and a missing range reads as version 1
{verified: AddressedDeliveryHandshakeTests.Protocol_NegotiatesTheHighestCommonVersion_AndAMissingRangeReadsAsOneAsync}.
A release without addressed delivery never subscribes to the topic, and its last entry, if any, stays.

### The drift net {#the-drift-net}

Each integrity checkpoint carries its sender's keep-set hash (`IntegrityCheckpoint.DirectoryHash`)
{verified: IntegrityCheckpointWorkerTests.RunCheckpointOnce_CarriesThisServicesKeepSetHash_AndNoneWithoutAddressedDeliveryAsync}.
A receiver whose directory holds a different hash for that service, or none, says hello to it alone, at most once per
`HandshakeTimeoutSeconds` per peer {verified: AddressedDeliveryHandshakeTests.Checkpoint_WithAHashThisServiceDoesNotHold_RedoesTheExchangeAsync}
{verified: IntegrityCheckpointReceptorTests.ACheckpointsKeepSetHash_IsShownToTheAddressedDeliveryDriftNet_EvenWhenGapDetectionIsOffAsync}.
A redo the broker refuses is logged and the checkpoint goes on; a later checkpoint asks again
{verified: AddressedDeliveryHandshakeTests.Checkpoint_ARedoThatCannotBeSent_IsLogged_AndTheCheckpointGoesOnAsync}.
A lost message or a stalled subscription therefore heals with no traffic of its own. The field is additive and is not
part of any integrity rule, so the rule-semantics version does not move.

## The integrity capability {#the-integrity-capability}

Some [stream integrity](../resilience/stream-integrity) questions can be answered only by a release that knows how. The
clearest case is a composite child a consumer placed under its legacy id: only an origin that names the id it holds
the child under can resolve it ([the placed-child re-ask](../resilience/stream-integrity#a-placed-child-without-its-origins-id-is-asked-for-it-again)).
So each service says what its integrity answers can do, as a level, and the handshake carries it. The level is
negotiated the way the protocol version is: a receiver clamps what it hears to the highest level its own release knows,
and a message without the field (an older release) reads as level 0
{verified: AddressedDeliveryHandshakeTests.IntegrityCapability_Negotiate_ClampsToWhatThisReleaseKnowsAsync}.

| Level | Constant | Meaning |
|-------|----------|---------|
| 0 | `IntegrityCapability.NONE` | Nothing announced: an older release, or a driver that answers no integrity asks. |
| 1 | `IntegrityCapability.NAMES_COMPOSITE_CHILD_IDS` | On request, it names the id it holds a composite child under, at the position a consumer holds the child under its own legacy id. |
| 2 | `IntegrityCapability.SETS_ASIDE_LEGACY_TWINS` | Level 1, and in that correspondence it sets aside a legacy child the consumer holds beside the origin's own copy of the same child (a twin), so the twin's siblings can be placed ([an earlier origin cannot set a twin aside](../resilience/legacy-composite-children#an-earlier-origin-cannot-set-a-twin-aside)). The PostgreSQL drivers register this level {verified: IntegrityLevelHeartbeatSqlTests.ThePostgresDriver_BeatsAtTheLevelItRegistered_AndRegistersTheReportStepAsync} {verified: AddressedDeliveryHandshakeTests.IntegrityCapability_KnowsTheLevelThatSetsALegacyTwinAside_AboveTheOneThatNamesIdsAsync}. |

**One source, three carriers.** An instance's level is the one its driver registered
(`IntegrityCapabilityAnnouncement`), negotiated, or 0 without a registration
{verified: AddressedDeliveryHandshakeTests.IntegrityCapability_LevelOf_IsTheRegisteredLevelNegotiated_AndNoneWithoutOneAsync}.
Three things read that same value:

- **The hello and each reply to one** (`AddressedDeliveryHello.IntegrityLevel`, `AddressedDeliveryHere.IntegrityLevel`)
  {verified: AddressedDeliveryHandshakeTests.Hello_AndHere_CarryTheIntegrityLevelTheServiceRegistered_AndNoneWithoutARegistrationAsync}.
  The hello goes out on startup and on maintainer assignment, so the field adds no periodic traffic. The receiver
  records the latest level each service announced in its own database (`wh_service_integrity_capabilities`, one row per
  service, under the service's normalized name), so a restart keeps it
  {verified: AddressedDeliveryHandshakeTests.AHelloOrAReply_RecordsTheSendersLevel_TheLatestHeard_AndAMissingOneAsNoneAsync}
  {verified: PlacedChildReaskSqlTests.Ask_AnAnnouncementRecordedByTheDirectoryStore_SurvivesARestartAsync}. A consumer asks
  an origin for its placed children's ids only once that origin announced level 1, or answered a positions ask as a
  release that names ids does {verified: PlacedChildReaskSqlTests.Ask_AnOriginWhoseHelloAnnouncedItNamesIds_IsAsked_BeforeAnyAnswerAsync}
  {verified: PlacedChildReaskSqlTests.Ask_AnOriginThatAnnouncedNothing_IsNeverAskedAsync}. This matters under
  [stream order rule 1](../fundamentals/event-store/origin-version-order), where a consumer whose held events all carry a
  position sends its origin no position ask at all, so no answer would ever tell it the origin's release.
- **Each integrity answer** (`OriginPositionsAnswer.IntegrityLevel`). The service-level announcement is only the
  latest one heard, and during a rolling deploy an older copy of the origin can answer beside newer ones. So the
  consumer judges each answer by the level the answering instance put on it, and counts it only for the questions that
  level can answer: [An answer counts only for the questions its level can answer](../resilience/stream-integrity#an-answer-counts-only-for-the-questions-its-level-can-answer).
- **Each heartbeat**, as `integrity_level` in the instance's registry metadata, beside `stream_order_level` and the
  other level markers {verified: HeartbeatRequestStoredFormLevelTests.IntegrityLevel_IsTheLevelTheDriverPasses_NegotiatedAndNeverTheCallersAsync}
  {verified: IntegrityLevelHeartbeatSqlTests.ThePostgresDriver_BeatsAtTheLevelItRegistered_AndRegistersTheReportStepAsync}
  {verified: IntegrityLevelHeartbeatSqlTests.TheDapperHeartbeat_SaysTheLevelItsHostRegistered_AndNoneWithoutOneAsync}.
  This one is for operators: it shows which instances of a service run which level while a deploy rolls. The fleet
  section of [`/whizbang/startup`](../operations/startup/startup-status) shows it per instance as `integrityLevel`,
  absent for an instance of an earlier release {verified: IntegrityLevelHeartbeatSqlTests.TheFleet_ShowsEachInstancesIntegrityLevel_AndNoneForOneThatAnnouncedNoneAsync}
  {verified: StartupStatusReporterFleetTests.TheFleetSection_ShowsEachInstancesIntegrityLevel_AsItsSourceReadItAsync},
  and the `integrity-level-report` maintenance step publishes `whizbang.stream_integrity.instances_by_level` each cycle:
  the live instances at each level (attribute `level`; an earlier release counts as level 0)
  {verified: IntegrityLevelHeartbeatSqlTests.InstancesByLevel_CountsLiveInstancesByTheLevelEachAnnounces_AnUnreadableOneAsNoneAsync}
  {verified: IntegrityLevelHeartbeatSqlTests.Step_PublishesTheCountsToTheGauge_EachCycleAsync}. The marker is
  reported only: nothing waits on it, and answers are still judged by the level on the answer itself.

```mermaid{caption="The integrity level: registered once per instance, carried by the hello, each answer and each heartbeat, and read for a different purpose by each receiver." tests=["AddressedDeliveryHandshakeTests.Hello_AndHere_CarryTheIntegrityLevelTheServiceRegistered_AndNoneWithoutARegistrationAsync", "PlacedChildReaskSqlTests.Ask_AnOriginWhoseHelloAnnouncedItNamesIds_IsAsked_BeforeAnyAnswerAsync", "OriginPositionFillSqlTests.AnswerReceptor_ACompositeChildsUnknownBelowTheLevel_IsNotEvidence_AndIsCountedAsIncompatibleAsync", "IntegrityLevelHeartbeatSqlTests.Step_PublishesTheCountsToTheGauge_EachCycleAsync"]}
flowchart LR
  reg["IntegrityCapabilityAnnouncement<br/>(registered by the driver)"] --> lvl["IntegrityCapability.LevelOf<br/>(negotiated, 0 without one)"]
  lvl --> hello["Hello / reply<br/>IntegrityLevel"]
  lvl --> answer["OriginPositionsAnswer<br/>IntegrityLevel"]
  lvl --> beat["Heartbeat metadata<br/>integrity_level"]
  hello --> rec["Consumer records the latest level<br/>per service: who may be asked for ids"]
  answer --> judge["Consumer counts the answer only<br/>for questions its level can answer"]
  beat --> ops["/whizbang/startup fleet section<br/>and instances_by_level gauge"]
```

**Upgrade.** Nothing to configure. `EFCoreWorkCoordinator` and `DapperWorkCoordinator` take the registered
`IntegrityCapabilityAnnouncement` as an optional last constructor argument, and the drivers pass it. In a mixed fleet,
an older origin's hello carries no level and records 0, so it is never asked for ids (unless it answered as a release
that names them); while a new copy announces and an old copy answers, the old copy's answers spend nothing and the new
copy's settle the question {verified: PlacedChildReaskSqlTests.Ask_ANewCopyAnnounces_WhileAnOldCopyAnswers_TheOldCopysAnswersSpendNothing_AndTheNewCopysSettlesItAsync}.
An older consumer never reads the level.

## The directory {#the-directory}

Every service stores, per peer, the newest set it heard with its hash and generation in its own database
(`wh_consumer_directory`), and keeps an in-memory copy, swapped whole on every change, that the publish path reads with
no lock and no database call. Each row has a kind: `consumed` (the keep set) now; `authored` is allowed and unused until
#2059, and never makes a service a recipient {verified: ConsumerDirectoryTests.Directory_AnAuthoredEntry_AddressesNothingAsync}.

- An older generation never replaces a newer one, whatever order the broker delivers them in; a repeat of the held
  generation only refreshes when it was last heard
  {verified: ConsumerDirectoryTests.Directory_OlderGenerationWithNewerTimestamp_IsIgnoredAsync}
  {verified: ConsumerDirectorySqlTests.Record_KeepsTheNewestGeneration_AndRefreshesHeardOnARepeatAsync}.
- The instance that stores a change signals its peers on the signal bus, and each reloads; nothing polls
  {verified: AddressedDeliveryHandshakeTests.Here_AskingForTheSet_IsAnsweredWithTheSetToTheAskerAloneAsync}.
- The directory survives a restart: it loads warm from the table without waiting for any handshake
  {verified: ConsumerDirectorySqlTests.Directory_SurvivesRestart_WithoutAnyHandshakeAsync}.
- **Silence never shrinks an entry.** A consumer that is down still has a subscription queuing its events, so
  publishers keep addressing it {verified: ConsumerDirectoryTests.Directory_SilentEntry_KeepsItsRecipientsAsync}.
- A service records its own set too, since it may consume what it publishes.

A host without a database driver keeps the same rules in process (`InMemoryConsumerDirectoryStore`); both Postgres
drivers register the database store {verified: DapperConsumerDirectoryStoreTests.TheStore_KeepsTheDirectory_OnTheDapperSchemaAsync}.

## When a publisher trusts its directory {#when-a-publisher-trusts-its-directory}

A publisher stamps recipients only when its directory is **settled**. Otherwise it broadcasts:

| State | When | Publishes |
|-------|------|-----------|
| `Cold` | Not loaded from the store yet (first boot, restored database) | Broadcast {verified: ConsumerDirectoryTests.Stamping_ColdDirectory_BroadcastsAsync} |
| `WarmingUp` | Started less than `HandshakeTimeoutSeconds` ago and not yet heard from every entry the directory held at start | Broadcast {verified: ConsumerDirectoryTests.Directory_WarmsUp_UntilEveryEntryHeldAtStartIsHeard_OrTheTimeoutAsync} |
| `Settled` | Otherwise | Addressed {verified: ConsumerDirectoryTests.Stamping_SettledDirectory_StampsEachRecipient_AndTheMarkerAsync} |
| `Disabled` | `Enabled` is false | Nothing stamped {verified: ConsumerDirectoryTests.Stamping_Disabled_StampsNothingAsync} |

A starting maintainer's hello makes every live peer answer, so warm-up normally ends within one round trip; a peer that
is down holds it only until the timeout, and keeps its recipients after
{verified: ConsumerDirectoryTests.Directory_APeerThatNeverAnswers_HoldsTheWarmUpOnlyUntilTheTimeout_AndKeepsItsRecipientsAsync}.
There is no "stalled" state: with no periodic traffic, silence says nothing about the pipeline, and the drift net
covers a subscription that stopped delivering.

## What a publisher stamps {#what-a-publisher-stamps}

Stamping is a transport decorator directly under the operating-mode guard, added by the one transport registration,
so every publish path is stamped: the outbox, the integrity workers, the control topic, the dispatcher's bridge, the
transport manager and the signal bus {verified: AddressedStampingTransportTests.EveryRegisteredTransport_IsWrappedByTheStampingDecoratorAsync}.
The stamps travel in the destination's metadata (a batch item's own metadata on the batch path), which both transports
send as Service Bus application properties and RabbitMQ headers
{verified: AddressedStampingTransportTests.Batch_StampsEachItemByItsOwnTypeAsync}.

| Property | Value | Set when |
|----------|-------|----------|
| `whizbang.addressed` | `true` | Always, by a stamping publisher |
| `whizbang.to.<service>` | `true` | Once per service the directory names for the type, settled |
| `whizbang.broadcast` | `true` | The directory is not settled, the type is framework traffic, or the type cannot be read |

- Values are booleans on both transports, because correlation rules and headers bindings compare typed values: a
  string `"true"` matches nothing {verified: AzureServiceBusTransportThrottleAndAdaptiveTests.AsbStamp_IsBooleanTrueAsync}
  {verified: RabbitMQTransportBatchPathTests.RabbitStamp_IsBooleanTrue_OnTheSingleAndTheBatchPathAsync}.
- A type no one keeps carries the marker and no recipient
  {verified: ConsumerDirectoryTests.Stamping_NoAddressedConsumers_StillStampsAsync}.
- A body-offload claim is broadcast: its real type is not known to the publisher
  {verified: ConsumerDirectoryTests.Stamping_BodyClaimEnvelope_BroadcastsAsync}.
- Framework traffic (an integrity checkpoint rides domain event topics) is always broadcast
  {verified: ConsumerDirectoryTests.Stamping_FrameworkTraffic_IsAlwaysBroadcastAsync}.

### Service names {#service-names}

The service name in `whizbang.to.<service>` comes from the same normalizer as the service's control inbox: trimmed,
lowercase, and every character other than letters, digits, `.`, `-` and `_` replaced by `-`. A one-character mismatch
between a stamp and a subscription rule would be a silent loss, so both sides call one function
{verified: CommandInboxNamingTests.NormalizeServiceName_IsTheFormTheControlInboxAndTheRecipientPropertyShareAsync}
{verified: AddressedDeliveryOptionsTests.Headers_AreTheDesignsNames_AndARecipientUsesTheOneServiceNameNormalizerAsync}.

### Cost per publish {#cost-per-publish}

The publish path reads one immutable snapshot and caches each wire type's stamps, so a repeated type costs one
dictionary lookup and an interlocked counter increment; the stamps are laid over the destination's metadata in a view,
never copied {verified: StampedMetadataTests.AView_ReadsTheMetadataAndTheStamps_TheStampWinningAKeyBothHaveAsync}.
`AddressedStampingBenchmarks` (one publish through the registered transport over a transport that does nothing, three
recipients, one metadata entry) measured about 77 ns and 248 B per publish with stamping off, and about 204 ns and
480 B with it on. Nothing on the publish path reads the database.
On the wire, measured on the Service Bus emulator: the marker adds about 27 bytes, the marker plus broadcast about 48,
the marker plus three recipients about 116 (about 30 bytes per recipient)
{verified: AddressedDeliveryBrokerSpikeTests.Stamps_CostAboutThePlannedBytesPerMessageAsync}.

## Who would receive each type {#who-would-receive-each-type}

`IConsumerDirectory.Report()` answers, for every type the directory or this service's catalog names, which services
Addressed delivery would deliver it to, with the directory's state and every entry it holds
{verified: ConsumerDirectoryTests.Report_PerType_NamesWhoWouldReceiveItAsync}. Map it as an endpoint:

```csharp{
title: "Expose the addressed-delivery report"
description: "Maps GET /whizbang/addressed-delivery and POST /whizbang/addressed-delivery/retire/{service}"
framework: "NET10"
category: "Operations"
difficulty: "BEGINNER"
tags: ["addressed-delivery", "endpoints", "operations"]
filename: "Program.cs"
usingStatements: ["Whizbang.Hosting.AspNet"]
tests: ["AddressedDeliveryEndpointsTests.Report_NamesWhoWouldReceiveEachType_AndEveryEntryAsync"]
}
app.MapWhizbangAddressedDeliveryEndpoints()
   .RequireAuthorization("operators");
```

`GET /whizbang/addressed-delivery` returns the report as JSON (exempt from the availability gate)
{verified: AddressedDeliveryEndpointsTests.Report_NamesWhoWouldReceiveEachType_AndEveryEntryAsync}.

## Retiring an entry {#retiring-an-entry}

Silence never removes an entry. A service gone for good is retired once, for the whole fleet:
`POST /whizbang/addressed-delivery/retire/{service}`, or `IAddressedDeliveryFleet.RetireAsync`. The call removes the
entry here, broadcasts a retired notice, each service removes its entry and confirms, and the call answers how many of
the services in this directory confirmed within `HandshakeTimeoutSeconds`
{verified: AddressedDeliveryHandshakeTests.Retire_BroadcastsANotice_AndCountsEachServicesConfirmationAsync}
{verified: AddressedDeliveryRetirementTests.Retire_ConfirmationsThatDoNotCome_AreWaitedForOnlyUntilTheTimeoutAsync}
{verified: AddressedDeliveryEndpointsTests.Retire_RetiresTheServiceFleetWide_AndAnswersWhoConfirmedAsync}:

```json{
title: "A retirement's answer"
description: "Two other services in the directory; one confirmed within the timeout"
category: "Operations"
difficulty: "BEGINNER"
tags: ["addressed-delivery", "retirement"]
}
{ "serviceName": "legacy-billing", "retiredHere": true, "notified": 2, "confirmed": ["shipping"] }
```

A confirmation taken by another instance of the retiring service reaches the waiting call on the signal bus
{verified: AddressedDeliveryRetirementTests.Retire_AConfirmationTakenByAnotherInstance_ReachesTheWaitingOneOnTheSignalBusAsync}.
A service never removes its own entry when it hears itself retired; it confirms without removing anything
{verified: AddressedDeliveryHandshakeTests.Retired_NamingThisService_IsConfirmed_WithoutRemovingItsOwnEntryAsync}, and a
retired service that is still running reappears at its next hello.

## Configuration {#configuration}

Bound from `Whizbang:AddressedDelivery`; on by default, since it changes no delivery
{verified: AddressedDeliveryOptionsTests.Defaults_DirectoryAndStampingOn_WithTheHandshakesBoundsAsync}.

| Key | Default | Purpose |
|-----|---------|---------|
| `Enabled` | `true` | Take part in the handshake, keep the directory and stamp publishes |
| `HandshakeTimeoutSeconds` | `30` | Warm-up bound; how long a retire call waits for confirmations; least time between two drift-net redos with one peer (minimum 1) |
| `ShrinkDwellMinutes` | `15` | How long a type no live instance keeps stays in the service's set (minimum 0) |
| `ChangeDebounceSeconds` | `2` | Wait after a runtime registration change before the new set is sent (minimum 0) |
| `MaxKeepSetBytes` | `131072` | Size cap before namespaces replace types and the set is marked incomplete (minimum 1024) |

A value below its minimum fails startup, naming the key
{verified: AddressedDeliveryOptionsTests.Validator_RefusesANonPositiveValue_NamingTheKeyAsync}. A set estimated over
`MaxKeepSetBytes` is sent with its largest namespaces whole instead of type by type and marked incomplete: coarser
over-delivers, truncated would lose {verified: AddressedDeliveryHandshakeTests.KeepSet_OverCap_FallsBackToNamespaces_AndMarksIncompleteAsync}.

## Metrics {#metrics}

Meter `Whizbang.AddressedDelivery` {verified: AddressedDeliveryMetricsTests.Stamped_HasASeriesPerReason_AndCountsEachStampAsync}
{verified: AddressedDeliveryMetricsTests.Handshake_HasASeriesPerKindAndOutcome_AndCountsDriftAsync}
{verified: AddressedDeliveryMetricsTests.DirectoryGauges_ReportTheEntriesAndWhetherItIsSettledAsync}:

| Metric | Type | Description |
|--------|------|-------------|
| `whizbang.addressed.stamped` | ObservableCounter\<long\> | Messages stamped; `reason` = `addressed`, `cold`, `warming_up`, `framework`, `unknown_type`, `disabled` |
| `whizbang.addressed.handshake.sent` | ObservableCounter\<long\> | Handshake messages sent; `kind` = `hello`, `here`, `keep_set`, `retired`, `retirement_applied` |
| `whizbang.addressed.handshake.received` | ObservableCounter\<long\> | Handshake messages received; `outcome` = `handled`, `own`, `not_addressed`, `incompatible`, `unreadable` |
| `whizbang.addressed.drift_detected` | ObservableCounter\<long\> | Exchanges redone because a checkpoint carried a hash this service does not hold |
| `whizbang.addressed.entries_retired` | Counter\<long\> | Entries retired, here or at another service's request |
| `whizbang.addressed.directory_entries` | ObservableGauge\<int\> | Services in the directory |
| `whizbang.addressed.directory_settled` | ObservableGauge\<int\> | `1` when publishes are addressed, `0` when broadcast |

Every series exists at zero, so a dashboard tells "none yet" from "not reporting". In steady state the handshake
counters do not move: a moving `hello` series is deploys, a moving `drift_detected` series is lost messages being healed.

## Logs {#logs}

| Category | Level | Message |
|----------|-------|---------|
| `AddressedDeliveryWorker` | Information | Addressed delivery is turned off: this service neither shakes hands nor stamps |
| `AddressedDeliveryWorker` | Information | The service is subscribed to the addressed-delivery control topic |
| `AddressedDeliveryWorker` | Warning | A pass failed; it is tried again after the handshake timeout |
| `AddressedDeliveryWorker` | Warning | A control-topic message is not a handshake message this release reads; it was dropped |
| `AddressedDeliveryHandshake` | Information | This instance keeps N types and M namespaces (keep set fingerprint) |
| `AddressedDeliveryHandshake` | Information | The service said hello (to every service, or to one peer) |
| `AddressedDeliveryHandshake` | Information | The service's types changed; the new set goes to every service |
| `AddressedDeliveryHandshake` | Information | Stored generation G of a service's keep set |
| `AddressedDeliveryHandshake` | Information | A checkpoint carried a hash this service does not hold; the exchange is redone |
| `AddressedDeliveryHandshake` | Warning | A handshake message from a service with a protocol range that does not overlap was ignored |
| `AddressedDeliveryHandshake` | Warning | The keep set exceeded the cap; namespaces sent whole, set incomplete |
| `AddressedDeliveryHandshake` | Warning | A service was retired; N of M services confirmed |
| `AddressedDeliveryHandshake` | Warning | A service was retired at another service's request |
| `AddressedDeliveryHandshake` | Warning | Redoing the exchange with a service failed; a later checkpoint asks again |
| `AddressedDeliveryHandshake` | Warning | Reloading the directory after a peer instance's signal failed |
| Service Bus transport | Information | A subscription for addressed messages admits what is addressed to it or broadcast, by two correlation rules |
| Service Bus transport | Information | The rules cannot be written here (the emulator, no management client, or `AutoProvisionInfrastructure` off); the subscription receives everything and the listener ignores what is not for it |
| Service Bus transport | Warning | Applying the addressed rules failed; the subscription keeps its current rules and the listener ignores what is not for it |

## Broker facts {#broker-facts}

Checked against the brokers before building on them (phase 0):

- **Service Bus SQL rules** over a bracketed dotted property name compare typed values: `[whizbang.to.svc] = TRUE`
  admits only the boolean, and `[whizbang.addressed] IS NULL` admits exactly the unstamped messages. Written
  unbracketed as `whizbang_addressed IS NULL`, the rule names another property and admits everything
  {verified: AddressedDeliveryBrokerSpikeTests.CorrelationAndSqlRules_OnDottedPropertyNames_SelectExactlyTheStampedMessagesAsync}.
- **Service Bus correlation rules on application properties** cannot be verified on the emulator, which stores their
  values as strings and matched none. On a real Standard namespace a correlation rule on a dotted boolean property
  admits exactly the matching messages, and a string `"true"` is not admitted
  {verified: AddressedDeliveryRealNamespaceSpikeTests.CorrelationRules_OnBooleanDottedProperties_SelectExactlyTheAddressedAndBroadcastMessagesAsync};
  the control topic's two rules admit a hello at every service and a reply at its addressee alone
  {verified: AddressedDeliveryRealNamespaceSpikeTests.TheControlTopicRules_AdmitAHelloAtEveryService_AndAReplyAtItsAddresseeAloneAsync}.
- **RabbitMQ**: a headers exchange bound to the per-namespace topic exchange with `#`, and a queue bound to it with one
  `x-match = any` binding on boolean headers, receives exactly the messages addressed to it or broadcast
  {verified: AddressedDeliveryBrokerSpikeTests.HeadersExchangeBoundToTheTopicExchange_DeliversOnlyAddressedOrBroadcastMessagesAsync}.

---
title: Configuration Reference
pageType: reference
verifiedAgainstCommit: effd5250
verifiedDate: 2026-10-01
version: 1.0.0
category: Configuration
order: 2
description: >-
  Every Whizbang configuration key on one page - which sections bind
  automatically, which you bind yourself, defaults, environment-variable names,
  and links to the detail pages
tags: >-
  configuration, options, environment variables, appsettings, reference,
  binding
codeReferences:
  - src/Whizbang.Core/Configuration/EphemeralSystemEventsOptions.cs
  - src/Whizbang.Core/Configuration/MetadataHistoryConversionOptions.cs
  - src/Whizbang.Core/Messaging/EventStoreMetadataOptions.cs
  - src/Whizbang.Core/Messaging/EventStoreMetadataSettings.cs
  - src/Whizbang.Core/Archival/ArchiveOptions.cs
  - src/Whizbang.Core/Archival/StreamLifecycleOptions.cs
  - src/Whizbang.Core/Archival/ArchiveOptionsBinder.cs
  - src/Whizbang.Core/Configuration/UnknownConfigurationKeyCheck.cs
  - src/Whizbang.Core/Configuration/UnknownConfigurationKeyStartupValidator.cs
  - src/Whizbang.Core/Configuration/RemovedConfigurationKeyAttribute.cs
  - src/Whizbang.Core/Configuration/ConfigurationManifestRegistry.cs
  - src/Whizbang.Generators/ConfigurationManifestGenerator.cs
  - src/Whizbang.Core/ServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/Notifications/PostgresNotificationsServiceCollectionExtensions.cs
  - src/Whizbang.Offloads.AzureBlob/AzureBlobOffloadServiceCollectionExtensions.cs
  - src/Whizbang.Archive.AzureBlob/AzureBlobArchiveServiceCollectionExtensions.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobArchiveOptions.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageOptions.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageConfiguration.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobOffloadOptions.cs
  - src/Whizbang.Core/Workers/PinnedPoolServiceCollectionExtensions.cs
  - src/Whizbang.Core/Configuration/WhizbangCoreOptions.cs
  - src/Whizbang.Core/Messaging/WorkCoordinatorGateOptions.cs
  - src/Whizbang.Core/Workers/BatchFlusher.cs
  - src/Whizbang.Core/Workers/PerspectiveStreamAffinityOptions.cs
  - src/Whizbang.Core/Configuration/ProcessWideOptionsBinding.cs
  - src/Whizbang.Hosting.AspNet/AspNetOptionsConfigurationBinder.cs
  - src/Whizbang.Sagas/SagaServiceCollectionExtensions.cs
  - src/Whizbang.Transports.HotChocolate/Middleware/ScopeMiddlewareExtensions.cs
  - src/Whizbang.Core/Resilience/CircuitBreakerOptionsPostConfigure.cs
  - src/Whizbang.Core/Transports/TransportConfigurationSection.cs
  - src/Whizbang.Core/Workers/TransportConsumerOptionsBinder.cs
  - src/Whizbang.Core/Workers/ServiceBusConsumerOptionsConfiguration.cs
  - src/Whizbang.Core/Tags/TagCoalesceConfigurationBinder.cs
  - src/Whizbang.Core/Configuration/ConfigurationValueBinder.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQOptionsConfigurationBinder.cs
  - src/Whizbang.Data.Postgres/PostgresOptionsConfiguration.cs
  - src/Whizbang.Core/Observability/TableStatisticsOptions.cs
  - src/Whizbang.Core/Observability/TableStatisticsServiceCollectionExtensions.cs
  - src/Whizbang.Core/Observability/TableStatisticsOptionsValidator.cs
  - src/Whizbang.Core/Workers/RetentionSettingsBridge.cs
  - src/Whizbang.Core/Workers/MaintenanceRetentionOptions.cs
  - src/Whizbang.Core/Workers/MaintenancePartitioningOptions.cs
  - src/Whizbang.Core/Workers/TableRewriteStrategy.cs
  - src/Whizbang.Core/Workers/TableRewriteSettings.cs
  - src/Whizbang.Core/Workers/PartitionManagementStrategy.cs
  - src/Whizbang.Core/Capabilities/CapabilityAutoProvision.cs
  - src/Whizbang.Core/Configuration/EphemeralPointerPruneOptions.cs
  - src/Whizbang.Data.Postgres/RetentionSettingsWriter.cs
  - src/Whizbang.Core/Workers/DeadLetterLoggingOptions.cs
  - src/Whizbang.Core/Workers/DatabaseFailureEscalationOptions.cs
  - src/Whizbang.Core/Startup/RoleAssignmentOptions.cs
  - src/Whizbang.Core/Startup/StartupWorkOptions.cs
  - src/Whizbang.Data.Postgres/StartupWorkSessions.cs
  - src/Whizbang.Data.Postgres/MigratorDuty.cs
  - src/Whizbang.Core/Versioning/UpgradeOrder.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Messaging/ReceivedStreamResequenceOptions.cs
  - src/Whizbang.Core/Messaging/IntegrityHealthLogOptions.cs
  - src/Whizbang.Core/Messaging/LegacyCompositeChildren.cs
testReferences:
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobArchiveLocationTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobStorageConfigurationTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobStorageTurnkeyTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/StreamLifecycleOptionsBinderTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TableRewriteStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PartitionManagementStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/OnlineTableRewriteStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/QueueIndexReindexStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TableRewriteSettingsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Capabilities/CapabilityAutoProvisionTests.cs
  - tests/Whizbang.Core.Tests/Configuration/UnknownConfigurationKeyCheckTests.cs
  - tests/Whizbang.Core.Component.Tests/Configuration/UnknownConfigurationKeyStartupValidatorTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/WorkCoordinatorGateInteractiveReserveTests.cs
  - tests/Whizbang.Core.Tests/ServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/WorkCoordinatorGateRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RetentionSettingsBridgeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventStoreMetadataSettingsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RetentionSettingsBindingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RetentionSettingsValidationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RetentionSettingsSyncSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperRetentionSettingsSyncTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherRetryTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/FlushWorkerClockWiringTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerAffinityHoldWatchdogTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ProcessWideOptionsBindingTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/AspNetOptionsConfigurationBindingTests.cs
  - tests/Whizbang.Sagas.Tests/SagaOptionsConfigurationBindingTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/HotChocolateOptionsConfigurationBindingTests.cs
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerOptionsConfigurationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerOptionsConfigurationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ServiceBusConsumerOptionsConfigurationTests.cs
  - tests/Whizbang.Core.Component.Tests/Tags/TagCoalesceConfigurationBinderTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ConfigurationValueBinderTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQOptionsConfigurationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PostgresOptionsConfigurationTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsRegistrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperTableStatisticsDatabaseTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DeadLetterLoggingOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DeadLetterLoggingWiringTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DatabaseFailureEscalationOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DatabaseFailureEscalationWiringTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/RoleAssignmentOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/WorkTableVacuumOnAcquisitionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.Guard.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityHealthLogOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LegacyCompositeChildOptionsTests.cs
---

This page lists **every configuration surface Whizbang exposes**: the sections the library binds from `IConfiguration` automatically, the sections you can opt into binding with a helper, and the (much larger) set of options classes that are configured in code — plus the recipe for making any of them configuration-driven. Each options class lists its properties, types, defaults, and a link to the page that covers it in depth.

## How Whizbang Reads Configuration

Whizbang follows the standard .NET configuration model ([Microsoft: Configuration in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/configuration)), but — because the library is zero-reflection and AOT-first — it deliberately does **not** reflection-bind every options class from configuration. There are three distinct mechanisms, and knowing which one applies to a given options class tells you whether an `appsettings.json` entry or environment variable will have any effect:

| Mechanism | What it means | Applies to |
|-----------|---------------|------------|
| **Bound automatically** | `AddWhizbang()` / the database driver registration reads these configuration sections with hand-rolled, AOT-safe binders. Setting a key in `appsettings.json` or as an environment variable just works. | **72 sections**: `Whizbang` itself, `Whizbang:Core`, `Whizbang:Tracing`, `Whizbang:SchemaInitialization`, `Whizbang:WorkCoordinator`, every `Whizbang:Workers:*` worker, `Whizbang:StreamIntegrity`, `Whizbang:DeadLetterRecovery`, `Whizbang:DeadLetterLogging`, `Whizbang:DatabaseFailureEscalation`, `Whizbang:DatabaseAvailability`, `Whizbang:HeavyWork`, `Whizbang:ConnectionLanes`, `Whizbang:Redelivery`, `Whizbang:Perspectives:*`, `Whizbang:Temporal`, `Whizbang:Tags` and the rest listed in the [Quick Map](#quick-map); plus `Whizbang:AspNet:*` with ASP.NET hosting, `Whizbang:Sagas` with sagas, `Whizbang:Scope` and `Whizbang:StartupStatusGraph` with GraphQL, `Whizbang:Database*` with the Postgres driver, `Whizbang:Transports:AzureServiceBus` / `Whizbang:Transports:RabbitMQ` with those transports, the [per-instance sections](#per-instance-sections) keyed by breaker, transport, database and tag, and `Whizbang:ServiceName`, `Whizbang:ShowBanner`, `ConnectionStrings:*`, `ConnectionPool:*` |
| **Bound with a referenced package** | A package that activates itself (a turnkey package) reads its section when `AddWhizbang()` runs; with the package referenced, setting a key just works, and without it the key does nothing (the startup log warns, naming the package). | `Whizbang:Storage:AzureBlob` (with its `Offloads` and `Archive` sections) and the earlier `Whizbang:Offloads:AzureBlob:<name>` and `Whizbang:Archive:AzureBlob`, via `Whizbang.Storage.AzureBlob` ([details](#azure-blob-storage)) |
| **Code-configured** | The options class is configured through an `Action<TOptions>` lambda (or `services.Configure<TOptions>(...)`). The library never reads a configuration section for it — **a configuration key for one of these does nothing unless your service binds it**. Every table below carries an environment-variable column; these read `— *code-only*`, so a blank is always deliberate rather than an omission (see [the binding recipe](#code-configured-options-the-binding-recipe)). | The classes with no configuration section in the [Quick Map](#quick-map): `ServiceRegistrationOptions`, `PerStreamSerializerOptions`, `WhizbangGraphQLOptions`, and the keys a bound class marks *code-only* |

> **The most common configuration mistake** is setting environment variables for a code-configured section — for example `Whizbang__PerStreamSerializer__StreamChannelCapacity` — and expecting them to take effect. Nothing in the library reads that section. Every class below states which mechanism applies to it.
>
> Note that `Whizbang:WorkCoordinator` **is** bound automatically (`Whizbang__WorkCoordinator__LeaseSeconds` works, default `300`). Earlier revisions of this page used it as the example of a key that does nothing, which was wrong. So is `Whizbang:StandbyWatcher` (#1014), the example a later revision used.

**When code and configuration both set a value.** A key that is present in configuration overrides the value code set; a key that is absent leaves the code value (or the class default) alone. Concretely:

- **A registration lambda** — `AddWhizbang(o => …)`, `AddWhizbangManagedHealth(o => …)`, `AddWhizbangRunControl(o => …)`, `AddWhizbangMessageSecurity(o => …)`, `AddSystemEvents(o => …)`, `AddWhizbangSagas(o => …)`, `AddWhizbangScope(o => …)` — runs first; configuration is applied over it when the options first resolve.
- **`services.Configure<T>(…)`** follows registration order, as for every bound section: called *before* `AddWhizbang()` (or `AddWhizbangAspNet()`) it runs first and a configuration key overrides it; called *after*, it runs last and wins.

## Environment Variable Naming

.NET's environment-variable configuration provider maps configuration keys to environment variables by replacing the `:` section separator with a double underscore `__` ([Microsoft: non-prefixed environment variables](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/#non-prefixed-environment-variables), [environment variable provider](https://learn.microsoft.com/en-us/dotnet/core/extensions/configuration-providers#environment-variable-configuration-provider)):

| Configuration key | Environment variable |
|-------------------|----------------------|
| `Whizbang:Tracing:Verbosity` | `Whizbang__Tracing__Verbosity` |
| `Whizbang:Database:SignalingMode` | `Whizbang__Database__SignalingMode` |
| `Whizbang:WorkCoordinatorGate:MaxConcurrent` | `Whizbang__WorkCoordinatorGate__MaxConcurrent` |
| `Whizbang:Storage:AzureBlob:Offloads:ContainerName` | `Whizbang__Storage__AzureBlob__Offloads__ContainerName` |
| `ConnectionStrings:db` | `ConnectionStrings__db` |
| `ConnectionPool:MaxPoolSize` | `ConnectionPool__MaxPoolSize` |

Environment variables are added **after** `appsettings.json` and `appsettings.{Environment}.json` in the default host builder, so they override both; command-line arguments override everything ([Microsoft: default configuration sources and precedence](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/#default-application-configuration-sources)). `TimeSpan` values use the standard `d.hh:mm:ss` string form (`00:00:30` = 30 seconds); enums parse case-insensitively by name.

## Every key on this page is one the library reads {#keys-are-verified}

The keys here are checked in both directions, so this page cannot drift from the code:

- **The library locks the keys it reads.** A test registers every Whizbang package the way a host does and records each configuration key the library asks for. It fails whenever that set differs from the library's `docs/configuration-keys.txt`, so a binder added, renamed or removed cannot ship without the list changing. {verified: ConfigurationKeyManifestTests.TheLibraryReadsExactlyTheManifestedKeysAsync}
- **The docs build checks every key it documents against that list.** An environment variable, a colon path or an `appsettings.json` key the library does not read fails the build, naming the page and line.

## Keys nothing reads are reported at startup {#unknown-keys}

.NET configuration binding ignores a key that no options property matches, so a misspelled or removed key looks set while doing nothing. At startup Whizbang compares every `Whizbang:*` key that carries a value against the keys the library reads (the same `configuration-keys.txt` list the [verified keys](#keys-are-verified) come from, embedded in the library) and logs one warning per key nothing reads. Entries under a section whose names you choose, such as a perspective name under `Overrides`, count as known; a misspelled key under a known section does not.

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Configuration:UnknownKeys` | `Warn` \| `Throw` \| `Ignore` | `Warn` | `Whizbang__Configuration__UnknownKeys` | `Warn` logs one warning per unknown key, once per start. `Throw` logs the same warnings, then fails host start naming every unknown key. `Ignore` skips the check |

The two warnings (logger category `Whizbang.Core.Configuration.UnknownConfigurationKeyStartupValidator`):

| Event id | Message |
|---|---|
| 1 | `Whizbang configuration key '<key>' is not read by Whizbang and has no effect. Check its spelling against the configuration reference, or remove it` |
| 2 | `Whizbang configuration key '<key>' was removed and has no effect. Set its replacement instead: <replacement>` |
| 3 | `Whizbang configuration key '<key>' was removed and has no effect, and nothing replaces it. Remove it` |

### Removed keys {#removed-keys}
{verified: UnknownConfigurationKeyCheckTests.Removed_WhizbangCoreDeclaresEveryFormerTableEntry_ThroughTheAttributeAsync, UnknownConfigurationKeyCheckTests.Removed_EveryReplacementIsAKeyTheLibraryReads_AndNoRemovedKeyIsAsync, UnknownConfigurationKeyCheckTests.Run_ARemovedKeyWithNoReplacement_SaysNothingReplacesItAsync, ConfigurationManifestRemovedKeyGeneratorTests.TypeAttributes_EveryReplacementInOrder_OrNoneAsync}

A removed key is declared in code with `[RemovedConfigurationKey]`, on the options type of its replacement or on the
assembly. The configuration manifest generator records each declaration in the assembly's generated manifest, and the
startup check reads it from there, so nothing keeps a separate list and a package built on Whizbang declares its own
removed keys the same way. A test holds the library's declarations to the key list: no removed key may be one the
library reads, and every replacement must be one it does.

```csharp{title="Declare a removed configuration key" description="Names the keys that replaced a removed one, so a deployment that still sets it is told what to set instead." framework="NET10" category="Configuration" difficulty="INTERMEDIATE" tags=["configuration", "removed-keys", "startup-check", "source-generator"] tests=["ConfigurationManifestRemovedKeyGeneratorTests.TypeAttributes_EveryReplacementInOrder_OrNoneAsync", "UnknownConfigurationKeyCheckTests.Run_Warn_LogsOneWarningPerUnknownKeyAsync"]}
using Whizbang.Core.Configuration;

[RemovedConfigurationKey("MyPackage:Polling:IntervalMs", "MyPackage:Polling:Interval")]
public sealed class PollingOptions {
  public TimeSpan Interval { get; set; } = TimeSpan.FromSeconds(5);
}
```

A key removed with nothing in its place takes no replacement (`[RemovedConfigurationKey("MyPackage:Legacy")]`), and
its warning is event 3.

Removed keys the library declares:

| Removed key | Set instead |
|---|---|
| `Whizbang:WorkCoordinator:MaintenanceInterval` | `Whizbang:Workers:Maintenance:IntervalMinutes`, `Whizbang:Housekeeping:SettledCooldown` and `Whizbang:Housekeeping:MaxDeferral`; maintenance now runs when the service is idle, with a time ceiling. See [Housekeeping arbitration](../workers/housekeeping-arbitration.md) |
| `Whizbang:PostgresExtensions:ProbeOnStartup` | `Whizbang:Capabilities:ProbeOnStartup`. See [Capabilities](#capabilities-options) |
| `Whizbang:Transports:<transport>:MessageProcessing:InboxBatchSize` | `Whizbang:Workers:InboxBatch:MaxSize`. See [sliding window options](#sliding-window-options) |
| `Whizbang:Transports:<transport>:MessageProcessing:InboxBatchSlideMs` | `Whizbang:Workers:InboxBatch:SlidingWindow` |
| `Whizbang:Transports:<transport>:MessageProcessing:InboxBatchMaxWaitMs` | `Whizbang:Workers:InboxBatch:MaxWait` |
| `Whizbang:Workers:OutboxPublish:Enabled` | Nothing. The channel-based outbox publisher is removed ([#3397](https://github.com/whizbang-lib/whizbang/issues/3397)). It was off by default and published nothing when on, so the per-stream drain's switch is deliberately not named as a replacement: carrying `false` over would turn off the only outbox publish path. See [OutboxDrainWorkerOptions](#outboxdrainworkeroptions) |
| `Whizbang:Workers:OutboxPublish:MaxBulkPublishBatchSize` | `Whizbang:Workers:OutboxDrain:MaxPublishBatchSize` |
| `Whizbang:Workers:OutboxPublish:MaxOutboxAttempts` | `Whizbang:Workers:OutboxDrain:MaxOutboxAttempts`, the dead-letter threshold of the outbox |
| `Whizbang:Workers:OutboxPublish:TransportNotReadyRetryDelayMilliseconds` | Nothing. The drain holds a pass until the transport reports ready instead of retrying on a delay |
| `Whizbang:Database:RoleAssignment:Enabled` | Nothing. Every duty is a role assignment and there is no other way to hold one (#2044). See [every duty is a role assignment](../startup/capabilities-and-duties#role-assignment-the-default) |
| `Whizbang:Database:RoleAssignment:HoldLegacySessionLock` | Nothing. The legacy-lock bridge is gone; an older release's duty is seen through the holding it records. See [a rolling deploy from a release that held duties by session lock](../startup/capabilities-and-duties#legacy-holder) |
| `Whizbang:Database:Stamper:AdvisoryLockKey` | Nothing. The commit-order stamper takes no lock of its own; it leads through the `commit-stamper` role. See [Commit sequence](../../fundamentals/work-coordinator/commit-sequence#leadership) |
| `Whizbang:Database:PartitionAssigner:Enabled` | Nothing. The partition assigner always runs, in every driver (#2559); the key changes nothing. See [Partition assigner](#partition-assigner) |
| `Whizbang:StandbyWatcher:RequesterLivenessWindow` | `Whizbang:Workers:Heartbeat:IntervalSeconds`: the standby watcher keeps no window of its own; [the liveness rule](../../fundamentals/workers/instance-liveness#liveness-rule) judges the requester by the window it declares from its heartbeat cadence. See [Rolling Upgrades](../startup/rolling-upgrades#the-standby-handshake) |

## Registrations two assemblies share are reported at startup {#registration-collisions}

When two different assemblies register the same item (a perspective, a lifecycle receptor, a model for the same
DbContext), the latest registration is used and startup logs a warning naming the item and both assemblies. See
[registration collisions](../../extending/extensibility/replaceable-services#registration-collisions).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Startup:RegistrationCollisions` | `Warn` \| `Fail` | `Warn` | `Whizbang__Startup__RegistrationCollisions` | `Warn` logs one warning per collision and starts with the latest registration of each. `Fail` logs the same warnings, then fails host start naming every collision |

## Quick Map

| Configuration section | Options class | Binding |
|-----------------------|---------------|---------|
| `Whizbang:Tracing` | `TracingOptions` | Automatic |
| `Whizbang:Database` | `WhizbangNotificationOptions` | Automatic (Postgres driver) |
| `Whizbang:Database:Stamper` | `CommitOrderStamperOptions` | Automatic (Postgres driver) |
| `Whizbang:Database:RoleAssignment` | `RoleAssignmentOptions` | Automatic (Postgres driver) |
| `Whizbang:Database:PartitionAssigner` | `PartitionAssignerOptions` | Automatic (both Postgres drivers); see [Partition assigner](#partition-assigner) |
| `Whizbang:Database:InstanceAssignment` | `InstanceAssignmentOptions` | Automatic (both Postgres drivers); see [Instance assignment](#instance-assignment) |
| `Whizbang:Database:StartupWork` | `StartupWorkOptions` | Automatic (both Postgres drivers); see [Startup work](#startup-work) |
| `Whizbang:Capabilities` | `CapabilityOptions` | Automatic (registered by every capability provider, both Postgres drivers among them); see [Capabilities](#capabilities-options) |
| `Whizbang:WorkCoordinatorGate` | `WorkCoordinatorGateOptions` | Automatic (worker pipeline); a Postgres driver's `MaxInFlightCommands` fills `MaxConcurrent` when the section leaves it unset |
| `Whizbang:ServiceName` (falls back to `ServiceName`) | — (string) | Automatic |
| `Whizbang:ShowBanner` | — (bool) | Automatic |
| `Whizbang:Application:Version`, `Whizbang:Application:DeployNumber` | none (read once, when the application version is first resolved) | Automatic (worker pipeline); see [Application version](#application-version) |
| `Whizbang:Startup:OverrideIncompatibility`, `Whizbang:Startup:Platform:OverrideIncompatibility`, `Whizbang:Startup:Application:OverrideIncompatibility` | none (read once, by the Assess verdict) | Automatic (both Postgres drivers); see [Incompatibility override](#incompatibility-override) |
| `Whizbang:Startup:AllowLossyRollback`, `Whizbang:Startup:Platform:AllowLossyRollback`, `Whizbang:Startup:Application:AllowLossyRollback` | none (read once, by the Assess verdict) | Automatic (both Postgres drivers); see [Lossy rollback](#lossy-rollback) |
| `ConnectionStrings:*` | — (strings, naming conventions below) | Automatic |
| `ConnectionPool:*` | — (generated DbContext registration) | Automatic |
| `Whizbang:ConnectionLanes` | `ConnectionLaneOptions` | Automatic (both Postgres drivers); see [Connection lanes](#connection-lanes) |
| `Whizbang:DatabaseAvailability` | `DatabaseAvailabilityOptions` | Automatic; see [DatabaseAvailabilityOptions](#databaseavailabilityoptions) |
| `Whizbang:HeavyWork` | `HeavyWorkOptions` | Automatic (both Postgres drivers); see [HeavyWorkOptions](#heavyworkoptions) |
| `Whizbang:BodyOffload` | `MessageBodyOffloadOptions` (every key) | Automatic (`AddWhizbangBodyOffload()`, which every provider helper calls) |
| `Whizbang:BodyOffload:Cipher` | the built-in body cipher (`AesGcmEnvelopeCipher`) | With body offload from configuration (`Whizbang.Storage.AzureBlob`, or `AddWhizbangBodyCipherFromConfiguration`) |
| `Whizbang:Storage:AzureBlob` | `AzureBlobStorageOptions` (the account) | With `Whizbang.Storage.AzureBlob` referenced; see [Azure Blob Storage](#azure-blob-storage) |
| `Whizbang:Storage:AzureBlob:Offloads` | `AzureBlobOffloadOptions` | With `Whizbang.Storage.AzureBlob` referenced |
| `Whizbang:Storage:AzureBlob:Archive` | `AzureBlobArchiveOptions` | With `Whizbang.Storage.AzureBlob` referenced |
| `Whizbang:Offloads:AzureBlob:<name>` | `AzureBlobOffloadOptions` | Read for compatibility, with a startup warning; the new keys win |
| `Whizbang:Archive:AzureBlob` | `AzureBlobArchiveOptions` | Read for compatibility, with a startup warning; the new keys win |
| `Whizbang:Archive` (`ReadThrough`) | `ArchiveOptions` | Automatic (worker pipeline, event store decoration); see [Archive and stream lifecycle](#archive-and-stream-lifecycle-options) |
| `Whizbang:StreamLifecycle` (`Enabled`, `Types:<StreamType>:AppendToArchived`, `IdleTtl`, `MaxAge`, `KeepTailVersions`, `TenantByteCap`, `Action`) | `StreamLifecycleOptions` | Automatic (worker pipeline); see [Archive and stream lifecycle](#archive-and-stream-lifecycle-options) |
| `Whizbang:Perspectives:ArchivedStreamRows` (`<Perspective>`) | `ArchivedStreamRowsOptions` | Automatic (worker pipeline); see [Archive and stream lifecycle](#archive-and-stream-lifecycle-options) |
| `Whizbang:Workers:PinnedPool` | `WhizbangPinnedPoolOptions` | Automatic (`AddWhizbangPinnedPool()`) |
| `Whizbang` | `WhizbangOptions` | Automatic (worker pipeline) |
| `Whizbang:SchemaInitialization` | `SchemaInitializationOptions` | Automatic |
| `Whizbang:Ephemeral` | `EphemeralOptions` | Automatic |
| `Whizbang:Workers:Maintenance:MetadataHistoryConversion` | `MetadataHistoryConversionOptions` | Automatic (worker pipeline); see [MetadataHistoryConversionOptions](#metadata-history-conversion-options) |
| `Whizbang:SignalBus` | `SignalBusOptions` | Automatic |
| `Whizbang:UnobservedExceptionDiagnostics` | `UnobservedExceptionDiagnosticsOptions` | Automatic |
| `Whizbang:WorkCoordinator` | `WorkCoordinatorOptions` | Automatic |
| `Whizbang:Housekeeping` | `HousekeepingCoordinator.Settings` | Automatic |
| `Whizbang:BacklogAge` | `BacklogAgeOptions` | Automatic |
| `Whizbang:TableStatistics` | `TableStatisticsOptions` | Automatic (PostgreSQL driver, EF Core or Dapper) |
| `Whizbang:StreamIntegrity` | `StreamIntegrityOptions` | Automatic |
| `Whizbang:AddressedDelivery` | `AddressedDeliveryOptions` | Automatic (with a transport); see [Whizbang:AddressedDelivery](#addressed-delivery-options) |
| `Whizbang:ReceivedStreamResequence` (`Enabled`, `Interval`, `BatchSize`, `MaxStreamsPerCycle`, `Mode`, `MaxRewindsPerPass`, `MaxRepeatsWithoutNewEvents`) | `ReceivedStreamResequenceOptions` | Automatic (worker pipeline); see [re-sequencing received streams](../infrastructure/resequencing-received-streams#on-a-schedule). `Mode` is `Declare` (the default: store each out-of-order stream and declare its rewinds) or `DryRun` (count and log only); `MaxRewindsPerPass` (default `100`) caps the perspective rewinds one maintenance pass declares; `MaxRepeatsWithoutNewEvents` (default `1`, at least `0`) is the most times in a row a pass re-sequences a stream with no new received event since the time before, and a stream that comes back past it is [held](../infrastructure/resequencing-received-streams#a-stream-that-keeps-coming-back) until a new received event reaches it |
| `Whizbang:DeadLetterRecovery` | `DeadLetterRecoveryOptions` | Automatic |
| `Whizbang:DeadLetterLogging` | `DeadLetterLoggingOptions` | Automatic (worker pipeline, and the transport consumer on its own); see [Dead-letter logging](#dead-letter-logging) |
| `Whizbang:DatabaseFailureEscalation` | `DatabaseFailureEscalationOptions` | Automatic (worker pipeline); see [Database failure escalation](#database-failure-escalation) |
| `Whizbang:OrderedStreamProcessor` | `OrderedStreamProcessorOptions` | Automatic |
| `Whizbang:PerspectiveRowRetention` | `PerspectiveRowRetentionOptions` | Automatic |
| `Whizbang:Temporal` | `TemporalOptions` | Automatic |
| `Whizbang:Tags` | `TagOptions` | Automatic |
| `Whizbang:Workers:*` (Claim, Heartbeat, LeaseHandle, LeaseRenewal, BackupTick, Maintenance, OutboxDrain, OutboxBatch, OutboxCompletionFlush, InboxDrain, InboxDispatch, InboxHandler, InboxBatch, InboxDeserializeCache, FailureFlush, Perspective, PerspectiveCompletionFlush, RecentlyProcessedEventCache, TransportDeadLetterDrain) | the matching `*WorkerOptions` | Automatic (worker pipeline) |
| `Whizbang:Transports:AzureServiceBus` | `AzureServiceBusOptions` | Automatic (ASB transport) |
| `Whizbang:Transports:RabbitMQ` | `RabbitMQOptions` | Automatic (RabbitMQ transport) |
| `Whizbang:Transports:<transport>:MessageProcessing`, `:Batch`, `:SubscriptionResilience`, `:BrokerFiltering`, `:Consumer` | `MessageProcessingOptions`, `TransportBatchOptions`, `SubscriptionResilienceOptions`, `BrokerFilteringOptions`, `TransportConsumerOptions` | Automatic (transport consumer, for each registered transport); see [Transport Sections](#transport-sections) |
| `Whizbang:Transports:AzureServiceBus:Consumer:Subscriptions` | `ServiceBusConsumerOptions` | Automatic (ASB transport) |
| `Whizbang:CircuitBreakers:<name>` | `CircuitBreakerOptions` | Automatic, per named breaker — see [Circuit Breakers](#circuit-breakers) |
| `Whizbang:Postgres` and `Whizbang:Postgres:<database>` | `PostgresOptions` | Automatic (EF Core Postgres driver): a default for every database, then per database — see [Postgres Databases](#postgres-databases) |
| `Whizbang:Tags:Coalesce:<tag>` | `CoalescePolicyOptions` | Automatic, per tag — see [Coalesce Bindings](#coalesce-bindings) |
| `Whizbang:Routing` | `RoutingOptions` | Opt-in (`.WithRouting(…)`) — see [Routing](#routing) |
| `Whizbang:Routing:ControlClass`, `Whizbang:Routing:PoisonMessages` | `ControlClassOptions`, `PoisonMessageOptions` | Automatic — see [Routing](#routing) |
| `Whizbang:Core` (and `Whizbang:ShowBanner`) | `WhizbangCoreOptions` (the run-time keys) | Automatic |
| `Whizbang:Redelivery` | `RedeliveryPumpOptions` | Automatic (worker pipeline) |
| `Whizbang:ThrottleRetry` | `ThrottleRetryOptions` | Automatic (worker pipeline; read by the Azure Service Bus and RabbitMQ publish strategies) |
| `Whizbang:StreamRateLimiter` | `StreamRateLimiterOptions` | Automatic (worker pipeline; reaches the `StreamRateLimiter` resolved from DI) |
| `Whizbang:SystemEvents` | `SystemEventOptions` (the settings, not the fluent toggles) | Automatic |
| `Whizbang:MessageSecurity` | `MessageSecurityOptions` | Automatic (`AddWhizbangMessageSecurity`) |
| `Whizbang:Health` | `WhizbangHealthOptions` | Automatic (`AddWhizbangManagedHealth`) |
| `Whizbang:Lifecycle` | `WhizbangLifecycleOptions` | Automatic (`AddWhizbangRunControl`) |
| `Whizbang:StandbyWatcher` | `StandbyWatcherOptions` | Automatic (worker pipeline) |
| `Whizbang:DebuggerAwareClock` | `DebuggerAwareClockOptions` | Automatic |
| `Whizbang:DetachedStages` | `DetachedStageOptions` | Automatic (`TryAddWhizbangDefaults`, so every host) |
| `Whizbang:Perspectives:Snapshots`, `Whizbang:Perspectives:Rewind`, `Whizbang:Perspectives:StreamLock` | `PerspectiveSnapshotOptions`, `PerspectiveRewindOptions`, `PerspectiveStreamLockOptions` | Automatic (worker pipeline) |
| `Whizbang:Perspectives:Rebuild` | `PerspectiveRebuildOptions` | Automatic |
| `Whizbang:Perspectives:SoftDelete` | `PerspectiveSoftDeleteOptions` | Automatic; see [PerspectiveSoftDeleteOptions](#perspective-soft-delete-options) |
| `Whizbang:Collectives` | `CollectiveDefaults` | Automatic (registered by both collective-event drivers); see [CollectiveDefaults](#collectives) |
| `Whizbang:Operations` | `OperationLedgerOptions` | Automatic; read by the Postgres drivers' background rebuild worker; see [Operations ledger](#operation-ledger-options) |
| `Whizbang:Workers:PerspectiveAffinity` | `PerspectiveStreamAffinityOptions` | Automatic (worker pipeline) |
| `Whizbang:AspNet:Availability`, `Whizbang:AspNet:Correlation`, `Whizbang:AspNet:SecurityHeaders` | `WhizbangAvailabilityOptions`, `WhizbangCorrelationOptions`, `WhizbangSecurityHeadersOptions` | Automatic (`AddWhizbangAspNet`, folded into `AddWhizbang`) |
| `Whizbang:Sagas` | `SagaOptions` (all but `PerItemStreamNamespace`) | Automatic (`AddWhizbangSagas`) |
| `Whizbang:Scope` | `WhizbangScopeOptions` | Automatic (`AddWhizbangScope`) |
| `Whizbang:StartupStatusGraph:IncludeReasons` | `WhizbangStartupStatusGraphOptions` | Automatic (`AddWhizbangStartupStatus`) |
| *(any section you choose)* | the remaining shared shapes below | Code-configured / consumer-bound |

## Sections the Library Binds Automatically

### Whizbang:Tracing → TracingOptions {#whizbangtracing--tracingoptions}

Bound by `AddWhizbang()` through an AOT-safe post-configure binder. Programmatic configuration (`options.Tracing` inside `AddWhizbang`) runs first; configuration keys override it. **Details:** [Tracing](../observability/tracing#tracingoptions-properties-reference).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Verbosity` | `TraceVerbosity` | `Off` | `Whizbang__Tracing__Verbosity` | Global verbosity; traces at or below this level are emitted |
| `Components` | `TraceComponents` (flags) | `None` | `Whizbang__Tracing__Components` | Which components emit traces |
| `EnableOpenTelemetry` | `bool` | `true` | `Whizbang__Tracing__EnableOpenTelemetry` | Emit OpenTelemetry spans via ActivitySource |
| `EnableStructuredLogging` | `bool` | `true` | `Whizbang__Tracing__EnableStructuredLogging` | Emit structured log messages via ILogger |
| `TracedHandlers:<name>` | `TraceVerbosity` | — | `Whizbang__Tracing__TracedHandlers__<name>` | Per-handler verbosity override (always traced regardless of global verbosity) |
| `TracedMessages:<name>` | `TraceVerbosity` | — | `Whizbang__Tracing__TracedMessages__<name>` | Per-message-type verbosity override |

Code-only (not read from configuration): `EnableWorkerBatchSpans` (default `false`), `EnablePerspectiveEventSpans` (default `false`) — set these in the `AddWhizbang` lambda.

### Whizbang:Database → WhizbangNotificationOptions

Bound during Postgres driver registration with a hand-rolled binder. Controls the LISTEN/NOTIFY work-signal listener. **Details:** no dedicated page yet; the wake semantics are covered in [Perspective Worker](../workers/perspective-worker#wake-semantics-notify--safety-net-polling).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `SignalingMode` | `WorkSignalingMode` | `Auto` | `Whizbang__Database__SignalingMode` | Polling vs LISTEN/NOTIFY mode selection |
| `ConnectionStringKey` | `string?` | `null` | `Whizbang__Database__ConnectionStringKey` | `ConnectionStrings` key for the connection lanes; the signal lane prefers `{key}-signal`, then `{key}-direct`, then `{key}` ([connection roles](#connection-roles)) |
| `DirectConnectionString` | [`SensitiveString?`](sensitive-settings.md) | `null` | `Whizbang__Database__DirectConnectionString` | Explicit direct connection string; overrides key-based lookup |
| `DisableNotifications` | `bool` | `false` | `Whizbang__Database__DisableNotifications` | Kill switch forcing polling-only mode |
| `PollingFallbackInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Database__PollingFallbackInterval` | Safety-net polling cadence while the listener is healthy |
| `SignalRetention` | `TimeSpan` | `7.00:00:00` | `Whizbang__Database__SignalRetention` | How long a durable signal is kept before the retention sweep may delete it; never past a signal an instance has not delivered. Zero or less is rejected at startup ([retention](../../fundamentals/signal-bus/signal-bus#retention)). Once `wh_signals` is partitioned, also the window past which a daily partition is dropped ([partitioned ledgers](../infrastructure/partitioned-ledgers#row-sweeps)) |
| `ListenKeepaliveInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Database__ListenKeepaliveInterval` | Cadence of `SELECT 1` keepalive on the listener connection, so it bounds how long a dead connection goes unnoticed. A subscription made after the connection came up whose wake-up is lost does not wait for it: the connection's wait also times out at a one-second recheck, which runs no round trip ([the LISTEN connection's keepalive](../../fundamentals/workers/instance-liveness#listen-keepalive)). Must be greater than zero; zero or a negative value is refused at startup, naming the key. |
| `ListenReconnectInitialDelay` | `TimeSpan` | `00:00:01` | `Whizbang__Database__ListenReconnectInitialDelay` | The bound of the first reconnect wait after a disconnect; each wait is a [full-jitter](../../fundamentals/workers/transient-database-failures#jittered-backoff) draw under the backoff, at least the refusal floor after a refused connection |
| `ListenReconnectMaxDelay` | `TimeSpan` | `00:00:30` | `Whizbang__Database__ListenReconnectMaxDelay` | Cap on reconnect backoff |
| `ListenReconnectBackoffMultiplier` | `double` | `2.0` | `Whizbang__Database__ListenReconnectBackoffMultiplier` | Exponential growth factor for reconnect backoff |
| `TcpKeepAliveTime` | `int` (seconds) | `60` | `Whizbang__Database__TcpKeepAliveTime` | Idle seconds before the OS probes connection liveness |
| `TcpKeepAliveInterval` | `int` (seconds) | `10` | `Whizbang__Database__TcpKeepAliveInterval` | Seconds between keepalive probes once idle |

Code-only (not read from configuration): `SearchPath` (default: EF model schema), `SelfTestTimeout` (2s), `PeriodicReprobeInterval` (5m), `FailuresBeforeFallback` (5).

### Whizbang:Database:Stamper → CommitOrderStamperOptions

Bound alongside `Whizbang:Database`. Controls the commit-order stamper, one leader per service schema. **Details:** [Commit sequence](../../fundamentals/work-coordinator/commit-sequence). {verified: ConfigureCommitOrderStamperOptionsFromConfigurationTests.FencedRetryInterval_ParsesUnderInvariantCultureAsync, ConfigureCommitOrderStamperOptionsFromConfigurationTests.NotifyHealthyPollingInterval_ParsesUnderInvariantCultureAsync, ConfigureCommitOrderStamperOptionsFromConfigurationTests.DrainBatchSize_ParsesIntAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `PollingInterval` | `TimeSpan` | `00:00:00.250` | `Whizbang__Database__Stamper__PollingInterval` | How often the `commit-stamper` role holder stamps pending commit sequences absent a NOTIFY |
| `LeaderElectionRetry` | `TimeSpan` | `00:00:01.500` | `Whizbang__Database__Stamper__LeaderElectionRetry` | How long a non-holder waits before voting for the `commit-stamper` role again, when no release is announced |
| `BatchSize` | `int` | `1000` | `Whizbang__Database__Stamper__BatchSize` | Rows stamped per call once the backlog is drained |
| `DrainBatchSize` | `int` | `25000` | `Whizbang__Database__Stamper__DrainBatchSize` | Largest batch while a backlog drains: a call that fills its batch doubles the next, up to this. Must be a size the database can stamp inside the command timeout; a call that times out halves the batch, and the drain does not grow back past the size that completed. At or below `BatchSize`, growth is off |
| `DisableStamper` | `bool` | `false` | `Whizbang__Database__Stamper__DisableStamper` | Killswitch: the worker exits early and never asks for the role |
| `FencedRetryInterval` | `TimeSpan` | `00:00:00.250` | `Whizbang__Database__Stamper__FencedRetryInterval` | Re-stamp cadence while rows stay unstamped because an older same-database transaction still holds the ordering fence. Bounds how long a commit stays invisible to perspective fetches after the fence clears, instead of waiting for the next NOTIFY or backup tick |
| `NotifyHealthyPollingInterval` | `TimeSpan?` | `00:00:30` | `Whizbang__Database__Stamper__NotifyHealthyPollingInterval` | Relaxed polling while LISTEN/NOTIFY is verified working; drops back to `PollingInterval` the moment it is not. Ignored unless greater than `PollingInterval`; `null` polls at `PollingInterval` always |

The stamper's leader is the `commit-stamper` role; the stamper takes no lock of its own. `AdvisoryLockKey` is a [removed key](#removed-keys).

### Whizbang:AddressedDelivery → AddressedDeliveryOptions {#addressed-delivery-options}

Bound by the transport registration, so every service with a transport reads it. The consumer directory's handshake and
publish stamping (#2847); on by default, since it changes no delivery. **Details:** [Addressed Delivery](../../messaging/addressed-delivery#configuration).
{verified: AddressedDeliveryOptionsTests.Binding_ReadsEveryKeyFromItsSection_AndValidatesAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__AddressedDelivery__Enabled` | Take part in the handshake, keep the consumer directory, and stamp every publish {verified: AddressedDeliveryOptionsTests.Defaults_DirectoryAndStampingOn_WithTheHandshakesBoundsAsync} |
| `HandshakeTimeoutSeconds` | `int` | `30` | `Whizbang__AddressedDelivery__HandshakeTimeoutSeconds` | Warm-up bound; how long a retire call waits for confirmations; least time between two exchange redos with one peer (minimum 1) |
| `ShrinkDwellMinutes` | `int` | `15` | `Whizbang__AddressedDelivery__ShrinkDwellMinutes` | How long a type no live instance keeps stays in the service's set (minimum 0) |
| `ChangeDebounceSeconds` | `int` | `2` | `Whizbang__AddressedDelivery__ChangeDebounceSeconds` | Wait after a runtime registration change before the new set is sent (minimum 0) |
| `MaxKeepSetBytes` | `int` | `131072` | `Whizbang__AddressedDelivery__MaxKeepSetBytes` | Size cap before the largest namespaces replace their types and the set is marked incomplete (minimum 1024) |

A value below its minimum fails startup, naming the key {verified: AddressedDeliveryOptionsTests.Validator_RefusesANonPositiveValue_NamingTheKeyAsync}.

### Whizbang:Database:RoleAssignment → RoleAssignmentOptions {#role-assignment-options}

Bound by the Postgres driver, which holds every duty (`maintainer`, `migrator`, the stamper's `commit-stamper` role, and any other) as a liveness-tied assignment with a lease and an epoch. `Enabled` and `HoldLegacySessionLock` are [removed keys](#removed-keys). **Details:** [Duty Role Assignment](../../../proposals/duty-role-assignment).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `RenewInterval` | `TimeSpan` | `00:00:05` | `Whizbang__Database__RoleAssignment__RenewInterval` | How often a holder renews its lease from its own work loop, and how often each grant checks it still holds its duty, so a loss is observed within one interval |
| `MissedRenewalsBeforeLapse` | `int` | `3` | `Whizbang__Database__RoleAssignment__MissedRenewalsBeforeLapse` | The default lease is this many renew intervals. Past it, a holder is judged by the one liveness rule and `ProgressWindow` |
| `ProgressWindow` | `TimeSpan` | `00:02:00` | `Whizbang__Database__RoleAssignment__ProgressWindow` | How long a holder past its lease, that the one liveness rule calls live, may go without renewing before it loses the duty. Bounds how long a connected but stuck holder keeps it, while a holder busy with startup or one long unit of work keeps it; never shorter than the duty's lease. `00:00:00` turns it off, and the lease alone decides. [Details](../../../proposals/duty-role-assignment#progress-window) {verified: RoleAssignmentOptionsTests.ProgressWindow_DefaultsToTwoMinutesAsync, RoleAssignmentOptionsTests.ProgressWindowFor_IsNeverShorterThanTheRolesLease_AndZeroTurnsItOffAsync, RoleAssignmentOptionsTests.Validate_RefusesANegativeProgressWindowAsync} |
| `CooldownAfterLapse` | `TimeSpan` | `00:00:15` | `Whizbang__Database__RoleAssignment__CooldownAfterLapse` | How long an instance whose own assignment lapsed must wait before it can win it back. A fleet-wide lapse (a database outage) carries none |
| `OwedWorkRetryBase` | `TimeSpan` | `00:00:30` | `Whizbang__Database__RoleAssignment__OwedWorkRetryBase` | Backoff after owed duty work fails, doubled per failure, capped at one hour |
| `MigratorStallLimit` | `TimeSpan` | `00:00:00` | `Whizbang__Database__RoleAssignment__MigratorStallLimit` | How long the migrator's startup work may report no progress before its keepalive stops renewing its role, so the lease lapses and another instance takes the schema work over. `00:00:00` derives it: the `db-init` [command timeout](#command-timeouts) plus the migrator's progress window, 12 minutes by default. Negative is refused. EF Core driver only. See [a stuck migrator loses its role](../infrastructure/migrations#a-stuck-migrator-loses-its-role) {verified: MigratorStallLimitTests.MigratorStallLimit_DefaultsToZero_AndANegativeOneIsRefusedAsync, MigratorStallLimitTests.TheStallLimit_IsTheSchemaCommandBudgetPlusTheMigratorsProgressWindow_ByDefaultAsync, MigratorStallLimitTests.AConfiguredStallLimit_IsUsedAsItIsAsync} |

Code-only (through `AddWhizbangRoleAssignment(o => ...)`): `Roles` (the duties the holder loop holds and the `roles` health component reports; a duty not listed is still held by assignment when asked for, if the [role catalog](../startup/capabilities-and-duties#the-role-catalog) declares it) and `RoleLeases` (a lease per duty; the migrator's default is 30 seconds).

### Whizbang:Database:PartitionAssigner → PartitionAssignerOptions {#partition-assigner}
{verified: PartitionAssignerRegistrationTests.AddWhizbangPostgresNotifications_BindsEveryAssignerKeyFromConfigurationAsync, PartitionAssignerRegistrationTests.AddWhizbangPostgresNotifications_WithNoAssignerKeys_KeepsTheDefaultsAsync, PartitionAssignerRegistrationTests.AddWhizbangPostgresNotifications_AHostsOwnConfigureOfTheAssigner_StillWinsAsync, PartitionAssignerRegistrationTests.TheRemovedEnabledKey_SetToFalse_TurnsNothingOffAsync, PartitionAssignerWorkerTests.Options_HandoverDeadline_DefaultsToThirtySeconds_AndANonPositiveOneIsRefusedAsync, PartitionAssignerWorkerTests.Options_OwnershipByMap_DefaultsOn_AndTheDefaultStillWaitsForEveryInstanceAsync}

Bound by both Postgres drivers, which always run the elected partition assigner (#2557, #2558, #2559). Parsed by hand, without
reflection; a key that is absent or does not parse keeps its default, and a host's own
`Configure<PartitionAssignerOptions>` registered after the driver still has the last word. **Details:**
[Partition assignment](../../fundamentals/work-coordinator/partition-assignment#configuration).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `AssignmentLease` | `TimeSpan` | `00:01:30` | `Whizbang__Database__PartitionAssigner__AssignmentLease` | How long a published assignment holds without renewal. Must exceed 60 s, the slow heartbeat cadence |
| `RepublishInterval` | `TimeSpan` | `00:05:00` | `Whizbang__Database__PartitionAssigner__RepublishInterval` | The backstop: the assigner republishes at least this often. Must be positive |
| `SettleWindow` | `TimeSpan` | `00:00:05` | `Whizbang__Database__PartitionAssigner__SettleWindow` | How long a membership change is collected before one new partition map is published, so a rolling deploy moves a little per instance instead of reshuffling on every heartbeat. `00:00:00` publishes every change at once; negative is refused. See [the settle window](../../fundamentals/work-coordinator/partition-assignment#settle-window) |
| `HandoverBackstop` | `TimeSpan` | `00:01:00` | `Whizbang__Database__PartitionAssigner__HandoverBackstop` | How long an idle instance goes between asking which of its partitions are handing over when no publish wakes it, each wait jittered up to a quarter longer. Must be positive. See [when the handover worker asks](../../fundamentals/work-coordinator/partition-assignment#when-the-handover-worker-asks) |
| `HandoverDeadline` | `TimeSpan` | `00:00:30` | `Whizbang__Database__PartitionAssigner__HandoverDeadline` | How long a partition the map moves away from a live owner may hand over before the assigner completes the move itself, judged on the database's clock. Must be positive. See [handover](../../fundamentals/work-coordinator/partition-assignment#handover) |
| `OwnershipByMap` | `bool` | `true` | `Whizbang__Database__PartitionAssigner__OwnershipByMap` | Ask for the service's one-way [ownership-by-map switch](../../fundamentals/work-coordinator/partition-assignment#ownership-switch), which turns on once every live instance of the service supports it. `false` keeps the stored-owner rules while the switch is still off; it only stops the assigner asking, so a switch already on stays on |

`Enabled` is a [removed key](#removed-keys): the assigner always runs.

### Whizbang:Database:InstanceAssignment → InstanceAssignmentOptions {#instance-assignment}
{verified: InstanceAssignmentDriverParityTests.TheOptions_BindFromConfiguration_AndKeepTheirDefaultsWithoutItAsync, InstanceAssignmentMonitorTests.TheGrace_IsTwoSettleWindowsAndARenewInterval_UnlessSetAsync, InstanceAssignmentMonitorTests.TheOptions_RefuseANonPositiveInterval_AndANegativeGrace_AndTheMonitorRefusesNullsAsync}

Bound by both Postgres drivers, which run each instance's assignment monitor (#2595). Parsed by hand, without
reflection; a key that is absent or does not parse keeps its default. Readiness never waits for a share; these
settings only decide how often an instance reads its own assignment and when a missing share reads `Degraded`.
**Details:** [Instance assignments](../startup/startup-status#instance-assignments).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ObserveInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Database__InstanceAssignment__ObserveInterval` | How often the instance reads its own assignment, logs it when it changes, and refreshes the `assignment` health component. Also how long one read of the role status answers the [`roles` health component](/v1.0.0/resilience/managed-resource-health#roles)'s probes (#2935). Must be positive |
| `AwaitingShareGrace` | `TimeSpan` | `00:00:00` | `Whizbang__Database__InstanceAssignment__AwaitingShareGrace` | How long an instance eligible for work may own no partition before the `assignment` health component reports it `Degraded`. `00:00:00` derives it: two partition-assigner `SettleWindow`s plus one role `RenewInterval`, 15 seconds with the defaults. Negative is refused |

### Whizbang:Database:StartupWork → StartupWorkOptions {#startup-work}
{verified: StartupWorkParityTests.TheCap_BindsFromConfiguration_AndKeepsItsDefaultsWithoutItAsync, StartupWorkCatalogTests.TheOptions_DefaultToACap_SoAHostThatConfiguresNothingIsCappedAsync, StartupWorkCatalogTests.TheOptions_RefuseACapBelowOne_AndANonPositiveIntervalOrLimitAsync, StartupWorkSessionsTests.ACapThatCannotWork_FailsTheStartAsync}

Bound by both Postgres drivers (#2596). Parsed by hand, without reflection; a key that is absent or does not parse
keeps its default, and a value that cannot work (a cap below 1, a non-positive interval or limit) fails the start.
The cap counts the instances of one service schema, not every service on the database server. **Details:**
[Heavy startup work](../startup/startup-pipeline#heavy-startup-work) and [the heavy-start cap](../startup/startup-pipeline#the-heavy-start-cap).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `MaxConcurrentHeavyStarts` | `int` | `2` | `Whizbang__Database__StartupWork__MaxConcurrentHeavyStarts` | How many instances of the schema may run heavy startup work in Converge at once. A start past it waits for a permit. Must be at least 1; raise it when a large fleet should start faster |
| `PermitPollInterval` | `TimeSpan` | `00:00:01` | `Whizbang__Database__StartupWork__PermitPollInterval` | How often a waiting start asks for a permit again. Must be positive |
| `PermitWaitLimit` | `TimeSpan` | `00:05:00` | `Whizbang__Database__StartupWork__PermitWaitLimit` | How long a start waits for a permit before it runs its heavy work without one, at Warning, so stuck permit holders never keep an instance from starting. Must be positive |

### Whizbang:DatastoreConnection → DatastoreConnectionOptions {#datastore-connection-options}

How each instance watches its database and disconnects when it is lost. **Details:** [Disconnected](../operating-mode/disconnected#settings). {verified: DatastoreConnectionOptionsTests.Defaults_AreTheDocumentedOnesAsync, DatastoreConnectionOptionsTests.EverySetting_BindsFromItsKeyAsync}

| Key | Type | Default | Environment variable | Purpose |
|---|---|---|---|---|
| `Enabled` | `bool` | `true` | `Whizbang__DatastoreConnection__Enabled` | Watch the database |
| `ProbeInterval` | `TimeSpan` | `00:00:05` | `Whizbang__DatastoreConnection__ProbeInterval` | Time between probes while the database answers |
| `RetryInterval` | `TimeSpan` | `00:00:05` | `Whizbang__DatastoreConnection__RetryInterval` | Time between probes while it does not |
| `ProbeTimeout` | `TimeSpan` | `00:00:05` | `Whizbang__DatastoreConnection__ProbeTimeout` | How long one probe may take |
| `MinProbeSpacing` | `TimeSpan` | `00:00:01` | `Whizbang__DatastoreConnection__MinProbeSpacing` | Shortest time between two probes |
| `UnansweredProbes` | `int` | `3` | `Whizbang__DatastoreConnection__UnansweredProbes` | Unanswered probes in a row before the database counts as unreachable |
| `FaultWindow` | `TimeSpan?` | `null` | `Whizbang__DatastoreConnection__FaultWindow` | How long it must stay unreachable before the instance is `Disconnected`; unset uses `Whizbang:Health:FaultAfter` |

### Whizbang:Capabilities → CapabilityOptions {#capabilities-options}

Bound when any capability provider registers (both Postgres drivers do), so the library probes the external capabilities it can use at startup and provisions the ones a feature in force requires. **Details:** [Capabilities](../infrastructure/capabilities.md#configuration). {verified: CapabilityServiceCollectionExtensionsTests.ProbeOnStartup_DefaultsToTrue_WithoutConfigurationAsync, CapabilityServiceCollectionExtensionsTests.ProbeOnStartup_BindsFromConfigurationAsync, CapabilityServiceCollectionExtensionsTests.AutoProvision_DefaultsToTrue_AndBindsFromConfigurationAsync, CapabilityAutoProvisionTests.Capability_OverridesProviderAndGlobalAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ProbeOnStartup` | `bool` | `true` | `Whizbang__Capabilities__ProbeOnStartup` | `false` skips the startup probe; every capability then reads `Unknown` and nothing is provisioned |
| `AutoProvision` | `bool` | `true` | `Whizbang__Capabilities__AutoProvision` | Global switch for creating a required capability that is absent and upgrading one with a newer version available; `false` leaves detection unchanged ([provisioning](../infrastructure/capabilities.md#provisioning)) |
| `<provider>:AutoProvision` | `bool` | inherits | `Whizbang__Capabilities__postgres__AutoProvision` | Overrides the global switch for one provider. Read when the `Capabilities` step runs; a value that is not `true` or `false` counts as not set |
| `<provider>:<name>:AutoProvision` | `bool` | inherits | `Whizbang__Capabilities__postgres__pg_squeeze__AutoProvision` | Overrides both for one capability; the most specific level that is set wins |

### Service Name and Banner

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:ServiceName` | `string` | assembly name | `Whizbang__ServiceName` | Logical service name used for instance registration and subscriptions; falls back to root-level `ServiceName`, then the entry assembly name |
| `Whizbang:ShowBanner` | `bool` | `true` | `Whizbang__ShowBanner` | Print the ASCII banner at startup (the version log line always prints). The one key for the banner: it overrides `WhizbangCoreOptions.ShowBanner` set in code; there is no `Whizbang:Core:ShowBanner` |

### Application version {#application-version}
{verified: ApplicationVersionTests.FromConfiguration_ReadsTheExplicitVersionAsync, ApplicationVersionTests.FromConfiguration_ReadsTheDeployNumberAsync, ApplicationVersionTests.FromConfiguration_NothingConfigured_UsesTheEntryAssemblyAsync, ApplicationVersionTests.Resolve_BothAnExplicitVersionAndADeployNumber_FailsLoudlyAsync, ApplicationVersionTests.CompareTo_AnUnknownVersion_NeverOrdersAsync}

The version of the application built on Whizbang, recorded on every instance row beside the library version and in the
migration ledger. See [Both versions](../startup/startup-status#both-versions).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Application:Version` | `string` (SemVer) | unset | `Whizbang__Application__Version` | The application version, as the host knows it. Recorded in SemVer form, build metadata dropped |
| `Whizbang:Application:DeployNumber` | `long` (0 or more) | unset | `Whizbang__Application__DeployNumber` | A monotonic deploy number, for a pipeline that has a build counter rather than a release version. Recorded as `deploy:<n>` |

Precedence: a key the host sets wins; otherwise the entry assembly's informational version when it reads as SemVer;
otherwise the version is **unknown** (`NULL` on the instance row, `unknown` in the ledger). An unknown version never
orders against anything, so it never stands another instance down; a SemVer version and a deploy number never order
against each other either.

**Setting both keys fails startup**, and so does a `Version` that is not SemVer or a `DeployNumber` that is negative or
not a whole number. A host that states its version explicitly is told at once that it stated it wrong, rather than
being recorded as unknown. A blank `Version` is no override.
{verified: ApplicationVersionTests.Resolve_AnExplicitVersionThatIsNotSemVer_FailsLoudlyAsync, ApplicationVersionTests.Resolve_ANegativeDeployNumber_FailsLoudlyAsync, ApplicationVersionTests.FromConfiguration_ADeployNumberThatIsNotANumber_FailsLoudlyAsync, ApplicationVersionTests.Resolve_ABlankExplicitVersion_IsNotAnOverrideAsync}

```json{title="Supply the application version" description="Set one of the two keys; setting both fails startup." category="Configuration" difficulty="BEGINNER" tags=["Configuration", "Versioning", "Startup"] tests=["ApplicationVersionTests.FromConfiguration_ReadsTheExplicitVersionAsync", "ApplicationVersionTests.Resolve_BothAnExplicitVersionAndADeployNumber_FailsLoudlyAsync"]}
{
  "Whizbang": {
    "Application": {
      "Version": "2.4.0"
    }
  }
}
```

### Incompatibility override {#incompatibility-override}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Startup:OverrideIncompatibility` | `bool` | `false` | `Whizbang__Startup__OverrideIncompatibility` | Lets an instance start when Assess would stand it down for an incompatibility (the schema newer than its build, or a change it cannot reverse applied since its version), on each side whose own key below is unset. Serving the W! migrations as they are starts the instance as `Current`: it applies nothing and runs no migration. Serving the application's schema as it is still runs the W! migrations. It logs at Error on every start, once per overridden side, naming that side, its own key and what still runs, and records the override on its instance row. It never lifts the stand-down for a newer version online. See [the incompatibility override](../startup/rolling-upgrades#the-incompatibility-override) |
| `Whizbang:Startup:Platform:OverrideIncompatibility` | `bool` | unset (the shared key decides) | `Whizbang__Startup__Platform__OverrideIncompatibility` | The override for the W! migrations alone. `false` refuses even when the shared key is on. See [two verdicts](../startup/rolling-upgrades#two-verdicts) |
| `Whizbang:Startup:Application:OverrideIncompatibility` | `bool` | unset (the shared key decides) | `Whizbang__Startup__Application__OverrideIncompatibility` | The override for the application's schema alone: it is served as it is while the W! migrations are still judged and run on their own. `false` refuses even when the shared key is on |

Only `true` turns it on. A value that is not a boolean fails startup naming the key, rather than being read as off.
It is an emergency setting: turn it off once the incompatible build is gone. A side's own key, when it is set, wins over
the shared key for that side, either way.
{verified: UpgradeOrderTests.TheOverrides_AreScopedPerSide_AndTheSharedKeysStillMeanBothAsync, UpgradeOrderTests.EachSide_KnowsItsOwnOverrides_AndItsOwnKeyAsync}
{verified: UpgradeOrderTests.TheOverride_IsOffUnlessTheHostTurnsItOnAsync, UpgradeOrderTests.AnOverrideThatIsNotABoolean_IsRefusedLoudly_NeverReadAsOffAsync, RollbackGateTests.TheOverride_LetsAnIncompatibleInstanceServe_WithoutAMigration_AndCarriesTheFullReasonAsync, RollbackGateTests.TheOverride_NeverOverridesANewerVersionOnlineAsync}

### Lossy rollback {#lossy-rollback}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Startup:AllowLossyRollback` | `bool` | `false` | `Whizbang__Startup__AllowLossyRollback` | Lets an older version roll back changes a newer version applied whose reversal discards data the newer version wrote (dropping a perspective table it created, rows included), on each side whose own key below is unset. Off, such a rollback stands down with an error naming each change. It never lets an irreversible change be rolled back. See [rolling back](../startup/rolling-upgrades#rolling-back) |
| `Whizbang:Startup:Platform:AllowLossyRollback` | `bool` | unset (the shared key decides) | `Whizbang__Startup__Platform__AllowLossyRollback` | The lossy setting for a rollback of the W! migrations alone. It is also the setting that lets a release before the stream order switch roll the switch back: start that image once with it `true` ([rolling the image back after the switch](../../fundamentals/event-store/origin-version-order#rolling-the-image-back-after-the-switch)) |
| `Whizbang:Startup:Application:AllowLossyRollback` | `bool` | unset (the shared key decides) | `Whizbang__Startup__Application__AllowLossyRollback` | The lossy setting for a rollback of the application's schema alone |

Only `true` turns it on. A value that is not a boolean fails startup naming the key, rather than being read as off.
Set it for the rollback that needs it, then turn it off: left on, every later rollback across such a change discards
data without asking.
{verified: UpgradeOrderTests.TheLossyRollbackKey_IsOffUnlessItSaysTrue_AndRefusedLoudlyWhenItIsNotABooleanAsync, UpgradeOrderTests.ALossyChange_RefusesTheRollback_UnlessTheOperatorAllowsItAsync, RollbackGateTests.ALossyChange_StandsDown_UnlessTheOperatorAllowsItAsync, SchemaRollbackTests.ALossyChange_IsReversedOnlyWhenAllowedAsync}

### ConnectionStrings Conventions

Whizbang resolves database connections through `ConnectionStrings:*` keys (environment form `ConnectionStrings__<key>` — note there is **no** `Whizbang` prefix). The name is **`db`** unless the `DbContext` names another: every service has its own configuration, so the name does not say which service it is. {verified: EFCoreServiceRegistrationGeneratorCoverageTests.Generator_WithoutConnectionStringName_DefaultsToDbAsync, PostgresDriverExtensions_TurnkeyResolverWiringTests.WithEFCore_WithoutAName_ReadsTheDbConnectionStringAsync}

| Key | Purpose |
|-----|---------|
| `ConnectionStrings:db` | The pooled (e.g. pgbouncer) connection: the application's queries, the work coordinator, and the coordination and probe [lanes](#connection-lanes) |
| `ConnectionStrings:db-direct` | Preferred over `db` for the connections that bypass a transaction pooler: the signal lane (the LISTEN connection and the signal sends), the commit-order stamper, and the [maintenance lane](#the-maintenance-lane). Falls back to `db` when absent |
| `ConnectionStrings:db-signal` | Optional: the signal lane's own string (the LISTEN connection, its self-test and the signal sends), read before `db-direct`. See [connection roles](#connection-roles) |
| `ConnectionStrings:db-maintenance` | Optional: the maintenance lane's own string, read before `db-direct`, such as a login user of its own. See [the maintenance lane](#the-maintenance-lane) |
| `ConnectionStrings:db-init` | Optional direct, higher-privilege connection for schema work: startup migrations, and after startup the managed-object reconcile, the blue-green table swap and `ANALYZE`. See [Database roles](../infrastructure/migrations#database-roles) |
| `ConnectionStrings:db-readonly` | Optional: the string the read-only role resolves to first. See [connection roles](#connection-roles) |

Contexts in one service that share a database share `db`. Only a second, separate database needs a name of its own: `[WhizbangDbContext(ConnectionStringName = "reporting")]` or `WithEFCore<ReportingDbContext>("reporting")`, which then reads `reporting`, `reporting-direct` and `reporting-init`.

:::updated
Earlier releases derived the name from the `DbContext` class (`OrderServiceDbContext` → `orderservice-db`). A context that relied on that now reads `db`. Until its keys are renamed, it keeps working: when nothing is configured under `db`, `db-direct` or `db-init` but something is under the derived name, the derived name is used and startup logs a warning to rename the keys. The fallback applies to the connection pool, the `-direct` and `-init` connections and the `Whizbang:Postgres:<name>` section, and is removed in a later release. Rename the keys, or set `ConnectionStringName` to the old name to keep it. {verified: ConnectionStringNameFallbackTests.OnlyTheLegacyName_IsUsedAndReportedAsync, PostgresDriverExtensions_TurnkeyResolverWiringTests.WithEFCore_WithoutAName_FallsBackToTheLegacyNameWhenDbIsAbsentAsync, PostgresOptionsConfigurationTests.Driver_WithOnlyTheLegacyName_BindsTheLegacySectionAsync}
:::

#### Command timeouts {#command-timeouts}

Each connection has its own command timeout, keyed by the connection's name exactly as its connection string is: `Whizbang:Postgres:<connection>:CommandTimeoutSeconds`. {verified: PostgresCommandTimeoutsTests.EachConnection_ReadsItsOwnKeyAsync}

| Connection | Used by | Timeout key | When the key is not set |
|------------|---------|-------------|-------------------------|
| `db` | Application queries | `Whizbang__Postgres__db__CommandTimeoutSeconds` | `ConnectionPool:CommandTimeout` (below), else the string's `Command Timeout`, else 30 s |
| `db-direct` | The signal lane (LISTEN/NOTIFY), the commit-order stamper and the maintenance lane, when they resolve to it | `Whizbang__Postgres__db-direct__CommandTimeoutSeconds` | The string's `Command Timeout`, else 30 s |
| `db-init` | Schema initialization and migrations | `Whizbang__Postgres__db-init__CommandTimeoutSeconds` | The `db-init` string's `Command Timeout`, else 600 s: a table rewrite legitimately runs for minutes. Applies even without a `db-init` string |

A named database follows the same pattern: `Whizbang__Postgres__reporting__CommandTimeoutSeconds`, `…__reporting-direct__…`, `…__reporting-init__…`. The key wins over a `Command Timeout` written in the string. {verified: PostgresCommandTimeoutsTests.Apply_TheKeyWinsOverTheStringAsync, NotificationDataSourceAutoDiscoveryTests.NotificationConnection_TakesItsConnectionsTimeoutKeyAsync, PinnedPoolRegistrationTests.Register_ConnectionStringName_TakesThatConnectionsTimeoutKeyAsync, EFCoreServiceRegistrationGeneratorCoverageTests.Generator_EachConnection_TakesItsOwnTimeoutKeyAsync}

Two timeouts are not per connection:

- **Work coordinator** (claims, commit batches): fixed at 180 s by the EF Core driver on the `db` connection, so a short application timeout cannot cancel a commit batch.
- **Collective apply**: a server-side `statement_timeout`, `StatementTimeoutSeconds` under [`Whizbang:Collectives`](#collectives), the one timeout a connection string cannot carry through a transaction pooler.

`Whizbang:Postgres:CommandTimeoutSeconds` directly under the section is retired: it never reached a command, and one value for every connection would put a query timeout on schema initialization. Startup logs a warning naming the per-connection keys when it is set. {verified: PostgresOptionsConfigurationTests.RetiredCommandTimeoutSeconds_IsReportedAtStartupAsync}

#### Transaction-mode poolers {#transaction-mode-poolers}

A connection that goes through a transaction-mode pooler (for example the PgBouncer built into a managed Postgres server) says so with `Whizbang:Postgres:<connection>:TransactionPooler`, keyed by the connection's name like its timeout. {verified: PostgresTransactionPoolerTests.AConnectionMarkedAsBehindAPooler_StopsTheResetOnCloseAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Postgres:<connection>:TransactionPooler` | `bool` | `false` | `Whizbang__Postgres__db__TransactionPooler` | `true` sets `No Reset On Close=true` on that connection's pool, so a connection returning to the pool no longer sends `DISCARD ALL`, and keeps its client connections open and warm (below) |

**Why.** Npgsql resets a pooled session with `DISCARD ALL` each time a connection returns to its pool, so the next borrower starts from a clean session. Behind a transaction-mode pooler that reset does nothing useful: the pooler hands out a different server session for every transaction, and it already resets the sessions it reuses. It is still one statement per return; on a measured deployment it was the largest single statement by count, about 155 per second across 20 databases while the services were idle.

**Why it is off by default.** Against a direct server, the reset is what stops one borrower's session state (a `SET`, a temporary table, an advisory lock held by mistake) from reaching the next. W! cannot tell from a connection string whether a pooler sits behind the host, so the safe behavior stays the default and the operator states the topology. {verified: PostgresTransactionPoolerTests.WithoutTheKey_TheSessionIsResetAsBeforeAsync}

**Connections stay open and warm instead of logging in again.** A client connection to a transaction-mode pooler holds no server backend between transactions, but opening one costs the pooler a login, and a managed pooler's login includes an authentication lookup. Npgsql closes an idle pooled connection after 300 seconds and every connection after an hour, so every periodic job spaced further apart than that logged in again. On a marked entry, the application's pool and the coordination and probe [lanes](#connection-lanes) keep idle connections for `Whizbang:ConnectionLanes:PooledIdleLifetimeSeconds` (default 1800), keep `PooledMinPoolSize` open (default 1, never more than the pool's maximum) and set no `Connection Lifetime` cap. A `Connection Idle Lifetime`, `Minimum Pool Size` or `Connection Lifetime` written in the connection string wins. The direct lanes (signal, stamper, maintenance) are server backends and keep their own lifetimes. {verified: PostgresTransactionPoolerTests.AMarkedConnection_StaysOpenLongAndWarm_ByDefaultAsync, PostgresTransactionPoolerTests.AMarkedConnection_TakesItsLifetimeAndWarmthFromConfiguration_CappedAtTheMaximumAsync, PostgresTransactionPoolerTests.AMarkedConnection_KeepsTheLifetimeAndWarmthItsStringSetsAsync, PostgresTransactionPoolerTests.UnreadableSettings_KeepTheDefaultsAsync}

Set it only for a connection that does go through the pooler: usually `db`, never `db-direct` (the LISTEN connection, the maintenance lane and the pinned worker pool need a session of their own, and the commit-order stamper stays direct for its latency, so none of them goes through a transaction pooler) and never `db-init`. Auto-prepare stays off, as it is by default: prepared statements do not survive a transaction pooler that swaps the server session underneath them. The EF Core driver applies the key to both pools its registration builds. {verified: EFCoreServiceRegistrationGeneratorCoverageTests.Generator_EachPool_HonorsItsTransactionPoolerKeyAsync} The Dapper driver applies the key when it is registered over a named entry, `AddWhizbangPostgres(configuration, "<name>", ...)`: the connection then takes `Whizbang:Postgres:<name>:TransactionPooler` with the keep-warm defaults, as well as the entry's command timeout and the lanes' `<name>-maintenance` and `<name>-direct` variants ([the Dapper lane](#the-dapper-lane)). The overloads that take a connection string use it as it is, so a Dapper service registered that way behind a transaction pooler writes `No Reset On Close=true` (and its idle lifetime) into the string. {verified: DapperMaintenanceLaneTests.ANamedConnection_MarkedBehindATransactionPooler_GetsTheKeepWarmDefaultsAsync}

#### Connection roles {#connection-roles}
{verified: WhizbangConnectionStringsTests.EachRole_ResolvesAtEachStepOfTheOrderAsync, WhizbangConnectionStringsTests.EachRole_HasItsSuffixDirectStepAndSessionNeedAsync, WhizbangConnectionStringsTests.ASessionRoleBehindAPooler_WarnsOnceAsync, ConnectionLaneRegistrationTests.OnlyTheSignalLane_ReadsTheSignalSuffixAsync, ConnectionLaneRegistrationTests.TheMaintenanceLane_ResolvesTheMaintenanceRole_AndNeedsACredentialAsync, ConnectionLaneRegistrationTests.ThePooledLanesOnAPoolerEntry_DoNotWarn_AndSkipTheSessionReset_WhileTheSignalLaneWarnsAsync}

Every connection the framework opens has a **role**, and every role resolves its connection string through one resolver (`WhizbangConnectionStrings`), in one order. The role decides only which of the optional steps apply.

1. **The role's explicit option**, such as `Whizbang:Workers:PinnedPool:ConnectionStringName` or the string given to `AddWhizbangNotificationDataSource`. It always wins.
2. **The role's own suffix**: `ConnectionStrings:<key>-signal`, `<key>-maintenance`, `<key>-init` or `<key>-readonly`.
3. **`<key>-direct`**, for a role that must bypass a transaction pooler.
4. **`<key>`**, the database's own string (usually the pooled one).
5. **The DbContext's own string**, the last resort.

`<key>` is the database's connection string name, `db` unless the `DbContext` names another. A key present with a blank value is skipped.

| Role | Used by | Order it resolves in (after its explicit option) | Needs a session |
|---|---|---|---|
| Pooled | The DbContext's data source: the hot path | `<key>`, then the DbContext's own string | no |
| Signal | The [signal lane](#connection-lanes): the LISTEN connection, its self-test, the signal sends | `<key>-signal`, `<key>-direct`, `<key>` | yes |
| Coordination | The [coordination lane](#connection-lanes): the coordination stores | `<key>`, the pooled entry; the string given in code only when no `<key>` is configured | no |
| Probe | The [probe lane](#connection-lanes): the wake probes | `<key>`, as Coordination | no |
| Stamper | The [stamper lane](#connection-lanes): the commit-order stamper's held connection | `<key>-direct`, `<key>`: direct for its latency | no |
| Maintenance | The [maintenance lane](#the-maintenance-lane) | `<key>-maintenance`, `<key>-direct`, `<key>` | yes |
| Init | Schema initialization, the managed-object reconcile, the blue-green swap, `ANALYZE` | `<key>-init`, then `<key>` (the application's own connection) | yes |
| Pinned | The [pinned pool](#pinned-connection-pool) | `ConnectionStringName`, then the inline `ConnectionString`; it passes no `<key>`, so it never falls through to `-direct` or `<key>` | yes |
| ReadOnly | Read-only queries that may go to a replica | `<key>-readonly`, then `<key>` | no |

The coordination stores and the wake probes keep no session (only transaction-scoped advisory locks and
transaction-local settings), so they go **through the pooler**: they resolve the pooled `<key>` and never `<key>-direct`.
A source guard fails the build if any framework code but the LISTEN connection and the managed-schema reconciler takes a
session-level advisory lock, so nothing can quietly come to depend on a session the pooler does not keep. The stamper
keeps no session either, but reads `<key>-direct` first: each stamp is on the ordering hot path, and a pooler's queue in
front of it would delay every commit's visibility.
{verified: SessionAdvisoryLockSourceGuardTests.OnlyTheTwoUnpooledSites_TakeASessionLevelAdvisoryLockAsync, SessionAdvisoryLockSourceGuardTests.TheInstanceAliveLock_IsClaimedOnlyByTheSignalLanesListenConnectionAsync}

Two roles keep what they did before the resolver, so a configuration that works today resolves exactly as before:

- **Schema initialization takes a connection of its own only from `<key>-init`** (or its explicit option). Without one it runs on the application's own connection; it never reads `-direct`, which would move a deployment that configures one.
- **The pinned pool runs only on what it is given**: `ConnectionStringName`, then the inline `ConnectionString`. With neither, it stays off.

**A session role behind a transaction pooler is reported once.** A role that needs a session (signal, maintenance, init, pinned) and resolves to an entry marked `Whizbang:Postgres:<name>:TransactionPooler=true` logs one Warning per role at startup, naming the key to set:

```text
The {Role} connection resolves to ConnectionStrings:{Name}, which Whizbang:Postgres:{Name}:TransactionPooler=true marks as behind a transaction-mode pooler. This role needs a server session (LISTEN, a held connection, an advisory lock or a schema change), which such a pooler does not keep. Point ConnectionStrings:{Key}{Suffix} or ConnectionStrings:{Key}-direct at the server directly
```

See the [error reference](../diagnostics/error-reference#session-role-behind-a-transaction-pooler) for what to do.

**Pointing a role somewhere of its own.** Because every role reads its own suffix before the shared ones, an operator can move one role without touching the others: `ConnectionStrings:db-signal` at a pooler alias that keeps sessions, or `ConnectionStrings:db-maintenance` at a login user of its own (so the server's per-user limits and `pg_stat_activity` tell maintenance apart). Each entry also takes its own `Whizbang:Postgres:<name>:CommandTimeoutSeconds` and `TransactionPooler`, keyed by the entry's name.

```json{
title: "Per-role connection strings"
description: "The pooled string goes through the pooler, the lanes bypass it, and the maintenance lane logs in as a user of its own."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["connection-strings", "connection-roles", "pgbouncer", "maintenance-lane"]
tests: ["WhizbangConnectionStringsTests.EachRole_ResolvesAtEachStepOfTheOrderAsync", "ConnectionLaneRegistrationTests.TheMaintenanceLane_ResolvesTheMaintenanceRole_AndNeedsACredentialAsync"]
}
{
  "ConnectionStrings": {
    "db":             "Host=pooler;Port=6432;Database=orders;Username=orders_app;...",
    "db-direct":      "Host=primary;Port=5432;Database=orders;Username=orders_app;...",
    "db-maintenance": "Host=primary;Port=5432;Database=orders;Username=orders_maint;..."
  },
  "Whizbang": {
    "Postgres": {
      "db": { "TransactionPooler": true }
    }
  }
}
```

### ConnectionPool (root section)

The generated DbContext registration reads a root-level `ConnectionPool` section (environment form `ConnectionPool__<Key>`) and applies the values to the Npgsql connection string:

| Key | Type | Environment variable | Purpose |
|-----|------|----------------------|---------|
| `ConnectionPool:MaxPoolSize` | `int` | `ConnectionPool__MaxPoolSize` | Npgsql `Maximum Pool Size` |
| `ConnectionPool:MinPoolSize` | `int` | `ConnectionPool__MinPoolSize` | Npgsql `Minimum Pool Size` |
| `ConnectionPool:Timeout` | `int` (seconds) | `ConnectionPool__Timeout` | Npgsql connection `Timeout` |
| `ConnectionPool:CommandTimeout` | `int` (seconds) | `ConnectionPool__CommandTimeout` | Npgsql `Command Timeout` |

These apply to the pooled `db` connection only; `db-direct` and `db-init` carry their own values in their strings.

### Whizbang:ConnectionLanes → ConnectionLaneOptions {#connection-lanes}
{verified: ConnectionLaneOptionsTests.TheDefaults_AreSmallAndBoundedAsync, ConnectionLaneOptionsTests.EachSize_BindsFromItsKeyAsync, ConnectionLaneOptionsTests.ASizeOutsideItsRange_IsRefusedNamingItsKeyAsync, ConnectionLaneOptionsTests.TheEdgesOfEachRange_AreAcceptedAsync, ConnectionLaneRegistrationTests.TheLanes_AreSeparateDataSources_SizedNamedAndRoutedPerLaneAsync, ConnectionLaneIntegrationTests.EachLane_ShowsItsApplicationNameInPgStatActivityAsync}

An instance's framework connections outside the hot path are small **lanes**, each its own data source with its own size and its own `application_name`, so no lane can take another's connections. They replace the single notification pool of eight direct connections that the LISTEN connection, the coordination stores, the stamper and the probes used to share. Only the lanes that need a session or a short path stay direct; the rest go through the pooler. **Configure:** bound automatically from `Whizbang:ConnectionLanes` by both Postgres drivers. **Details:** [Backend memory and connection sizing](../infrastructure/backend-memory#what-an-instance-holds).

| Lane | `application_name` | Role ([resolution](#connection-roles)) | What uses it |
|---|---|---|---|
| Signal | `whizbang-<instance>` | direct. Signal: `<key>-signal`, `<key>-direct`, `<key>` | Every instance: the LISTEN connection, its self-test and the signal NOTIFY sends. Reserved |
| Coordination | `whizbang-<instance>-coordination` | pooled. Coordination: `<key>` | Every instance: the coordination stores (role election, schedules, partition assignment, operating state, the signal tail and retention, the lifecycle monitor) |
| Probe | `whizbang-<instance>-probe` | pooled. Probe: `<key>` | Every instance: the database wake probes, one tick at a time |
| Stamper | `whizbang-<instance>-stamper` | direct, unpooled. Stamper: `<key>-direct`, `<key>` | The `commit-stamper` role holder only: the commit-order stamper's one held connection, for its tenure |
| Maintenance | `whizbang-<instance>-maintenance-<n>` | direct, unpooled. Maintenance: `<key>-maintenance`, `<key>-direct`, `<key>` | The maintainer-role holder only: see [the maintenance lane](#the-maintenance-lane) |

| Key | Type | Default | Range | Environment variable | Purpose |
|-----|------|---------|-------|----------------------|---------|
| `SignalSize` | `int` | `3` | 2 to 16 | `Whizbang__ConnectionLanes__SignalSize` | The signal lane: the held LISTEN connection, plus a forced self-test's own LISTEN and NOTIFY connections, so a self-test never waits behind a send |
| `CoordinationSize` | `int` | `2` | 1 to 16 | `Whizbang__ConnectionLanes__CoordinationSize` | The coordination lane, in client connections to the pooled `<key>`: each store holds a connection for one short statement or transaction, so two let one store's transaction run beside another's statement |
| `ProbeSize` | `int` | `1` | 1 to 16 | `Whizbang__ConnectionLanes__ProbeSize` | The probe lane, in client connections to the pooled `<key>`: the wake probes run one tick at a time |
| `MaintenanceSize` | `int` | `2` | 1 to 8 | `Whizbang__ConnectionLanes__MaintenanceSize` | The maintenance lane's slots, on the maintainer-role holder only. See [the maintenance lane](#the-maintenance-lane) |
| `RecycleAfterHeavyCycle` | `bool` | `true` | | `Whizbang__ConnectionLanes__RecycleAfterHeavyCycle` | Close a heavy maintenance slot's connection after every heavy cycle |
| `MaxLifetimeSeconds` | `int` | `600` | 0 or more; `0` for no cap | `Whizbang__ConnectionLanes__MaxLifetimeSeconds` | The longest a maintenance slot keeps one connection |
| `PooledIdleLifetimeSeconds` | `int` | `1800` | 10 to 86400 | `Whizbang__ConnectionLanes__PooledIdleLifetimeSeconds` | On an entry marked `TransactionPooler=true`: how long an idle client connection to the pooler stays open, on the application's pool and the coordination and probe lanes. See [transaction-mode poolers](#transaction-mode-poolers) |
| `PooledMinPoolSize` | `int` | `1` | 0 to 16, never more than the pool's maximum | `Whizbang__ConnectionLanes__PooledMinPoolSize` | On an entry marked `TransactionPooler=true`: how many client connections each of those pools keeps open while idle |

The stamper lane is always one connection and has no setting. A value outside its range fails host start with an error naming the key, such as `Whizbang:ConnectionLanes:SignalSize must be between 2 and 16; it is 1.` A value that does not parse keeps the default.

At the defaults every instance holds **one direct connection at rest** (the LISTEN connection) and at most `SignalSize` = **3** at its peak (a self-test's LISTEN and NOTIFY beside it). The `commit-stamper` role holder adds **one**, and the maintainer-role holder up to `MaintenanceSize` = **2**, plus the pinned pool's when it is enabled. The coordination and probe lanes hold up to `CoordinationSize + ProbeSize` = **3** client connections to the pooler, which the pooler multiplexes onto its own pool. A pooled lane whose entry is marked `Whizbang:Postgres:<name>:TransactionPooler=true` skips the session reset on close and stays open and warm, as the pooled path does ([transaction-mode poolers](#transaction-mode-poolers)); the direct lanes are server backends and keep their own lifetimes. Per service, with N instances: at rest **N + 1** direct connections (each LISTEN, and the stamper) plus 0 to `MaintenanceSize` while maintenance runs; at peak **3N + 1 + 2**, plus a clone of a maintenance slot's connection while a step runs beside work on it. See [what an instance holds](../infrastructure/backend-memory#what-an-instance-holds).

**A service in the `public` schema sends no `search_path`.** A pooled lane sends `search_path` as a connection startup parameter only for a service whose schema is not `public`. A transaction-mode PgBouncer refuses any startup parameter it neither tracks nor ignores, and a managed server's built-in PgBouncer ignores only `extra_float_digits` by default, so sending `search_path` for a `public`-schema service would stop the host on its first coordination connection with `08P01: unsupported startup parameter: search_path` (#2947). With no parameter, PgBouncer accepts the connection, and the server's default `search_path` already finds the `public` schema.

**A service in a named schema behind PgBouncer needs `search_path` carried.** The coordination stores and the wake probes run unqualified SQL in the service's schema, so for a schema other than `public` the lanes send `search_path` at startup. PgBouncer before 1.26 refuses it unless told otherwise. Either let PgBouncer carry it, with `track_extra_parameters = search_path` (or PgBouncer 1.26 and later), or let PgBouncer drop it and set the schema on the server instead: `ignore_startup_parameters = extra_float_digits,search_path` together with `ALTER ROLE <role> SET search_path = <schema>, public`. `ALTER ROLE` alone is not enough, because the parameter is still sent and still refused. When PgBouncer refuses it, the connection fails with an error naming these remedies, with the server's `08P01` as its cause.

{verified: ConnectionLaneOptionsTests.ThePooledSettings_BindFromTheirKeys_AndAnUnreadableOneKeepsItsDefaultAsync, ConnectionLaneRegistrationTests.APooledLane_KeepsWhatItsStringSets_AndWarmsNoMoreThanItsSizeAsync, ConnectionLaneRegistrationTests.ALaneOnAnUnmarkedEntry_KeepsTheSessionResetAndIdleLifetimeAsync, CoordinationThroughPoolerTests.TheCoordinationStoresAndProbes_WorkThroughATransactionModePoolerAsync}

**A string given in code** (`AddWhizbangNotificationDataSource`) is a direct string: the direct lanes take it first, and the pooled lanes take it only when no `<key>` is configured. {verified: ConnectionLaneRegistrationTests.AnExplicitNotificationDataSourceString_BuildsTheDirectLanes_AndThePooledOnesWithoutAPooledKeyAsync, ConnectionLaneRegistrationTests.WithOnlyADirectEntry_ThePooledLanesRunOnItAsync}

**The signal lane is reserved.** Only the LISTEN connection, its self-test and the signal sends take it, and a source guard fails the build when anything else does, so a busy coordination store or probe never makes a LISTEN reconnect wait, and a pooler that queues the pooled lanes never delays a doorbell. It is never borrowed, queued behind other work or recycled. Its application name stays exactly `whizbang-<instance>`, because the claim and the live-instance check match a live instance by that name. Its reconnects follow their own policy (the `ListenReconnect*` keys of `Whizbang:Database`, [below](#whizbangdatabase-whizbangnotificationoptions)) with full jitter, and it never waits on the instance's [database-unavailable state](#databaseavailabilityoptions). {verified: SignalLaneGuardTests.OnlyTheSignalComponents_TakeTheSignalLaneAsync, SignalLaneGuardTests.TheListenConnection_NeverReadsTheDatabaseUnavailableStateAsync, ConnectionLaneIntegrationTests.WithTheOtherLanesSaturated_ASignalSendAndADoorbellReachTheListenConnectionAsync, ConnectionLaneIntegrationTests.AListenReconnect_NeverConsultsTheDatabaseUnavailableStateAsync}

**With no credential-bearing string**, a lane takes the first credential-bearing `ConnectionStrings` entry, and with none it borrows the application's own data source, as the single pool did (a service that builds its data source in code, with a token provider, keeps working). {verified: ConnectionLaneRegistrationTests.WithNoCredential_EveryLaneBorrowsTheApplicationsDataSourceAsync}

#### The maintenance lane {#the-maintenance-lane}
{verified: MaintenanceLaneTests.AHeavyStep_TakesAHeavySlot_AndALightLoop_TakesTheReservedSlotAsync, MaintenanceLaneTests.WithEveryHeavySlotHeld_AndAHeavyStepWaiting_ALightLoopIsServedAtOnceAsync, MaintenanceLaneTests.WithOneSlot_LightAndHeavyShareItAsync, MaintenanceLaneTests.ALongWait_IsLoggedOnce_AndAWaitPastTheBound_FailsNamingTheLaneAsync, MaintenanceLaneIntegrationTests.EveryMaintenanceStep_AndTheRoleGatedWorkersCoordinator_OpenNothingOutsideTheLaneAsync, MaintenanceLaneIntegrationTests.AHeavyStepHoldingTheHeavySlot_DoesNotDelayACheckpointOnTheLightSlotAsync, MaintenanceLaneIntegrationTests.OnRoleLoss_IdleSlotsCloseAtOnce_BorrowedOnesOnReturn_AndTheNextTurnReopensAsync, RoleGatedWorkerLaneGuardTests.EveryRoleGatedWorker_OpensItsScopesOnTheMaintenanceLaneAsync}

The maintenance pass, every [maintenance step](../../fundamentals/workers/maintenance-steps) and the eight role-gated workers (the integrity audit, checkpoint, delivery and ledger re-check workers, the maintenance worker, the origin re-attribution worker, the repair drain and the subscription backfill) run on a lane of their own, **on the instance that holds the maintainer role**. They used to run on the pooled connections the hot path uses, and left about 13.1 MB of compiled functions and plans in every pooled backend that served them ([backend memory](../infrastructure/backend-memory#what-a-backend-costs)).

- **`MaintenanceSize` unpooled slots** (default 2), named `whizbang-<instance>-maintenance-<n>`. Nothing is opened until a cycle needs its slot.
- **Slot 1 is reserved for the light loops**: the checkpoint publish, the integrity delivery drain and the repair drain. A heavy step never takes it, so a light loop never queues behind one; a light loop may borrow a free heavy slot when its own is busy. With `MaintenanceSize = 1`, light and heavy work share the slot.
- **A heavy slot's connection is closed after each heavy cycle** (`RecycleAfterHeavyCycle`), and every slot's at `MaxLifetimeSeconds`, so the backend exits and its memory is freed ([recycling a lane connection](../infrastructure/backend-memory#recycling-a-lane-connection)).
- **Only the role holder has one.** An instance without the maintainer's turn runs (and skips) on the pooled path, and an instance that loses the role, or is paused, closes the lane's connections: idle ones at once, borrowed ones when they are returned.
- **A step that runs beside work already on its slot** (a singleton store a step reaches, the heavy-work admission) opens a clone of the slot's connection for as long as it runs, named for the slot, so it stays on the lane. The heavy-work lease on the lane is the heavy slot's own connection, renamed `whizbang-heavy-<kind>` while the work holds it and given back its slot name after.
- **Waiting for a slot** is first come, first served, cancellable, logged once at Warning after 60 seconds, and fails after 10 minutes with a `TimeoutException` the worker logs as a failed tick and retries on its next one ([error reference](../diagnostics/error-reference#maintenance-lane-slot-wait)).
- **No credential-bearing string, no lane.** A slot must hold an unpooled connection with its own credentials. When no credential-bearing string resolves for the maintenance role, the work stays on the pooled path, as before, and startup says so once at Information.
- **What stays on the pooled path:** the integrity receptors every instance runs (manifests, checkpoints, redelivery requests), which handle messages on every instance rather than fleet-wide work, and a step's schema-initialization connection (`<key>-init`), a different credential that DDL and `ANALYZE` need.

##### A lane per database {#a-lane-per-database}
{verified: MultiDatabaseMaintenanceLaneTests.EachContext_RunsOnTheLaneOfItsOwnDatabase_AndTheBindersCoverBothAsync, MultiDatabaseMaintenanceLaneTests.TwoContextsOnOneDatabase_ShareTheHostLaneAsync, MultiDatabaseMaintenanceLaneTests.TwoContextsOnTheSecondDatabase_ShareItsLaneAsync, MultiDatabaseMaintenanceLaneTests.AContextWhoseDatabaseHasNoLane_StaysPooled_AndIsNamedOnceAsync, MultiDatabaseMaintenanceLaneTests.OnAnInstanceWithoutTheTurn_NeitherContextGetsALaneAsync, MultiDatabaseMaintenanceLaneTests.OnRoleLoss_BothDatabasesLanesLetTheirConnectionsGoAsync, MaintenanceLaneScopeTests.ABinderOnAnotherDatabase_IsBoundToItsOwnLanesSlot_BorrowedForTheSameCycleAsync, MaintenanceLaneScopeTests.TwoBindersOnTheSameOtherDatabase_ShareOneSlotAsync, MaintenanceLaneScopeTests.ABinderWhoseDatabaseHasNoLane_StaysOnThePooledPathAsync, MaintenanceLaneScopeTests.ABinderThatSaysNothing_IsOnTheHostLaneAsync}

A host that registers several `DbContext`s through the Postgres driver binds **every** context to a maintenance lane on
its own database (#2939); earlier releases bound only the first, and the others ran their maintenance and integrity
work on the pooled connections.

- **A context on the same server and database as the first** shares the service's lane.
- **A context on another database gets a lane of its own**, resolved for the maintenance role under the context's own
  connection string name: `ConnectionStrings:<name>-maintenance`, then `<name>-direct`, then `<name>`, used only when
  that entry reaches the database the context does.
- **A context is never bound to a lane on another database.** One whose database no credential-bearing maintenance
  string reaches stays on the pooled path, and startup says so once, naming it
  ([error reference](../diagnostics/error-reference#context-has-no-maintenance-lane)).
- **Every lane is the maintainer-role holder's alone**, sized and recycled by the same keys, and released on role loss
  with the host's lane. A lane scope borrows one slot of each database's lane for its cycle, and ends and returns every
  one of them together.

A binder of your own (`IMaintenanceLaneBinder`) chooses its lane with `LaneOf(hostLane)`, a default member that
returns the host's lane, so an existing binder keeps binding as before; return another database's lane, or `null` to
stay on the pooled path.

##### The Dapper lane {#the-dapper-lane}
{verified: DapperMaintenanceLaneTests.AddWhizbangPostgres_RegistersTheLane_OnTheDriversOwnStringAsync, DapperMaintenanceLaneTests.AStringWithNoCredential_GetsNoLane_AndMaintenanceStaysOnThePooledPathAsync, DapperMaintenanceLaneTests.EveryMaintenanceStep_AndTheCoordinator_OpenNothingOutsideTheLaneAsync, DapperMaintenanceLaneTests.InALaneScope_TheConnectionFactory_OpensOnTheLaneAsync, DapperMaintenanceLaneTests.OffTheLane_TheConnectionFactory_OpensOnThePooledPathAsync, DapperMaintenanceLaneTests.ANamedConnection_TakesItsMaintenanceVariant_ForTheLaneAsync, DapperMaintenanceLaneTests.ANamedConnection_ThatIsNotConfigured_IsRefusedAsync}

The Dapper driver builds the same lane (#2940), on the maintainer-role holder only: the work coordinator runs on the
slot's connection inside a lane scope, and the connection factory, the maintenance steps and the stores they reach open
a clone of it. Off the lane the factory opens on the pooled path, as before. With a string that carries no credential
there is no lane, and maintenance stays on the pooled path.

To give a Dapper host the per-entry keys, register it over a named `ConnectionStrings` entry:

```csharp{title="Register the Dapper driver over a named connection entry" description="The connection takes the entry's command timeout, TransactionPooler keep-warm defaults and lane suffixes." category="Configuration" difficulty="INTERMEDIATE" tags=["Dapper", "connection-strings", "maintenance-lane", "pgbouncer"] tests=["DapperMaintenanceLaneTests.ANamedConnection_MarkedBehindATransactionPooler_GetsTheKeepWarmDefaultsAsync", "DapperMaintenanceLaneTests.ANamedConnection_TakesItsMaintenanceVariant_ForTheLaneAsync"] unverified="registration call shape; the behavior is verified by the listed tests"}
services.AddWhizbangPostgres(
    configuration,
    "db",
    jsonOptions,
    initializeSchema: true,
    perspectiveEntries);
```

The connection then takes that entry's keys: `Whizbang:Postgres:db:CommandTimeoutSeconds`,
`Whizbang:Postgres:db:TransactionPooler` with the keep-warm defaults (`PooledIdleLifetimeSeconds`,
`PooledMinPoolSize`), the maintenance lane's `db-maintenance` and `db-direct`, and the signal and coordination lanes'
variants. An entry that is not configured fails registration with
`No connection string is configured under ConnectionStrings:<name>, which the Whizbang Dapper driver was registered with.`
The overloads that take a connection string resolve exactly as before.

Why the lane is maintainer-only, why a reset is not used instead of a recycle, and why the hot path stays reset-free are covered, each with the test that holds it, in [Backend memory: design choices](../infrastructure/backend-memory#design-choices).

## Per-Instance Sections

Some options classes have more than one instance in a process — several circuit breakers, one consumer per transport, one set of options per database — so a single global section cannot express them. Each of these binds from a section **keyed by the instance's name**. The values set in code stay the defaults; configuration overrides them **per key and per name**, and an instance with no section keeps its code values. A key under another instance's name never leaks into this one.

All of these read their keys by hand or through the configuration binder source generator, so none of them uses reflection (AOT-safe).

### Circuit Breakers

`Whizbang:CircuitBreakers:<name>` binds the `CircuitBreakerOptions` of the breaker named `<name>`. A breaker picks up its section by resolving its options **by name**:

```csharp{
title: "Bind a named circuit breaker"
description: "Code values are the defaults; Whizbang:CircuitBreakers:payments overrides them per key."
framework: "NET10"
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["configuration", "circuit-breaker", "named-options"]
unverified: "illustration - binding locked by CircuitBreakerOptionsConfigurationTests"
}
// Code values are the defaults for this breaker...
services.Configure<CircuitBreakerOptions>("payments", o => {
  o.FailureThreshold = 10;
});

// ...and Whizbang__CircuitBreakers__payments__FailureThreshold=3 overrides them.
var options = provider.GetRequiredService<IOptionsMonitor<CircuitBreakerOptions>>().Get("payments");
var breaker = new CircuitBreaker<Quote>(options, logger);
```

The unnamed instance (`IOptions<CircuitBreakerOptions>`) has no section and keeps its code values. Keys: every property in [CircuitBreakerOptions](#circuitbreakeroptions). {verified: CircuitBreakerOptionsConfigurationTests.NamedBreaker_PicksUpItsOwnKeys_AndNotAnotherBreakersAsync, CircuitBreakerOptionsConfigurationTests.UnnamedInstance_KeepsDefaultsAsync}

### Transport Sections

`Whizbang:Transports:<transport>`, where `<transport>` is `AzureServiceBus` or `RabbitMQ`, is the section of a transport. A transport's section is read **only when that transport is registered** (`AddAzureServiceBusTransport`, `AddRabbitMQTransport`); a section for a transport the host does not run is inert.

| Section | Options class | Read by |
|---------|---------------|---------|
| `Whizbang:Transports:AzureServiceBus` | [AzureServiceBusOptions](#azureservicebusoptions) | the Service Bus transport |
| `Whizbang:Transports:RabbitMQ` | [RabbitMQOptions](#rabbitmqoptions) | the RabbitMQ transport |
| `Whizbang:Transports:<transport>:MessageProcessing` | [MessageProcessingOptions](#messageprocessingoptions) | the transport consumer (`AddTransportConsumer`) |
| `Whizbang:Transports:<transport>:Batch` | [TransportBatchOptions](#transportbatchoptions) | the transport consumer |
| `Whizbang:Transports:<transport>:SubscriptionResilience` | [SubscriptionResilienceOptions](#subscriptionresilienceoptions) | the transport consumer |
| `Whizbang:Transports:<transport>:BrokerFiltering:Mode`, `:FailStartupWhenExclusionCannotApply` | [BrokerFilteringOptions](#brokerfilteringoptions), one copy per transport | the transport consumer |
| `Whizbang:Transports:<transport>:Consumer:AdditionalDestinations:<n>` | [TransportConsumerOptions](#transportconsumeroptions) `Destinations` | the transport consumer |
| `Whizbang:Transports:AzureServiceBus:Consumer:Subscriptions:<n>` | [ServiceBusConsumerOptions](#servicebusconsumeroptions) | `ServiceBusConsumerWorker`, when resolved from the container |

The transport consumer is named by the transport it consumes: there is one per host, and its `MessageProcessing`, `Batch`, `SubscriptionResilience`, `BrokerFiltering` and `Consumer` children live under that transport's section.

```bash{
title: "Per-transport consumer keys"
description: "Each transport's section carries its own consumer, batch and resilience keys."
framework: "NET10"
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["configuration", "transports", "environment-variables"]
unverified: "illustration - binding locked by TransportConsumerOptionsConfigurationTests and RabbitMQOptionsConfigurationTests"
}
Whizbang__Transports__AzureServiceBus__MessageProcessing__MaxConcurrentMessages=20
Whizbang__Transports__AzureServiceBus__SubscriptionResilience__HealthCheckInterval=00:00:30
Whizbang__Transports__RabbitMQ__PrefetchCount=100
Whizbang__Transports__RabbitMQ__Batch__BatchSize=100
```

**Code values.** `MessageProcessingOptions` and `TransportBatchOptions` registered as an instance or a factory **before** `AddTransportConsumer` are kept, and configuration is applied over them. A type registration (`AddSingleton<TransportBatchOptions>()`) is constructed by the container, so there is nothing to bind over and it is left as registered. `SubscriptionResilienceOptions` set in the `AddTransportConsumer(config => config.ResilienceOptions…)` callback, and `RabbitMQOptions` set in the `AddRabbitMQTransport` callback, are likewise the defaults that configuration overrides. {verified: TransportConsumerOptionsConfigurationTests.RegisteredTransport_BindsEachConsumerSection_AndIgnoresOtherTransportsAsync, TransportConsumerOptionsConfigurationTests.InstanceRegisteredInCode_KeepsItsValues_ConfigurationOverridesPerKeyAsync, RabbitMQOptionsConfigurationTests.CodeCallback_StaysTheDefault_ConfigurationOverridesPerKeyAsync}

**Lists.** `Consumer:AdditionalDestinations` entries (`Address`, optional `RoutingKey`) are **added** to the destinations routing generates; an entry without an `Address`, or one the consumer already subscribes to, is skipped. `Consumer:Subscriptions` entries (`TopicName`, `SubscriptionName`, optional `DestinationFilter`) **replace** the code list when at least one entry has both names; a section with no complete entry leaves the code list alone.

### Postgres Databases

[PostgresOptions](#postgresoptions) bind in two layers. A key directly under `Whizbang:Postgres` is the default for **every** database, so a service with one database sets `Whizbang__Postgres__MaxInFlightCommands` without repeating its name. A key under `Whizbang:Postgres:<database>` overrides that default for one database, where `<database>` is the database's **connection-string name** — the same name `ConnectionStrings:<database>` uses. {verified: PostgresOptionsConfigurationTests.SectionLevelKey_IsTheDefaultForEveryDatabaseAsync, PostgresOptionsConfigurationTests.DatabaseKey_OverridesTheSectionLevelDefaultAsync} The EF Core Postgres driver (`.WithEFCore<TDbContext>().WithDriver.Postgres`) registers its DbContext's database: the name passed to `WithEFCore<T>("name")`, or `db`.

```bash{
title: "Per-database Postgres keys"
description: "A key under Whizbang:Postgres applies to every database; a key under the database's connection-string name overrides it for that database."
framework: "NET10"
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["configuration", "postgres", "environment-variables"]
unverified: "illustration - binding locked by PostgresOptionsConfigurationTests"
}
# Every database this service uses
Whizbang__Postgres__MaxInFlightCommands=40
# Only the separate reporting database, overriding the default above
Whizbang__Postgres__reporting__MaxInFlightCommands=10
```

Every registered database is reachable by name through `IOptionsMonitor<PostgresOptions>.Get("<database>")`. The unnamed instance, which the framework itself reads through `IOptions<PostgresOptions>` (the work-coordinator gate cap, collective apply), binds from the **first** database registered; with none registered it keeps its code values. `services.Configure<PostgresOptions>(…)` values are the defaults that configuration overrides. `AddWhizbangPostgresOptionsBinding("<database>")` registers a database by hand. {verified: PostgresOptionsConfigurationTests.NamedDatabase_PicksUpItsOwnKeys_AndNotAnotherDatabasesAsync, PostgresOptionsConfigurationTests.Driver_BindsTheDbContextsDatabase_IntoTheWorkCoordinatorGateAsync}

The Dapper driver's `AddWhizbangPostgres(…, configureOptions)` uses its options at registration time, before configuration is available, so it stays code-configured.

### Coalesce Bindings

`Whizbang:Tags:Coalesce:<tag>` is the bindable map beside `TagOptions.CoalesceBindings`. Each child is a tag; its keys override that tag's code policy, and a configured tag with no code policy gets one built from the defaults. A tag with no section keeps its code policy.

| Key | Type | Environment variable |
|-----|------|----------------------|
| `SlideSeconds` | `int` | `Whizbang__Tags__Coalesce__<tag>__SlideSeconds` |
| `MaxDelaySeconds` | `int` | `Whizbang__Tags__Coalesce__<tag>__MaxDelaySeconds` |
| `MaxBatchCount` | `int` | `Whizbang__Tags__Coalesce__<tag>__MaxBatchCount` |
| `Atomicity` | `FanoutAtomicity` | `Whizbang__Tags__Coalesce__<tag>__Atomicity` |
| `PriorityFold` | `CompositePriorityFold` | `Whizbang__Tags__Coalesce__<tag>__PriorityFold` |

The delegates (`CompositeFactory`, `PriorityFor`) are code-only. Setting `SlideSeconds` to `0` turns a tag's coalescing off without a redeploy. Configured policies are validated at startup like code ones. {verified: TagCoalesceConfigurationBinderTests.ConfiguredTag_OverridesItsCodePolicyPerKey_KeepingCodeOnlyMembersAsync, TagCoalesceConfigurationBinderTests.Resolver_SeesConfigurationBoundCoalesceBindingsAsync}

### What Stays Code-Only

- **`TransportOptions`** is an abstract base class with no concrete transport deriving from it, so nothing would read its keys. It has no section.
- **`ServiceBusInfrastructureOptions`** is not read by the framework, so it has no section.
- **`TransportConsumerOptions.SubscriberName`** is not read by the consumer; only `Destinations` binds.

## Azure Blob Storage {#azure-blob-storage}

With `Whizbang.Storage.AzureBlob` referenced, `AddWhizbang()` reads `Whizbang:Storage:AzureBlob`: one account, and a
section per feature. A feature activates when its section is set and an account is named for it (its own, or the
shared one); a section with no account leaves the feature off and warns at start. A `ServiceUri` authenticates with the
`TokenCredential` the host registers, so no secret is in configuration. `WhizbangCoreOptions.AutoRegisterStorageProviders
= false` (code-only) keeps the package inactive. **Details:** [Azure Blob Storage](../../fundamentals/storage/azure-blob).
{verified: AzureBlobStorageConfigurationTests.TheNewKeys_NameOneAccount_AndEachFeatureTakesItAsync, AzureBlobStorageConfigurationTests.AValueThatCannotBeRead_FailsTheStart_NamingTheKey_NeverEchoingASecretAsync, AzureBlobStorageTurnkeyTests.Turnkey_APackageThatIsReferencedAndConfigured_ArchivesAndOffloadsThroughBlob_WithoutACallAsync}

### Whizbang:Storage:AzureBlob → AzureBlobStorageOptions

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ServiceUri` | `Uri?` | `null` | `Whizbang__Storage__AzureBlob__ServiceUri` | Blob service endpoint every feature uses unless it names its own; authenticates with the registered `TokenCredential` |
| `ConnectionString` | [`SensitiveString?`](sensitive-settings.md) | `null` | `Whizbang__Storage__AzureBlob__ConnectionString` | Storage connection string every feature uses unless it names its own (Azurite, or an account key from the host's secret store) |
| `ConnectionName` | `string?` | `null` | `Whizbang__Storage__AzureBlob__ConnectionName` | Logical connection name; with no endpoint or connection string set, the account is `ConnectionStrings:<ConnectionName>`. The archive's location name unless the archive sets its own; refused if it contains `;` or `=` |

### Whizbang:Storage:AzureBlob:Offloads → AzureBlobOffloadOptions {#azure-blob-offloads}

Setting this section makes its store the body-offload target (`MessageBodyOffloadOptions.ProviderName`), over
`Whizbang:BodyOffload:ProviderName`. **Details:** [Azure Blob provider](../../fundamentals/offloads/providers/azure-blob).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ProviderName` | `string` | `azure-blob` | `Whizbang__Storage__AzureBlob__Offloads__ProviderName` | Name the store registers under and every claim records; keep it stable |
| `ServiceUri` | `Uri?` | the shared account | `Whizbang__Storage__AzureBlob__Offloads__ServiceUri` | The offload's own endpoint |
| `ConnectionString` | [`SensitiveString?`](sensitive-settings.md) | the shared account | `Whizbang__Storage__AzureBlob__Offloads__ConnectionString` | The offload's own connection string |
| `ContainerName` | `string` | `whizbang-offload-bodies` | `Whizbang__Storage__AzureBlob__Offloads__ContainerName` | Container holding offloaded bodies; lazily created on first upload |
| `DefaultAccessTier` | `AccessTier?` | `null` (account default) | `Whizbang__Storage__AzureBlob__Offloads__DefaultAccessTier` | Blob access tier for uploads |
| `MaxDownloadBytes` | `long?` | `null` (no cap) | `Whizbang__Storage__AzureBlob__Offloads__MaxDownloadBytes` | Defensive cap on download size; refuses claims reporting a larger body |

### Whizbang:Offloads:AzureBlob:&lt;name&gt; (read for compatibility)

The earlier package's section, still read by `Whizbang.Storage.AzureBlob` with a startup warning naming the new keys.
Each child registers one store under its name, so claims already sent resolve; `Whizbang:BodyOffload:ProviderName`
picks among them. The earlier call `AddWhizbangAzureBlobOffloadsFromConfiguration(configuration)` (now `[Obsolete]`)
reads the same keys from the configuration it is given.
{verified: AzureBlobStorageConfigurationTests.TheEarlierKeys_StillBind_WithAWarningNamingTheNewKey_AndTheNewKeyWinsAsync, AzureBlobOffloadFromConfigurationTests.FromConfiguration_RegistersProvider_BindsOptions_AndSelectorAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ConnectionString` | [`SensitiveString?`](sensitive-settings.md) | `null` | `Whizbang__Offloads__AzureBlob__<name>__ConnectionString` | Azure Storage connection string (emulator or live); required |
| `ContainerName` | `string` | `whizbang-offload-bodies` | `Whizbang__Offloads__AzureBlob__<name>__ContainerName` | Container holding offloaded bodies |
| `DefaultAccessTier` | `AccessTier?` | `null` (account default) | `Whizbang__Offloads__AzureBlob__<name>__DefaultAccessTier` | Blob access tier for uploads |
| `MaxDownloadBytes` | `long?` | `null` (no cap) | `Whizbang__Offloads__AzureBlob__<name>__MaxDownloadBytes` | Defensive cap on download size |

### Whizbang:BodyOffload → MessageBodyOffloadOptions {#whizbangbodyoffload--messagebodyoffloadoptions}

Every key binds whenever body offload is registered: `AddWhizbangBodyOffload()`, which every provider registration calls, reads this section after any code configuration, so a setting here overrides a value set in code. {verified: MessageBodyOffloadOptionsBindingTests.EveryDocumentedKey_BindsAsync, MessageBodyOffloadOptionsBindingTests.UnreadableValues_KeepTheDefaultsAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ProviderName` | `string?` | `null` (offload disabled) | `Whizbang__BodyOffload__ProviderName` | Must match a registered provider name; `Whizbang:Storage:AzureBlob:Offloads`, when set, chooses instead (with a startup warning if this is set too) |
| `SizeThresholdBytes` | `long` | `65536` (64 KB) | `Whizbang__BodyOffload__SizeThresholdBytes` | Body size at/above which offload kicks in |
| `ActiveCleanup` | `bool` | `false` | `Whizbang__BodyOffload__ActiveCleanup` | Delete the body explicitly after the inbox row is acked |
| `CipherName` | `string?` | `null` (bodies stored as serialized) | `Whizbang__BodyOffload__CipherName` | Names the cipher every offloaded body is sealed with; the cipher itself is registered from the `Cipher` subsection below |
| `RequireSealedBodies` | `bool` | `false` | `Whizbang__BodyOffload__RequireSealedBodies` | A receiver refuses a claim with no cipher descriptor (`BodyClaimUnsealed`) without fetching the body. See [Requiring sealed bodies](../../fundamentals/offloads/message-body-store#require-sealed) |
| `PassiveExpiry` | `TimeSpan?` | `30.00:00:00` (30 days) | `Whizbang__BodyOffload__PassiveExpiry` | Age past which the passive sweep deletes blob + ledger row; must exceed DLQ retention |
| `PassiveSweepClaimWindow` | `TimeSpan` | `01:00:00` | `Whizbang__BodyOffload__PassiveSweepClaimWindow` | Minimum interval between passive sweeps service-wide |
| `PassiveSweepBatchSize` | `int` | `500` | `Whizbang__BodyOffload__PassiveSweepBatchSize` | Ledger rows fetched per sweep batch |
| `PassiveSweepMaxBatchesPerCycle` | `int` | `10` | `Whizbang__BodyOffload__PassiveSweepMaxBatchesPerCycle` | Upper bound on batches per maintenance cycle |
| `DownloadTimeout` | `TimeSpan` | `00:01:40` (100s) | `Whizbang__BodyOffload__DownloadTimeout` | Bounded timeout for receive-side body download |
| `KeyWrapBudgetWarningFraction` | `double` | `0.015625` (1/64) | `Whizbang__BodyOffload__KeyWrapBudgetWarningFraction` | Fraction of a key encryption key's wrap limit (2^32 for local keys) one process may use before the `offload-key-budget` health component reads degraded. See [The wrap budget](../../fundamentals/security/cryptography#wrap-budget) |

### Whizbang:BodyOffload:Cipher → the built-in AES-256-GCM cipher

Read whenever `Whizbang:BodyOffload:CipherName` is set and body offload comes from configuration (`Whizbang.Storage.AzureBlob` reads it when the container is built; `AddWhizbangBodyCipherFromConfiguration(configuration)` at registration). A name without a valid key, a retired key with only one of its two settings, two keys under one id, or an unknown seal format fails at startup naming the setting. **Details, key generation, rotation and the operations checklist:** [Message Body Store](../../fundamentals/offloads/message-body-store#cipher-from-settings). {verified: BodyCipherFromConfigurationTests.WithANameAndAKey_RegistersTheAesGcmCipherByName_AndNamesItOnTheOptionsAsync, BodyCipherFromConfigurationTests.WithANameButNoKey_ThrowsAtStartup_NamingTheSettingAsync, AzureBlobOffloadFromConfigurationTests.FromConfiguration_WithACipherInSettings_BindsTheCipherName_AndRegistersTheCipherAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `KeyId` | `string` | required with a cipher name | `Whizbang__BodyOffload__Cipher__KeyId` | Rotation label of the current key encryption key; recorded on every claim, never the key |
| `KeyEncryptionKey` | `string` (base64, 32 bytes) | required with a cipher name | `Whizbang__BodyOffload__Cipher__KeyEncryptionKey` | The current key encryption key; a secret, `openssl rand -base64 32` |
| `PreviousKeyId` | `string?` | `null` | `Whizbang__BodyOffload__Cipher__PreviousKeyId` | During a rotation window, the label being retired; requires `PreviousKeyEncryptionKey` |
| `PreviousKeyEncryptionKey` | `string?` (base64, 32 bytes) | `null` | `Whizbang__BodyOffload__Cipher__PreviousKeyEncryptionKey` | During a rotation window, the key being retired; a secret |
| `RetiredKeys:*:KeyId` | `string` | none | `Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyId` | A retired key's label; any number of retired keys, each with its key below, open what they sealed and never seal. See [The keyring](../../fundamentals/security/cryptography#keyring) |
| `RetiredKeys:*:KeyEncryptionKey` | `string` (base64, 32 bytes) | none | `Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyEncryptionKey` | A retired key encryption key; a secret |
| `SealFormatVersion` | `int?` | unset: format 2, sealed as format 1 in this release by a release-compatibility pin | `Whizbang__BodyOffload__Cipher__SealFormatVersion` | Descriptor format new seals use: `1` opens on every release, `2` authenticates the algorithms and allows re-wrap. An explicit value is never pinned; set `2` once every receiver reads it. See [The descriptor format](../../fundamentals/security/cryptography#descriptor-format) |

### Whizbang:Storage:AzureBlob:Archive → AzureBlobArchiveOptions {#azure-blob-archive}

Setting this section, with an account named for it, moves the archive out of the database: the Postgres driver's
coordinator writes through the Azure Blob object store. **Details:** [Archive Store](../../fundamentals/events/archive-store#the-azure-blob-store).
{verified: AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync, AzureBlobArchiveRegistrationTests.Configuration_AValueThatCannotBeRead_IsRefused_NamingTheKeyAsync, AzureBlobArchiveLocationTests.ConnectionName_ThatLooksLikeAConnectionString_IsRefused_WhenBoundAndWhenBuiltAsync, AzureBlobArchiveLocationTests.LocationMismatch_DefaultsToError_SoAMismatchStopsTheArchiveAsync, AzureBlobArchiveLocationTests.LocationMismatch_BindsEveryHandling_InAnyCaseAsync, AzureBlobArchiveLocationTests.VerifyLocation_IsRefused_NamingTheSettingThatReplacedItAsync}


`VerifyLocation` was removed in favor of `LocationMismatch`: a configuration that still sets it is refused, naming its
replacement ([upgrading](../../fundamentals/events/archive-store#upgrading-from-verify-location)).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `ServiceUri` | `Uri?` | the shared account | `Whizbang__Storage__AzureBlob__Archive__ServiceUri` | Blob service endpoint; authenticates with the registered `TokenCredential`. Set this or `ConnectionString` |
| `ConnectionString` | [`SensitiveString?`](sensitive-settings.md) | the shared account | `Whizbang__Storage__AzureBlob__Archive__ConnectionString` | Storage connection string (Azurite, or an account key from the host's secret store) |
| `ContainerName` | `string` | `whizbang-archive` | `Whizbang__Storage__AzureBlob__Archive__ContainerName` | Container the archive objects are written to; created on the first write |
| `ConnectionName` | `string` | the shared `ConnectionName`, else `default` | `Whizbang__Storage__AzureBlob__Archive__ConnectionName` | Logical name of the storage connection, recorded in the [archive location](../../fundamentals/events/archive-store#archive-locations) and compared without case or surrounding whitespace; refused if it looks like a connection string (contains `;` or `=`) or is only whitespace |
| `LocationMismatch` | `ArchiveLocationMismatchHandling` | `Error` | `Whizbang__Storage__AzureBlob__Archive__LocationMismatch` | What an archive record whose location is not the configured one does: `Error` refuses the operation, `Warning` or `Info` go ahead in the configured location and log at that level, `Ignore` goes ahead without comparing; any case, anything else refused ([location mismatch handling](../../fundamentals/events/archive-store#location-mismatch)) |
| `CompressionLevel` | `int` | `4` | `Whizbang__Storage__AzureBlob__Archive__CompressionLevel` | Brotli quality, 0 to 11 ([why 4](../../fundamentals/events/archive-store#azure-blob-configuration)) |
| `MaxEventsPerChunk` | `int` | `10000` | `Whizbang__Storage__AzureBlob__Archive__MaxEventsPerChunk` | Most events one archive object holds; 1 or more |
| `AccessTier` | `AccessTier?` | `null` (the account's default) | `Whizbang__Storage__AzureBlob__Archive__AccessTier` | Tier every archive object is written at: `Hot`, `Cool` or `Cold`; `Archive` is refused at startup ([why](../../fundamentals/events/archive-store#access-tier)) |
| `DeleteAfter` | `TimeSpan?` | `null` (deletions run at once) | `Whizbang__Storage__AzureBlob__Archive__DeleteAfter` | How long a queued archive object deletion waits before the object is deleted, for storage without soft delete; above zero when set, and at least the database's restore window. Also turns on the daily orphan sweep ([deletion delay](../deployment/restoring-an-environment-with-an-archive#a-deletion-delay)) {verified: AzureBlobArchiveRegistrationTests.Configuration_DeleteAfter_IsOffByDefault_AndBindsATimeSpanAsync} |

### Whizbang:Archive:AzureBlob (read for compatibility)

The earlier package's section, still read with a startup warning naming the new keys; a key set in both takes the new
value. It takes the same keys as [the new section](#azure-blob-archive) (`ServiceUri`, `ConnectionString`,
`ContainerName`, `ConnectionName`, `LocationMismatch`, `CompressionLevel`, `MaxEventsPerChunk`, `AccessTier`,
`DeleteAfter`), with environment variables `Whizbang__Archive__AzureBlob__<Key>`. The earlier call
`AddWhizbangAzureBlobArchive(configuration)` (now `[Obsolete]`) reads it from the configuration it is given.
{verified: AzureBlobStorageConfigurationTests.TheEarlierKeys_StillBind_WithAWarningNamingTheNewKey_AndTheNewKeyWinsAsync}

### Archive and stream lifecycle {#archive-and-stream-lifecycle-options}

Bound by hand and validated when the host starts: a value that is not a boolean, not a policy name, not a time span of
zero or more, or not a whole number of one or more fails the start naming the key
([why](../../fundamentals/events/archive-store#configuration)).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Archive:ReadThrough` | `bool` | `true` | `Whizbang__Archive__ReadThrough` | A read from the start of a stream reads archived events back when the hot store shows a gap ([read-through](../../fundamentals/events/archive-store#read-through)) |
| `Whizbang:StreamLifecycle:Types:<StreamType>:AppendToArchived` | `AppendToArchivedPolicy` | `Refuse`; `AutoRestore` for a saga run stream type (the stream type of a saga's initiated event, see [run streams](../../fundamentals/events/archive-store#run-streams)) | `Whizbang__StreamLifecycle__Types__<StreamType>__AppendToArchived` | What an append to a stream of that type archived whole does: `Refuse`, `AutoRestore` or `NewGeneration` ([the policy](../../fundamentals/events/archive-store#appending-to-an-archived-stream), [new generation](../../fundamentals/events/archive-store#new-generation)) |
| `Whizbang:StreamLifecycle:FinalizeGrace` | `TimeSpan` | `7.00:00:00` | `Whizbang__StreamLifecycle__FinalizeGrace` | How long a sealed stream stays hot before its disposition runs, counted from the later of the seal and the first maintenance cycle that sees it; zero or more ([scheduled disposition](../../fundamentals/events/stream-end-of-life#scheduled-disposition)) |
| `Whizbang:StreamLifecycle:EndedRunGrace` | `TimeSpan` | `7.00:00:00` | `Whizbang__StreamLifecycle__EndedRunGrace` | How long a run stream with no closed claim must have been quiet before its own events may show that it [ended](../../fundamentals/events/archive-store#a-run-that-ended-before-closed-claims); above zero |
| `Whizbang:StreamLifecycle:SweepBatchSize` | `int` | `500` | `Whizbang__StreamLifecycle__SweepBatchSize` | The most sealed streams one maintenance cycle schedules, and the most it disposes of, and the most streams the end-of-life policies act on in one cycle; 1 or more |
| `Whizbang:StreamLifecycle:MaxStreamsInFlight` | `int` | `8` | `Whizbang__StreamLifecycle__MaxStreamsInFlight` | The most streams the end-of-life step has in flight at once; only uploads to object storage overlap, so it never needs more connections; 1 or more, and 1 disposes of one stream at a time ([several streams at once](../../fundamentals/events/stream-end-of-life#several-streams-at-once)) |
| `Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends` | `int` | `3` | `Whizbang__StreamLifecycle__MaxRestoresForWaitingAppends` | The most times a stream is restored for the same waiting appends, refused again each time, before its restore request fails and the appends are held for review; 1 or more ([the restore loop guard](../../fundamentals/events/archive-store#the-restore-loop-guard), [error](../diagnostics/error-reference#restore-loop-held-for-review)) |
| `Whizbang:StreamLifecycle:Enabled` | `bool` | `false` | `Whizbang__StreamLifecycle__Enabled` | Whether the end-of-life policy triggers below are evaluated; the disposition of sealed streams runs either way ([policies](../../fundamentals/events/stream-end-of-life#policies)) |
| `Whizbang:StreamLifecycle:Types:<StreamType>:IdleTtl` | `TimeSpan` | unset | `Whizbang__StreamLifecycle__Types__<StreamType>__IdleTtl` | Acts on an open stream of that type once nothing has been appended for this long, counted from the end of the hour of its newest append; above zero ([policies](../../fundamentals/events/stream-end-of-life#policies)) |
| `Whizbang:StreamLifecycle:Types:<StreamType>:MaxAge` | `TimeSpan` | unset | `Whizbang__StreamLifecycle__Types__<StreamType>__MaxAge` | Acts on an open stream of that type once its first append is this old; above zero |
| `Whizbang:StreamLifecycle:Types:<StreamType>:KeepTailVersions` | `long` | unset | `Whizbang__StreamLifecycle__Types__<StreamType>__KeepTailVersions` | Keeps at most this many of a stream's newest versions hot; the prefix before them goes by the type's `Action`; 1 or more |
| `Whizbang:StreamLifecycle:Types:<StreamType>:TenantByteCap` | `long` | unset | `Whizbang__StreamLifecycle__Types__<StreamType>__TenantByteCap` | The most bytes (`approx_bytes`) the open streams of that type may hold per tenant; beyond it the least recently appended streams are acted on; 1 or more |
| `Whizbang:StreamLifecycle:Types:<StreamType>:Action` | `StreamLifecycleAction` | `Archive` | `Whizbang__StreamLifecycle__Types__<StreamType>__Action` | What happens to a stream of that type at its end of life, by a trigger or once a sealed stream's grace has passed: `Archive`, `Compact`, `Purge` or `CloseBooks` ([closing the books](../../fundamentals/events/closing-the-books#by-policy), which needs an `IBookClosingHandler` registered) |
| `Whizbang:Perspectives:ArchivedStreamRows:<Perspective>` | `ArchivedStreamRowPolicy` | the perspective's `[ArchivedStreamRows]`, else `Keep` | `Whizbang__Perspectives__ArchivedStreamRows__<Perspective>` | What a whole-stream archive does to the perspective's rows: `Keep`, `Drop` or `Archive`. `<Perspective>` is the perspective's CLR type name, a nested type written `Outer+Inner` ([perspective rows](../../fundamentals/events/archive-store#perspective-rows)) |

## Code-Configured Options: The Binding Recipe

Every other options class on this page is configured in code — typically an `Action<TOptions>` lambda on its registration call, or `services.Configure<TOptions>(...)`. The library never reads configuration for them, which keeps `Whizbang.Core` zero-reflection. To make any of them environment-tunable in **your** service, bind them yourself. Two flavors:

```csharp{
title: "Bind a code-configured options class from configuration"
description: "Two flavors for making any Whizbang options class environment-tunable: reflection binding for non-AOT services, manual key binding matching the library's AOT-safe convention."
framework: "NET10"
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["configuration", "options", "binding", "aot"]
unverified: "consumer-side wiring recipe - no single library test exercises it"
}
// Flavor 1 - reflection binding (fine when your service is not NativeAOT):
builder.Services.Configure<StreamIntegrityOptions>(
  builder.Configuration.GetSection("Whizbang:StreamIntegrity"));

// Flavor 2 - manual key binding (AOT-safe, mirrors the library's own convention):
var section = builder.Configuration.GetSection("Whizbang:StreamIntegrity");
builder.Services.Configure<StreamIntegrityOptions>(options => {
  if (int.TryParse(section["AuditIntervalMinutes"], out var minutes)) {
    options.AuditIntervalMinutes = minutes;
  }
  if (Enum.TryParse<IntegrityRepairMode>(section["RepairMode"], ignoreCase: true, out var mode)) {
    options.RepairMode = mode;
  }
  // ...one guard per key you want to expose
});
```

**Recommended section naming:** use `Whizbang:<Area>` (for example `Whizbang:StreamIntegrity`, `Whizbang:Workers:Claim`, `Whizbang:Workers:PinnedPool`) so environment variables follow the same `Whizbang__<Area>__<Key>` shape as the automatically-bound sections. The env-var examples in the sections below assume this convention — **they only work once the section is bound**.

**Framework-bound sections (no service code needed):** the worker pipeline binds `Whizbang:DeadLetterRecovery`, `Whizbang:Workers:TransportDeadLetterDrain`, `Whizbang:Workers:Claim`, and `Whizbang:Housekeeping` itself — setting those env vars just works. The binding is compile-time (configuration binder source generator), so it costs no reflection. Every other section still needs the service to bind it; the lesson behind this feature was a production kill switch (`Whizbang__DeadLetterRecovery__Enabled=false`) that sat on pods for weeks binding to nothing while the worker ran on code defaults.

> **Operational tip:** keep a service's bound sections documented next to its `Program.cs`. When someone later finds `Whizbang__X__Y` in a deployment manifest, the first question is always "does anything bind `Whizbang:X`?" — and for code-configured options the answer is "only if this service does".

## Core Behavior and Startup

### WhizbangCoreOptions

Entry point to subsystem configuration. **Configure:** `AddWhizbang(options => …)`; the run-time keys also bind from `Whizbang:Core`, over the lambda. The same keys bind the `IOptions<WhizbangCoreOptions>` view that the EF Core lens queries and work coordinator read. **Details:** [WhizbangCoreOptions](whizbang-options#properties).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ShutdownDeregistrationTimeout` | `TimeSpan` | `00:00:15` | `Whizbang__Core__ShutdownDeregistrationTimeout` | How long shutdown waits to deregister the instance |
| `EnableTagProcessing` | `bool` | `true` | `Whizbang__Core__EnableTagProcessing` | Master switch for message tag hooks |
| `TagProcessingMode` | `TagProcessingMode` | `AfterReceptorCompletion` | `Whizbang__Core__TagProcessingMode` | When tag hooks run |
| `DefaultQueryScope` | `QueryScope` | `Tenant` | `Whizbang__Core__DefaultQueryScope` | Default scope filtering for `ILensQuery<TModel>.DefaultScope` |
| `EmptyStreamIdPolicy` | `EmptyStreamIdPolicy` | `Reject` | `Whizbang__Core__EmptyStreamIdPolicy` | Handling of `Guid.Empty` stream ids (see [Empty Stream ID Policy](empty-stream-id-policy)) |
| `MaxMessagePayloadBytes` | `long?` | `5242880` (5 MiB) | `Whizbang__Core__MaxMessagePayloadBytes` | Default per-message payload limit; `0` turns the default limit off |
| `MessagePayloadWarningRatio` | `double` | `0.8` | `Whizbang__Core__MessagePayloadWarningRatio` | Fraction of the limit at which a payload is logged as approaching it |
| `SequenceIntegrity` | `SequenceIntegrity` | `Bounded` | `Whizbang__Core__SequenceIntegrity` | Whether the outbox holds an event for its commit-order stamp when neither its type nor its dispatch says: `None`, `Bounded` or `UntilStamped` (see [Sequence Integrity](../../fundamentals/messaging/sequence-integrity#the-configured-default)) |
| `SequenceHoldTime` | `TimeSpan` | `00:00:01` | `Whizbang__Core__SequenceHoldTime` | The longest a `Bounded` event is held for its stamp when nothing more specific names a hold time |
| `SequenceHoldWarningAge` | `TimeSpan` | `00:01:00` | `Whizbang__Core__SequenceHoldWarningAge` | Age past which the oldest event an instance holds for its stamp is logged as a warning ([held-age metric](../../fundamentals/messaging/sequence-integrity#watching-held-messages)) |
| `SequenceHoldSampleInterval` | `TimeSpan` | `00:00:15` | `Whizbang__Core__SequenceHoldSampleInterval` | How often each instance measures that age; zero or less turns the measurement off |
| `SequenceGapWait` | `TimeSpan` | `00:00:30` | `Whizbang__Core__SequenceGapWait` | The longest a received `UntilStamped` event waits for its missing predecessor when its type names no gap wait; zero or less turns the wait off ([ordered delivery](../../fundamentals/messaging/sequence-integrity#ordered-delivery)) |
| `ShowBanner` | `bool` | `true` | `Whizbang__ShowBanner` | Print the ASCII banner on startup (the key is `Whizbang:ShowBanner`, see [Service Name and Banner](#service-name-and-banner)) |
| `AutoRegisterAspNetHosting` | `bool` | `true` | — *code-only* | Fold in `AddWhizbangAspNet()` automatically when the Hosting.AspNet assembly is loaded; decided while services are registered, before configuration can be read |
| `AutoRegisterStorageProviders` | `bool` | `true` | — *code-only* | Run every loaded storage provider package's registration (such as `Whizbang.Storage.AzureBlob`), each feature activating from its configuration; `false` keeps the package loaded but inactive. Decided while services are registered ([opting out](../../fundamentals/storage/azure-blob#opting-out)) |
| `ValidateRegistrations` | `bool` | `true` | — *code-only* | Check required registrations at startup; decided at registration |
| `ImmediateDetachedChainWarningThreshold` | `int` | `10` | — *code-only* | Not read by the framework today |

Sub-option bags on this class: `Tags` ([TagOptions](#tagoptions), bound from `Whizbang:Tags`), `Tracing` ([TracingOptions](#whizbangtracing--tracingoptions), bound from `Whizbang:Tracing`), `Services` ([ServiceRegistrationOptions](#serviceregistrationoptions), code-only). None of them binds under `Whizbang:Core`.

### WhizbangOptions

Runtime guid-tracking and guardrail behavior. **Configure:** bound automatically from `Whizbang` — no registration call needed. `services.Configure<WhizbangOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `DisableGuidTracking` | `bool` | `false` | `Whizbang__DisableGuidTracking` | Bypass `GuidOrderingValidator.ValidateForTimeOrdering` project-wide; does not turn off the entry point [time-ordering checks](../../fundamentals/identity/whizbang-ids#time-ordering-checks) |
| `GuidOrderingViolationSeverity` | `GuidOrderingSeverity` | `Error` | `Whizbang__GuidOrderingViolationSeverity` | What happens to an event or message id that is not UUIDv7: `Error` refuses it with `GuidOrderingException`; `Warning` or `Info` logs it once and counts it; `None` accepts it silently. `Guid.Empty` is refused at every severity ([time-ordering checks](../../fundamentals/identity/whizbang-ids#time-ordering-severity)) |
| `StreamIdOrderingViolationSeverity` | `GuidOrderingSeverity` | `Warning` | `Whizbang__StreamIdOrderingViolationSeverity` | What happens to a stream id that is not UUIDv7. A stream id's version affects only index locality, so by default it is reported: logged once and counted. `Error` refuses it with `GuidOrderingException`; `Info` logs at information; `None` accepts it silently ([stream id versions](../../fundamentals/identity/whizbang-ids#stream-id-versions)) |
| `ShowBanner` | `bool` | `true` | — *obsolete* | Read by nothing; the banner follows `Whizbang:ShowBanner` through `WhizbangCoreOptions.ShowBanner` |
| `AutoGenerateStreamIds` | `bool` | `true` | `Whizbang__AutoGenerateStreamIds` | Auto-generate a StreamId for `IHasStreamId` events with `Guid.Empty` |
| `Guardrails` | `WhizbangGuardrailsOptions` | `new()` | `Whizbang__Guardrails` | Receptor double-fire tracking (below) |

### WhizbangGuardrailsOptions

Guardrails for the "exactly once per receptor per message" contract. **Configure:** via `WhizbangOptions.Guardrails`. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ReceptorInvocationTracking` | `ReceptorInvocationTracking` | `TrackAndEnforce` | `Whizbang__Guardrails__ReceptorInvocationTracking` | Whether invocations are recorded and duplicates blocked |
| `OnDoubleFire` | `DoubleFireBehavior` | `Warn` | `Whizbang__Guardrails__OnDoubleFire` | On duplicate under enforcement: log + skip, or throw |
| `HeldWritesWarningThreshold` | `TimeSpan` | `00:00:05` | `Whizbang__Guardrails__HeldWritesWarningThreshold` | How long a receptor handling may hold its outbox writes before a warning is logged at release; zero or less turns the warning off ([command refusal](../../fundamentals/receptors/command-refusal#long-work-holds-its-writes)) |
| `PersistInvocations` | `InvocationPersistence` | `Envelope` | `Whizbang__Guardrails__PersistInvocations` | Where records persist (`Envelope` = zero DB writes) |
| `EnableChaosHooks` | `bool` | `false` | `Whizbang__Guardrails__EnableChaosHooks` | Framework workers call `IChaosInjector` at named checkpoints |

### ServiceRegistrationOptions

**Configure:** `AddWhizbang(options => options.Services…)`. Code-only: the generated registrations read it while services are being registered, before configuration can be read, so a key could never take effect. **Details:** [ServiceRegistrationOptions](service-registration-options#properties).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `IncludeSelfRegistration` | `bool` | `true` | — *code-only* | Register concrete types as themselves in addition to their interfaces |

### SchemaInitializationOptions

How the schema initializer runs at startup. **Configure:** bound automatically from `Whizbang:SchemaInitialization` — no registration call needed. `services.Configure<SchemaInitializationOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Database Readiness](../workers/database-readiness#who-marks-the-gate-ready), [Turnkey Initialization](../../data/turnkey-initialization#how-it-works).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `NonBlockingSchemaInit` | `bool` | `true` | `Whizbang__SchemaInitialization__NonBlockingSchemaInit` | Initialize in the background; liveness answers while the ready gate stays closed (fail-closed) |
| `MigrationTimeout` | `TimeSpan?` | `null` (none) | `Whizbang__SchemaInitialization__MigrationTimeout` | Hard ceiling per initialization attempt (non-blocking mode only) |
| `InitRetryDelay` | `TimeSpan` | `00:00:30` | `Whizbang__SchemaInitialization__InitRetryDelay` | The bound of the first wait between init attempts after a failure; never gives up. Each wait is a full-jitter draw under a bound that doubles from this to `InitRetryMaxDelay`, at least the [refusal floor](#databaseavailabilityoptions) after a refused connection. `00:00:00` retries at once. Not negative |
| `InitRetryMaxDelay` | `TimeSpan` | `00:05:00` | `Whizbang__SchemaInitialization__InitRetryMaxDelay` | The largest bound a run of failed init attempts reaches (#2915). At least `InitRetryDelay`; a value below it fails host start naming the key. See [retries after a failure](../../data/turnkey-initialization#retries-after-a-failure) |
| `DispatchMaxWait` | `TimeSpan` | `00:05:00` | `Whizbang__SchemaInitialization__DispatchMaxWait` | How long a dispatch made before the migration completes waits for it, then fails with `WhizbangNotReadyException`; `00:00:00` refuses at once, `Timeout.InfiniteTimeSpan` waits without a limit. See [Dispatch waits for the migration](../workers/database-readiness#dispatch-waits-for-the-migration) |

### EventStoreMetadataOptions {#event-store-metadata-options}

What an event row stores as its metadata, and what happens to the full form. **Configure:** bound automatically from `Whizbang:EventStore:Metadata`, with no registration call needed, and validated when the host starts. The write paths are SQL, so the maintenance worker publishes these to `wh_settings` on every tick, ahead of its idle gate. **Details:** [Stored metadata](../../data/event-store#stored-metadata).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `WriteForm` | `EventStoreMetadataWriteForm` | `Linked` | `Whizbang__EventStore__Metadata__WriteForm` | `Linked`: the row keeps the slim form and the route id, and the full form is staged and distilled into routes and traces. `Slim`: the slim row only. `Full`: every hop in the row, nothing staged. Publishes `metadata_write_form`, both directions {verified: EventStoreMetadataSettingsTests.EachWriteForm_IsPublishedByNameAsync, ProcessWideOptionsBindingTests.EventStoreMetadata_Unconfigured_IsLinkedWithNothingKeptFullAsync} |
| `FullFor` | `List<string>` | empty | `Whizbang__EventStore__Metadata__FullFor__0` | Type names and namespaces whose rows keep their full metadata whatever the write form; joined with the types marked `[StoredMetadata(StoredMetadataForm.Full)]`. An entry is trimmed and cut at its first comma. Publishes `metadata_full_for`, both directions {verified: EventStoreMetadataSettingsTests.FullFor_JoinsConfigurationAndAttributes_SortedOnce_AndCutAtTheCommaAsync, StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync} |
| `StagingDays` | `int?` | unset (database: `2`) | `Whizbang__EventStore__Metadata__StagingDays` | Days a staged full form is kept when maintenance has not distilled it; it only has to outlast maintenance catching up. Negative is rejected at startup. Publishes `metadata_staging_days` when set {verified: EventStoreMetadataSettingsTests.StagingDays_WhenSet_IsPublishedAsAnIntegerAsync, EventStoreMetadataSettingsTests.Validate_ANegativeStagingWindow_IsRejectedByNameAsync} |
| `ConvertHistory` | `bool` | `true` | `Whizbang__EventStore__Metadata__ConvertHistory` | Maintenance converts rows written with full metadata before slim stored metadata to the slim form plus their route id, once, in bounded batches; nothing under `Full` or debug mode, never a type kept full. Publishes `metadata_convert_history`, both directions. See [History conversion](../../data/event-store#history-conversion) {verified: EventStoreMetadataSettingsTests.ConvertHistory_IsPublishedEveryTime_InBothDirectionsAsync, ProcessWideOptionsBindingTests.EventStoreMetadata_BindsFromItsSectionAsync} |

### RetiredEventTypesOptions {#retired-event-types-options}

The event types the application deleted and retired (#2329): their stored events are purged from every stream, no
integrity digest counts them on either side of a service pair, and the receive boundary turns them away. **Configure:**
bound automatically from `Whizbang:EventStore:RetiredTypes`, with no registration call needed, and validated when the
host starts: a blank name or a batch limit below one stops the host. A name this service still declares as an event
type is not retired here; the purge skips it and warns every maintenance cycle. **Details:**
[Retired event types](../../fundamentals/events/retired-event-types).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Names` | `List<string>` | empty | `Whizbang__EventStore__RetiredTypes__Names__0` | The retired event types, by name, with or without the assembly. Declare a retirement in every service that stores the type: it is part of the type's rule hash {verified: ProcessWideOptionsBindingTests.RetiredEventTypes_BindFromTheirSection_AndValidateAtStartupAsync, RetiredEventTypePurgeStepTests.Purge_SkipsANameThisServiceStillDeclares_CountsIt_AndWarnsEveryCycleAsync} |
| `BatchStreams` | `int` | `500` | `Whizbang__EventStore__RetiredTypes__BatchStreams` | The most streams one purge batch takes, each batch one transaction. At least 1 {verified: RetiredEventTypesOptionsTests.Defaults_RetireNothing_InBatchesOfFiveHundredStreams_TenBatchesACycleAsync, RetiredEventTypePurgeStepTests.Purge_RunsBatchesWithinTheCycleBudget_AndTheNextCycleTakesTheRestAsync} |
| `MaxBatchesPerCycle` | `int` | `10` | `Whizbang__EventStore__RetiredTypes__MaxBatchesPerCycle` | The most purge batches one maintenance cycle runs. At least 1 {verified: RetiredEventTypesOptionsTests.Validate_ABlankName_OrABatchLimitBelowOne_FailsAsync, RetiredEventTypePurgeStepTests.Purge_RunsBatchesWithinTheCycleBudget_AndTheNextCycleTakesTheRestAsync} |

### EphemeralOptions

Startup reconciliation of ephemeral-event settings drift. **Configure:** bound automatically from `Whizbang:Ephemeral` — no registration call needed. `services.Configure<EphemeralOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `ReconcileHistoricalOnStartup` | `bool` | `false` | `Whizbang__Ephemeral__ReconcileHistoricalOnStartup` | Act on settings drift (reclassify, stamp, offload) instead of detect/report only |
| `RewindGraceSeconds` | `int?` | unset (database: `300`) | `Whizbang__Ephemeral__RewindGraceSeconds` | Seconds a consumed ephemeral body is kept for an out-of-order rewind before the sweep deletes it. Publishes `ephemeral_rewind_grace_seconds` ([database-side settings](#database-side-settings)) |
| `PointerPrune.Enabled` | `bool?` | unset (database: `false`) | `Whizbang__Ephemeral__PointerPrune__Enabled` | Turn on the prune of ancient ephemeral pointers. Publishes `ephemeral_deep_maintenance_enabled` |
| `PointerPrune.RetentionDays` | `int?` | unset (database: `90`) | `Whizbang__Ephemeral__PointerPrune__RetentionDays` | Days a reaped pointer is kept before it may be pruned; never shorter than the deduplication window. Publishes `ephemeral_pointer_retention_days` |
| `PointerPrune.IntervalDays` | `int?` | unset (database: `30`) | `Whizbang__Ephemeral__PointerPrune__IntervalDays` | Days between prunes. Publishes `ephemeral_pointer_prune_interval_days` |
| `PointerPrune.BatchSize` | `int?` | unset (database: `1000`) | `Whizbang__Ephemeral__PointerPrune__BatchSize` | Pointers one [call of the prune](../../fundamentals/events/ephemeral-events#a-drain-is-many-short-calls) reads at most, 1 or greater (checked at startup). Sets how long a call holds its connection. Publishes `ephemeral_pointer_prune_batch_size` |
| `PointerPrune.CycleBudget` | `TimeSpan` | `00:01:00` | `Whizbang__Ephemeral__PointerPrune__CycleBudget` | How long one maintenance cycle goes on calling the prune while a drain has more to read; above zero and at most one day (checked at startup). Not stored in the database |
| `ReapScanBatchSize` | `int?` | unset (database: `10000`) | `Whizbang__Ephemeral__ReapScanBatchSize` | The most ephemeral pointers each reap scan reads in one call, from a cursor of its own. At least 1 when set. Publishes `ephemeral_reap_scan_batch_size`. See [the reap scans read in batches](../../fundamentals/events/ephemeral-events#the-reap-scans-read-in-batches) |
| `SystemEvents.Ttl` | `TimeSpan` | `14.00:00:00` | `Whizbang__Ephemeral__SystemEvents__Ttl` | How long the framework's rewind and rebuild events are kept after they are written: the TTL stamped on a new one and the per-type reaper grace that ages out reclassified history. Must be greater than zero and fit in whole seconds of an int; rejected at host start otherwise. The default was `30.00:00:00` before #2585. See [Framework system events](../../fundamentals/events/ephemeral-events#framework-system-events) {verified: SystemEventRetentionTests.SystemEventsTtl_BindsFromConfigurationAsync, SystemEventRetentionTests.Validator_RejectsATtlBeyondWholeSecondsInAnInt_AndAcceptsOneSecondAsync} |
| `BlockerReport.Enabled` | `bool` | `true` | `Whizbang__Ephemeral__BlockerReport__Enabled` | Record, log and gauge which durable event types keep each ephemeral type's history Sourced. Off: nothing recorded, logged or gauged. See [What holds ephemeral history back](../../fundamentals/events/ephemeral-events#what-holds-ephemeral-history-back) {verified: EphemeralBlockerOptionsTests.BlockerReport_AndReleaseBlockers_BindFromConfigurationAsync, EphemeralBlockerReportSqlTests.Report_Off_RecordsNothing_LogsNothing_AndTheReclassifyIsUnchangedAsync} |
| `ReleaseBlockers` | `Dictionary<string, List<string>>` | empty | `Whizbang__Ephemeral__ReleaseBlockers__<EphemeralType>__0` | Per ephemeral type, the durable types to reclassify with it in its own streams only. Empty: no durable event changes. See [Releasing a blocking type](../../fundamentals/events/ephemeral-events#releasing-a-blocking-type) {verified: EphemeralBlockerOptionsTests.BlockerReport_AndReleaseBlockers_BindFromConfigurationAsync, EphemeralBlockerReportSqlTests.NoRelease_NoDurableEventChangesAsync} |

### SupersedingOptions {#superseding-options}

Superseding (latest-wins) event types. **Configure:** bound automatically from `Whizbang:Superseding`, with no registration call needed. **Details:** [History stored before the declaration](../../fundamentals/events/superseding-events#history-stored-before-the-declaration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `ReconcileHistory` | `bool` | `true` | `Whizbang__Superseding__ReconcileHistory` | Maintenance stamps the flag and key on the events a superseding type stored before its declaration and queues the superseded ones for the reaper, which applies their type's layout only past its gates. `false` keeps that history as stored {verified: ProcessWideOptionsBindingTests.Superseding_Unconfigured_ReconcilesHistory_AndTheKeyTurnsItOffAsync, SupersedingHistoryReconcileSqlTests.Step_WithTheSettingOff_TouchesNothingAsync} |

### SupersedingLayoutOptions {#superseding-layout-options}

What happens to the older copy of a superseding event, per event type (#2435). **Configure:** bound automatically from
`Whizbang:EventStore:Superseding`, with no registration call needed, and validated when the host starts: a layout this
release does not build, or two entries that name one type, stops the host
([a superseding layout that is not built](../diagnostics/error-reference#superseding-layout-not-built)). An entry wins
over what the type's `[Superseding]` attribute declares, so a layout changes without a build. **Details:**
[Layouts](../../fundamentals/events/superseding-events#layouts) and
[marker replay](../../fundamentals/events/body-locator#marker-replay).

`<Type>` is the event type's full name, with or without its assembly (`MyApp.Documents.DocumentEmbeddingUpdated`; a
nested type as `MyApp.Outer+Nested`). An entry that names no superseding event type of the service does nothing there
and is logged at Warning in the [startup report](../../fundamentals/events/superseding-events#startup-report).

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|--------------------|---------|
| `Whizbang:EventStore:Superseding:Types:<Type>:Layout` | `SupersedeLayout?` | unset (the attribute's layout, else `Default`) | `Whizbang__EventStore__Superseding__Types__<Type>__Layout` | The type's layout. `EnvelopeOnly`: an older copy keeps its envelope and gives up its body. `RemoveOlder`: an older copy is removed, row and body. `Default`: every copy is kept whole in this release, whatever the attribute says, and **no space is saved**. `Archive`, `Layered` and `ReplaceInPlace` are not in this release and stop the host. Reaches the reaper one maintenance cycle after the start {verified: ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync, SupersedeLayoutsTests.Resolve_ConfigurationWinsOverTheAttribute_WhichWinsOverTheDefaultAsync} |
| `Whizbang:EventStore:Superseding:Types:<Type>:MarkerReplay` | `MarkerReplay?` | unset (`Deliver`) | `Whizbang__EventStore__Superseding__Types__<Type>__MarkerReplay` | What a read does with a converted copy (a marker) stored as this type. `Deliver`: it is read as the newest copy of its key, at its own position, with `MessageEnvelope<T>.BodyMarker` set. `Skip`: every read passes over it, as if the copy had been removed {verified: SupersededMarkerReadTests.TheDrainFetch_ReadsAMarkerAsTheNewerBody_WithTheMarkerContext_AndPassesOverOneItsTypeSkipsAsync} |

```json{
title: "Superseding layouts per event type"
description: "One type keeps the envelopes of its older copies and delivers them as markers; another keeps the behavior of earlier releases and removes its older copies."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["superseding", "layouts", "configuration", "event-store"]
tests: ["ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync"]
}
{
  "Whizbang": {
    "EventStore": {
      "Superseding": {
        "Types": {
          "MyApp.Documents.DocumentEmbeddingUpdated": {
            "Layout": "EnvelopeOnly",
            "MarkerReplay": "Deliver"
          },
          "MyApp.Security.PermissionSetReplaced": {
            "Layout": "RemoveOlder"
          }
        }
      }
    }
  }
}
```

### WhizbangLifecycleOptions

Coordinated lifecycle state machine and run-control path tunables. **Configure:** the run-control registration lambda, then bound from `Whizbang:Lifecycle` over it. **Details:** [Managed Resource Run Control](../../resilience/managed-resource-run-control).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `TransitionAckTimeout` | `TimeSpan` | `00:00:30` | `Whizbang__Lifecycle__TransitionAckTimeout` | Per-resource acknowledgement budget per coordinated transition; exceeding faults the system |
| `FaultRecordWindow` | `TimeSpan` | `00:00:05` | `Whizbang__Lifecycle__FaultRecordWindow` | How long the system stays Faulted (record/report) before Halted |
| `HeldWorkTimeout` | `TimeSpan` | `00:00:20` | `Whizbang__Lifecycle__HeldWorkTimeout` | How long the [run-control path](../../resilience/managed-resource-run-control#held-work-timeout) waits for the work in hand to finish on a stand-down, a pause or a stop before it releases what is still held and confirms the halt; work still in hand after it keeps its leases, which lapse to a peer. The default leaves a host's default 30-second shutdown budget time to stop its workers and deregister |

### DetachedStageOptions {#detached-stages}

How detached lifecycle stages end when the host stops. **Configure:** bound automatically from `Whizbang:DetachedStages`
by every registration (`TryAddWhizbangDefaults`); `services.Configure<DetachedStageOptions>(…)` also applies.
**Details:** [Lifecycle Stages](../../fundamentals/lifecycle/lifecycle-stages#detached-stages-at-host-stop).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ShutdownGracePeriod` | `TimeSpan` | `00:00:10` | `Whizbang__DetachedStages__ShutdownGracePeriod` | How long a stopping host lets the detached stages still running finish before it cancels them. A stage still running when it ends is canceled and logged with its stage and message. Keep it below `HostOptions.ShutdownTimeout` (30 seconds by default), which bounds the whole stop. Zero, or a negative value, cancels them as the stop begins {verified: TrackedDetachedStageHostStopTests.WithNoGraceConfigured_TheDefaultIsTenSecondsAsync, TrackedDetachedStageHostStopTests.AStageThatOutlastsTheGrace_IsCanceledAndLoggedAsync} |

### StandbyWatcherOptions

Cadences for the rolling-upgrade standby handshake. **Configure:** bound automatically from `Whizbang:StandbyWatcher`; `services.Configure<StandbyWatcherOptions>(…)` also applies, and a `StandbyWatcherOptions` instance the host registers itself is kept as is. **Details:** [Rolling Upgrades](../startup/rolling-upgrades#the-standby-handshake).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `PollInterval` | `TimeSpan` | `00:00:05` | `Whizbang__StandbyWatcher__PollInterval` | How often the watcher checks for an active standby request |
| `ObsolescenceInterval` | `TimeSpan` | `00:01:00` | `Whizbang__StandbyWatcher__ObsolescenceInterval` | How often a serving instance re-assesses its verdict against the ledger |

### WhizbangHealthOptions

Maps managed-resource states to health per component. **Configure:** the health registration lambda, then bound from `Whizbang:Health` over it. A policy is named, `Lenient` or `Strict` (case-insensitive); any other name fails when the options first resolve. **Details:** [Managed Resource Health](../../resilience/managed-resource-health).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Default` | `HealthPolicy` | `Lenient` | `Whizbang__Health__Default` | Policy applied to any component without an explicit override |
| `SourceTimeout` | `TimeSpan` | `00:00:02` | `Whizbang__Health__SourceTimeout` | How long one health source may take before the probe reports it as not answering; the source's token is canceled then |
| `FaultAfter` | `TimeSpan` | `00:00:30` | `Whizbang__Health__FaultAfter` | How long an observed dependency failure (no answer, a throw, a failed connectivity probe) reads Degraded before it reads Faulted; one success resets it. `00:00:00` faults at once; negative is rejected. See [the fault window](../../resilience/managed-resource-health#the-fault-window) |
| `Components:<name>` | `HealthPolicy` | — | `Whizbang__Health__Components__<name>` | Per-component override; adds to (or replaces) the entries code set |

### SignalBusOptions

Hosted signal bus wire-route self-test and doorbell liveness. **Configure:** bound automatically from `Whizbang:SignalBus` — no registration call needed. `services.Configure<SignalBusOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `ProbeTimeoutMilliseconds` | `int` | `5000` | `Whizbang__SignalBus__ProbeTimeoutMilliseconds` | Max time for a transport's loopback probe before the wire route is marked failed |
| `ReProbeIntervalMilliseconds` | `int` | `300000` (5m) | `Whizbang__SignalBus__ReProbeIntervalMilliseconds` | Runtime re-probe cadence |
| `MissedDoorbellThreshold` | `int` | `3` | `Whizbang__SignalBus__MissedDoorbellThreshold` | Consecutive poll-discovered work batches with no doorbell before the bus reports Degraded |
| `FirstProbeTimeoutMilliseconds` | `int?` | `null` (uses `ProbeTimeoutMilliseconds`) | `Whizbang__SignalBus__FirstProbeTimeoutMilliseconds` | Grace period for the first probe after startup, when many services starting against one database can make the first round trip slow |
| `FailedProbeRetryDelaysMilliseconds` | `int[]?` | `null` (5000, 15000, 30000, 60000) | `Whizbang__SignalBus__FailedProbeRetryDelaysMilliseconds__0`, `__1`, … | Delays before each retry after a failed probe, before falling back to `ReProbeIntervalMilliseconds`. A transient failure clears in seconds instead of holding the bus Degraded for the whole re-probe interval; every failed probe is still logged. An empty array disables the backoff |

## Observability and Diagnostics

### UnobservedExceptionDiagnosticsOptions

**Configure:** bound automatically from `Whizbang:UnobservedExceptionDiagnostics` — no registration call needed. `services.Configure<UnobservedExceptionDiagnosticsOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `EnableFirstChanceExceptionLogging` | `bool` | `false` | `Whizbang__UnobservedExceptionDiagnostics__EnableFirstChanceExceptionLogging` | Log `AppDomain.FirstChanceException` at Debug (high volume; short diagnostic deploys only) |
| `FirstChanceExceptionTypeAllowList` | `IReadOnlyList<string>?` | `null` (all non-OCE) | `Whizbang__UnobservedExceptionDiagnostics__FirstChanceExceptionTypeAllowList` | Allow-list of exception type full names to log |

**What it logs.** A task that failed and whose exception nobody observed is logged at Error when the runtime reports it,
through the host's own logger. In a process with several hosts, every live host logs every such exception, because the
runtime reports them for the whole process and does not say which host started the task. Disposing one host ends only its
own logging. Both options above are each host's own settings.

**One listener per host.** The worker pipeline registers this diagnostic, and it is then the host's only listener for
unobserved tasks. A host without the worker pipeline logs them through its
[exit path](../startup/instance-exits#a-crash-on-any-thread) instead. The entry has EventId 2, `UnobservedTaskException`,
from either.
{verified: UnobservedTaskReportedOnceTests.AHostWithBothListeners_SaysAnUnobservedTaskOnceAsync, UnobservedTaskReportedOnceTests.AHostWithOnlyTheDiagnostics_SaysAnUnobservedTaskOnceAsync, UnobservedTaskReportedOnceTests.AHostWithOnlyTheExitPath_SaysAnUnobservedTaskOnceAsync, UnobservedExceptionDiagnosticsTests.UnobservedTaskException_WithTwoLiveHosts_IsLoggedByEachOnceAsync, UnobservedExceptionDiagnosticsTests.Dispose_OfTheFirstHost_LeavesTheOthersLoggingAsync, UnobservedExceptionDiagnosticsTests.FirstChanceException_IsLoggedByTheHostThatEnabledIt_WhicheverStartedFirstAsync}

### DebuggerAwareClockOptions

**Configure:** bound automatically from `Whizbang:DebuggerAwareClock`; `services.Configure<DebuggerAwareClockOptions>(…)` also applies. The `IDebuggerAwareClock` that `AddWhizbang` registers reads it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Mode` | `DebuggerDetectionMode` | `Auto` | `Whizbang__DebuggerAwareClock__Mode` | Detection mode for identifying paused states |
| `SamplingInterval` | `TimeSpan` | `00:00:00.100` | `Whizbang__DebuggerAwareClock__SamplingInterval` | CPU sampling interval for `CpuTimeSampling` mode |
| `FrozenThreshold` | `double` | `10.0` | `Whizbang__DebuggerAwareClock__FrozenThreshold` | Wall/CPU time ratio above which execution counts as frozen |
| `CpuTimeSource` | `Func<TimeSpan>?` | `null` | — *code-only* | Test seam for the CPU clock |

### BacklogAgeOptions

The backlog-age duty: how old the oldest waiting message on each broker entity is, as a gauge and a health signal. Depth alone cannot tell a backlog that is draining from one that is stuck; age can. **Configure:** bound automatically from `Whizbang:BacklogAge` — no registration call needed. The duty is registered unconditionally and stays inert until a transport supplies a backlog peek.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__BacklogAge__Enabled` | Run the duty; disabled means no peeks, no gauges, no health signal |
| `Interval` | `TimeSpan` | `00:01:00` | `Whizbang__BacklogAge__Interval` | Peek cadence; one management operation per entity per tick |
| `AgeThreshold` | `TimeSpan` | `00:15:00` | `Whizbang__BacklogAge__AgeThreshold` | Age of an entity's oldest waiting message at which health degrades. Deliberately far above a normal burst drain, so it means "not draining", not "busy" |

### TableStatisticsOptions {#tablestatisticsoptions}

How often the [`Whizbang.TableStatistics` meter](../observability/metrics#table-statistics) is refreshed, how many tables it reports by name, how the event store is sampled by event type, and how what cleanup has left to do is read. Every `wh_` table in the service's schema is reported, perspective tables included, so the cap is what keeps the number of series from growing with the schema. **Configure:** bound automatically from `Whizbang:TableStatistics` by the PostgreSQL driver registration (EF Core or Dapper); no other call is needed. **Details:** [Table statistics cardinality](../observability/metrics#table-statistics-cardinality).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `CollectionInterval` | `TimeSpan` | `00:05:00` | `Whizbang__TableStatistics__CollectionInterval` | How often each instance reads the tables' sizes, rows, bloat, unused indexes and queue depths into the gauges. Each reading is one catalog statement for every table, so it costs the same whatever the tables hold. Greater than zero. See [How the values are refreshed](../observability/metrics#table-statistics-refresh) |
| `CollectionJitter` | `double` | `0.2` | `Whizbang__TableStatistics__CollectionJitter` | The most each wait between readings is lengthened at random, as a fraction of `CollectionInterval`, so a fleet started together spreads its readings. 0 gives a fixed interval; values outside 0 to 1 are held to that range. See [How the values are refreshed](../observability/metrics#table-statistics-refresh) |
| `MaxTrackedTables` | `int` | `500` | `Whizbang__TableStatistics__MaxTrackedTables` | The most tables reported by name. Past it, the smallest tables are summed under `table_name="other"`, so totals stay right. At least 1 |
| `EventTypeSampleInterval` | `TimeSpan` | `01:00:00` (was `00:15:00`; see the upgrade note below) | `Whizbang__TableStatistics__EventTypeSampleInterval` | How often one instance samples the event store by event type, in windows phased per database ([when the readings run](../observability/metrics#when-the-readings-run)). `00:00:00` turns the sample off; negative is refused. See [Bytes per event type](../observability/metrics#event-type-bytes) |
| `EventTypeSamplePercent` | `double` | `1` | `Whizbang__TableStatistics__EventTypeSamplePercent` | The share of the event body table's pages one sample reads, greater than 0 and at most 100. Cost and accuracy for rare types both grow with it. A large table is read at the smaller share `EventTypeSampleMaxRows` gives |
| `EventTypeSampleMaxRows` | `int` | `5000` | `Whizbang__TableStatistics__EventTypeSampleMaxRows` | About the most rows of each table one sample reads: each table is sampled at the smaller of `EventTypeSamplePercent` and the share that reads this many rows by the catalog's row estimate, so a sample costs the same however large the store grows. At least 1. See [how the sample is taken](../observability/metrics#event-type-bytes-sample) |
| `MaxEventTypes` | `int` | `50` | `Whizbang__TableStatistics__MaxEventTypes` | The most event types reported by name, the largest by bytes; the rest are summed under `event_type="other"`. At least 1 |
| `PendingReclamationSampleInterval` | `TimeSpan` | `00:30:00` (was `00:05:00`; see the upgrade note below) | `Whizbang__TableStatistics__PendingReclamationSampleInterval` | How often one instance reads how much storage cleanup has left to do into the maintenance meter, in windows phased per database ([when the readings run](../observability/metrics#when-the-readings-run)). `00:00:00` turns the reading off; negative is refused. See [What cleanup has left to do](../observability/metrics#pending-reclamation) |
| `PendingReclamationCountCap` | `int` | `10000` | `Whizbang__TableStatistics__PendingReclamationCountCap` | The most rows one cleanup task's pending count reads; a count that reaches it is reported as at least that many (`capped="true"`), so a reading costs the same however large the backlog is. At least 1 |
| `SampleJitter` | `double` | `0.25` | `Whizbang__TableStatistics__SampleJitter` | How far into its window the event-type sample and the pending-reclamation reading start, at most, as a share of their interval, drawn at random for each run. From 0 to 0.5, so a run never leaves the window it claims. See [when the readings run](../observability/metrics#when-the-readings-run) |

A value outside these ranges fails host start with an error naming the key. {verified: TableStatisticsRegistrationTests.AValueNoReadingCouldHonor_IsRefusedNamingItsKeyAsync, TableStatisticsRegistrationTests.TheEventTypeSample_BindsFromTheTableStatisticsSectionAsync, TableStatisticsRegistrationTests.WithoutConfiguration_OnePercentEveryHour_FiftyTypes_FiveThousandRowsAsync, TableStatisticsRegistrationTests.AZeroInterval_IsAcceptedAsTheWayToTurnTheSampleOffAsync, TableStatisticsRegistrationTests.TheCollectionInterval_BindsFromTheTableStatisticsSectionAsync, TableStatisticsRegistrationTests.WithoutConfiguration_TheTablesAreReadEveryFiveMinutes_SpreadByAFifthAsync, TableStatisticsRegistrationTests.ThePendingReclamationReading_BindsFromTheTableStatisticsSectionAsync, TableStatisticsRegistrationTests.WithoutConfiguration_PendingReclamationIsReadEveryThirtyMinutes_CountingUpToTenThousandAsync, TableStatisticsRegistrationTests.TheSampleJitter_BindsFromTheTableStatisticsSection_AndIsAQuarterByDefaultAsync, EventTypeSampleSharesTests.TheShare_ReadsAboutTheCap_AndNeverMoreThanAskedAsync}

**Upgrade (#2912).** The event-type sample now runs every hour (it was every 15 minutes) and the pending-reclamation reading every 30 minutes (it was every 5). Their gauges refresh less often; a dashboard or alert that expected the old cadence should allow for it, or set `EventTypeSampleInterval` to `00:15:00` and `PendingReclamationSampleInterval` to `00:05:00` to keep it. Each reading now also reads a bounded number of rows, so the old cadence costs less than it did.

{verified: TableStatisticsRegistrationTests.MaxTrackedTables_BindsFromTheTableStatisticsSectionAsync, TableStatisticsRegistrationTests.WithoutConfiguration_TheCapIsFiveHundredAsync, PostgresTableStatisticsProviderTests.GetTableStorageAsync_PastTheCap_SumsTheSmallestUnderOtherAsync, PostgresTableStatisticsProviderTests.Constructor_RefusesACapBelowOneAsync, DapperTableStatisticsDatabaseTests.TheConfiguredCap_FoldsTheSmallestTablesUnderOtherAsync}

## Work Coordination, Claims, and Leases

### WorkCoordinatorOptions

Flush strategy and lease behavior for work coordinator strategies. **Configure:** bound automatically from `Whizbang:WorkCoordinator` — no registration call needed. `services.Configure<WorkCoordinatorOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Work Coordinator Strategies](../../data/work-coordinator-strategies#workcoordinatoroptions-properties).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `PartitionCount` | `int` | `10000` | `Whizbang__WorkCoordinator__PartitionCount` | Total partitions for work distribution |
| `ParallelizeStreams` | `bool` | `false` | `Whizbang__WorkCoordinator__ParallelizeStreams` | Process different streams in parallel within an instance |
| `Strategy` | `WorkCoordinatorStrategy` | `Scoped` | `Whizbang__WorkCoordinator__Strategy` | Flush strategy (Immediate, Scoped, Interval) |
| `IntervalMilliseconds` | `int` | `100` | `Whizbang__WorkCoordinator__IntervalMilliseconds` | Batch-flush interval when `Strategy = Interval` |
| `DebugMode` | `bool` | `false` | `Whizbang__WorkCoordinator__DebugMode` | Keep completed messages for debugging |
| `LeaseSeconds` | `int` | `300` | `Whizbang__WorkCoordinator__LeaseSeconds` | Lease duration |
| `AbandonStaleInstanceThresholdSeconds` | `int` | `30` | `Whizbang__WorkCoordinator__AbandonStaleInstanceThresholdSeconds` | Grace period before a non-heartbeating instance is abandoned |
| `CoalesceWindowMilliseconds` | `int` | `0` | `Whizbang__WorkCoordinator__CoalesceWindowMilliseconds` | Window a Required flush waits to pick up queued items (Interval strategy; ~50ms recommended) |
| `BatchSize` | `int` | `100` | `Whizbang__WorkCoordinator__BatchSize` | Queued-message count triggering an immediate flush when `Strategy = Batch` |

### WorkCoordinatorGateOptions

{verified: WorkCoordinatorGateRegistrationTests.AddWhizbangWorkers_BindsTheGateFromConfigurationAsync, WorkCoordinatorGateRegistrationTests.AGateRegisteredBeforeThePipeline_IsKeptAsync}

The process-wide `WorkCoordinatorGate`: a cap on concurrent `IWorkCoordinator` calls and the deadline a caller waits for a slot. **Configure:** bound automatically by `AddWhizbang()` (through `AddWhizbangWorkers()`) from `Whizbang:WorkCoordinatorGate` (`Whizbang__WorkCoordinatorGate__MaxConcurrent`, `Whizbang__WorkCoordinatorGate__AcquireTimeoutMilliseconds`). **Details:** [Pinned Connection Pool](../../fundamentals/workers/pinned-connection-pool#coordinator-gate-exemption) for the callers that bypass the gate; [Perspective Worker](../workers/perspective-worker#drain-width-and-the-coordinator-gate) for how the perspective drain budgets against it.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `MaxConcurrent` | `int?` | unset (50 when nothing sets it) | `Whizbang__WorkCoordinatorGate__MaxConcurrent` | Cap on concurrent coordinator calls per process. Each slot holds at most one pooled connection, so the effective ceiling is `min(MaxConcurrent, Maximum Pool Size)`; 0 or less disables the gate |
| `AcquireTimeoutMilliseconds` | `int` | `30000` | `Whizbang__WorkCoordinatorGate__AcquireTimeoutMilliseconds` | How long a caller waits for a slot. On expiry the gate logs a Warning that names the current holders and lets the call through without a slot rather than hanging it; 0 or less waits without a deadline |
| `InteractiveReserve` | `int?` | one tenth of `MaxConcurrent`, rounded down (nothing under ten permits), never the whole gate | `Whizbang__WorkCoordinatorGate__InteractiveReserve` | Permits held back for callers running inside an interactive handling (the ambient parent is in the interactive bucket); everyone else can never take the last reserved permits. See [bulkheads](../../fundamentals/messaging/message-priority.md#bulkheads). 0 disables it. {verified: WorkCoordinatorGateInteractiveReserveTests.Reserve_DefaultsToOneTenthOfThePermits_AndNeverTheWholeGateAsync, WorkCoordinatorGateRegistrationTests.AddWhizbangWorkers_BindsTheInteractiveReserveFromConfigurationAsync, WorkCoordinatorGateRegistrationTests.AddWhizbangWorkers_WithInteractiveReserveZero_DisablesTheReserveAsync} |

Precedence for `MaxConcurrent`, lowest to highest:

1. The default, `WorkCoordinatorGateOptions.DefaultMaxConcurrent` (50), when neither of the next two set it.
2. A Postgres driver's `PostgresOptions.MaxInFlightCommands` (the EF Core `AddWhizbangPostgres` / `PostgresOptions` path, or the Dapper `AddWhizbangPostgres` overloads that take `MaxInFlightCommands`). The driver fills the gap only: it sets `MaxConcurrent` when the section left it unset.
3. The `Whizbang:WorkCoordinatorGate` section. A value set here is the operator's explicit word and is never overwritten by a driver. `AcquireTimeoutMilliseconds` always comes from the section.
4. A `WorkCoordinatorGate` the consumer registers in DI before the worker pipeline runs, which is kept as is.

Before this options class existed the pipeline built the gate with a literal 50, so `MaxInFlightCommands` was documented but reached nothing.

### ClaimWorkerOptions

The claim loop that distributes outbox/inbox/perspective work. **Configure:** bound by the framework from `Whizbang:Workers:Claim` (`Whizbang__Workers__Claim__FreshWorkShare=1.0` works with no service code); override in code via `services.Configure<ClaimWorkerOptions>(…)`. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__Claim__Enabled` | Killswitch; worker stays hosted but skips execution |
| `EnableSafetyNetPoll` | `bool` | `true` | `Whizbang__Workers__Claim__EnableSafetyNetPoll` | Run a safety-net poll on the NOTIFY-healthy cadence even when LISTEN/NOTIFY is healthy |
| `PollingIntervalMilliseconds` | `int` | `250` | `Whizbang__Workers__Claim__PollingIntervalMilliseconds` | Base polling cadence |
| `PollingMaxIntervalMilliseconds` | `int` | `10000` | `Whizbang__Workers__Claim__PollingMaxIntervalMilliseconds` | Adaptive backoff cap (constrained by `AbandonStaleInstanceThresholdSeconds`) |
| `NotifyHealthyPollingIntervalMilliseconds` | `int?` | `5000` | `Whizbang__Workers__Claim__NotifyHealthyPollingIntervalMilliseconds` | Relaxed base wait while the NOTIFY gate is healthy |
| `MaxStreamsPerBatch` | `int` | `1000` | `Whizbang__Workers__Claim__MaxStreamsPerBatch` | Cap on rows returned per `claim_work` call |
| `AdaptiveOutstandingBudget` | `bool` | `true` | `Whizbang__Workers__Claim__AdaptiveOutstandingBudget` | Bounds total claimed-but-unprocessed inbox rows. On by default now that it is per work category (reads inbox rows only) and row-bound (its headroom is passed to the store as `MaxAcquireRows`); set `false` to fall back to the churn-based claim window alone (see [Claim backpressure](../workers/claim-backpressure)) |
| `MaxPerspectiveDrainBacklog` | `int` | `2000` | `Whizbang__Workers__Claim__MaxPerspectiveDrainBacklog` | Perspective drain channel backlog (stream ids queued and not yet drained) above which the claim loop stops leasing new perspective work; re-emission of held work continues. `0` disables the cap |
| `FreshWorkShare` | `double` | `0.5` | `Whizbang__Workers__Claim__FreshWorkShare` | Share of each inbox batch reserved for fresh-head streams (head row never attempted). Weighted-fair and work-conserving: an empty class hands its share to the other. Raise toward `1.0` where interactive latency outranks backlog drain — strict oldest-first let a 28k-row retry backlog starve every new arrival |
| `PerspectiveOnly` | `bool` | `false` | `Whizbang__Workers__Claim__PerspectiveOnly` | The claim loop claims nothing and idles until shutdown, leaving claiming to another poller. Added for a publisher worker that has since been removed |
| `PartitionCount` | `int` | `10000` | `Whizbang__Workers__Claim__PartitionCount` | Modulo partition count |
| `LeaseSeconds` | `int` | `300` | `Whizbang__Workers__Claim__LeaseSeconds` | Lease duration applied to claimed work |
| `InFlightDrainMaxAgeSeconds` | `int` | `120` | `Whizbang__Workers__Claim__InFlightDrainMaxAgeSeconds` | How long a stream whose drain marked it in flight stays out of the claim's re-offer while the drain neither refreshes nor clears its marker; a hung drain holds its stream at most this long (#3218, was a fixed 600). At least 1; below 1 fails host start (see [in-flight markers](../../fundamentals/work-coordinator/per-stream-drain#in-flight-markers)) |
| `AdaptiveClaimWindow` | `bool` | `true` | `Whizbang__Workers__Claim__AdaptiveClaimWindow` | Narrow the claim batch while claimed work is being re-claimed rather than finished. Each claim charges an attempt, so without this a backlog larger than one instance's throughput spends its own retry budget and dead-letters healthy messages. `false` pins the batch at `MaxStreamsPerBatch` |
| `MinStreamsPerBatch` | `int` | `25` | `Whizbang__Workers__Claim__MinStreamsPerBatch` | Floor of the adaptive claim window, so a struggling instance still makes progress |
| `ClaimWindowGrowthStep` | `int` | `25` | `Whizbang__Workers__Claim__ClaimWindowGrowthStep` | Streams added back per fully clean cycle. Additive on purpose: recovering multiplicatively re-enters the overload that caused the shrink |
| `MinOutstandingInboxRows` | `int` | `100` | `Whizbang__Workers__Claim__MinOutstandingInboxRows` | Outstanding inbox rows always allowed, even when stalled; also the cold-start budget, since a restarting instance has no drain history |
| `MaxOutstandingInboxRows` | `int` | `10000` | `Whizbang__Workers__Claim__MaxOutstandingInboxRows` | Hard ceiling on outstanding inbox rows, whatever the measured drain rate suggests |
| `MinimumWorkShare` | `double` | `0.25` | `Whizbang__Workers__Claim__MinimumWorkShare` | Share of each inbox claim's row bound, and of the inbox dispatch consumers, that fresh work and re-taken work are each guaranteed (in the claim, unowned rows and rows under a lease that lapsed; in dispatch, rows by whether their claim charged a second attempt or later) while both have work; the rest goes in lane order and re-taken work never takes the consumers reserved for fresh work. Above 0, at most 0.5, checked at host start. See [fresh and re-taken work](../../fundamentals/work-coordinator/claim-loop#fresh-and-re-taken-work) |
| `OutstandingBudgetSafetyFactor` | `double` | `0.5` | `Whizbang__Workers__Claim__OutstandingBudgetSafetyFactor` | Fraction of the lease window the outstanding budget plans against. Lease expiry is a cliff, so below `1.0` buys headroom; raise only if the drain rate is very stable (see [Claim backpressure](../workers/claim-backpressure)) |
| `MaxOutboxRowsPerBatch` | `int` | `1000` | `Whizbang__Workers__Claim__MaxOutboxRowsPerBatch` | Row bound on outbox acquisition per claim, independent of the stream window. A claim that fills it is followed at once by another. `0` or less uses the stream window as the row cap, which drained a backlog on a few long streams one row per stream per cycle |
| `MaxOutstandingOutboxRows` | `int` | `10000` | `Whizbang__Workers__Claim__MaxOutstandingOutboxRows` | Ceiling on outbox rows this instance may hold claimed and unpublished, so back-to-back full claims stop when the drain falls behind instead of leasing the whole backlog |
| `OutboxRunLength` | `int` | `100` | `Whizbang__Workers__Claim__OutboxRunLength` | Consecutive rows of one outbox stream a claim may lease (matches the drain's `MaxPerStream`). Ordering holds because one instance leases the whole run and stops at the first row it may not take. At any value a claim leases [only a prefix of a stream](../../fundamentals/work-coordinator/claim-loop#a-stream-moves-from-its-first-row); with `1`, a stream moves by as many rows as it has among the claim's oldest rows, usually one |
| `OutboxHeadOverfetch` | `int` | `3` | `Whizbang__Workers__Claim__OutboxHeadOverfetch` | Candidate outbox heads a claim reads per head it may take. With ownership by map off, overlapping claimers settle each stream by a transaction-scoped token, oldest first, and a claimer that finds a stream's token held moves on to the next candidate instead of coming back short. Below 1 is 1; the read stays within the acquisition's 8x window, so above 8 reads no more. Not used in map mode (no tokens; only a partition's owner claims). See [overlapping claimers settle a stream by token](../../fundamentals/work-coordinator/claim-loop#outbox-stream-tokens) |
| `NotifyDrainLingerSeconds` | `int` | `8` | `Whizbang__Workers__Claim__NotifyDrainLingerSeconds` | Drain linger (doorbell debounce, C# half): after a claim finds fresh work, empty polls keep a tight ~500 ms cadence for this many seconds before the elevated idle cadence resumes. MUST stay above the SQL `notify_debounce_seconds` setting (default 7) so suppression self-expires while the drainer still polls. `0` disables the linger |

### HeartbeatWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:Heartbeat` — no registration call needed. `services.Configure<HeartbeatWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Instance Liveness](../../fundamentals/workers/instance-liveness).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__Heartbeat__Enabled` | Killswitch; without heartbeats peers eventually flag this instance stale |
| `IntervalSeconds` | `int` | `30` | `Whizbang__Workers__Heartbeat__IntervalSeconds` | Heartbeat cadence |
| `SlowIntervalSeconds` | `int` | `60` | `Whizbang__Workers__Heartbeat__SlowIntervalSeconds` | Relaxed cadence when the session-level alive-lock is held (direct instances only; see [the liveness rule](../../fundamentals/workers/instance-liveness#liveness-rule)) |
| `LivenessSourceMode` | `HeartbeatLivenessSourceMode` | `AdvisoryLockWhenAvailable` | `Whizbang__Workers__Heartbeat__LivenessSourceMode` | Adaptive (lock-aware) vs table-only cadence |

### LeaseHandleOptions

**Configure:** bound automatically from `Whizbang:Workers:LeaseHandle` — no registration call needed. `services.Configure<LeaseHandleOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `LeaseGraceSeconds` | `int` | `30` | `Whizbang__Workers__LeaseHandle__LeaseGraceSeconds` | Seconds before SQL `lease_expiry` at which the in-process token cancels |
| `MaxRenewalsPerWork` | `int` | `6` | `Whizbang__Workers__LeaseHandle__MaxRenewalsPerWork` | Cap on successful deadline extensions per work item |

A receptor that needs longer than this cap allows states its own maximum with `[LongRunning]`, and the framework's own
long-running receptors take theirs from `BuiltInReceptorOptions` (`OffloadedBodyKeyRewrapMaxDuration`,
`ScheduledIntegritySweepMaxDuration`, `ScheduledPrefixTruncateMaxDuration`, `PerspectiveRebuildMaxDuration`) and, for
the saga reclaim router, from `SagaOptions.ClosedRunReclaimMaxDuration`. Each must be positive. See
[Long-Running Receptors](../../fundamentals/receptors/long-running-receptors#the-frameworks-own-receptors).

### LeaseRenewalWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:LeaseRenewal` — no registration call needed. `services.Configure<LeaseRenewalWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__LeaseRenewal__Enabled` | Killswitch |
| `LeaseSeconds` | `int` | `300` | `Whizbang__Workers__LeaseRenewal__LeaseSeconds` | New lease duration applied per renewal |
| `Flusher` | `BatchFlusherOptions` | MaxBatchSize=200, CoalesceWindowMs=200, ImmediateFlushThreshold=100, ChannelCapacity=5000 | `Whizbang__Workers__LeaseRenewal__Flusher` | Inner batch flusher tuning |

### BackupTickCoordinatorOptions

Zero-idle-polling backup tick. **Configure:** bound automatically from `Whizbang:Workers:BackupTick` — no registration call needed. `services.Configure<BackupTickCoordinatorOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__BackupTick__Enabled` | Killswitch |
| `IdleThreshold` | `TimeSpan` | `00:00:30` | `Whizbang__Workers__BackupTick__IdleThreshold` | Quiet period before ASLEEP→POLLING; below it, zero DB calls |
| `PollingInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Workers__BackupTick__PollingInterval` | Backup-tick cadence while POLLING and NOTIFY healthy |
| `FastPollingInterval` | `TimeSpan` | `00:00:05` | `Whizbang__Workers__BackupTick__FastPollingInterval` | Cadence when the NOTIFY gate reports broken |

### WorkerRetryOptions

Completion retry with exponential backoff. **Configure:** via the owning worker's options (e.g. `PerspectiveWorkerOptions.RetryOptions`). **Details:** [Policy Engine](../infrastructure/policy-engine#worker-retry-with-exponential-backoff).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `RetryTimeoutSeconds` | `int` | `1` | `Whizbang__Workers__Perspective__RetryOptions__RetryTimeoutSeconds` | Base retry timeout; first retry after this duration |
| `EnableExponentialBackoff` | `bool` | `true` | `Whizbang__Workers__Perspective__RetryOptions__EnableExponentialBackoff` | Grow the timeout 1s→2s→4s→…→cap |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__Workers__Perspective__RetryOptions__BackoffMultiplier` | `baseTimeout * multiplier^retryCount` |
| `MaxBackoffSeconds` | `int` | `60` | `Whizbang__Workers__Perspective__RetryOptions__MaxBackoffSeconds` | Cap on retry timeout; keep low — failing messages block streams |


### DatabaseAvailabilityOptions

The instance's one shared answer to "is the database taking connections?", which the wake probes, the startup permits, schema initialization and the worker loops report to and wait on, so an instance backs off as one when the server goes away or refuses connections. **Configure:** bound automatically from `Whizbang:DatabaseAvailability`, validated when first read. **Details:** [When the database is unavailable](../../fundamentals/workers/transient-database-failures#database-unavailable). {verified: DatabaseAvailabilityTests.Options_DefaultsAreOneSecondOneMinuteAndFiveSecondsAsync, DatabaseAvailabilityTests.Validator_RefusesValuesNoBackoffCouldHonor_NamingTheKeyAsync, DatabaseAvailabilityWiringTests.TheDefaults_RegisterOneSharedStatePerInstanceAsync, DatabaseAvailabilityWiringTests.TheOptions_BindFromConfiguration_AndAreValidatedAsync}

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `InitialBackoff` | `TimeSpan` | `00:00:01` | `Whizbang__DatabaseAvailability__InitialBackoff` | The bound of the first wait once the database is found unavailable. Greater than zero |
| `MaxBackoff` | `TimeSpan` | `00:01:00` | `Whizbang__DatabaseAvailability__MaxBackoff` | The largest bound a run of unavailability reaches; the bound doubles from `InitialBackoff` up to this. At least `InitialBackoff` |
| `RefusalFloor` | `TimeSpan` | `00:00:05` | `Whizbang__DatabaseAvailability__RefusalFloor` | The shortest wait after the server refused the connection outright: too many connections (SQLSTATE `53300`) or not accepting connections yet (`57P03`). Also the floor every worker loop, the LISTEN reconnect, the startup connection retry and the schema-initialization retry wait after such a refusal. Not negative |

A value outside these ranges fails the first read with an error naming the key, such as `Whizbang:DatabaseAvailability:MaxBackoff must be at least InitialBackoff; it is 00:00:00.5.`

### DatabaseFailureEscalationOptions {#database-failure-escalation}

When a worker loop's run of transient database failures stops being a blip and logs one Error, EventId 1986
`DatabaseFailurePersisting`, and later one Information line, EventId 1987 `DatabaseFailureRecovered`. Read by the
claim worker, the inbox and outbox drain workers and the perspective worker. **Configure:** bound automatically from
`Whizbang:DatabaseFailureEscalation` by the worker pipeline (`AddWhizbangWorkers`) and validated when the host starts;
`services.Configure<DatabaseFailureEscalationOptions>(…)` also applies. **Details:**
[When the database keeps failing](../../fundamentals/workers/transient-database-failures#when-the-database-keeps-failing).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ConsecutiveFailures` | `int` | `3` | `Whizbang__DatabaseFailureEscalation__ConsecutiveFailures` | How many transient database failures in a row a worker meets before its run can escalate. At least `1`; `1` escalates on `FailingFor` alone. A value below `1` is refused when the host starts. {verified: DatabaseFailureEscalationOptionsTests.Defaults_AreThreeFailuresOverAMinuteAsync, DatabaseFailureEscalationOptionsTests.Turnkey_Settings_BindFromConfigurationAsync, DatabaseFailureEscalationTests.OneFailureAsTheCount_EscalatesOnTheTimeAloneAsync, DatabaseFailureEscalationOptionsTests.Validator_RefusesFewerThanOneFailure_NamingTheKeyAsync} |
| `FailingFor` | `TimeSpan` | `00:01:00` | `Whizbang__DatabaseFailureEscalation__FailingFor` | How long a worker's run lasts, from its first failure, before it can escalate. Zero or more; `00:00:00` escalates on `ConsecutiveFailures` alone. A negative value is refused when the host starts. {verified: DatabaseFailureEscalationOptionsTests.Defaults_AreThreeFailuresOverAMinuteAsync, DatabaseFailureEscalationOptionsTests.Turnkey_Settings_BindFromConfigurationAsync, DatabaseFailureEscalationTests.AZeroTime_EscalatesOnTheCountAloneAsync, DatabaseFailureEscalationOptionsTests.Validator_RefusesANegativeTime_NamingTheKeyAsync} |

```json{title="Escalate after two minutes and five failures" description="Raises both thresholds for a service whose database fails over more slowly" category="Configuration" difficulty="BEGINNER" tags=["workers", "logging", "configuration", "DatabaseFailureEscalationOptions"] tests=["DatabaseFailureEscalationOptionsTests.Turnkey_Settings_BindFromConfigurationAsync"]}
{
  "Whizbang": {
    "DatabaseFailureEscalation": {
      "ConsecutiveFailures": 5,
      "FailingFor": "00:02:00"
    }
  }
}
```

**Why both must be met.** A fast loop meets many failures in a short failover, so the count alone would raise an
Error on a blip; a loop that rarely runs can see two failures ten minutes apart, so the time alone says little about
the database. A run escalates only once it has lasted `FailingFor` *and* counted `ConsecutiveFailures`.
{verified: DatabaseFailureEscalationTests.ManyFailuresInsideTheTime_DoNotEscalateAsync, DatabaseFailureEscalationTests.AFewFailuresOverALongTime_DoNotEscalateAsync}

**Why these defaults.** Three failures, so a single lost statement or a pair of them never makes a run on its own; one
minute, long enough that a failover of a few seconds logs only Warnings and short enough that a database that stays
down is alerted on within about a minute.
{verified: DatabaseFailureEscalationOptionsTests.Defaults_AreThreeFailuresOverAMinuteAsync, DatabaseFailureEscalationOptionsTests.Turnkey_NoSetting_ResolvesTheDefaultsAsync}

**Refused, not clamped.** A value that cannot be met as written stops the host at startup with an options validation
error naming the key, for example `Whizbang:DatabaseFailureEscalation:ConsecutiveFailures is 0; a run of failures is
at least 1 long.` Both wrong names both keys.
{verified: DatabaseFailureEscalationOptionsTests.Validator_RefusesFewerThanOneFailure_NamingTheKeyAsync, DatabaseFailureEscalationOptionsTests.Validator_RefusesANegativeTime_NamingTheKeyAsync, DatabaseFailureEscalationOptionsTests.Validator_BothWrong_NamesBothKeysAsync, DatabaseFailureEscalationOptionsTests.Turnkey_UnmeetableSetting_IsRefusedAtStartupAsync}

**One value for every worker.** Each of the four workers, as the worker pipeline registers it, takes the bound value.
{verified: DatabaseFailureEscalationWiringTests.ClaimWorker_TakesTheConfiguredThresholdAsync, DatabaseFailureEscalationWiringTests.InboxDrainWorker_TakesTheConfiguredThresholdAsync, DatabaseFailureEscalationWiringTests.OutboxDrainWorker_TakesTheConfiguredThresholdAsync, DatabaseFailureEscalationWiringTests.PerspectiveWorker_TakesTheConfiguredThresholdAsync, DatabaseFailureEscalationOptionsTests.Turnkey_ThePlainInstanceIsTheBoundOneAsync}

## Outbox and Inbox Pipeline

### OutboxDrainWorkerOptions

The outbox publish path, and the only one. **Configure:** bound automatically from `Whizbang:Workers:OutboxDrain` — no registration call needed. `services.Configure<OutboxDrainWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Internal DLQ defaults](../dead-letter-queue/internal-dlq#defaults).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__OutboxDrain__Enabled` | Killswitch. This is the only outbox publish path: with it off, the host stores outbox rows and publishes none of them |
| `MaxPerStream` | `int` | `100` | `Whizbang__Workers__OutboxDrain__MaxPerStream` | Cap on leased outbox rows drained per stream per iteration |
| `MaxBytesPerStream` | `long?` | `4194304` (4 MB) | `Whizbang__Workers__OutboxDrain__MaxBytesPerStream` | Cap on payload bytes fetched per stream per iteration |
| `MaxOutboxAttempts` | `int?` | `10` | `Whizbang__Workers__OutboxDrain__MaxOutboxAttempts` | Publish attempts before the row moves to `wh_dead_letters` |
| `MaxConcurrentStreams` | `int` | `16` | `Whizbang__Workers__OutboxDrain__MaxConcurrentStreams` | Distinct streams drained concurrently per batch (per-stream FIFO preserved) |
| `Batcher` | `SlidingWindowBatcherOptions` | MaxSize=100, SlidingWindow=50ms, MaxWait=1s | `Whizbang__Workers__OutboxDrain__Batcher` | Batching for drain signals |
| `SecurityContextTimeoutSeconds` | `int` | `10` | `Whizbang__Workers__OutboxDrain__SecurityContextTimeoutSeconds` | Timeout for per-message security-context establishment |
| `PublishTimeoutSeconds` | `int` | `60` | `Whizbang__Workers__OutboxDrain__PublishTimeoutSeconds` | Timeout for the transport publish call; 0 disables |
| `MaxPublishBatchSize` | `int` | `25` | `Whizbang__Workers__OutboxDrain__MaxPublishBatchSize` | Largest publish batch assembled across streams (per-stream order is kept; per-stream batching is not required by it). `0` keeps the legacy one-stream-per-batch behavior |
| `ContinueStreamRuns` | `bool` | `true` | `Whizbang__Workers__OutboxDrain__ContinueStreamRuns` | After a stream's rows publish, continue it from the lease it already holds instead of waiting for the next claim cycle. A stream with a failed publish is never continued |
| `MaxContinuationRounds` | `int` | `10` | `Whizbang__Workers__OutboxDrain__MaxContinuationRounds` | Continuation rounds one drain cycle may run before handing back to the claim cycle, so a few long streams cannot hold the drain while others wait |

:::updated
`OutboxPublishWorkerOptions` and the `Whizbang:Workers:OutboxPublish` section (`Enabled`, `MaxBulkPublishBatchSize`, `MaxOutboxAttempts`, `TransportNotReadyRetryDelayMilliseconds`) are removed, with the channel-based outbox publisher they configured ([#3397](https://github.com/whizbang-lib/whizbang/issues/3397)). That worker was documented as a rollback path for `OutboxDrainWorker`, to be enabled in its place. It was not one: nothing fed it, because a claim returns outbox stream ids and never rows, so a host that enabled it published nothing through it. There is no switch to flip back to. Delete the settings; the outbox is tuned in the table above, whose `MaxOutboxAttempts` is the dead-letter threshold. The four settings are declared as [removed keys](#removed-keys), so a deployment that still sets one is told at startup, by name, what replaced it or that nothing did.
:::

### InboxDrainWorkerOptions

The only source of `InboxWork`. **Configure:** bound automatically from `Whizbang:Workers:InboxDrain`, with no registration call needed. `services.Configure<InboxDrainWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Per-stream drain](../../fundamentals/work-coordinator/per-stream-drain).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__InboxDrain__Enabled` | Killswitch; disabling stops inbox dispatch entirely |
| `MaxPerStream` | `int` | `100` | `Whizbang__Workers__InboxDrain__MaxPerStream` | Cap on leased inbox rows drained per stream per iteration |
| `MaxBytesPerStream` | `long?` | `4194304` (4 MB) | `Whizbang__Workers__InboxDrain__MaxBytesPerStream` | Cap on payload bytes per fetch per stream |
| `Batcher` | `SlidingWindowBatcherOptions` | MaxSize=100, SlidingWindow=50ms, MaxWait=1s | `Whizbang__Workers__InboxDrain__Batcher` | Batching for drain signals |
| `AdaptivePerStreamEnabled` | `bool` | `true` | `Whizbang__Workers__InboxDrain__AdaptivePerStreamEnabled` | Let the per-stream page grow with observed stream depth, from `MaxPerStream` up to `MaxPerStreamCeiling`. `false` pins it at `MaxPerStream` |
| `MaxPerStreamCeiling` | `int` | `1000` | `Whizbang__Workers__InboxDrain__MaxPerStreamCeiling` | Upper bound of the adaptive per-stream page. A fixed page walks a stream holding thousands one round trip at a time while other replicas idle |
| `MaxRowsPerCycle` | `int` | `0` (derived) | `Whizbang__Workers__InboxDrain__MaxRowsPerCycle` | Rows one drain cycle may fetch across all streams. `0` derives it from stream count × `MaxPerStream`, the total the fixed cap implied, so an upgrade only redistributes it |
| `MinRowsPerStream` | `int` | `100` | `Whizbang__Workers__InboxDrain__MinRowsPerStream` | Rows guaranteed to each admitted stream when the budget is divided. Keep it at or above the fetch floor: a smaller share would be rounded up and overspend, so the budget seats fewer streams instead and rotates the rest in next cycle |
| `DepthHeadroomFactor` | `int` | `4` | `Whizbang__Workers__InboxDrain__DepthHeadroomFactor` | Multiplier on the derived budget so deep streams get more than the breadth guarantee. Ignored when `MaxRowsPerCycle` is set |
| `MaxHeldPayloadBytes` | `long` | `134217728` (128 MiB) | `Whizbang__Workers__InboxDrain__MaxHeldPayloadBytes` | Payload bytes (UTF-8 JSON) of the inbox rows this process holds: queued, dispatching or awaiting commit. A row that would exceed it, and the rest of its stream in that fetch, are handed back with attempts refunded; with nothing held one row is always admitted. `0` or less disables. See [working-set budget](../../fundamentals/work-coordinator/per-stream-drain#working-set-budget) |

### InboxDispatchWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:InboxDispatch` — no registration call needed. `services.Configure<InboxDispatchWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Internal DLQ defaults](../dead-letter-queue/internal-dlq#defaults).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__InboxDispatch__Enabled` | Killswitch |
| `MaxInboxAttempts` | `int?` | `10` | `Whizbang__Workers__InboxDispatch__MaxInboxAttempts` | Total attempts before terminal commit (dead-letter) |
| `PartitionCount` | `int` | `10000` | `Whizbang__Workers__InboxDispatch__PartitionCount` | Modulo partition count |
| `MaxConcurrentDispatch` | `int` | `8` | `Whizbang__Workers__InboxDispatch__MaxConcurrentDispatch` | Parallel dispatch consumers; same-stream messages keep per-stream FIFO, and fresh and re-taken work each keep `Whizbang:Workers:Claim:MinimumWorkShare` of them (see [fresh and re-taken work](../../fundamentals/work-coordinator/inbox-dispatch#fresh-and-re-taken-work)) |
| `SecurityContextTimeoutSeconds` | `int` | `10` | `Whizbang__Workers__InboxDispatch__SecurityContextTimeoutSeconds` | Timeout for per-message security-context establishment; 0 disables |
| `MaxCompositeChildrenPerExpansion` | `int` | `5000` | `Whizbang__Workers__InboxDispatch__MaxCompositeChildrenPerExpansion` | Children one composite expansion may add to this consumer's inbox before it is reported. This is the consumer's bound, distinct from the composite's own declared cap. `0` disables the check |
| `EnforceCompositeExpansionBudget` | `bool` | `false` | `Whizbang__Workers__InboxDispatch__EnforceCompositeExpansionBudget` | Dead-letter (recoverably) a composite that exceeds `MaxCompositeChildrenPerExpansion` instead of only reporting it. Off by default because enforcing changes delivery for workloads that work today |

### InboxHandlerWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:InboxHandler` — no registration call needed. `services.Configure<InboxHandlerWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__InboxHandler__Enabled` | Killswitch |
| `Flusher` | `BatchFlusherOptions` | MaxBatchSize=100, CoalesceWindowMs=25, ImmediateFlushThreshold=50, ChannelCapacity=5000 | `Whizbang__Workers__InboxHandler__Flusher` | Inner batch flusher tuning |

### OutboxCompletionFlushWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:OutboxCompletionFlush` — no registration call needed. `services.Configure<OutboxCompletionFlushWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__OutboxCompletionFlush__Enabled` | Killswitch; producers still enqueue, nothing drains |
| `Flusher` | `BatchFlusherOptions` | MaxBatchSize=500, CoalesceWindowMs=10, ImmediateFlushThreshold=250, ChannelCapacity=10000 | `Whizbang__Workers__OutboxCompletionFlush__Flusher` | Inner batch flusher tuning |

### FailureFlushWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:FailureFlush` — no registration call needed. `services.Configure<FailureFlushWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__FailureFlush__Enabled` | Killswitch |
| `Flusher` | `BatchFlusherOptions` | MaxBatchSize=100, CoalesceWindowMs=100, ImmediateFlushThreshold=50, ChannelCapacity=5000 | `Whizbang__Workers__FailureFlush__Flusher` | Inner batch flusher tuning |

### BatchFlusherOptions

Shared tuning shape for the flush workers above. **Configure:** bound as the owning worker's `Flusher`, so these keys work from configuration with no service code — `Whizbang__Workers__FailureFlush__Flusher__MaxBatchSize` and the equivalents for `InboxHandler`, `LeaseRenewal`, `OutboxCompletionFlush` and `PerspectiveCompletionFlush`. The defaults below are this shape's own; each worker overrides some of them, and the per-worker `Flusher` rows above state the effective values.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ChannelCapacity` | `int` | `10000` | `Whizbang__Workers__<Worker>__Flusher__ChannelCapacity` | Bounded channel capacity (back-pressure when full) |
| `MaxBatchSize` | `int` | `500` | `Whizbang__Workers__<Worker>__Flusher__MaxBatchSize` | Max items per flush call |
| `CoalesceWindowMs` | `int` | `25` | `Whizbang__Workers__<Worker>__Flusher__CoalesceWindowMs` | Max ms coalescing additional items after the first |
| `ImmediateFlushThreshold` | `int` | `250` | `Whizbang__Workers__<Worker>__Flusher__ImmediateFlushThreshold` | Flush without waiting out the window once the batch holds this many items, the first item included (1 flushes each item as it arrives) |
| `MaxFlushAttempts` | `int` | `5` | `Whizbang__Workers__<Worker>__Flusher__MaxFlushAttempts` | Consecutive failed flushes of one batch before it is dropped |
| `FlushRetryBackoffMs` | `int` | `250` | `Whizbang__Workers__<Worker>__Flusher__FlushRetryBackoffMs` | Backoff before the first retry of a failed flush; doubles per attempt |
| `FlushRetryMaxBackoffMs` | `int` | `5000` | `Whizbang__Workers__<Worker>__Flusher__FlushRetryMaxBackoffMs` | Cap on the retry backoff |
| `DrainTimeoutMs` | `int` | `5000` | `Whizbang__Workers__<Worker>__Flusher__DrainTimeoutMs` | How long shutdown waits for queued items to flush before giving up; the remainder is dropped with a warning rather than blocking host shutdown |

A flush that throws is retried in place with the same batch (Warning, EventId 1: `BatchFlusher flush failed for batch of {Count} (attempt {Attempt} of {MaxAttempts}); retrying the same batch in {BackoffMs}ms`) rather than discarded. The items are completions, lease renewals and failures, so a dropped batch leaves its rows leased until their lease expires, after which they are re-claimed and redone; that consequence is named in the Error (EventId 3) logged when `MaxFlushAttempts` is exhausted, and the count is visible on the flusher's `ItemsDropped` counter beside `ItemsFlushed`. {verified: BatchFlusherRetryTests.FlushFailsOnce_RetriesTheSameBatchAndDeliversItAsync, BatchFlusherRetryTests.FlushAlwaysFails_DropsAfterMaxAttemptsAndNamesTheConsequenceAsync}

#### How the coalesce window runs {#batch-flusher-window}

{verified: BatchFlusherTests.SingleItem_FlushesAfterCoalesceWindowAsync, BatchFlusherTests.ItemsArrivingWithinTheWindow_JoinTheBatchUntilTheWindowClosesAsync, BatchFlusherTests.FirstItemAtTheImmediateThreshold_FlushesWithoutOpeningAWindowAsync, BatchFlusherTests.NoCoalesceWindow_FlushesTheFirstItemWithoutWaitingAsync, BatchFlusherTests.DisposeAsync_WhileAWindowIsOpen_FlushesWithoutWaitingForTheWindowAsync, BatchFlusherTests.Constructor_WithoutAClock_RunsOnTheSystemClockAsync, FlushWorkerClockWiringTests.OutboxCompletionFlushWorker_RunsItsFlusherOnTheRegisteredClockAsync, FlushWorkerClockWiringTests.PerspectiveCompletionFlushWorker_RunsItsFlusherOnTheRegisteredClockAsync, FlushWorkerClockWiringTests.FailureFlushWorker_RunsItsFlusherOnTheRegisteredClockAsync, FlushWorkerClockWiringTests.LeaseRenewalWorker_RunsItsFlusherOnTheRegisteredClockAsync, FlushWorkerClockWiringTests.InboxHandlerWorker_RunsItsFlusherOnTheRegisteredClockAsync}

The flusher waits for a first item, then keeps reading the channel until `CoalesceWindowMs` passes, `MaxBatchSize` is reached or the batch holds `ImmediateFlushThreshold` items, and flushes whatever it has.

- A batch that already holds `ImmediateFlushThreshold` items, counting the first, flushes without opening a window. `CoalesceWindowMs = 0` also flushes the first item at once.
- The window is a real wait on the channel, ended by a timer for `CoalesceWindowMs`. An idle window holds no thread.
- The window, the retry backoff (`FlushRetryBackoffMs`, `FlushRetryMaxBackoffMs`) and the shutdown bound (`DrainTimeoutMs`) all run on the flusher's `TimeProvider`. The five flush workers (`OutboxCompletionFlush`, `PerspectiveCompletionFlush`, `FailureFlush`, `LeaseRenewal`, `InboxHandler`) take it from the host's registered `TimeProvider`, so a test that registers a fake clock drives every flusher with it. With no clock registered they use `TimeProvider.System`.
- At shutdown, a batch whose window is still open is flushed at once instead of waiting out the window.

:::updated
`ImmediateFlushThreshold` now counts the first item. A threshold of 1 flushes each item as it arrives; before, the flusher still waited a full window for a second item. Every shipped default is 50 or more, so the default workers are not affected. The window used to spin on `Task.Yield` against `Environment.TickCount` until its deadline, and the backoff and drain bound ran on the real clock regardless of the host's `TimeProvider`; shutdown sat out an open window before flushing it ([#1868](https://github.com/whizbang-lib/whizbang/issues/1868)).
:::

### MessageProcessingOptions

Transport consumer concurrency. Inbox batching is configured on [SlidingWindowInboxOptions](#sliding-window-options), not here: `InboxBatchSize`, `InboxBatchSlideMs` and `InboxBatchMaxWaitMs` were never read and are removed, and the [startup check](#unknown-keys) names their replacements for a deployment that still sets them. **Configure:** bound from `Whizbang:Transports:<transport>:MessageProcessing` when that transport is registered ([Transport Sections](#transport-sections)); an instance or factory registered before `AddTransportConsumer` supplies the code values configuration overrides. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxConcurrentMessages` | `int` | `40` | `Whizbang__Transports__<transport>__MessageProcessing__MaxConcurrentMessages` | Max messages processed concurrently across all subscriptions; 0 disables |

### TransportBatchOptions

Transport-level batch collection before the batch is stored in the inbox with one `store_inbox_messages` call. **Configure:** bound from `Whizbang:Transports:<transport>:Batch` when that transport is registered ([Transport Sections](#transport-sections)); an instance or factory registered before `AddTransportConsumer` supplies the code values configuration overrides. **Details:** [Transports](../../messaging/transports/transports#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `BatchSize` | `int` | `200` | `Whizbang__Transports__<transport>__Batch__BatchSize` | Messages collected before flushing immediately |
| `SlideMs` | `int` | `20` | `Whizbang__Transports__<transport>__Batch__SlideMs` | Sliding window; resets on each enqueue |
| `MaxWaitMs` | `int` | `1000` | `Whizbang__Transports__<transport>__Batch__MaxWaitMs` | Hard max wait regardless of arrivals |
| `MaxRetryDelayMs` | `int` | `30000` | `Whizbang__Transports__<transport>__Batch__MaxRetryDelayMs` | Longest wait before a batch whose flush failed is retried; the delay starts at `SlideMs` and doubles per consecutive failure. See [failed flushes back off](../../messaging/transports/transport-consumer#failed-flushes-back-off) |
| `FailureLogIntervalMs` | `int` | `60000` | `Whizbang__Transports__<transport>__Batch__FailureLogIntervalMs` | How often the same flush failure (exception type, SQLSTATE, message) is logged; the next line carries the count not logged |

### SlidingWindowBatcherOptions

Shared batching shape (drain signals). **Configure:** bound as the owning worker's `Batcher` (`InboxDrain`, `OutboxDrain`) or `DrainBatcher` (`Perspective`), so these keys work from configuration with no service code — for example `Whizbang__Workers__InboxDrain__Batcher__MaxSize`.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxSize` | `int` | `100` | `Whizbang__Workers__<Worker>__Batcher__MaxSize` | Max items in a batch; flushed as soon as reached |
| `SlidingWindow` | `TimeSpan` | `00:00:00.050` | `Whizbang__Workers__<Worker>__Batcher__SlidingWindow` | Quiet period after the last arrival |
| `MaxWait` | `TimeSpan` | `00:00:01` | `Whizbang__Workers__<Worker>__Batcher__MaxWait` | Hard cap on wait from the first arrival |

### SlidingWindowInboxOptions / SlidingWindowOutboxOptions {#sliding-window-options}

Per-stream debounce strategies for the inbox and outbox boundaries. **Configure:** both bind automatically from `Whizbang:Workers:InboxBatch` and `Whizbang:Workers:OutboxBatch` with no registration call needed, and `services.Configure<T>(…)` still applies and runs first. (The perspective drain's coalescing window is `PerspectiveWorkerOptions.DrainBatcher`.) **Details:** [outbox batch strategy](../../extending/internals/outbox-batch-strategy.md), [inbox batch strategy](../../extending/internals/inbox-batch-strategy.md).

| Property | Type | Inbox default | Outbox default | Environment variable (inbox / outbox) | Purpose |
|----------|------|---------------|----------------|----------------------------------------|---------|
| `SlidingWindow` | `TimeSpan` | 300ms | 50ms | `Whizbang__Workers__InboxBatch__SlidingWindow` / `Whizbang__Workers__OutboxBatch__SlidingWindow` | Per-stream debounce after the last signal |
| `MaxWait` | `TimeSpan` | 3s | 1s | `Whizbang__Workers__InboxBatch__MaxWait` / `Whizbang__Workers__OutboxBatch__MaxWait` | Hard cap from the first signal in a batch |
| `MaxSize` | `int` | 1000 | 100 | `Whizbang__Workers__InboxBatch__MaxSize` / `Whizbang__Workers__OutboxBatch__MaxSize` | Max signals per stream batch |
| `IdleEvictionWindow` | `TimeSpan` | 30s | 30s | `Whizbang__Workers__InboxBatch__IdleEvictionWindow` / `Whizbang__Workers__OutboxBatch__IdleEvictionWindow` | Evict a stream's buffer after this idle duration |
| `IdleSweepInterval` | `TimeSpan` | 10s | 10s | `Whizbang__Workers__InboxBatch__IdleSweepInterval` / `Whizbang__Workers__OutboxBatch__IdleSweepInterval` | How often the idle sweep runs |
| `MaxFlushAttempts` | `int` | 5 | 5 | `Whizbang__Workers__InboxBatch__MaxFlushAttempts` / `Whizbang__Workers__OutboxBatch__MaxFlushAttempts` | Attempts to store a stream's batch, the first included, before it is dead-lettered; only a transient database failure is retried. At least 1 |
| `FlushRetryBackoff` | `TimeSpan` | 100ms | 100ms | `Whizbang__Workers__InboxBatch__FlushRetryBackoff` / `Whizbang__Workers__OutboxBatch__FlushRetryBackoff` | Wait before the first retry of a batch store; doubles per retry |
| `FlushRetryMaxBackoff` | `TimeSpan` | 5s | 5s | `Whizbang__Workers__InboxBatch__FlushRetryMaxBackoff` / `Whizbang__Workers__OutboxBatch__FlushRetryMaxBackoff` | Longest wait between two attempts to store a batch |

:::new
`MaxFlushAttempts`, `FlushRetryBackoff` and `FlushRetryMaxBackoff` govern what the inbox and outbox batchers do
when a stream's batch cannot be stored: retry a transient failure, then write the batch to the dead-letter
table with reason `OutboxStoreFailed` (23) or `InboxStoreFailed` (24). See
[outbox batch strategy](../../extending/internals/outbox-batch-strategy.md#when-a-flush-fails) and
[inbox batch strategy](../../extending/internals/inbox-batch-strategy.md#when-a-flush-fails).
:::

### PerStreamSerializerOptions

**Configure:** pass an instance to the `PerStreamSerializer<T>` constructor. Code-only: it is an immutable record built per serializer, and the framework constructs no serializer of its own, so a section would have no reader. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `StreamChannelCapacity` | `int` | `1000` | — *code-only* | Bounded per-stream channel capacity (backpressure) |
| `DrainBatchWindow` | `TimeSpan` | `00:00:00.050` | — *code-only* | Drain accumulator window; `Zero` disables batching |
| `IdleEvictionWindow` | `TimeSpan` | `00:00:30` | — *code-only* | Evict a stream's channel + worker after this idle duration |
| `IdleSweepInterval` | `TimeSpan` | `00:00:10` | — *code-only* | Idle sweep cadence |

### OrderedStreamProcessorOptions

**Configure:** bound automatically from `Whizbang:OrderedStreamProcessor` — no registration call needed. `services.Configure<OrderedStreamProcessorOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `ParallelizeStreams` | `bool` | `false` | `Whizbang__OrderedStreamProcessor__ParallelizeStreams` | Process different streams concurrently within an instance |

### InboxDeserializeCacheOptions

**Configure:** bound automatically from `Whizbang:Workers:InboxDeserializeCache` — no registration call needed. `services.Configure<InboxDeserializeCacheOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__InboxDeserializeCache__Enabled` | Killswitch — false re-deserializes from JSON on every dispatch |
| `TtlMinutes` | `int` | `2` | `Whizbang__Workers__InboxDeserializeCache__TtlMinutes` | Entry TTL; covers redelivery + lease re-claim cycles |
| `MaxEntries` | `int` | `10000` | `Whizbang__Workers__InboxDeserializeCache__MaxEntries` | Hard cap; oldest ~10% evict on next insert when exceeded |
| `MaxBytes` | `long` | `67108864` (64 MiB) | `Whizbang__Workers__InboxDeserializeCache__MaxBytes` | Byte budget (payload UTF-8 JSON) across resident entries; oldest evict first past it, a payload larger than the budget is not cached, and a row's entry is dropped when the row completes |

### RecentlyProcessedEventCacheOptions

**Configure:** bound automatically from `Whizbang:Workers:RecentlyProcessedEventCache` — no registration call needed. `services.Configure<RecentlyProcessedEventCacheOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__RecentlyProcessedEventCache__Enabled` | Killswitch — false disables the cooldown short-circuit gate |
| `TtlMinutes` | `int` | `5` | `Whizbang__Workers__RecentlyProcessedEventCache__TtlMinutes` | Entry TTL; covers cursor-flush races and orphan-claim cycles |
| `MaxEntries` | `int` | `100000` | `Whizbang__Workers__RecentlyProcessedEventCache__MaxEntries` | Hard cap; oldest ~10% evict on next insert |
| `SweepIntervalSeconds` | `int` | `60` | `Whizbang__Workers__RecentlyProcessedEventCache__SweepIntervalSeconds` | Background sweep cadence for expired entries |

### RedeliveryPumpOptions

Re-delivery (repair) pump bounds. **Configure:** bound automatically from `Whizbang:Redelivery`; `services.Configure<RedeliveryPumpOptions>(…)` also applies. **Details:** [Stream Integrity](../../resilience/stream-integrity).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxInnerEventsPerComposite` | `int` | `500` | `Whizbang__Redelivery__MaxInnerEventsPerComposite` | Repair slices larger than this split into multiple composites |
| `MaxEventsPerRequest` | `int` | `10000` | `Whizbang__Redelivery__MaxEventsPerRequest` | Hard per-request event cap the origin enforces (clamps, never raises). A backfill window's answer says where it stopped and the next window continues from there; an ordinary request that reaches the cap with more selected is counted on `redelivery_answers_capped` and logged. See [an answer never stops short in silence](/v1.0.0/resilience/stream-integrity#answers-say-where-they-stopped) |
| `MaxBytesPerComposite` | `int` | `192000` | `Whizbang__Redelivery__MaxBytesPerComposite` | Byte budget per composite over raw stored bodies |
| `SelectPageSize` | `int` | `500` | `Whizbang__Redelivery__SelectPageSize` | Origin-side selection page size |
| `PublishRetryAttempts` | `int` | `5` | `Whizbang__Redelivery__PublishRetryAttempts` | Attempts per composite send before the serve surfaces failure |
| `PublishRetryBaseDelayMs` | `int` | `2000` | `Whizbang__Redelivery__PublishRetryBaseDelayMs` | Base retry delay; attempt n waits base × 2^(n-1), capped at 30s |
| `TransportHeadroomBytes` | `int` | `16384` | `Whizbang__Redelivery__TransportHeadroomBytes` | Bytes kept free under the transport's message size limit; a bundle is split until it serializes to at most the limit less this, and an event that cannot fit alone is offloaded or refused. Ignored for a transport with no limit. See [a repair answer fits the transport](/v1.0.0/resilience/stream-integrity#a-repair-answer-fits-the-transport) |
| `MaxArchiveObjectsPerAnswer` | `int` | `32` | `Whizbang__Redelivery__MaxArchiveObjectsPerAnswer` | Archive objects one repair answer reads through for events this service wrote and has archived; an object is read whole. An answer that reaches it stops, names what it left partial, and is counted on `redelivery_answers_capped` with `kind=archive_budget`; the next ask goes on. `0` turns the read-through off (answers select from the live store only). See [repair reads the archive through](/v1.0.0/resilience/stream-integrity#repair-reads-the-archive-through) |
| `MaxArchiveBytesPerAnswer` | `long` | `67108864` (64 MiB) | `Whizbang__Redelivery__MaxArchiveBytesPerAnswer` | Stored (compressed) archive bytes one repair answer reads, measured from the sizes the archive recorded before any object is read. The answer's first object is always read, whatever its size. See [repair reads the archive through](/v1.0.0/resilience/stream-integrity#repair-reads-the-archive-through) |
| `ArchiveBudgetsPerBackfillAnswer` | `int` | `8` | `Whizbang__Redelivery__ArchiveBudgetsPerBackfillAnswer` | How many ordinary archive read budgets (`MaxArchiveObjectsPerAnswer` objects each) one window of an archived-history backfill reads, within `MaxArchiveBytesPerBackfillAnswer`; below 1 reads as 1. An ordinary answer reads one budget. See [repair reads the archive through](/v1.0.0/resilience/stream-integrity#repair-reads-the-archive-through) |
| `MaxArchiveBytesPerBackfillAnswer` | `long` | `268435456` (256 MiB) | `Whizbang__Redelivery__MaxArchiveBytesPerBackfillAnswer` | Stored (compressed) archive bytes one backfill window reads in all, whatever its object budgets allow; the window's first object is read whatever its size |

## Perspectives

### PerspectiveWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:Perspective` — no registration call needed. `services.Configure<PerspectiveWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Perspective Worker](../workers/perspective-worker#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `PollingIntervalMilliseconds` | `int` | `1000` | `Whizbang__Workers__Perspective__PollingIntervalMilliseconds` | Wake cadence when no NOTIFY signal is in flight and the listener is unavailable |
| `NotifyHealthyPollingIntervalMilliseconds` | `int` | `1000` | `Whizbang__Workers__Perspective__NotifyHealthyPollingIntervalMilliseconds` | Safety-net cadence when LISTEN/NOTIFY is verified healthy |
| `MaxPerspectiveEventAttempts` | `int?` | `10` | `Whizbang__Workers__Perspective__MaxPerspectiveEventAttempts` | Apply failures (`failures` column) before moving to `wh_dead_letters`; `attempts` counts leases and is diagnostic only |
| `LeasedWithoutFailureWarningAttempts` | `int?` | `25` | `Whizbang__Workers__Perspective__LeasedWithoutFailureWarningAttempts` | Leases after which a queued row with no failure recorded is warned about once and counted; `null` turns it off. **Details:** [rows leased without a failure](../workers/perspective-worker#rows-leased-without-a-failure) |
| `UnregisteredPerspectiveCleanup:Enabled` | `bool` | `true` | `Whizbang__Workers__Perspective__UnregisteredPerspectiveCleanup__Enabled` | Remove the cursors, queued rows and snapshots of a perspective no service runs. **Details:** [perspectives no longer registered](../../fundamentals/perspectives/rewind#perspectives-no-longer-registered) |
| `UnregisteredPerspectiveCleanup:BatchCursors` | `int` | `1000` | `Whizbang__Workers__Perspective__UnregisteredPerspectiveCleanup__BatchCursors` | Cursors one cleanup batch removes |
| `UnregisteredPerspectiveCleanup:MaxBatchesPerCycle` | `int` | `10` | `Whizbang__Workers__Perspective__UnregisteredPerspectiveCleanup__MaxBatchesPerCycle` | Cleanup batches one maintenance cycle runs |
| `UnregisteredPerspectiveCleanup:BatchRows` | `int` | `1000` | `Whizbang__Workers__Perspective__UnregisteredPerspectiveCleanup__BatchRows` | Queued rows one cleanup batch removes of event types no longer read |
| `UnregisteredPerspectiveCleanup:UnreadRowMinAge` | `TimeSpan` | `1.00:00:00` | `Whizbang__Workers__Perspective__UnregisteredPerspectiveCleanup__UnreadRowMinAge` | How old a queued row of an event type its perspective no longer reads must be before it is removed. **Details:** [event types no longer read](../../fundamentals/perspectives/rewind#event-types-no-longer-read) |
| `LeaseSeconds` | `int` | `300` | `Whizbang__Workers__Perspective__LeaseSeconds` | Lease duration for claimed perspective cursors |
| `AbandonStaleInstanceThresholdSeconds` | `int` | `30` | `Whizbang__Workers__Perspective__AbandonStaleInstanceThresholdSeconds` | Grace period before a non-heartbeating instance is abandoned |
| `DebugMode` | `bool` | `false` | `Whizbang__Workers__Perspective__DebugMode` | Keep completed checkpoints for debugging |
| `CollectiveLockBusyCountsAsFailure` | `bool` | `false` | `Whizbang__Workers__Perspective__CollectiveLockBusyCountsAsFailure` | Count a collective that waited out its apply lock as a failed apply (moves the count that drives dead-lettering); off, a busy lock is not a failure and its rows wait to be applied |
| `CollectivePredecessorWaitSeconds` | `int` | `30` | `Whizbang__Workers__Perspective__CollectivePredecessorWaitSeconds` | How long a keyed collective waits for its predecessor before applying without it; `0` or less applies every collective at once. Keep well under `LeaseSeconds` |
| `DrainBatcher:SlidingWindow` | `TimeSpan` | `00:00:00.300` | `Whizbang__Workers__Perspective__DrainBatcher__SlidingWindow` | Debounce window that coalesces perspective signals into one apply pass |
| `DrainBatcher:MaxWait` | `TimeSpan` | `00:00:03` | `Whizbang__Workers__Perspective__DrainBatcher__MaxWait` | Hard cap on how long signals are held before a pass runs |
| `DrainBatcher:MaxSize` | `int` | `1000` | `Whizbang__Workers__Perspective__DrainBatcher__MaxSize` | Signal count that runs a pass at once |
| `PartitionCount` | `int` | `10000` | `Whizbang__Workers__Perspective__PartitionCount` | Partitions for work distribution |
| `IdleThresholdPolls` | `int` | `2` | `Whizbang__Workers__Perspective__IdleThresholdPolls` | Consecutive empty polls before `OnWorkProcessingIdle` |
| `PerspectiveBatchSize` | `int` | `100` | `Whizbang__Workers__Perspective__PerspectiveBatchSize` | Events processed per batch before saving model + checkpoint |
| `MaxConcurrentPerspectives` | `int` | `30` | `Whizbang__Workers__Perspective__MaxConcurrentPerspectives` | Max perspective groups processed concurrently per batch; the effective per-consumer width is clamped against the coordinator gate (note below) |
| `WriteMode` | `PerspectiveWriteMode` | `SetBased` | `Whizbang__Workers__Perspective__WriteMode` | How perspective rows are written: set-based across the batch's streams, per stream, or write-behind (opt-in; needs the `WriteBehind` bounds below); a perspective overrides it with `[PerspectiveWriteMode]`. See [Perspective Write Modes](../../fundamentals/perspectives/write-modes.md#selection) |
| `WriteBehind:MaxModels` | `int?` | none; required when anything writes behind | `Whizbang__Workers__Perspective__WriteBehind__MaxModels` | Most models the write-behind cache holds at once, across every write-behind perspective of the worker. A worker that writes anything behind without it does not start. See [write-behind bounds](../../fundamentals/perspectives/write-modes.md#write-behind-bounds) |
| `WriteBehind:MaxBytes` | `long?` | none; required when anything writes behind | `Whizbang__Workers__Perspective__WriteBehind__MaxBytes` | Most bytes the held models take, as their serialized size. A worker that writes anything behind without it does not start |
| `WriteBehind:MaxFlushIntervalMilliseconds` | `int` | `1000` | `Whizbang__Workers__Perspective__WriteBehind__MaxFlushIntervalMilliseconds` | Longest a model is held before it is flushed, from its first held batch; at most half of `LeaseSeconds` less the lease grace, or the worker does not start |
| `WriteBehind:MaxBatchesPerModel` | `int` | `32` | `Whizbang__Workers__Perspective__WriteBehind__MaxBatchesPerModel` | Most batches one model holds before it is flushed |
| `MaxConcurrentDrainConsumers` | `int` | `4` | `Whizbang__Workers__Perspective__MaxConcurrentDrainConsumers` | Parallel consumer loops on the channel reader; consumers × per-consumer width may use at most half of `WorkCoordinatorGateOptions.MaxConcurrent` (note below) |
| `LifecycleReplay:Lookback` | `TimeSpan` | `1.00:00:00` | `Whizbang__Workers__Perspective__LifecycleReplay__Lookback` | How far back a start replays the last lifecycle stages of events left unfinished; zero turns it off. **Details:** [lifecycle replay](../workers/perspective-worker#lifecycle-replay) |
| `LifecycleReplay:DutyRetryInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Workers__Perspective__LifecycleReplay__DutyRetryInterval` | How long an instance waits before asking again for the duty that keeps the replay on one instance |
| `MaxStreamsPerBatch` | `int` | `300` | `Whizbang__Workers__Perspective__MaxStreamsPerBatch` | Max streams returned per batch from the SQL function |
| `DrainLoopMaxIterations` | `int` | `5` | `Whizbang__Workers__Perspective__DrainLoopMaxIterations` | Cap on per-stream drain-loop refetch iterations; 1 disables |
| `DrainLoopRefetchMinBatch` | `int` | `2` | `Whizbang__Workers__Perspective__DrainLoopRefetchMinBatch` | Minimum events in an iteration to trigger a refetch |
| `DrainBatcher` | `SlidingWindowBatcherOptions` | SlidingWindow=300ms, MaxWait=3s, MaxSize=1000 | `Whizbang__Workers__Perspective__DrainBatcher` | The perspective apply-batching window |
| `RetryOptions` | `WorkerRetryOptions` | `new()` | `Whizbang__Workers__Perspective__RetryOptions` | Completion-acknowledgement retry |
| `OrderGuarantee` | `PerspectiveOrderGuarantee` | `RepairsAfter` | `Whizbang__Workers__Perspective__OrderGuarantee` | What a perspective's rows promise while a rewind is being asked for: `RepairsAfter` (a row can show arrival order until the rewind repairs it) or `NeverShowsStaleOrder` (every row write is fenced by the cursor generation). A perspective's own `[PerspectiveOrderGuarantee]` wins in either direction; a strict perspective with a collective event applied to its model refuses the host's start. **Details:** [order guarantee](../../fundamentals/perspectives/rewind#order-guarantee) |
| `ReplayOrderCatchUp:Mode` | `ReplayOrderCatchUpMode` | `Declare` | `Whizbang__Workers__Perspective__ReplayOrderCatchUp__Mode` | **Transitional, removed before 1.0.** The one-time pass that rewinds read models applied out of replay order: `Declare` (repair, capped per pass), `DryRun` (count and log only) or `Off`. Changing the mode walks the cursors again. **Details:** [replay-order catch-up](../../fundamentals/perspectives/rewind#replay-order-catch-up) |
| `ReplayOrderCatchUp:BatchCursors` | `int` | `200` | `Whizbang__Workers__Perspective__ReplayOrderCatchUp__BatchCursors` | Transitional. Cursors one catch-up batch reads, with their streams |
| `ReplayOrderCatchUp:MaxBatchesPerPass` | `int` | `10` | `Whizbang__Workers__Perspective__ReplayOrderCatchUp__MaxBatchesPerPass` | Transitional. Batches one maintenance pass runs |
| `ReplayOrderCatchUp:MaxRewindsPerPass` | `int` | `100` | `Whizbang__Workers__Perspective__ReplayOrderCatchUp__MaxRewindsPerPass` | Transitional. Rewinds one pass declares in `Declare` mode; the walk resumes at the cursor that would exceed it |

`PerspectiveWorker` clamps its per-consumer drain width to `max(1, min(requested, MaxConcurrent / 2 / MaxConcurrentDrainConsumers))`, so the drain can never hold every gate slot while the completion flusher and lease renewal wait for one. With the defaults (4 consumers against a 50-slot gate) each consumer runs at most 6 (stream, perspective) groups at a time, so raising `MaxConcurrentPerspectives` alone changes nothing until the gate cap (`MaxConcurrent`, or `MaxInFlightCommands` with a Postgres driver) is raised with it. A disabled gate (`MaxConcurrent` of 0 or less) leaves the width as requested. The clamp is logged once at Warning (EventId 61). See [Perspective Worker](../workers/perspective-worker#drain-width-and-the-coordinator-gate). {verified: PerspectiveWorkerParallelismTests.ClampWidthToGate_LeavesHalfTheGateForEverythingElseAsync, PerspectiveWorkerParallelismTests.ClampWidthToGate_NeverBelowOne_AndIgnoresADisabledGateAsync}

### PerspectiveCompletionFlushWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:PerspectiveCompletionFlush` — no registration call needed. `services.Configure<PerspectiveCompletionFlushWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__PerspectiveCompletionFlush__Enabled` | Killswitch |
| `Flusher` | `BatchFlusherOptions` | MaxBatchSize=1000, CoalesceWindowMs=25, ImmediateFlushThreshold=500, ChannelCapacity=20000 | `Whizbang__Workers__PerspectiveCompletionFlush__Flusher` | Inner batch flusher tuning |

### PerspectiveSnapshotOptions

**Configure:** bound automatically from `Whizbang:Perspectives:Snapshots`; `services.Configure<PerspectiveSnapshotOptions>(…)` also applies. **Details:** [Snapshots](../../fundamentals/perspectives/snapshots).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `SnapshotEveryNEvents` | `int` | `100` | `Whizbang__Perspectives__Snapshots__SnapshotEveryNEvents` | Create a snapshot every N events applied to a stream since its newest snapshot, across drains and restarts |
| `MaxSnapshotsPerStream` | `int` | `5` | `Whizbang__Perspectives__Snapshots__MaxSnapshotsPerStream` | Snapshots kept per (stream, perspective); oldest pruned |
| `EphemeralSnapshotEveryNEvents` | `int` | `10` | `Whizbang__Perspectives__Snapshots__EphemeralSnapshotEveryNEvents` | The same interval for EPHEMERAL perspectives |
| `EphemeralMaxSnapshotsPerStream` | `int` | `1` | `Whizbang__Perspectives__Snapshots__EphemeralMaxSnapshotsPerStream` | Snapshots kept for EPHEMERAL perspectives — single slot |
| `Enabled` | `bool` | `true` | `Whizbang__Perspectives__Snapshots__Enabled` | When false, rewinds replay from event zero |
| `RewindSnapshotIntervalEvents` | `int` | `10` | `Whizbang__Perspectives__Snapshots__RewindSnapshotIntervalEvents` | Extra snapshot every N events applied during a rewind replay |
| `UpgradePolicy` | `SnapshotUpgradePolicy` | `RebuildFromEvents` | `Whizbang__Perspectives__Snapshots__UpgradePolicy` | Action when a stored snapshot's serialization version is stale |

### PerspectiveRewindOptions

**Configure:** bound automatically from `Whizbang:Perspectives:Rewind`; `services.Configure<PerspectiveRewindOptions>(…)` also applies. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Perspectives__Rewind__Enabled` | Master switch; when off, out-of-order events are detected but not replayed |
| `StartupScanEnabled` | `bool` | `true` | `Whizbang__Perspectives__Rewind__StartupScanEnabled` | Scan for `RewindRequired` cursors and repair on startup |
| `StartupRewindMode` | `RewindStartupMode` | `Blocking` | `Whizbang__Perspectives__Rewind__StartupRewindMode` | Startup rewinds block polling vs run in background |
| `MaxConcurrentRewinds` | `int` | `3` | `Whizbang__Perspectives__Rewind__MaxConcurrentRewinds` | Cap on concurrent rewind operations |
| `MaxConcurrentRepairRewinds` | `int` | `1` | `Whizbang__Perspectives__Rewind__MaxConcurrentRepairRewinds` | The most repair rewinds (flagged by a writer on a stream with no new event for the perspective, such as the received-stream re-sequence's) one instance runs at a time; past it, the next one is left pending for a later claim, so live work keeps its pace. A rewind live work waits on is never bounded by it. Zero or less puts no bound on them. **Details:** [repair rewinds yield to live work](../../fundamentals/perspectives/rewind#repair-rewinds-yield-to-live-work) |
| `DebounceWindow` | `TimeSpan` | `00:00:05` | `Whizbang__Perspectives__Rewind__DebounceWindow` | Sliding window before executing a rewind |
| `MaxDebounceWindow` | `TimeSpan` | `00:00:30` | `Whizbang__Perspectives__Rewind__MaxDebounceWindow` | Hard cap on debounce duration |
| `MaxFlaggedRewindsCarriedPerPass` | `int` | `1000` | `Whizbang__Perspectives__Rewind__MaxFlaggedRewindsCarriedPerPass` | The most cursors flagged `RewindRequired` with no queued work that one maintenance pass carries (queues their trigger), and the statement size the startup scan carries them in; zero or less carries none. **Details:** [a flag with no queued work](../../fundamentals/perspectives/rewind#a-flag-with-no-queued-work) |
| `FlaggedRewindCarryRetryInterval` | `TimeSpan` | `01:00:00` | `Whizbang__Perspectives__Rewind__FlaggedRewindCarryRetryInterval` | How long a carried flag waits before it is carried again, so a rewind that keeps failing is retried at that cadence |

### PerspectiveSoftDeleteOptions {#perspective-soft-delete-options}

Where the deleted records of a perspective that [soft-deletes](../../fundamentals/perspectives/perspectives-with-actions#soft-delete)
are kept. **Configure:** bound automatically from `Whizbang:Perspectives:SoftDelete`; `services.Configure<PerspectiveSoftDeleteOptions>(…)`
also applies. A perspective's `[DeletedLives]` outranks it, field by field. **Details:**
[retention of deleted records](../../fundamentals/perspectives/perspectives-with-actions#retention-of-deleted-records).
{verified: ProcessWideOptionsBindingTests.PerspectiveSoftDeleteOptions_EveryKeyBinds_AndUnconfiguredKeepsDeletedRecordsWithTheStreamAsync, SoftDeleteRetentionTests.APerspectivesAttribute_OutranksTheConsumersDefault_FieldByFieldAsync}

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `DeletedLives` | `DeletedLivesRetention` | `KeepUntilStreamArchived` | `Whizbang__Perspectives__SoftDelete__DeletedLives` | `KeepUntilStreamArchived` keeps deleted records in the table until the stream is archived; `ArchiveSeparately` moves each out once it has been deleted longer than `ArchiveDeletedLivesAfter` |
| `ArchiveDeletedLivesAfter` | `TimeSpan` | `30.00:00:00` | `Whizbang__Perspectives__SoftDelete__ArchiveDeletedLivesAfter` | How long a deleted record stays in the table under `ArchiveSeparately` |

### CollectiveDefaults {#collectives}

The consumer's norm for every [collective apply](../../fundamentals/messaging/collective-events#collective-options):
its coverage of records that are not plain live records, and its execution bounds. **Configure:** bound automatically
from `Whizbang:Collectives` (enums by name); `services.Configure<CollectiveDefaults>(…)` before `AddWhizbang()` sets values
a present key overrides, and one after it has the last word. A handler's `[CollectiveApplyFor]` and the spec's
per-apply `CollectiveApplyOptions` override it field by field. The settings are process-wide. The values are checked
when the host starts: a coverage treatment of `Inherit`, or a `BatchSize`, `StampPruneBatchSize`,
`StampPruneMaxBatchesPerCycle`, `RecaptureBatchSize`, `MaxBatchesPerCycle`, `DriftReportCountCap` or `ReplayCollectiveReadBatchSize` below 1, fails naming
the key. A `Whizbang:Postgres` collective key of an earlier release is reported at startup as removed, naming its
`Whizbang:Collectives` replacement.
{verified: CollectiveDefaultsRegistrationTests.CollectiveDefaults_TheBuiltInOnes_OrTheConsumersConfiguredOnesAsync, CollectiveDefaultsStartupValidationTests.ABatchSizeBelowOne_FailsTheStartupValidation_AndAValidOnePassesAsync, CollectiveDefaultsStartupValidationTests.TheReplacedPostgresKeys_AreDeclaredRemoved_NamingTheirReplacementAsync, CollectiveDefaultsRegistrationTests.CollectiveDefaults_ThatInherit_AreRefusedAsync, CollectiveOptionsResolutionTests.Resolve_TakesEachFieldFromTheMostSpecificLayerThatSetsItAsync, CollectiveOptionsResolutionTests.Validate_DefaultsThatInheritOrBatchNothing_AreRefusedAsync}

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `SoftDeletedRows` | `SoftDeletedRowTreatment` | `Apply` | `Whizbang__Collectives__SoftDeletedRows` | What an apply does with a soft-deleted record: `Apply` (update it in place), `Defer` (catch it up after its undelete) or `Skip` (never). Recorded on each apply ([soft-deleted records](../../fundamentals/messaging/collective-events#soft-deleted-records)) |
| `ArchivedRows` | `AbsentRowTreatment` | `Defer` | `Whizbang__Collectives__ArchivedRows` | What an apply does with a record archived with its stream: `Defer` (catch it up when it returns, at the point it left) or `Skip`. Recorded on each apply ([absences](../../fundamentals/messaging/collective-events#absences)) |
| `EvictedRows` | `AbsentRowTreatment` | `Defer` | `Whizbang__Collectives__EvictedRows` | What an apply does with a record evicted by row retention: `Defer` (catch it up when it wakes) or `Skip`. Recorded on each apply |
| `BatchSize` | `int` | `1000` | `Whizbang__Collectives__BatchSize` | Rows mutated per batched collective-apply `UPDATE`; at least 1 |
| `StatementTimeoutSeconds` | `int?` | `null` | `Whizbang__Collectives__StatementTimeoutSeconds` | Server-side `statement_timeout` (`SET LOCAL`) per batch; `null` keeps the server or role default |
| `SerializeApplies` | `bool` | `true` | `Whizbang__Collectives__SerializeApplies` | Each batch takes an exclusive advisory lock on (table, scope), serializing applies to the same table and scope across instances; global only |
| `LockWaitSeconds` | `int?` | `30` | `Whizbang__Collectives__LockWaitSeconds` | How long a batch waits for the apply lock before giving up; `null` waits unbounded; global only |
| `LockWaitRenewals` | `int` | `5` | `Whizbang__Collectives__LockWaitRenewals` | How many more waits a batch takes, renewing its lease before each; global only |
| `ReplaySpecCacheCapacity` | `int` | `4096` | `Whizbang__Collectives__ReplaySpecCacheCapacity` | Collectives whose compiled specs one rebuild or rewind keeps, least recently used out; `0` compiles every fold ([a replay compiles each collective once](../../fundamentals/messaging/collective-events#replay-compiles-each-collective-once)) |
| `MaxConcurrentReplayCollectiveReads` | `int` | `4` | `Whizbang__Collectives__MaxConcurrentReplayCollectiveReads` | How many rebuilds' and rewinds' replays of one process read collectives at a time; the rest wait for their turn. Zero or less: no bound ([replays hold one copy of each collective](../../fundamentals/messaging/collective-events#replays-hold-one-copy-of-each-collective)) |
| `ReplayCollectiveReadBatchSize` | `int` | `1000` | `Whizbang__Collectives__ReplayCollectiveReadBatchSize` | Collective streams a replay reads with one read; at least 1 |
| `MaxReplayCollectivesKept` | `int` | `25000` | `Whizbang__Collectives__MaxReplayCollectivesKept` | Collectives, and compiled specs, a rebuild keeps while it folds one batch of rows, so the batch's rows read and compile each once (about 2 KB and 5.5 KB each); past it, each row reads the rest. Zero or less keeps none |
| `RedecisionWarnThreshold` | `int` | `1000` | `Whizbang__Collectives__RedecisionWarnThreshold` | How many applies one rewind may decide again after a history change before it warns, naming the row ([a history change decides again](../../fundamentals/messaging/collective-events#a-history-change-decides-again)) |
| `MaxCatchUpAppliesPerRewind` | `int` | `512` | `Whizbang__Collectives__MaxCatchUpAppliesPerRewind` | Pending applies one rewind decides when a record that was away returns; the rest are decided by the next rewind, at the same point ([capped catch-up](../../fundamentals/messaging/collective-events#absence-catch-up)) |
| `StampPruneBatchSize` | `int` | `1000` | `Whizbang__Collectives__StampPruneBatchSize` | Stamps one batch of the `collective-stamp-prune` step deletes, and stream ledger rows it reads; one transaction a batch; at least 1 ([stamp retention](../../fundamentals/messaging/collective-events#stamp-retention)) |
| `StampPruneMaxBatchesPerCycle` | `int` | `50` | `Whizbang__Collectives__StampPruneMaxBatchesPerCycle` | Batches the stamp prune runs per maintenance cycle; the next cycle resumes at its cursor; at least 1 |
| `RecaptureBatchSize` | `int` | `1000` | `Whizbang__Collectives__RecaptureBatchSize` | Records one page of a recapture's delta, or of the legacy settling pass, replays; at least 1 ([recapturing recorded decisions](../../fundamentals/messaging/collective-events#recapturing-recorded-decisions)) |
| `MaxBatchesPerCycle` | `int` | `50` | `Whizbang__Collectives__MaxBatchesPerCycle` | Pages of a recapture or legacy settling pass one cycle runs; the pass resumes at its stored cursor; at least 1 |
| `FingerprintCheckCapacity` | `int` | `65536` | `Whizbang__Collectives__FingerprintCheckCapacity` | Applies one process remembers having compared with today's code and defaults; `0` compares on every fold ([when the code or the defaults change](../../fundamentals/messaging/collective-events#when-the-code-or-the-defaults-change)) |
| `DriftReportCountCap` | `int` | `10000` | `Whizbang__Collectives__DriftReportCountCap` | Recorded applies the `collective-drift-report` step counts under one changed handler or default, reported as "at least" at the cap; at least 1 |

### PerspectiveRebuildOptions

Settings of every perspective rebuild, whatever its mode. **Configure:** bound automatically from `Whizbang:Perspectives:Rebuild`; `services.Configure<PerspectiveRebuildOptions>(…)` also applies. **Details:** [Batched reads](../../fundamentals/perspectives/rebuild#batched-reads).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `StreamReadBatchSize` | `int` | `100` | `Whizbang__Perspectives__Rebuild__StreamReadBatchSize` | How many streams a rebuild reads the events of with one read; each stream is then folded on its own, in its own order. `1` or below reads each stream on its own |
| `MaxFoldedEventsHeld` | `int` | `20000` | `Whizbang__Perspectives__Rebuild__MaxFoldedEventsHeld` | How many folded events a rebuild in place holds over the rows of one batch before it writes the rows it has folded and goes on with the rest ([batched writes](../../fundamentals/perspectives/rebuild#batched-writes)). Zero or less writes each batch's rows together |
| `StrictHoldTimeout` | `TimeSpan` | `00:02:00` | `Whizbang__Perspectives__Rebuild__StrictHoldTimeout` | How long a rebuild in place of a strict perspective (`NeverShowsStaleOrder`) holds each batch of streams it rewrites; a batch that takes longer loses its hold, and its streams fail rather than write over a worker that resumed. **Details:** [under a rebuild](../../fundamentals/perspectives/rewind#order-guarantee-rebuild) |

### OperationLedgerOptions {#operation-ledger-options}

The service's ledger of long-running operations, starting with perspective rebuilds: every rebuild request is recorded
there, a queued rebuild is claimed from it, and an operator reads an operation's outcome from it. **Configure:** bound
automatically from `Whizbang:Operations` by `AddWhizbang`, whichever data layer the host runs;
`services.Configure<OperationLedgerOptions>(…)` also applies. **Details:** [The operations ledger](../../fundamentals/perspectives/rebuild#operations-ledger).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `FinishedRetention` | `TimeSpan` | `7.00:00:00` | `Whizbang__Operations__FinishedRetention` | How long a finished operation (succeeded, failed, refused or abandoned) is kept, for its outcome to be read, before it is reaped. Unfinished operations are never reaped. Must be greater than zero; the background rebuild worker refuses to start otherwise |

The reap runs on the background rebuild worker at most once an hour and deletes at most 1,000 finished operations per
run, oldest first. {verified: OperationLedgerSqlTests.ReapAsync_DeletesOnlyFinishedOperationsPastTheRetention_UpToTheLimitAsync, OperationLedgerTypesTests.TheRetention_IsBoundFromConfiguration_AndDefaultsToSevenDaysAsync}

### PerspectiveStreamLockOptions

**Configure:** bound automatically from `Whizbang:Perspectives:StreamLock`; `services.Configure<PerspectiveStreamLockOptions>(…)` also applies. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `LockTimeout` | `TimeSpan` | `00:00:30` | `Whizbang__Perspectives__StreamLock__LockTimeout` | Lock validity; must exceed `KeepAliveInterval` |
| `KeepAliveInterval` | `TimeSpan` | `00:00:10` | `Whizbang__Perspectives__StreamLock__KeepAliveInterval` | Keepalive renewal cadence; must be < LockTimeout/2 |

### PerspectiveStreamAffinityOptions

Intra-pod per-stream serialization gate. **Configure:** bound automatically from `Whizbang:Workers:PerspectiveAffinity`; `services.Configure<PerspectiveStreamAffinityOptions>(…)` also applies. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `IdleEvictionWindow` | `TimeSpan` | `00:15:00` | `Whizbang__Workers__PerspectiveAffinity__IdleEvictionWindow` | Idle duration before a stream's gate entry is evictable |
| `SweepInterval` | `TimeSpan` | `00:01:00` | `Whizbang__Workers__PerspectiveAffinity__SweepInterval` | Minimum time between sweeps |
| `LongHoldWarning` | `TimeSpan` | `00:01:00` | `Whizbang__Workers__PerspectiveAffinity__LongHoldWarning` | Age at which a held (stream, perspective) gate is named at Warning (EventId 64) by the affinity-hold watchdog; `00:00:00` turns the watchdog off |

The watchdog runs every `max(5 s, LongHoldWarning / 2)` and reports each hold once when it crosses the threshold and once per further threshold while it persists, naming the processing path and the step the holder is in. See [Perspective Worker](../workers/perspective-worker#affinity-hold-watchdog). {verified: PerspectiveWorkerAffinityHoldWatchdogTests.LongHold_IsNamedAtWarning_OncePerThresholdAsync, PerspectiveWorkerAffinityHoldWatchdogTests.WatchdogOff_ReportsNothingAsync}

### PerspectiveRowRetentionOptions

Operator rung of the row-retention override ladder. **Configure:** bound automatically from `Whizbang:PerspectiveRowRetention` — no registration call needed. `services.Configure<PerspectiveRowRetentionOptions>(…)` still applies and runs before configuration, so a configuration key overrides it.; per-model TTLs via the `Overrides` dictionary (full CLR name → seconds, `null` disables). **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__PerspectiveRowRetention__Enabled` | Global kill switch; false resolves every model to no-TTL |
| `AutoAcknowledge` | `bool` | `true` | `Whizbang__PerspectiveRowRetention__AutoAcknowledge` | Adopt a newly declared `[RowTtl]`/`[RowCap]` window automatically: the maintenance cycle acknowledges the perspective, logs the backlog it found and starts reaping at `RowReapBatchSize` per cycle. `false` keeps the gate: the backlog is reported and nothing is removed until `IWorkCoordinator.AcknowledgeRetentionEnforcementAsync` is called |

## Maintenance

### MaintenanceWorkerOptions

**Configure:** bound automatically from `Whizbang:Workers:Maintenance` — no registration call needed. `services.Configure<MaintenanceWorkerOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Stuck Row Sentinel](../observability/stuck-row-sentinel#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__Maintenance__Enabled` | Killswitch |
| `AllowTableRewrite` | `bool` | `false` | `Whizbang__Workers__Maintenance__AllowTableRewrite` | Whether the post-ready `Rewrite` step may rewrite a table with `VACUUM FULL` (an ACCESS EXCLUSIVE lock) to reclaim space; false = report only. Read with `TableRewriteStrategy` |
| `TableRewrite:PgRepack:Mode` | `PgRepackMode` | `InProcess` | `Whizbang__Workers__Maintenance__TableRewrite__PgRepack__Mode` | Who runs the pg_repack client when `TableRewriteStrategy` is `PgRepack`: `InProcess` (the maintainer-duty instance runs it from the maintenance cycle, within `OnlineRewriteMaxBytesPerCycle`; set explicitly, a host without the client fails start, left at the default it degrades) or `External` (Whizbang starts no process; an operator's job runs it against the queue). [pg_repack](../infrastructure/storage-maintenance#pg-repack) {verified: PgRepackTests.InProcess_WithNoClient_FailsAnExplicitRequirementAsync, PgRepackTests.External_NeverStartsAProcess_NotToProbe_NotToRewriteAsync} |
| `TableRewrite:PgRepack:ClientPath` | `string` | `pg_repack` | `Whizbang__Workers__Maintenance__TableRewrite__PgRepack__ClientPath` | The pg_repack client for `InProcess`: a path, or a name looked up on `PATH`; the same version as the extension {verified: PgRepackTests.Options_BindFromConfigurationThroughAddWhizbangWorkersAsync} |
| `TableRewriteStrategy` | `TableRewriteStrategy` | `Auto` | `Whizbang__Workers__Maintenance__TableRewriteStrategy` | How recorded rewrites run: `Auto` (online from the maintenance cycle through pg_squeeze when it is Ready, else pg_repack in process when it and its client are Ready; with neither, `VACUUM FULL` at boot when `AllowTableRewrite`, otherwise detect and report; never a blue-green rebuild, and it never fails start), `PgSqueeze` (online, through pg_squeeze from the maintenance cycle within `OnlineRewriteMaxBytesPerCycle`; requires the extension, so start fails without it), `PgRepack` (online, through pg_repack; requires the extension, and in process its client program, which the maintenance cycle runs within the same budget), `Online` (whatever the server allows, from the maintenance cycle: pg_squeeze, else pg_repack in process, else a [blue-green rebuild](../infrastructure/storage-maintenance#blue-green-rewrite) of a perspective table; requires nothing), `VacuumFull` (only when `AllowTableRewrite`) or `None`. [Resolution matrix](../infrastructure/storage-maintenance#table-rewrite-strategy) {verified: TableRewriteStrategyTests.Resolve_EachCellOfTheMatrixAsync, TableRewriteStrategyTests.TheSetting_DefaultsToAuto_AndBindsFromConfigurationAsync} |
| `BlueGreenRewriteMaxPerCycle` | `int` | `1` | `Whizbang__Workers__Maintenance__BlueGreenRewriteMaxPerCycle` | The most perspective tables one maintenance cycle rewrites by a blue-green rebuild under `TableRewriteStrategy = Online` when neither pg_squeeze nor pg_repack is usable; their heap bytes also count against `OnlineRewriteMaxBytesPerCycle`, and `0` rebuilds nothing. [Blue-green rewrite](../infrastructure/storage-maintenance#blue-green-rewrite) {verified: OnlineTableRewriteStepTests.BlueGreenRewriteMaxPerCycle_DefaultsToOne_AndBindsFromConfigurationAsync, OnlineTableRewriteStepTests.Online_RebuildsAtMostTheCycleLimit_LargestBloatFirstAsync} |
| `KeptPerspectiveTableRetention` | `TimeSpan` | `14.00:00:00` | `Whizbang__Workers__Maintenance__KeptPerspectiveTableRetention` | How long the table a blue-green rebuild replaced [is kept](../../fundamentals/perspectives/rebuild#the-kept-table-has-a-time-limit) before maintenance drops it; above zero |
| `KeptPerspectiveTableDropLockTimeout` | `TimeSpan` | `00:00:02` | `Whizbang__Workers__Maintenance__KeptPerspectiveTableDropLockTimeout` | The longest that drop waits for its lock before it is left to a later cycle; from 1 millisecond |
| `OnlineRewriteMaxBytesPerCycle` | `long` | `1073741824` (1 GiB) | `Whizbang__Workers__Maintenance__OnlineRewriteMaxBytesPerCycle` | The most bytes (each table's heap plus its TOAST relation) one maintenance cycle rewrites online with `PgSqueeze`, `PgRepack` in process, `Online`, or `Auto` resolved to an online tool, largest bloat first; a table that does not fit waits for a later cycle, a table larger than the whole budget is rewritten alone by a cycle that reaches it before any other table (so that cycle needs disk and WAL headroom of about that table's size), and `0` rewrites nothing. [Online rewrite](../infrastructure/storage-maintenance#online-rewrite-over-budget) {verified: OnlineTableRewriteStepTests.TheBudget_DefaultsToOneGibibyte_AndBindsFromConfigurationAsync, OnlineTableRewriteStepTests.Budget_SkipsATableThatWouldOverrunIt_AndTakesASmallerOneThatFitsAsync, OnlineTableRewriteStepTests.Budget_ATableLargerThanTheWholeBudget_FirstInTheQueue_GetsTheCycleToItselfAsync} |
| `ReindexBloatThreshold` | `double` | `3.0` | `Whizbang__Workers__Maintenance__ReindexBloatThreshold` | How many times its expected size an index on a queue table that churns to empty may grow before the maintenance cycle rebuilds it with `REINDEX INDEX CONCURRENTLY`: one index per cycle across the fleet, the one with the most bytes to give back, at least 1 MiB, invalid leftovers of an interrupted rebuild dropped first. `0` turns it off; any other value must be finite and greater than 1, and start fails otherwise. [Rebuilding queue-table indexes](../infrastructure/storage-maintenance#queue-index-rebuild) {verified: QueueIndexReindexStepTests.TheThreshold_DefaultsToThree_AndBindsFromConfigurationAsync, QueueIndexReindexStepTests.TheThreshold_IsValidatedAsync} |
| `ReindexLockTimeout` | `TimeSpan` | `00:01:00` | `Whizbang__Workers__Maintenance__ReindexLockTimeout` | The longest the queue-index rebuild, the rebuild of a [damaged index](../infrastructure/storage-maintenance#blank-index-entries), or the drop of an invalid leftover, waits for any one lock (applied as `lock_timeout`; the build itself has no time limit). A concurrent rebuild waits for every older transaction while it holds a lock that blocks `ANALYZE`; past the bound it gives up, warns naming the sessions it waited on, drops the copy it left and is tried again on a later cycle. Must be positive; start fails otherwise. [A rebuild never waits for hours](../infrastructure/storage-maintenance#a-rebuild-never-waits-for-hours) {verified: QueueIndexReindexStepTests.TheLockTimeout_DefaultsToOneMinute_AndBindsFromConfigurationAsync, QueueIndexReindexStepTests.Validate_TheLockTimeoutMustBePositiveAsync} |
| `SqueezeLockTimeout` | `TimeSpan` | `00:00:02` | `Whizbang__Workers__Maintenance__SqueezeLockTimeout` | The longest a pg_squeeze rewrite waits for the brief exclusive lock that makes a table safe to squeeze (applied as `lock_timeout`). Needed once per table, and only by one with a column default PostgreSQL never wrote into its older rows. Statements on the table queue behind the wait, so keep it short; past it the table waits for a later cycle. Must be positive and at most 2147483647 milliseconds; start fails otherwise. [Blank index entries](../infrastructure/storage-maintenance#blank-index-entries) {verified: PgSqueezeTableRewriterTests.TheLockTimeout_DefaultsToTwoSeconds_AndBindsFromConfigurationAsync, PgSqueezeTableRewriterTests.TheLockTimeout_IsValidatedAsync} |
| `DamagedIndexStreamsPerCycle` | `int` | `100` | `Whizbang__Workers__Maintenance__DamagedIndexStreamsPerCycle` | The most streams one maintenance cycle rebuilds from their events to repair a perspective table that holds two rows under one key; the rest follow on later cycles. `0` rebuilds none, so such a table is only reported; negative fails start. [Blank index entries](../infrastructure/storage-maintenance#blank-index-entries) {verified: DamagedIndexRepairStepTests.TheStreamsPerCycle_DefaultTo100_BindFromConfiguration_AndAreValidatedAsync} |
| `TableRewriteBloatThreshold` | `double?` | unset: `2.0` when the start rewrites with an online tool (`PgSqueeze`, `PgRepack`, `Online`, or `Auto` resolved to one), `3.0` for `VACUUM FULL` or detection only | `Whizbang__Workers__Maintenance__TableRewriteBloatThreshold` | The bloat ratio at or above which a table is offered for a rewrite. When set, must be finite and greater than 1, and start fails otherwise. Written to `table_rewrite_bloat_threshold` on every start, so a hand edit in `wh_settings` is put back. [Rewrite thresholds](../infrastructure/storage-maintenance#rewrite-thresholds) {verified: TableRewriteSettingsTests.TheThreshold_DefaultsByHowTheStartRewritesAsync, TableRewriteSettingsTests.Validate_RejectsEachValueOutsideItsRangeByNameAsync} |
| `TableRewriteMinRows` | `long?` | unset: `1000` | `Whizbang__Workers__Maintenance__TableRewriteMinRows` | The fewest rows a table must hold to be measured for a rewrite, and the fewest chunks its TOAST relation is measured against. When set, must be 0 or greater. Written to `table_rewrite_min_rows` on every start. [Rewrite thresholds](../infrastructure/storage-maintenance#rewrite-thresholds) {verified: TableRewriteSettingsTests.EveryStart_PublishesAllFourKeysAsync, TableRewriteSettingsTests.Validate_RejectsEachValueOutsideItsRangeByNameAsync} |
| `TableRewriteMinBytes` | `long?` | unset: `67108864` (64 MiB) | `Whizbang__Workers__Maintenance__TableRewriteMinBytes` | The size, in bytes of heap, TOAST and indexes together, at which a table with fewer rows than `TableRewriteMinRows` is measured for a rewrite anyway, so a small table holding a large relation (a dead-letter store whose purged envelopes left their TOAST space) is a candidate. When set, must be 0 or greater. Written to `table_rewrite_min_bytes` on every start. [Rewrite thresholds](../infrastructure/storage-maintenance#rewrite-thresholds) |
| `TableRewriteRegrowthFactor` | `double?` | unset: `1.5` | `Whizbang__Workers__Maintenance__TableRewriteRegrowthFactor` | How far past the ratio its latest rewrite left it a table must regrow before it is offered again: at that ratio times this factor, or the threshold if higher. When set, must be finite and greater than 1. Written to `table_rewrite_regrowth_factor` on every start. [Post-rewrite floor](../infrastructure/storage-maintenance#post-rewrite-floor) {verified: TableRewriteSettingsTests.TheOptions_BindFromTheMaintenanceSectionAsync, RewriteRegrowthFloorSqlTests.TheFactor_IsReadFromItsSettingAsync} |
| `MaintainOnReassignment` | `bool` | `true` | `Whizbang__Workers__Maintenance__MaintainOnReassignment` | Whether an instance that takes the maintainer duty over from another instance vacuums the work tables, as a first assignment always does ([details](../startup/capabilities-and-duties#vacuum-on-acquiring-the-maintainer-duty)) |
| `SkipAcquisitionVacuumWithin` | `TimeSpan` | `00:10:00` | `Whizbang__Workers__Maintenance__SkipAcquisitionVacuumWithin` | A work table the database records as vacuumed (by any instance, or by autovacuum) within this long is not vacuumed again when an instance acquires the maintainer duty, so quick hand-offs vacuum once; `00:00:00` vacuums on every acquisition ([details](../startup/capabilities-and-duties#vacuum-on-acquiring-the-maintainer-duty)) {verified: WorkTableVacuumOnAcquisitionTests.SkipAcquisitionVacuumWithin_DefaultsToTenMinutesAsync, MaintainerAcquisitionVacuumTests.RepeatedQuickHandOffs_VacuumOnce_BecauseTheTablesWereJustVacuumedAsync} |
| `IntervalMinutes` | `int` | `10` | `Whizbang__Workers__Maintenance__IntervalMinutes` | Minutes between maintenance runs |
| `FirstPassJitter` | `double` | `0.5` | `Whizbang__Workers__Maintenance__FirstPassJitter` | The most the first pass after a start waits, as a share of `IntervalMinutes`, drawn at random per start; `0` runs it at once. From 0 to 1; anything else fails host start naming the key. See [the first pass after a start](../../fundamentals/workers/maintenance-steps#the-first-pass-after-a-start) |
| `SealedEpochRefoldsPerTick` | `int` | `64` | `Whizbang__Workers__Maintenance__SealedEpochRefoldsPerTick` | The most sealed digest epochs one maintenance tick of one instance drains from the sealed-epoch refold queue, oldest first. Every running instance drains it on every tick, ahead of the maintainer check and the idle gate, whatever the integrity options; an epoch left waiting longer than two intervals is the `sealed_epoch_refolds_undrained` health fact (#3219). At least 1 (checked at host start). See [a refold a busy epoch defers is queued](/v1.0.0/resilience/stream-integrity#a-refold-a-busy-epoch-defers-is-queued) |
| `FailedCyclesBeforeError` | `int` | `3` | `Whizbang__Workers__Maintenance__FailedCyclesBeforeError` | The cycles in a row a maintenance task or step may fail before the failure is logged once as an error; every failure is still a warning and is counted (`whizbang.maintenance.task_failures`, `whizbang.maintenance.consecutive_failures`). At least 1, checked at host start. [A task that keeps failing is reported](../infrastructure/maintenance#a-task-that-keeps-failing-is-reported) |
| `StuckRowSentinelEnabled` | `bool` | `true` | `Whizbang__Workers__Maintenance__StuckRowSentinelEnabled` | Emit a Warning per stuck outbox/inbox row once per cycle |
| `StuckRowSentinelMaxAttempts` | `int` | `10` | `Whizbang__Workers__Maintenance__StuckRowSentinelMaxAttempts` | Stuck = `attempts > this` and unprocessed |
| `StuckRowSentinelLimit` | `int` | `50` | `Whizbang__Workers__Maintenance__StuckRowSentinelLimit` | Cap on reported stuck rows per cycle |
| `ConcludeExhaustedInboxRows` | `bool` | `true` | `Whizbang__Workers__Maintenance__ConcludeExhaustedInboxRows` | Each cycle concludes the inbox rows past `MaxInboxAttempts` that no dispatcher concluded: a domain message is dead-lettered as `MaxAttemptsExceeded`, keeping its last error, and control-plane traffic is dropped. `false` leaves them to the sentinel's report. [Exhausted rows are concluded](../observability/stuck-row-sentinel#exhausted-rows-are-concluded) {verified: MaintenanceWorkerExhaustedInboxConclusionTests.Disabled_ConcludesNothingAsync} |
| `ExhaustedInboxConcludeLimit` | `int` | `500` | `Whizbang__Workers__Maintenance__ExhaustedInboxConcludeLimit` | The most exhausted inbox rows one cycle concludes; the rest wait for later cycles. Raise it for a few cycles to drain a large backlog faster |
| `DestructionRetryBackoffSeconds` | `int` | `300` | `Whizbang__Workers__Maintenance__DestructionRetryBackoffSeconds` | Backoff before a failed destruction batch is re-offered |
| `MaxDestructionRetries` | `int` | `5` | `Whizbang__Workers__Maintenance__MaxDestructionRetries` | Retries of a failing destruction batch before a forced delete |
| `OnDestroyFailure` | `OnDestroyFailure` | `RetryThenForcedDelete` | `Whizbang__Workers__Maintenance__OnDestroyFailure` | Policy when a `PreDestruction` hook keeps failing |
| `RowReapBatchSize` | `int` | `5000` | `Whizbang__Workers__Maintenance__RowReapBatchSize` | Rows deleted per perspective per cycle by the expiry sweep |
| `LifecycleCompletionRetentionDays` | `int` | `7` | `Whizbang__Workers__Maintenance__LifecycleCompletionRetentionDays` | Days a lifecycle-completion marker is kept before the sweep removes it; `0` disables the sweep. Once `wh_lifecycle_completions` is partitioned, also the window past which a daily partition is dropped, and `0` keeps every partition ([partitioned ledgers](../infrastructure/partitioned-ledgers#row-sweeps)) |
| `RowCapSweepClaimWindowMinutes` | `int` | `60` | `Whizbang__Workers__Maintenance__RowCapSweepClaimWindowMinutes` | Minimum minutes between cap sweeps service-wide |
| `RowGuardCollectLimit` | `int` | `500` | `Whizbang__Workers__Maintenance__RowGuardCollectLimit` | Rows offered per guarded perspective per cycle |
| `RowCascadeDrainLimit` | `int` | `1000` | `Whizbang__Workers__Maintenance__RowCascadeDrainLimit` | Origin evictions claimed from the journal per batch: one batch per cycle with a stream group registered, up to 20 batches per cycle without one ([#2726](https://github.com/whizbang-lib/whizbang/issues/2726)) |
| `SettledFoldIdleDays` | `int` | `90` | `Whizbang__Workers__Maintenance__SettledFoldIdleDays` | Idle days before a stream counts as settled |
| `SettledFoldBatchSize` | `int` | `1000` | `Whizbang__Workers__Maintenance__SettledFoldBatchSize` | Streams folded per settled-fold sweep |
| `SettledFoldClaimWindowHours` | `int` | `24` | `Whizbang__Workers__Maintenance__SettledFoldClaimWindowHours` | Minimum hours between settled folds service-wide |
| `Retention.DeduplicationDays` | `int?` | unset (database: `30`) | `Whizbang__Workers__Maintenance__Retention__DeduplicationDays` | Days a message id stays in the deduplication ledger. Publishes `dedup_retention_days` ([database-side settings](#database-side-settings)) |
| `Retention.StuckInboxDays` | `int?` | unset (database: `7`) | `Whizbang__Workers__Maintenance__Retention__StuckInboxDays` | Days an inbox message that was never processed is kept. Publishes `stuck_inbox_retention_days` |
| `Retention.CompletedInboxPurgeBatchSize` | `int?` | unset (database: `50000`) | `Whizbang__Workers__Maintenance__Retention__CompletedInboxPurgeBatchSize` | The most completed inbox rows one maintenance cycle purges; the rest wait for later cycles, so the purge always fits the maintenance call's command budget. Must be `1` or greater (refused at startup otherwise). Publishes `completed_inbox_purge_batch_size` ([the completed-inbox purge is bounded](../infrastructure/maintenance#completed-inbox-purge-is-bounded)) {verified: RetentionSettingsBridgeTests.EachIntegerOption_PublishesItsKeyAsAnIntegerLiteralAsync, RetentionSettingsValidationTests.ACompletedInboxPurgeBatchBelowOne_IsRejectedByNameAsync, MaintenanceTests.PerformMaintenance_PurgesAtMostTheBatchOfCompletedInboxRows_AndTheRestOnTheNextCycleAsync} |
| `Retention.RecoveredDeadLetterDays` | `int?` | unset (database: `7`) | `Whizbang__Workers__Maintenance__Retention__RecoveredDeadLetterDays` | Days a recovered dead letter is kept after recovery. Publishes `dead_letter_retention_days` |
| `Retention.AbandonedStreamHours` | `int?` | unset (database: `1`) | `Whizbang__Workers__Maintenance__Retention__AbandonedStreamHours` | Hours an owner-less active-stream row sits idle before it is purged. Publishes `abandoned_stream_hours` |
| `Retention.InstanceEvictionTombstoneHours` | `int?` | unset (database: `24`) | `Whizbang__Workers__Maintenance__Retention__InstanceEvictionTombstoneHours` | Hours an instance-eviction tombstone is kept. Publishes `instance_eviction_retention_hours` |
| `Retention.InstanceExitDays` | `int?` | unset (database: `30`) | `Whizbang__Workers__Maintenance__Retention__InstanceExitDays` | Days the record of an instance's exits (`wh_instance_exits`) is kept. Publishes `instance_exit_retention_days`; the next exit's write removes older rows, not the sweep. See [the exit record](../startup/instance-exits#the-exit-record) |
| `Retention.OrphanPerspectiveEventGraceHours` | `int?` | unset (database: `1`) | `Whizbang__Workers__Maintenance__Retention__OrphanPerspectiveEventGraceHours` | Hours an unprocessed perspective event whose source event is missing is kept. Publishes `orphan_perspective_grace_hours` |
| `Retention.CollectiveOrderingHeadDays` | `int?` | unset (database: `7`) | `Whizbang__Workers__Maintenance__Retention__CollectiveOrderingHeadDays` | Days an idle collective-ordering head is kept. Publishes `collective_ordering_head_retention_days` |
| `Retention.LogDays` | `int?` | unset (database: `14`) | `Whizbang__Workers__Maintenance__Retention__LogDays` | Days a framework log entry (`wh_log`) is kept. Publishes `log_retention_days` |
| `Retention.ScheduleRunDays` | `int?` | unset (database: `30`) | `Whizbang__Workers__Maintenance__Retention__ScheduleRunDays` | Days a schedule run is kept; each schedule's newest run is always kept. Publishes `schedule_run_retention_days` |
| `Retention.StreamPurgeAuditDays` | `int?` | unset (database: `0`) | `Whizbang__Workers__Maintenance__Retention__StreamPurgeAuditDays` | Days a stream-purge audit entry is kept; `0` keeps the audit forever. Publishes `stream_purge_audit_retention_days` |
| `Retention.IntegrityLedgerMaxEntries` | `int?` | unset (database: `100000`) | `Whizbang__Workers__Maintenance__Retention__IntegrityLedgerMaxEntries` | The most entries the integrity ledger keeps, most recently touched first. Publishes `integrity_ledger_max_entries` |
| `Retention.CollectiveApplyProgressDays` | `int?` | unset (database: `7`) | `Whizbang__Workers__Maintenance__Retention__CollectiveApplyProgressDays` | Days a finished collective apply's progress record is kept; never swept while its collective's work row is pending, and an abandoned record goes with its dead letter instead ([ledger retention](../../fundamentals/workers/maintenance-steps#ledger-retention)). Publishes `collective_apply_progress_retention_days` |
| `Retention.TraceDays` | `int?` | unset (database: `30`) | `Whizbang__Workers__Maintenance__Retention__TraceDays` | Days a trace (one event's trip, distilled from its staged metadata) is kept; within it the event's full metadata is rebuilt exactly ([retention](../../data/event-store#retention)). Publishes `trace_retention_days` {verified: RetentionSettingsBridgeTests.EachIntegerOption_PublishesItsKeyAsAnIntegerLiteralAsync, MetadataDistillationSqlTests.Retention_EachWindow_RemovesOnlyWhatIsPastItAsync} |
| `Retention.RouteIdleDays` | `int?` | unset (database: `365`) | `Whizbang__Workers__Maintenance__Retention__RouteIdleDays` | Days a route is kept after it was last taken; a route still taken is never removed ([retention](../../data/event-store#retention)). Publishes `route_idle_days` {verified: RetentionSettingsBridgeTests.EachIntegerOption_PublishesItsKeyAsAnIntegerLiteralAsync, MetadataDistillationSqlTests.Retention_EachWindow_RemovesOnlyWhatIsPastItAsync} |
| `Partitioning.Enabled` | `bool` | `false` | `Whizbang__Workers__Maintenance__Partitioning__Enabled` | Convert the framework's time-ordered tables (`wh_log`, `wh_signals`, `wh_lifecycle_completions`) to time partitions and keep them: create ahead, drop past the window ([partitioned ledgers](../infrastructure/partitioned-ledgers#enabling-it)). Publishes `partition_maintenance_enabled` |
| `Partitioning.CreateAhead` | `int` | `3` | `Whizbang__Workers__Maintenance__Partitioning__CreateAhead` | Partition intervals past the current one each cycle makes sure exist; at least `1` |
| `Partitioning.Strategy` | `PartitionManagementStrategy` | `Auto` | `Whizbang__Workers__Maintenance__Partitioning__Strategy` | Who creates partitions: `Auto` (pg_partman where it is already Ready, otherwise the built-in manager; never installs pg_partman), `BuiltIn`, or `PgPartman` (requires the extension, so start fails without it). Expired partitions are always dropped by the built-in manager ([pg_partman](../infrastructure/partitioned-ledgers#pg-partman)) {verified: PartitionManagementStrategyTests.Resolve_EachCellAsync, PartitionManagementStrategyTests.TheSetting_DefaultsToAuto_AndBindsFromConfigurationAsync} |


### RunRequestOptions {#run-requests}

**Configure:** bound automatically from `Whizbang:RunRequests`; no registration call needed. **Details:** [Run scheduled work on demand](../infrastructure/run-on-demand#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__RunRequests__Enabled` | Whether this service takes run requests (`RunMaintenanceNowCommand`, `RunIntegrityNowCommand`, `RunWorkerNowCommand`); while false every request is recorded refused with the reason {verified: RunRequestIntakeTests.WhileRunRequestsAreDisabled_EveryRequestIsRefusedAsync} |
| `Lease` | `TimeSpan` | `00:15:00` | `Whizbang__RunRequests__Lease` | How long the duty holder's claim on a request holds before another instance may reclaim it (its holder died mid-run); renewed after each task {verified: RunRequestExecutorTests.AHolderThatDiesMidRun_HasItsRequestReclaimedOnceTheLeaseLapses_AndItsLateOutcomeIsDroppedAsync} |
| `MaxRequestsPerTick` | `int` | `10` | `Whizbang__RunRequests__MaxRequestsPerTick` | The most requests one maintenance tick claims; the rest wait for the next tick {verified: RunRequestRegistrationTests.AddWhizbangRunRequests_RegistersEverythingOnce_AndBindsItsOptionsAsync} |
| `MaxTargets` | `int` | `64` | `Whizbang__RunRequests__MaxTargets` | The most names one request may name; a request naming more is refused {verified: RunRequestIntakeTests.MoreNamesThanTheLimit_AreRefusedAsync} |
| `MaintenanceWindowStart` | `TimeSpan?` | unset | `Whizbang__RunRequests__MaintenanceWindowStart` | The daily maintenance window's start, as a time of day in UTC (`02:00:00`). Only `table-rewrite` waits for it; unset refuses that request {verified: RunNowActionsTests.ATableRewrite_RunsOnlyInsideTheMaintenanceWindowAsync} |
| `MaintenanceWindowDuration` | `TimeSpan` | `02:00:00` | `Whizbang__RunRequests__MaintenanceWindowDuration` | How long the window lasts; a window may cross midnight {verified: RunRequestRegistrationTests.TheMaintenanceWindow_HoldsFromItsStartForItsDuration_AcrossMidnightAsync} |

### HeavyWorkOptions

The server-wide admission of heavy maintenance and integrity work (table rewrites, the misattributed-origin correction's re-walk, the coverage audit's walk of the store, the ephemeral reap scans), and how long heavy steps are put off after a start. **Configure:** bound automatically from `Whizbang:HeavyWork` by both Postgres drivers, validated at host start. **Details:** [Server-wide admission of heavy work](../infrastructure/storage-maintenance#server-wide-admission-of-heavy-work), [Heavy work after a start](../infrastructure/storage-maintenance#heavy-work-after-a-start). {verified: HeavyWorkOptionsTests.WithoutConfiguration_ThreeAtOnce_UnderFourFifthsOfTheConnections_WaitingUpToAMinuteAsync, HeavyWorkOptionsTests.EverySetting_BindsFromTheHeavyWorkSectionAsync, HeavyWorkOptionsTests.ASettingNoAdmissionCouldHonor_IsRefusedNamingItsKeyAsync}

| Key | Type | Default | Range | Environment variable | Purpose |
|-----|------|---------|-------|----------------------|---------|
| `Enabled` | `bool` | `true` | | `Whizbang__HeavyWork__Enabled` | Heavy work waits for admission. `false` runs it at once, as before the admission |
| `MaxConcurrent` | `int` | `3` | at least 1 | `Whizbang__HeavyWork__MaxConcurrent` | The most pieces of heavy work running at once on the database server, across every database and service on it |
| `MaxBackendShare` | `double` | `0.8` | above 0, at most 1 | `Whizbang__HeavyWork__MaxBackendShare` | The share of the server's `max_connections` its backends may already use for heavy work to be admitted |
| `RetryDelay` | `TimeSpan` | `00:00:15` | above zero | `Whizbang__HeavyWork__RetryDelay` | How long refused work waits before asking again, on average; each wait is drawn from half to one and a half times this |
| `MaxWait` | `TimeSpan` | `00:01:00` | not negative; `00:00:00` asks once | `Whizbang__HeavyWork__MaxWait` | How long refused work keeps asking before it is deferred to its next cycle |
| `StartupDeferralPasses` | `int` | `3` | not negative | `Whizbang__HeavyWork__StartupDeferralPasses` | After a start, heavy maintenance steps first run on a pass drawn from 2 to 1 + this (pass 2, 3 or 4 by default); `0` runs them from the first pass |

A value outside its range fails host start with an error naming the key, such as `Whizbang:HeavyWork:MaxConcurrent must be at least 1; it is 0.`

### MetadataHistoryConversionOptions {#metadata-history-conversion-options}

How much of the historical metadata conversion one maintenance cycle does. **Configure:** bound automatically from `Whizbang:Workers:Maintenance:MetadataHistoryConversion`, with no registration call needed, and validated when the host starts. **Details:** [The cycle's budget](../../data/event-store#history-conversion-budget).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `BatchSize` | `int` | `1000` | `Whizbang__Workers__Maintenance__MetadataHistoryConversion__BatchSize` | Event rows one batch reads, one transaction. At least 1 {verified: MetadataHistoryConversionOptionsTests.Options_BindFromConfiguration_AndAreValidatedAtStartAsync, MetadataHistoryConversionOptionsTests.Validator_RejectsABudgetThatConvertsNothing_NamingTheKeyAsync} |
| `MaxBatchesPerCycle` | `int` | `200` | `Whizbang__Workers__Maintenance__MetadataHistoryConversion__MaxBatchesPerCycle` | Batches one cycle runs at most. At least 1 {verified: MetadataHistoryConversionOptionsTests.Options_BindFromConfiguration_AndAreValidatedAtStartAsync} |
| `TimeBudget` | `TimeSpan` | `00:00:30` | `Whizbang__Workers__Maintenance__MetadataHistoryConversion__TimeBudget` | No batch starts once this has passed since the cycle's first, on the host's `TimeProvider`; a batch in progress is never cut short. Greater than zero {verified: MetadataHistoryConversionSqlTests.Step_StopsStartingBatches_OnceTheTimeBudgetHasPassedAsync} |

The `Retention` windows are database-side settings: each cycle publishes the ones you set to `wh_settings` before
the sweep reads them, and leaves the ones you do not set alone. See [Database-side settings](#database-side-settings).

### OperationalRetentionOptions {#operational-retention-options}

How long the records cleanup and integrity keep about their own work rest before the maintenance cycle removes them. **Configure:** bound automatically from `Whizbang:OperationalRetention`. **Details:** [Operational Retention](../infrastructure/operational-retention).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__OperationalRetention__Enabled` | Run the operational retention sweep in the maintenance cycle |
| `Default` | `TimeSpan` | `14.00:00:00` | `Whizbang__OperationalRetention__Default` | Resting period of every category without its own. Must be positive (checked at host start) |
| `RepairLedger`, `RewriteLog`, `Deliveries`, `Reports`, `PairHistory`, `RecheckRuns`, `Queues`, `MaintenanceRuns`, `CarriedDetail` | `TimeSpan?` | unset (the default) | `Whizbang__OperationalRetention__<Category>` | A category's own resting period. Must be positive when set (checked at host start). See [categories](../infrastructure/operational-retention#categories) |
| `BatchSize` | `int` | `1000` | `Whizbang__OperationalRetention__BatchSize` | Rows removed per table per batch. Must be at least 1 (checked at host start) |
| `MaxBatchesPerCycle` | `int` | `10` | `Whizbang__OperationalRetention__MaxBatchesPerCycle` | Batches one maintenance cycle runs at most. Must be at least 1 (checked at host start) |

## Stream Integrity

### StreamIntegrityOptions

Self-healing continuity checking; the defaults are the recommended posture. **Configure:** bound automatically from `Whizbang:StreamIntegrity`; no registration call is needed. `services.Configure<StreamIntegrityOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Stream Integrity](../../resilience/stream-integrity#how-the-phases-unfold-from-a-cold-start). On the Dapper driver every integrity switch defaults to off and a switch configured on is refused at start: [What the Dapper driver refuses at startup](../../data/drivers#what-dapper-refuses-at-startup).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `CheckpointsEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__CheckpointsEnabled` | Publish periodic continuity checkpoints. Off: unpublished checkpoints are swept from the outbox each maintenance cycle |
| `CheckpointIntervalSeconds` | `int` | `60` | `Whizbang__StreamIntegrity__CheckpointIntervalSeconds` | Checkpoint cadence |
| `CheckpointHeartbeatMinutes` | `int` | `15` | `Whizbang__StreamIntegrity__CheckpointHeartbeatMinutes` | The longest an origin goes without a checkpoint: an unmoved window is sent only at this heartbeat, and a consumer calls an origin stale after it plus two intervals. 0 sends every interval. See [Checkpoints go out on change](/v1.0.0/resilience/stream-integrity#checkpoints-go-out-on-change) |
| `GapDetectionEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__GapDetectionEnabled` | Verify received counts against other origins' checkpoints. Off: received checkpoints are swept from the inbox each maintenance cycle |
| `RepairMode` | `IntegrityRepairMode` | `ReportOnly` | `Whizbang__StreamIntegrity__RepairMode` | What to do with a confirmed gap: report and let an operator decide; `AutoRepairCapped` is the opt-in to self-healing with storm caps. Bilateral: a `ReportOnly` service also declines re-delivery requests as an origin, drops re-delivery bundles as a consumer, and sweeps parked repair rows in maintenance, so healing needs the opt-in on both sides |
| `MaxAutoRepairRequestsPerCheckpoint` | `int` | `10` | `Whizbang__StreamIntegrity__MaxAutoRepairRequestsPerCheckpoint` | Storm cap on auto-repair requests per received checkpoint |
| `RepairTopic` | `string?` | `null` (own command inbox, else first consumed destination) | `Whizbang__StreamIntegrity__RepairTopic` | Wire topic directed integrity traffic (manifest and redelivery requests and answers) reaches this service on, advertised on its checkpoint. Unset: the command inbox the namespace inbox strategy provisioned for this service, which only it subscribes to; a service with none falls back to its first consumed destination and logs once that the topic is shared. See [directed integrity traffic](/v1.0.0/resilience/stream-integrity#directed-integrity-traffic) |
| `ControlMessageTimeToLiveMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__ControlMessageTimeToLiveMinutes` | How long a directed integrity control message lives at the broker before it expires. Integrity requests are regenerated every cycle, so an expired one is asked again. Must be at least 1 (checked at host start). See [integrity control messages expire](/v1.0.0/resilience/stream-integrity#integrity-control-message-ttl) |
| `ControlMessageHeadroomBytes` | `int` | `16384` | `Whizbang__StreamIntegrity__ControlMessageHeadroomBytes` | Room left for the broker's headers and the destination's properties: every directed integrity message is measured serialized against the transport's `MaxMessageSizeBytes` less this, split to fit, and a part that cannot fit is not sent but counted in the `oversized_integrity_messages` health fact (#3215). Not negative (checked at host start). See [integrity messages fit the transport](/v1.0.0/resilience/stream-integrity#integrity-messages-fit-the-transport) |
| `BackfillOnSubscriptionGrowth` | `bool` | `true` | `Whizbang__StreamIntegrity__BackfillOnSubscriptionGrowth` | On consumed-type-set growth, queue a paced backfill of each new type's history (needs `RepairMode` `AutoRepairCapped`). See [paced backfill](/v1.0.0/resilience/stream-integrity#paced-backfill) |
| `BackfillWindowSize` | `int` | `1000` | `Whizbang__StreamIntegrity__BackfillWindowSize` | Events one backfill window asks an owner for, by the owner's commit sequence; the next window of a type is asked for only once this one is answered. The owner clamps it to its `Whizbang:Redelivery:MaxEventsPerRequest`. Must be at least 1 (checked at host start). See [paced backfill](/v1.0.0/resilience/stream-integrity#paced-backfill) |
| `BackfillEventsPerMinute` | `int` | `6000` | `Whizbang__StreamIntegrity__BackfillEventsPerMinute` | The backfill's pace in events asked for per minute, across every type: each window spends its full size from a token bucket refilled at this rate, holding one minute's worth or one window, whichever is larger. Must be at least 1 (checked at host start) |
| `BackfillMaxConcurrentWindows` | `int` | `2` | `Whizbang__StreamIntegrity__BackfillMaxConcurrentWindows` | Backfill windows awaiting their answer at once, across every type and owner. Must be at least 1 (checked at host start) |
| `BackfillMaxWindowAttempts` | `int` | `3` | `Whizbang__StreamIntegrity__BackfillMaxWindowAttempts` | Times one backfill window is asked without an answer (each waiting `RepairAnswerTimeoutMinutes`) before the type's backfill ends as unanswered, which is how an owner on a release before windowed backfill ends. Must be at least 1 (checked at host start) |
| `AuditEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__AuditEnabled` | Run the scheduled deep audit. Off: this service's unsent manifest requests (outbox) and received manifest answers (inbox) are swept each maintenance cycle; peers' requests are still answered |
| `AuditIntervalMinutes` | `int` | `1440` (daily) | `Whizbang__StreamIntegrity__AuditIntervalMinutes` | Audit cadence |
| `MaxAskSkipMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__MaxAskSkipMinutes` | The longest an audit goes without asking an origin whose state has not moved since the last full match (the seal, its generation, its checkpoint position and the highest position held from it). 0 or less asks every cycle. Also how long a [pinned seal](/v1.0.0/resilience/stream-integrity#a-pinned-seal-is-not-narrowed-again) is not narrowed again while nothing at its position moved. See [Unchanged origins are not asked](/v1.0.0/resilience/stream-integrity#unchanged-origins-are-not-asked) |
| `UnauditedOriginRetentionDays` | `int` | `30` | `Whizbang__StreamIntegrity__UnauditedOriginRetentionDays` | Days this service keeps its integrity state (seal, drill cursors, pending checkpoint gaps, narrowing pin, known-origin row) for an origin it no longer audits, after it was last heard from; an audited origin is never forgotten. 0 or less keeps it forever. See [an origin no longer audited is forgotten](/v1.0.0/resilience/stream-integrity#an-origin-no-longer-audited-is-forgotten) |
| `AuditOnStartup` | `bool` | `true` | `Whizbang__StreamIntegrity__AuditOnStartup` | Run the first deep audit shortly after startup |
| `StartupAuditMaxJitterSeconds` | `int` | `300` | `Whizbang__StreamIntegrity__StartupAuditMaxJitterSeconds` | Max random splay added to the startup audit's 30s floor |
| `AuditSettleWindowMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__AuditSettleWindowMinutes` | Only events older than this are folded, so in-flight delivery never reads as divergence. `0` means no settle hold: every bucket is compared, whatever clock stamped it ([two clocks](/v1.0.0/resilience/stream-integrity#settle-window-two-clocks)) |
| `MaxDigestsPerManifest` | `int` | `500` | `Whizbang__StreamIntegrity__MaxDigestsPerManifest` | Digest rows per manifest chunk. A window richer than one chunk is shortened; one sealed epoch richer than one chunk goes out in chunks the consumer [assembles](../../resilience/stream-integrity#an-answer-in-several-chunks-is-assembled) (#3293) |
| `MaxAutoRepairRequestsPerAudit` | `int` | `25` | `Whizbang__StreamIntegrity__MaxAutoRepairRequestsPerAudit` | Storm cap per manifest comparison on the burst path (`RepairDrainEnabled = false`): the repair requests the comparison sends. With the paced repair drain on it does not apply; `MaxRepairDrainAdmissionsPerComparison` and the drain's free room bound admission instead (#2931). See [repair caps](/v1.0.0/resilience/stream-integrity#repair-caps) |
| `MaxManifestPagesPerAudit` | `int` | `8` | `Whizbang__StreamIntegrity__MaxManifestPagesPerAudit` | Pages of a windowed stream-level answer followed per burst |
| `MaxAuditWindowSequences` | `int` | `500000` | `Whizbang__StreamIntegrity__MaxAuditWindowSequences` | The widest window, in commit sequences, this service answers as an origin for one windowed audit request (five default digest epochs); a shortened answer is marked capped and the consumer asks for the next window. Applied by the origin. Must be at least 1 (checked at host start). See [one audit window is capped](/v1.0.0/resilience/stream-integrity#audit-window-cap) |
| `MaxAuditWindowsPerAudit` | `int` | `5` | `Whizbang__StreamIntegrity__MaxAuditWindowsPerAudit` | Windows one audit walks against one origin, the first included, verified or not; a window that does not verify is not sealed, but the windows after it are still compared. Must be at least 1 (checked at host start). See [the audit walks on, up to a budget](/v1.0.0/resilience/stream-integrity#audit-window-budget) |
| `BulkBackfillThresholdEvents` | `int` | `1000` | `Whizbang__StreamIntegrity__BulkBackfillThresholdEvents` | Type-level deficit at/above which one bulk backfill replaces per-stream drill-down |
| `MaxAutoRebuildsPerAudit` | `int` | `5` | `Whizbang__StreamIntegrity__MaxAutoRebuildsPerAudit` | Storm cap on local rebuilds dispatched per audit cycle |
| `MaxCoverageGapReportsPerAudit` | `int` | `100` | `Whizbang__StreamIntegrity__MaxCoverageGapReportsPerAudit` | Cap on coverage-gap reports per audit cycle |
| `CoverageCatchUpThreshold` | `int` | `50` | `Whizbang__StreamIntegrity__CoverageCatchUpThreshold` | Repairable coverage gaps one lap of the walk may find of a perspective before it is repaired by one bulk catch-up through the rebuild queue instead of `MaxAutoRebuildsPerAudit` streams an audit (#3294). `AutoRepairCapped` only; `0` or negative turns the bulk path off. See [a large backlog is caught up in bulk](/v1.0.0/resilience/stream-integrity#a-large-backlog-is-caught-up-in-bulk) |
| `CoverageCatchUpBatchStreams` | `int` | `500` | `Whizbang__StreamIntegrity__CoverageCatchUpBatchStreams` | Coverage gaps one batch of a bulk catch-up reads from the walk, so the most streams one of its rebuilds names; each batch is one heavy-work admission. At least 1, checked at host start |
| `MaxCoverageWalkStreamsPerQuery` | `int` | `500` | `Whizbang__StreamIntegrity__MaxCoverageWalkStreamsPerQuery` | Most streams one query of the perspective coverage walk visits; `MaxCoverageWalkEventsPerQuery` bounds the same query, and whichever fills first ends it. At least 1, checked at host start. See [how the audit pages](/v1.0.0/resilience/stream-integrity#coverage-audit-exclusions-and-paging) |
| `MaxCoverageWalkEventsPerQuery` | `int` | `2000` | `Whizbang__StreamIntegrity__MaxCoverageWalkEventsPerQuery` | Events [one query of the coverage walk](../../resilience/stream-integrity#the-walk-is-bounded-by-events-and-runs-one-at-a-time) reads. Lower it for shorter queries, and more of them. At least 1 |
| `MaxConcurrentCoverageWalks` | `int` | `1` | `Whizbang__StreamIntegrity__MaxConcurrentCoverageWalks` | Walk queries the service runs at once, across its instances. Behind a transaction pooler keep it below the server connections the pooler gives the service. At least 1 |
| `CoverageWalkQueriesPerTurn` | `int` | `50` | `Whizbang__StreamIntegrity__CoverageWalkQueriesPerTurn` | Queries a walk runs before it rests, so a waiting walk gets its turn. At least 1 |
| `CoverageWalkTurnWait` | `TimeSpan` | `00:00:00.250` | `Whizbang__StreamIntegrity__CoverageWalkTurnWait` | Average rest after a turn, and average wait before a refused walk asks again. Above zero |
| `CoverageWalkBudgetPerAudit` | `TimeSpan` | `00:05:00` | `Whizbang__StreamIntegrity__CoverageWalkBudgetPerAudit` | How long one audit walks the store for coverage gaps; the next audit goes on from there. Does not bound a bulk catch-up. Above zero, checked at host start. See [a lap of a large store takes several audits](/v1.0.0/resilience/stream-integrity#a-lap-of-a-large-store-takes-several-audits) |
| `MaxDivergenceReportsPerManifest` | `int` | `100` | `Whizbang__StreamIntegrity__MaxDivergenceReportsPerManifest` | Cap on divergence reports per manifest comparison |
| `MaxGapReportsPerCheckpoint` | `int` | `100` | `Whizbang__StreamIntegrity__MaxGapReportsPerCheckpoint` | Cap on confirmed-gap reports per received checkpoint |
| `FullSweepEveryNthAudit` | `int` | `7` | `Whizbang__StreamIntegrity__FullSweepEveryNthAudit` | Fallback cadence of the opt-in checks: every Nth audit runs each enabled check whose schedule is not registered on the temporal engine; ≤0 disables the fallback. See [each check has its own schedule](/v1.0.0/resilience/stream-integrity#integrity-check-schedules) |
| `FullSweepCron` | `string?` | `"0 3 * * *"` | `Whizbang__StreamIntegrity__FullSweepCron` | **Alias for one release** of `FullHistoryCompare:Schedule` and `SealRecheck:Schedule`; a section key wins. See [configuration aliases](/v1.0.0/resilience/stream-integrity#configuration-aliases) |
| `MaxEpochVerificationsPerSweep` | `int` | `10000` | `Whizbang__StreamIntegrity__MaxEpochVerificationsPerSweep` | **Alias for one release** of `SealRecheck:MaxEpochsPerRun` |
| `MaxDrillDownTypesPerAudit` | `int` | `10` | `Whizbang__StreamIntegrity__MaxDrillDownTypesPerAudit` | Storm cap on types escalated to stream-level requests |
| `DivergenceReportCooldownMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__DivergenceReportCooldownMinutes` | Minutes an unchanged divergence stays silent after reporting |
| `RepairRequestBackoffSeconds` | `int` | `300` | `Whizbang__StreamIntegrity__RepairRequestBackoffSeconds` | Base seconds between repair requests per divergent bucket (doubles per attempt) |
| `MaxRepairAttemptsPerBucket` | `int` | `8` | `Whizbang__StreamIntegrity__MaxRepairAttemptsPerBucket` | Repair attempts per bucket. The attempt that spends the last one marks the bucket exhausted: it is not asked for again until this store's digest of it changes, its deficit grows, or the idle ledger re-check re-arms it after `GivenUpRearmAfterMinutes` (doubling per re-arm, up to `GivenUpRearmMaxMinutes`). Raising the value does not by itself revive buckets already exhausted. See [what resets the repair ladder](/v1.0.0/resilience/stream-integrity#what-resets-the-repair-ladder) |
| `GivenUpRearmAfterMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__GivenUpRearmAfterMinutes` | Minutes after repair gives up on a ledger row (unhealable, exhausted, or at `MaxRepairAttemptsPerBucket`) before the idle ledger re-check gives it a fresh repair ladder, so the origin is asked again. Each earlier re-arm of the row doubles the wait, up to `GivenUpRearmMaxMinutes`. Must be at least 1 (checked at host start). See [a repair given up on is asked again on a back-off](/v1.0.0/resilience/stream-integrity#a-repair-given-up-on-is-asked-again-on-a-back-off) |
| `GivenUpRearmMaxMinutes` | `int` | `1440` | `Whizbang__StreamIntegrity__GivenUpRearmMaxMinutes` | The longest wait between repair giving up on a ledger row and its re-arm, however often it was re-armed: a gap that stays unrepairable is asked for at most this often. Must be at least `GivenUpRearmAfterMinutes` (checked at host start) |
| `RepairAnswerTimeoutMinutes` | `int` | `180` | `Whizbang__StreamIntegrity__RepairAnswerTimeoutMinutes` | How long a requested bucket waits for its answer (a redelivery bundle) before it may be asked for again. Covers the origin's idle-gated integrity queue (up to `MaxDeferral`) and this service's inbox, and stays inside the daily audit. Must be at least 1 (checked at host start). See [repair waits for its answer](/v1.0.0/resilience/stream-integrity#repair-waits-for-its-answer) |
| `RepairDrainEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__RepairDrainEnabled` | Paced repair drain from the durable ledger instead of per-audit bursts |
| `IdlePollCeilingSeconds` | `int` | `60` | `Whizbang__StreamIntegrity__IdlePollCeilingSeconds` | The longest wait of the repair drain and the subscription backfill while they find nothing; they double from one second up to it. 1 or less keeps the one-second tick. See [Idle pollers back off](/v1.0.0/resilience/stream-integrity#idle-pollers-back-off) |
| `RepairDrainRatePerSecond` | `double` | `5` | `Whizbang__StreamIntegrity__RepairDrainRatePerSecond` | Steady-state repair dispatch rate (token bucket, 2× burst) |
| `RepairDrainBatchSize` | `int` | `50` | `Whizbang__StreamIntegrity__RepairDrainBatchSize` | Max ledger rows claimed per drain pass |
| `MaxRepairDrainBacklog` | `int` | `10000` | `Whizbang__StreamIntegrity__MaxRepairDrainBacklog` | Total bound on the paced repair drain's backlog (per-stream ledger rows, every origin). At the bound, comparisons add no new deficit buckets and defer them to a later audit; tracked buckets keep draining. Must be at least 1 (checked at host start). See [repair caps](/v1.0.0/resilience/stream-integrity#repair-caps) |
| `MaxRepairDrainAdmissionsPerComparison` | `int` | `500` | `Whizbang__StreamIntegrity__MaxRepairDrainAdmissionsPerComparison` | With the paced repair drain on, the most new deficit buckets one manifest comparison adds to the drain's ledger, on top of the drain's free room (the headroom under `MaxRepairDrainBacklog`), which bounds it first. Tracked buckets do not count; the rest are deferred to a later audit. The default is one full manifest chunk, so with the default options the free room is the only bound. Must be at least 1 (checked at host start). Replaces `MaxAutoRepairRequestsPerAudit` as the drain's intake bound (#2931). See [repair caps](/v1.0.0/resilience/stream-integrity#repair-caps) |
| `MaxOutstandingRepairAnswers` | `int` | `500` | `Whizbang__StreamIntegrity__MaxOutstandingRepairAnswers` | The most repair-ledger buckets that may await their answer at once, every origin counted. At the cap the paced repair drain claims nothing, and under it no more than the room left; it resumes as answers land or time out. Answers can land up to `RepairAnswerTimeoutMinutes` after their requests, so the request rate alone does not bound the load they put on this store. 500 is 100 seconds of requests at the default rate. 0 turns the cap off. Must not be negative (checked at host start). See [outstanding repair answers are capped](/v1.0.0/resilience/stream-integrity#outstanding-repair-answers-are-capped) |
| `LedgerRecheckEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__LedgerRecheckEnabled` | When the service is idle, re-check ledger rows whose report has gone stale instead of waiting for the daily audit; a re-check compares and never repairs. Runs on the maintainer under the housekeeping idle gate. See [idle ledger re-check](/v1.0.0/resilience/stream-integrity#idle-ledger-recheck) |
| `LedgerRecheckIntervalSeconds` | `int` | `60` | `Whizbang__StreamIntegrity__LedgerRecheckIntervalSeconds` | Seconds between idle ledger re-check ticks; each tick asks the idle gate first. Must be at least 1 (checked at host start) |
| `LedgerRecheckRowsPerTick` | `int` | `500` | `Whizbang__StreamIntegrity__LedgerRecheckRowsPerTick` | The most ledger rows one re-check tick claims, oldest report first; rows of one origin, type and window share one request. Must be at least 1 (checked at host start) |
| `LedgerRecheckAfterMinutes` | `int` | `120` | `Whizbang__StreamIntegrity__LedgerRecheckAfterMinutes` | A row is re-checked once its last report, and its last re-check, are older than this (twice the default `AuditSettleWindowMinutes`). Must be at least 1 (checked at host start) |
| `LedgerRecheckAnswerWaitMinutes` | `int` | `10` | `Whizbang__StreamIntegrity__LedgerRecheckAnswerWaitMinutes` | How many minutes after its last re-check ask an answered ledger row is asked again while that ask's answer has not been compared (refused by the compare gate or the pair guard, dropped, never sent, or lost to a restart) and the answer is younger than `LedgerRecheckAfterMinutes`. Must be at least 1 (checked at host start). See [an answer never compared is asked again](/v1.0.0/resilience/stream-integrity#an-answer-never-compared-is-asked-again) |
| `UnownedTypeOriginSilenceDays` | `int` | `7` | `Whizbang__StreamIntegrity__UnownedTypeOriginSilenceDays` | How long the origin that reported a ledger row for a type no service owns may be silent (the later of its last checkpoint and the row's last report) before the integrity audit forgets the row. Rows filed under an origin that does not own the type go at once, whatever this says. Must be at least 1 (checked at host start). See [a type no service owns](/v1.0.0/resilience/stream-integrity#a-type-no-service-owns) |
| `IntegrityDeliveryIntervalSeconds` | `int` | `15` | `Whizbang__StreamIntegrity__IntegrityDeliveryIntervalSeconds` | How often the maintainer's integrity delivery drain runs. Integrity deliveries (received checkpoints, manifest requests and chunks, redelivery requests, bundle reconciles) are recorded where they arrive and handled on the maintainer duty's holder, under the housekeeping idle gate. See [integrity work runs on the maintainer](/v1.0.0/resilience/stream-integrity#integrity-work-runs-on-the-maintainer) |
| `IntegrityDeliveryBatchSize` | `int` | `50` | `Whizbang__StreamIntegrity__IntegrityDeliveryBatchSize` | Integrity deliveries leased per round trip of the drain |
| `MaxIntegrityDeliveriesPerPass` | `int` | `500` | `Whizbang__StreamIntegrity__MaxIntegrityDeliveriesPerPass` | The most integrity deliveries one drain pass handles, so a pass admitted by the idle gate (or forced through after `MaxDeferral`) is bounded; the rest waits for the next pass |
| `IntegrityDeliveryLeaseSeconds` | `int` | `300` | `Whizbang__StreamIntegrity__IntegrityDeliveryLeaseSeconds` | How long a leased integrity delivery stays invisible to another drain; covers a maintainer-duty failover that briefly overlaps two drains |
| `MaxIntegrityDeliveryAttempts` | `int` | `5` | `Whizbang__StreamIntegrity__MaxIntegrityDeliveryAttempts` | Attempts before an integrity delivery is dropped with a Warning naming its type and error. Control-plane traffic is dropped, not dead-lettered: the next checkpoint, audit or repair cycle asks again |
| `IntegrityDeliveryRetryBackoffSeconds` | `int` | `30` | `Whizbang__StreamIntegrity__IntegrityDeliveryRetryBackoffSeconds` | Wait before retrying a failed integrity delivery, doubled per further attempt and capped at one hour |
| `EpochClosureEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__EpochClosureEnabled` | **Alias for one release** of `Sealing:Enabled` |
| `MaxEpochClosuresPerMaintenanceCycle` | `int` | `64` | `Whizbang__StreamIntegrity__MaxEpochClosuresPerMaintenanceCycle` | **Alias for one release** of `Sealing:MaxClosuresPerCycle` |
| `Sealing:Enabled` | `bool` | `true` | `Whizbang__StreamIntegrity__Sealing__Enabled` | Close and seal settled digest epochs on the maintenance cadence. See [sealing](/v1.0.0/resilience/stream-integrity#sealing) |
| `Sealing:EpochWidth` | `long` | `100000` | `Whizbang__StreamIntegrity__Sealing__EpochWidth` | Sequence positions per epoch; pinned on a lane when it is first closed. Must be at least 1 (checked at host start) |
| `Sealing:MaxClosuresPerCycle` | `int` | `64` | `Whizbang__StreamIntegrity__Sealing__MaxClosuresPerCycle` | Epochs closed per maintenance cycle across all lanes, one epoch read per closure statement (an epoch closed, or one found blocked by an unsettled event, whose lane the cycle then skips), so also the most closure statements a cycle makes ([one epoch per closure statement](../../resilience/stream-integrity#one-epoch-per-closure-statement)). Must be at least 1 (checked at host start) |
| `Sealing:CutWaitsForConsumers` | `bool` | `false` | `Whizbang__StreamIntegrity__Sealing__CutWaitsForConsumers` | A cut of this service's own history also waits until every consumer reported verifying it (reports from the last 7 days). While `Sealing:Enabled` is on, every cut already waits for this service's own seal. See [a cut waits for the seal](/v1.0.0/resilience/stream-integrity#a-cut-waits-for-the-seal) and [a consumer reports the seal it holds](/v1.0.0/resilience/stream-integrity#a-consumer-reports-the-seal-it-holds) |
| `SealRecheck:Enabled` | `bool` | `false` | `Whizbang__StreamIntegrity__SealRecheck__Enabled` | Recompute sealed epochs and compare each with its seal. See [the seal re-check](/v1.0.0/resilience/stream-integrity#seal-re-check) |
| `SealRecheck:Schedule` | `string?` | `"0 3 * * *"` | `Whizbang__StreamIntegrity__SealRecheck__Schedule` | Cron of the re-check on the temporal engine, splayed per service; empty leaves it to the every-Nth-audit fallback and cancels a stored `wh-seal-recheck` schedule at start, as does turning the re-check off |
| `SealRecheck:Lookback` | `TimeSpan` | `30.00:00:00` | `Whizbang__StreamIntegrity__SealRecheck__Lookback` | Only epochs sealed within this are re-checked. Must be positive (checked at host start) |
| `SealRecheck:RecheckEvery` | `TimeSpan` | `7.00:00:00` | `Whizbang__StreamIntegrity__SealRecheck__RecheckEvery` | Each epoch is re-checked at most once per interval. Must be positive (checked at host start) |
| `SealRecheck:MaxEpochsPerRun` | `int` | `10000` | `Whizbang__StreamIntegrity__SealRecheck__MaxEpochsPerRun` | Epochs recomputed per run across all lanes. Must be at least 1 (checked at host start) |
| `SealRecheck:OnDrift` | `SealDriftAction` | `Refold` | `Whizbang__StreamIntegrity__SealRecheck__OnDrift` | `Refold` rewrites a drifted seal from the store; `ReportOnly` counts and logs it only |
| `FullHistoryCompare:Enabled` | `bool` | `false` | `Whizbang__StreamIntegrity__FullHistoryCompare__Enabled` | Heal the stored digest table, a slice of streams per run, and ask each origin for its history within the lookback. The routine windowed audit and heal are not gated by it. See [the full-history compare](/v1.0.0/resilience/stream-integrity#full-history-compare) |
| `FullHistoryCompare:Lookback` | `TimeSpan` | `90.00:00:00` | `Whizbang__StreamIntegrity__FullHistoryCompare__Lookback` | How far back the compare reaches: the heal covers streams last written within it, the ask starts at the oldest epoch sealed within it. Must be positive. See [the full-history compare](/v1.0.0/resilience/stream-integrity#full-history-compare) |
| `FullHistoryCompare:MaxPerRun` | `int` | `10000` | `Whizbang__StreamIntegrity__FullHistoryCompare__MaxPerRun` | Streams one run heals; the next run resumes after the last of them from a stored cursor. At least 1 |
| `PairGuard:HaltedAlertAfter` | `TimeSpan` | `02:00:00` | `Whizbang__StreamIntegrity__PairGuard__HaltedAlertAfter` | How long a service pair whose eligibility rules differ may stay halted before the guard alerts (a Critical log line and `pair_halt_alerts`). A rollout halts its mixed pairs briefly, which is expected. Must be positive (checked at host start). A pair paused because the two services share no rules version gets one Warning reminder and `pair_rules_version_pause_alerts` instead. See [the pair guard](/v1.0.0/resilience/stream-integrity#the-pair-guard) |
| `PairGuard:BroadcastVersionLookback` | `TimeSpan` | `1.00:00:00` | `Whizbang__StreamIntegrity__PairGuard__BroadcastVersionLookback` | How far back a consumer counts when this service stamps a continuity checkpoint, which every consumer reads: the checkpoint is stamped under the oldest rules version negotiated with a consumer seen within it, axis by axis, and at this service's floor until one is seen, so a consumer on a release that reads only the stamped version still agrees. See [rule version negotiation](/v1.0.0/resilience/stream-integrity#rule-version-negotiation) |
| `FullHistoryCompare:Schedule` | `string?` | `"0 3 * * *"` | `Whizbang__StreamIntegrity__FullHistoryCompare__Schedule` | Cron of the compare on the temporal engine, splayed per service; empty leaves it to the every-Nth-audit fallback and cancels a stored `wh-integrity-sweep` schedule at start, as does turning the compare off |
| `OriginPositionFill:Enabled` | `bool` | `true` | `Whizbang__StreamIntegrity__OriginPositionFill__Enabled` | Ask each origin for the commit sequences of the events this service received from it without one, and fill them from its answer. Runs in the maintenance cycle, idle-gated, on the maintainer. See [filling missing origin positions](/v1.0.0/resilience/stream-integrity#filling-missing-origin-positions) |
| `OriginPositionFill:BatchSize` | `int` | `500` | `Whizbang__StreamIntegrity__OriginPositionFill__BatchSize` | Held events one position request names, read from one origin's walk. Must be at least 1 (checked at host start) |
| `OriginPositionFill:MaxBatchesPerCycle` | `int` | `10` | `Whizbang__StreamIntegrity__OriginPositionFill__MaxBatchesPerCycle` | Position requests one maintenance cycle sends from the re-asks (pending exclusions, place checks, placed children), and as many again from the position walk, each its own budget, so a re-ask backlog never starves the walk (#3217); the walk's rises to the catch-up budget while catching up. With `BatchSize` it bounds the held rows one cycle reads. Must be at least 1 (checked at host start) |
| `OriginPositionFill:LapPause` | `TimeSpan` | `00:30:00` | `Whizbang__StreamIntegrity__OriginPositionFill__LapPause` | The pause before an origin's walk starts over once it reached the end; an event the origin had not stamped yet is asked again on the next lap. Also how long an origin of an earlier release, which answers no origin stream versions, waits before its history is asked for them again ([either service can be upgraded first](../../fundamentals/event-store/origin-version-order#either-service-can-be-upgraded-first)). Must be positive (checked at host start) |
| `OriginPositionFill:UnknownRecheckAfter` | `TimeSpan` | `1.00:00:00` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownRecheckAfter` | How long an origin's unknown answer stands before the event is asked once more; asking again restarts the wait. Must be positive (checked at host start). See [an unknown answer is asked again](/v1.0.0/resilience/stream-integrity#an-unknown-answer-is-asked-again) |
| `OriginPositionFill:UnknownAnswersBeforeResolution` | `int` | `3` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownAnswersBeforeResolution` | Unknown answers after which an event is resolved: excluded by rule when its stream holds the origin's copy of it, otherwise escalated to an operator once. Must be at least 1 (checked at host start). See [an event the origin never stored is resolved](/v1.0.0/resilience/stream-integrity#an-event-the-origin-never-stored-is-resolved) |
| `OriginPositionFill:UnknownAnswersBeforePlacement` | `int` | `1` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownAnswersBeforePlacement` | Unknown answers after which an audit may place a held event in the sealed epoch its digest proves. Must be at least 1 (checked at host start). See [a digest places a held event after one unknown answer](/v1.0.0/resilience/stream-integrity#a-digest-places-a-held-event-after-one-unknown-answer) |
| `OriginPositionFill:UnknownRecheckBackoffFactor` | `double` | `2` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownRecheckBackoffFactor` | From `UnknownAnswersBeforeResolution` unknown answers on, the wait before an event is asked again is `UnknownRecheckAfter` times this factor to the power of the answers past the bound plus one, so asks back off exponentially and the event is escalated to an operator once. Must be a finite number greater than 1 (checked at host start). See [an event the origin keeps answering unknown backs off](/v1.0.0/resilience/stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off) |
| `OriginPositionFill:CatchUpBacklog` | `long` | `10000` | `Whizbang__StreamIntegrity__OriginPositionFill__CatchUpBacklog` | One origin's received events without a position at which a cycle catches up, sending `CatchUpMaxBatchesPerCycle` requests instead of `MaxBatchesPerCycle`. Must be at least 1 (checked at host start). See [catching up a large backlog](/v1.0.0/resilience/stream-integrity#catching-up-a-large-backlog) |
| `OriginPositionFill:CatchUpMaxBatchesPerCycle` | `int` | `400` | `Whizbang__StreamIntegrity__OriginPositionFill__CatchUpMaxBatchesPerCycle` | The most position requests one catching-up cycle sends, each still `BatchSize` events (was 40 before #2862); never fewer than `MaxBatchesPerCycle`, and set to it to turn catching up off. Must be at least 1 (checked at host start) |
| `OriginPositionFill:CatchUpTarget` | `TimeSpan` | `02:00:00` | `Whizbang__StreamIntegrity__OriginPositionFill__CatchUpTarget` | The time a catching-up backlog is sized to drain in: a catching-up cycle sends the requests that ask about the whole backlog within it at the maintenance interval, between `MaxBatchesPerCycle` and `CatchUpMaxBatchesPerCycle`. Must be positive (checked at host start). See [catching up a large backlog](/v1.0.0/resilience/stream-integrity#catching-up-a-large-backlog) |
| `OriginPositionFill:MaxRowsReadPerBatch` | `int` | `2000` | `Whizbang__StreamIntegrity__OriginPositionFill__MaxRowsReadPerBatch` | The most held rows one position request's batch reads to fill its `BatchSize`, passing rows answered unknown within `UnknownRecheckAfter` and rows no comparison reads; never fewer than `BatchSize`. Also the most unknown rows one batch of the [twin re-ask](/v1.0.0/resilience/legacy-composite-children#the-re-ask-runs-in-bounded-batches) reads, and `MaxBatchesPerCycle` the most such batches a cycle runs (#3281). Must be at least 1 (checked at host start). See [filling missing origin positions](/v1.0.0/resilience/stream-integrity#filling-missing-origin-positions) |
| `OriginPositionFill:StreamVersionBatchesPerCycle` | `int` | `10` | `Whizbang__StreamIntegrity__OriginPositionFill__StreamVersionBatchesPerCycle` | Requests one maintenance cycle sends for the origin stream versions of received events stored without one, on a budget of its own beside `MaxBatchesPerCycle`; each names up to `BatchSize` events and reads up to `MaxRowsReadPerBatch` rows. Nothing is asked until every live instance orders streams by origin stream version, and an origin of an earlier release is asked again after `LapPause` until it answers versions. Zero or less asks for none. See [history is given its versions](../../fundamentals/event-store/origin-version-order#history-is-given-its-versions) |
| `OriginPositionFill:WalkBatchesPerTick` | `int` | `10` | `Whizbang__StreamIntegrity__OriginPositionFill__WalkBatchesPerTick` | The position walk's requests on every maintenance tick, on the maintainer, ahead of the idle gate, each of at most `BatchSize` events; applying the answers stays on the idle-gated integrity drain (#3217). `0` asks nothing on the tick; the pass still asks. At least 0 (checked at host start). See [the walk asks on every tick](/v1.0.0/resilience/stream-integrity#the-walk-asks-on-every-tick) |
| `OriginPositionFill:MaxOutstandingWalkAsks` | `int` | `200` | `Whizbang__StreamIntegrity__OriginPositionFill__MaxOutstandingWalkAsks` | Walk requests whose answers may wait to be applied before a tick asks again (200 requests of 500 is 100,000 events), so answers never pile up faster than the drain applies them. At least 1 (checked at host start) |
| `OriginPositionFill:OutstandingWalkAskExpiry` | `TimeSpan` | `04:00:00` | `Whizbang__StreamIntegrity__OriginPositionFill__OutstandingWalkAskExpiry` | How long a walk request whose answer never came counts toward `MaxOutstandingWalkAsks`. Positive (checked at host start) |
| `OriginPositionFill:PlaceVerified` | `bool` | `true` | `Whizbang__StreamIntegrity__OriginPositionFill__PlaceVerified` | Place by verification the received events an origin purged before it kept per-event positions: proven by the origin's stream bucket, bounded by positioned neighbors of one epoch, and verified against the origin's digest of that epoch ([verified placement](../../resilience/stream-integrity#an-event-purged-before-its-position-was-kept-is-placed-by-verification)). Off leaves them waiting for an operator, as before (#2979) |
| `OriginPositionFill:MaxPlacementAsksPerCycle` | `int` | `10` | `Whizbang__StreamIntegrity__OriginPositionFill__MaxPlacementAsksPerCycle` | The most proof and verification asks one maintenance cycle sends for [verified placement](../../resilience/stream-integrity#an-event-purged-before-its-position-was-kept-is-placed-by-verification). Must be at least 1, checked at host start (#2979) |
| `OriginPositionFill:PlacedChildReaskMaxRowsRead` | `int` | `2000` | `Whizbang__StreamIntegrity__OriginPositionFill__PlacedChildReaskMaxRowsRead` | The most held events of the identity streams one placed-child re-ask call reads; the next call goes on where it stopped. At least 1, checked at host start. See [the re-ask](/v1.0.0/resilience/stream-integrity#a-placed-child-without-its-origins-id-is-asked-for-it-again) |
| `OriginPositionFill:UnannouncedOriginWarnAfter` | `TimeSpan` | `7.00:00:00` | `Whizbang__StreamIntegrity__OriginPositionFill__UnannouncedOriginWarnAfter` | How long the oldest identity-unresolved row of an origin that never announced it names composite children's ids waits before the fill names that origin in one Warning. See [identity unresolved](/v1.0.0/resilience/stream-integrity#identity-unresolved-is-not-a-loss) |
| `OriginPositionFill:HeldSubsetMaxCandidates` | `int` | `24` | `Whizbang__StreamIntegrity__OriginPositionFill__HeldSubsetMaxCandidates` | The most held events of a (tenant, type) bucket the held-subset search tries in combinations; a bucket holding more is searched by digest within `HeldSubsetMaxPairs`. At least 1, checked at host start. See [held-subset placement](/v1.0.0/resilience/stream-integrity#a-held-subset-the-digest-difference-names-is-placed) |
| `OriginPositionFill:HeldSubsetMaxCombinations` | `int` | `4096` | `Whizbang__StreamIntegrity__OriginPositionFill__HeldSubsetMaxCombinations` | The most combinations the held-subset search tries for one bucket; past it the bucket is searched by digest within `HeldSubsetMaxPairs`. At least 1, checked at host start |
| `OriginPositionFill:HeldSubsetMaxPairs` | `int` | `100000` | `Whizbang__StreamIntegrity__OriginPositionFill__HeldSubsetMaxPairs` | The most pairs of held events (with any excluded event the origin answered unknown) one held-subset search by digest reads for a bucket (three or four missing; one or two read none), about 450 held events, measured at under 0.2 s. Past it the search places nothing, records `search-over-bound`, logs a warning and states the `held_subset_search_over_bound` health fact. At least 1, checked at host start. See [a held subset is found by its digest past the caps](/v1.0.0/resilience/stream-integrity#a-held-subset-is-found-by-its-digest-past-the-caps) |
| `OriginPositionFill:ExcludePurgedSurplus` | `bool` | `true` | `Whizbang__StreamIntegrity__OriginPositionFill__ExcludePurgedSurplus` | On the consumer: exclude by rule the surplus events their origin proves it [purged with their whole stream](../../resilience/stream-integrity#an-event-of-a-stream-the-origin-purged). Off leaves them to an operator |
| `OriginPositionFill:PurgeEvidenceMargin` | `TimeSpan` | `01:00:00` | `Whizbang__StreamIntegrity__OriginPositionFill__PurgeEvidenceMargin` | On the origin: how long before a purge the events still held around an asked position must have been stored to prove the purge covered the asked event. Must be positive (checked at host start) |
| `OriginPositionFill:SurplusAskMaxEventsPerBucket` | `int` | `5000` | `Whizbang__StreamIntegrity__OriginPositionFill__SurplusAskMaxEventsPerBucket` | The most events of one (tenant, type) bucket of a sealed epoch the origin is asked about when this service holds more of the bucket than the origin folded; a bucket holding more is not asked about, and the audit warns. An event the origin answers it no longer holds is stated as the `origin_lost_positioned_events` health fact. At least 1, checked at host start. See [an event the origin lost](/v1.0.0/resilience/stream-integrity#an-event-the-origin-lost) |
| `OriginPositionFill:UnknownHeavyMinAnswers` | `int` | `1000` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownHeavyMinAnswers` | The fewest recent answers an origin's unknown share is judged over; the sample is kept recent by halving once it passes four times this. At least 1, checked at host start. See [an origin that answers unknown for nearly everything](/v1.0.0/resilience/stream-integrity#an-origin-that-answers-unknown-for-nearly-everything) |
| `OriginPositionFill:UnknownHeavyRatio` | `double` | `0.9` | `Whizbang__StreamIntegrity__OriginPositionFill__UnknownHeavyRatio` | The share of recent answers that are unknown from which an origin is held to the ordinary per-cycle budget, not caught up with, and named once; clears on its own below it. Greater than 0 and at most 1, checked at host start |
| `DoubledDigestBucketRepair:ScanStreamsPerCycle` | `int` | `2000` | `Whizbang__StreamIntegrity__DoubledDigestBucketRepair__ScanStreamsPerCycle` | The most streams one cycle's walk visits looking for buckets a restore before migration 1255 counted twice. At least 1, checked at host start. See [a bucket an older restore counted twice](/v1.0.0/resilience/stream-integrity#a-bucket-an-older-restore-counted-twice) |
| `DoubledDigestBucketRepair:MaxRepairsPerCycle` | `int` | `100` | `Whizbang__StreamIntegrity__DoubledDigestBucketRepair__MaxRepairsPerCycle` | The most marked buckets one cycle repairs, each verified before it is written. At least 1, checked at host start |
| `DoubledDigestBucketRepair:GroupsPerCycle` | `int` | `4` | `Whizbang__StreamIntegrity__DoubledDigestBucketRepair__GroupsPerCycle` | The most (lane, tenant, type) groups the give-back and the rebuild from the archive each take per cycle. At least 1, checked at host start. See [a removed count with no event behind it](/v1.0.0/resilience/stream-integrity#a-removed-count-with-no-event-behind-it) |
| `DoubledDigestBucketRepair:RemovedRowCheckRowsPerCycle` | `int` | `10000` | `Whizbang__StreamIntegrity__DoubledDigestBucketRepair__RemovedRowCheckRowsPerCycle` | The budget, in rows, of one cycle of the walk that checks every group once for a removed count with no event behind it: it checks the groups a removed row or a recorded event names until their removed rows and recorded events reach it, at least one group (#3237). At least 1, checked at host start. See [the walk's pace](/v1.0.0/resilience/stream-integrity#a-removed-count-with-no-event-behind-it) |
| `DoubledDigestBucketRepair:RemovedRowCheckMaxDuration` | `TimeSpan` | `00:00:10` | `Whizbang__StreamIntegrity__DoubledDigestBucketRepair__RemovedRowCheckMaxDuration` | The time one cycle of that walk runs for, read between groups: a cycle starts no further group once it is spent, and always checks at least one. It also bounds a lap over the groups whose check ran out of time (#3312). Must be positive, checked at host start. See [the walk's pace](/v1.0.0/resilience/stream-integrity#a-removed-count-with-no-event-behind-it) |
| `ArchivedPositionIndex:BatchSize` | `int` | `20` | `Whizbang__StreamIntegrity__ArchivedPositionIndex__BatchSize` | Archived objects one read lists when the maintenance step reads back objects archived to an object store before the archive kept their events' positions; a cycle takes as many reads as its time budget allows. Must be at least 1 (checked at host start). See [events archived to an object store keep their position](/v1.0.0/resilience/stream-integrity#events-archived-to-an-object-store-keep-their-position) |
| `ArchivedPositionIndex:MaxCycleDuration` | `TimeSpan` | `00:00:10` | `Whizbang__StreamIntegrity__ArchivedPositionIndex__MaxCycleDuration` | The time one maintenance cycle spends reading those objects back; the cycle also stops once nothing is left or it has read every remaining object once, and the next cycle continues where it stopped. Must be positive (checked at host start) |
| `Exclusions:BatchSize` | `int` | `1000` | `Whizbang__StreamIntegrity__Exclusions__BatchSize` | Events one maintenance batch marks or unmarks when it applies a queued integrity exclusion request. Must be at least 1 (checked at host start). See [integrity exclusions](/v1.0.0/resilience/integrity-exclusions#configuration) |
| `Exclusions:InlineLimit` | `int` | `100` | `Whizbang__StreamIntegrity__Exclusions__InlineLimit` | The most event ids an exclude or unexclude call marks at once; a call naming more, and every selection, is queued for the maintenance step. `0` queues every call. Must not be negative (checked at host start) |
| `Exclusions:LogRetention` | `TimeSpan` | `365.00:00:00` | `Whizbang__StreamIntegrity__Exclusions__LogRetention` | How long the integrity exclusion audit log and finished requests are kept before the maintenance step removes them. Must be positive (checked at host start) |
| `HealthLog:Enabled` | `bool` | `true` | `Whizbang__StreamIntegrity__HealthLog__Enabled` | Report integrity health in the logs: the maintainer's tick logs one line per unhealthy origin pair, one for the service's own findings, or one Information line when everything is healthy. The health gauges are published either way. See [the integrity health report](/v1.0.0/resilience/stream-integrity#integrity-health-report) |
| `HealthLog:Interval` | `TimeSpan` | `01:00:00` | `Whizbang__StreamIntegrity__HealthLog__Interval` | How often the full health report is logged; a change of state is logged at once. Must be positive (checked at host start) |
| `HealthLog:Level` | `LogLevel` | `Warning` | `Whizbang__StreamIntegrity__HealthLog__Level` | The level of the unhealthy lines (EventIds 31640 and 31641). The healthy and recovery lines are Information; `None` silences only the unhealthy lines |
| `HealthLog:DegradedAfter` | `TimeSpan` | `1.00:00:00` (24 hours) | `Whizbang__StreamIntegrity__HealthLog__DegradedAfter` | Report the `stream-integrity` host health component as `Degraded` (never `Unhealthy`) once an origin's seal pin stays active past this age. `TimeSpan.Zero` disables the health-check degradation; must not be negative (checked at host start). See [the integrity health report](/v1.0.0/resilience/stream-integrity#integrity-health-report) |
| `LegacyCompositeChildren:MaxRowsRead` | `int` | `10000` | `Whizbang__StreamIntegrity__LegacyCompositeChildren__MaxRowsRead` | The most rows one identification of legacy composite children reads of each of its three sources for each origin (#3267), so one origin's rows never hide another's; an origin whose read stops there says so (`TruncatedOrigins`, `legacy_child_report_truncated`). At least 1 (checked at host start). See [legacy composite children](/v1.0.0/resilience/legacy-composite-children#configuration) |
| `LegacyCompositeChildren:SampleSize` | `int` | `5` | `Whizbang__StreamIntegrity__LegacyCompositeChildren__SampleSize` | The event ids each group of legacy composite children names. From 0 to 100 (checked at host start) |
| `PublishReportEvents` | `bool` | `false` | `Whizbang__StreamIntegrity__PublishReportEvents` | Publish divergence/gap detections as durable events. Off (the default): unpublished report events are swept from the outbox each maintenance cycle |
| `ReattributionEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__ReattributionEnabled` | Re-attribute this store's history received before origins were recorded to the services that wrote it. Runs on the maintainer under the housekeeping idle gate, and only when owned domains are registered. Also switches the [correction of events stored under an origin that does not own their type](/v1.0.0/resilience/stream-integrity#misattributed-origin-correction), which uses the batch settings below. See [re-attribution](/v1.0.0/resilience/stream-integrity#re-attribution) |
| `ReattributionIntervalSeconds` | `int` | `60` | `Whizbang__StreamIntegrity__ReattributionIntervalSeconds` | Seconds between re-attribution passes. Must be at least 1 (checked at host start) |
| `ReattributionBatchSize` | `int` | `5000` | `Whizbang__StreamIntegrity__ReattributionBatchSize` | Rows one re-attribution batch scans, in commit-sequence order. Must be at least 1 (checked at host start) |
| `MaxReattributionBatchesPerPass` | `int` | `20` | `Whizbang__StreamIntegrity__MaxReattributionBatchesPerPass` | The most re-attribution batches one pass runs, so a pass admitted by the idle gate (or forced through after `MaxDeferral`) is bounded. Must be at least 1 (checked at host start) |
| `VerifiedPercentGaugeEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__VerifiedPercentGaugeEnabled` | Report the derived `verified_percent` and `verified_percent_all_origins` gauges. Off for a team that computes them from `sealed_through` and the checkpoints itself. See [derived completion meters](/v1.0.0/resilience/stream-integrity#derived-completion-meters) |
| `RepairCloseRatioGaugeEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__RepairCloseRatioGaugeEnabled` | Report the derived `repair_close_ratio_percent` gauge: buckets closed over buckets opened across the window, per service. A direction signal (above 100 the backlog shrinks), not how much is left. See [derived completion meters](/v1.0.0/resilience/stream-integrity#derived-completion-meters) |
| `RepairProgressGaugeEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__RepairProgressGaugeEnabled` | *Obsolete.* **Alias for one release** of `RepairCloseRatioGaugeEnabled`; the new key wins when both are set. See [configuration aliases](/v1.0.0/resilience/stream-integrity#configuration-aliases) |
| `BacklogEtaGaugeEnabled` | `bool` | `true` | `Whizbang__StreamIntegrity__BacklogEtaGaugeEnabled` | Report the derived `backlog_eta_seconds` gauge (no measurement while the backlog is flat or growing). With this and `RepairCloseRatioGaugeEnabled` both off, no instance writes or reads the shared tally |
| `CompletionWindowMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__CompletionWindowMinutes` | The rolling window the close ratio and the backlog ETA are computed over; the tally keeps twice it. Must be at least 1 (checked at host start) |
| `RepairProgressWindowMinutes` | `int` | `60` | `Whizbang__StreamIntegrity__RepairProgressWindowMinutes` | *Obsolete.* **Alias for one release** of `CompletionWindowMinutes`; the new key wins when both are set |
| `RepairReceptorLookback` | `TimeSpan` | `7.00:00:00` (seven days) | `Whizbang__StreamIntegrity__RepairReceptorLookback` | How far back, from a repaired event's origin time, this service can prove it never handled the event, and how long the handled ledger keeps its records. A repaired event runs a `[RunOnRepair]` receptor only inside it, clamped to the ledger's coverage; `0` makes every repaired event state only. Must not be negative (checked at host start). See [repaired events and receptors](/v1.0.0/resilience/stream-integrity#repaired-events-and-receptors) |

## Routing

### RoutingOptions

Command and event routing. **Configure:** in code through `.WithRouting(options => …)`; when it is called, four keys under `Whizbang:Routing` are read on top of the code values, so the command-inbox migration can be moved or rolled back, and event types excluded, without a redeploy. **Details:** [Routing](../../fundamentals/dispatcher/routing).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `RouteAllCommandNamespacesToInbox` | `bool` | flipped (all namespaces) | `Whizbang__Routing__RouteAllCommandNamespacesToInbox` | Publish every command namespace to its own inbox entity. `false` rolls the whole flip back |
| `CommandNamespacesToInbox` | `string[]` | empty | `Whizbang__Routing__CommandNamespacesToInbox__0`, `__1`, … | Flip namespaces one at a time; a `*` entry flips all. Naming any namespace replaces the all-namespaces default with exactly this list |
| `RetireSharedInbox` | `bool` | retired | `Whizbang__Routing__RetireSharedInbox` | `false` keeps the legacy shared inbox subscribed (and provisioned) while publishers stay flipped: the dual-delivery rollback step |
| `ExcludedEventTypes` | `IReadOnlySet<string>` | empty | `Whizbang__Routing__ExcludedEventTypes__0`, `__1`, … | Opt-out list of event types excluded at the broker on the subscription of the topic each one is published to; merged with `ExcludeEventType<T>()` in code. Empty keeps every event subscription delivering everything. Excluding a type this service consumes fails startup (see [excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types)) |
| `OwnedDomains` | `IReadOnlySet<string>` | empty | — *code-only* (`OwnDomains(…)`) | Command namespaces this service handles |
| `SubscribedNamespaces` | `IReadOnlySet<string>` | empty | — *code-only* (`SubscribeTo(…)`) | Event namespaces subscribed in addition to the ones discovered from perspectives and receptors |
| `AbsorbedNamespaces` | `IReadOnlySet<string>` | empty | — *code-only* (`AbsorbNamespaces(…)`) | Event namespaces stored locally even with no current consumer, so a later perspective can rebuild from them (see [absorbed namespaces](../../fundamentals/dispatcher/routing#absorbed-namespaces)) |

### ControlClassOptions

Delivery semantics for control-class messages (supersedable signals such as checkpoints): minted with a short time-to-live so a superseded message expires on the broker instead of queueing. **Configure:** bound automatically from `Whizbang:Routing:ControlClass`; `services.Configure<ControlClassOptions>(…)` also applies. The sessionless and non-durable settings are read live, so rolling them back is a configuration change.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Routing__ControlClass__Enabled` | Stamp a time-to-live on control messages. `false` stamps none, so they keep the entity's default lifetime |
| `CadenceMultiplier` | `int` | `2` | `Whizbang__Routing__ControlClass__CadenceMultiplier` | Lifetime as a multiple of the emitter's cadence. Below `1` falls back to `TimeToLiveFloor` |
| `TimeToLiveFloor` | `TimeSpan` | `00:00:30` | `Whizbang__Routing__ControlClass__TimeToLiveFloor` | Shortest derived lifetime. Below about this, a broker round trip plus a consumer restart can outlive a message that was never superseded |
| `TimeToLive` | `TimeSpan?` | `null` (derived) | `Whizbang__Routing__ControlClass__TimeToLive` | Fixed lifetime for every control message; bypasses both the derivation and the floor |
| `SessionlessSubscriptions` | `bool` | `false` | `Whizbang__Routing__ControlClass__SessionlessSubscriptions` | Provision control subscriptions without sessions. Control traffic needs no ordering, and without sessions the broker's delivery-count dead-letter valve works again |
| `NonDurableReceive` | `bool` | `false` | `Whizbang__Routing__ControlClass__NonDurableReceive` | Handle control messages at the receive boundary without an inbox row: receive, run the receptors inline, discard. A failure drops the message instead of dead-lettering it |

### PoisonMessageOptions

The poison-message detector. On session-enabled entities a lock lost to connection death does not increment the broker's delivery count, so its dead-letter valve can never fire; this detector closes that gap for both transports. **Configure:** bound automatically from `Whizbang:Routing:PoisonMessages`; `services.Configure<PoisonMessageOptions>(…)` also applies. **Details:** [Poison message detection](../../messaging/failure-handling#poison-messages).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Routing__PoisonMessages__Enabled` | Master switch; `false` lets every message through every layer |
| `AgeThreshold` | `TimeSpan?` | `null` (derived) | `Whizbang__Routing__PoisonMessages__AgeThreshold` | How long after it was first enqueued a message is reported as aged on receive (`whizbang.message.aged_on_receive`). An aged message is still stored and processed; redelivery loops are bounded by durable observations after storage (see [poison messages](../../fundamentals/dispatcher/routing#poison-messages)). Derived from `LockRenewalDuration`, `MaxDeliveryAttempts` and `AgeThresholdFloor` unless set; set it only when the derivation is wrong for a workload |
| `AgeThresholdFloor` | `TimeSpan` | `00:30:00` | `Whizbang__Routing__PoisonMessages__AgeThresholdFloor` | Lower bound on the derived threshold, so a short lock window does not report legitimately slow work as aged |
| `LockRenewalDuration` | `TimeSpan?` | from the transport (`00:05:00` if none) | `Whizbang__Routing__PoisonMessages__LockRenewalDuration` | The transport's lock-renewal window; Azure Service Bus supplies its `MaxAutoLockRenewalDuration`, so moving that moves the threshold |
| `MaxDeliveryAttempts` | `int?` | from the transport (`10` if none) | `Whizbang__Routing__PoisonMessages__MaxDeliveryAttempts` | The transport's delivery-attempt cap, used by the derivation |
| `MaxDurableObservations` | `int` | `10` | `Whizbang__Routing__PoisonMessages__MaxDurableObservations` | Recorded-then-unsettled redeliveries of one message id tolerated before quarantine: ten is a loop, not a retry |

## Dead Letters and Recovery

### DeadLetterRecoveryOptions

**Configure:** bound by the framework from `Whizbang:DeadLetterRecovery` (`Whizbang__DeadLetterRecovery__Enabled=false` works with no service code); override in code via `services.Configure<DeadLetterRecoveryOptions>(…)`. Per-reason policies via the `PolicyByReason` dictionary. **Details:** [DLQ Recovery](../dead-letter-queue/recovery#custom-policy).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__DeadLetterRecovery__Enabled` | Killswitch for the recovery worker |
| `ScanIntervalMinutes` | `int` | `10` | `Whizbang__DeadLetterRecovery__ScanIntervalMinutes` | Backstop minutes between scans |
| `ScanBatchSize` | `int` | `2000` | `Whizbang__DeadLetterRecovery__ScanBatchSize` | Max DLQ rows fetched per scan cycle |
| `AdaptiveScanBatchEnabled` | `bool` | `true` | `Whizbang__DeadLetterRecovery__AdaptiveScanBatchEnabled` | Size the settled-path scan adaptively: start at `MinScanBatchSize`, grow by `ScanBatchIncreaseStep` per clean saturated scan up to `ScanBatchSize`, halve under pressure. `false` uses `ScanBatchSize` every scan (see [Adaptive scan batch](../dead-letter-queue/recovery#adaptive-scan-batch)) |
| `MinScanBatchSize` | `int` | `50` | `Whizbang__DeadLetterRecovery__MinScanBatchSize` | Starting batch and the floor it backs off to |
| `ScanBatchIncreaseStep` | `int` | `200` | `Whizbang__DeadLetterRecovery__ScanBatchIncreaseStep` | Rows added per clean, saturated scan |
| `ScanBatchChurnThreshold` | `double` | `0.5` | `Whizbang__DeadLetterRecovery__ScanBatchChurnThreshold` | Re-claim/pressure ratio above which the batch halves; a pass forced through the settledness gate counts as full churn |
| `LoopBreakerEnabled` | `bool` | `true` | `Whizbang__DeadLetterRecovery__LoopBreakerEnabled` | Suspend recovery when it is generating the dead letters it recovers |
| `LoopBreakerFreshFraction` | `double` | `0.5` | `Whizbang__DeadLetterRecovery__LoopBreakerFreshFraction` | Share of a batch postdating the last scan that reads as self-inflicted |
| `LoopBreakerConsecutiveCycles` | `int` | `3` | `Whizbang__DeadLetterRecovery__LoopBreakerConsecutiveCycles` | Consecutive self-inflicted cycles before recovery suspends |
| `LoopBreakerCooldownMinutes` | `int` | `60` | `Whizbang__DeadLetterRecovery__LoopBreakerCooldownMinutes` | Minutes suspended before retrying; `0` stays open until restart |
| `WaitForIdle` | `bool` | `true` | `Whizbang__DeadLetterRecovery__WaitForIdle` | Recovery re-drives only when the service is settled, via housekeeping arbitration at the highest rank; `false` re-drives on the scan cadence regardless of load |
| `RetryHeldOnStartup` | `RetryHeldOnStartupMode` | `Off` | `Whizbang__DeadLetterRecovery__RetryHeldOnStartup` | Startup campaign over HELD rows: `Canary` probes each fingerprint cohort and releases on all-probes-recover; `Full` releases everything staggered without probing. See [Canary Recovery](../dead-letter-queue/canary-recovery) |
| `CanaryProbeSize` | `int` | `10` | `Whizbang__DeadLetterRecovery__CanaryProbeSize` | Probe rows per cohort in Canary mode, stratified across message types |
| `ReleaseStaggerMinutes` | `int` | `30` | `Whizbang__DeadLetterRecovery__ReleaseStaggerMinutes` | Window a cohort release is staggered across — release is eligibility for the paced scans, never a firehose |
| `AutoCanaryOnNewGeneration` | `bool` | `true` | `Whizbang__DeadLetterRecovery__AutoCanaryOnNewGeneration` | A new build generation auto-canaries held cohorts (deploys that fix bugs self-heal their cohorts at probe cost); an explicit `RetryHeldOnStartup` mode always wins |
| `GenerationBudget` | `int` | `3` | `Whizbang__DeadLetterRecovery__GenerationBudget` | Distinct build generations whose campaigns may fail before a cohort becomes permanently pending an operator decision |
| `StackBackfillBatchSize` | `int` | `500` | `Whizbang__DeadLetterRecovery__StackBackfillBatchSize` | Dead letters normalized into the relational stack layer per recovery scan; `0` disables the backfill |
| `StackHistoryRetentionDays` | `int` | `90` | `Whizbang__DeadLetterRecovery__StackHistoryRetentionDays` | Rolling retention for the stack-history log (`wh_stack_daily`): the recovery worker prunes daily rows older than this on its idle-gated scan. A non-positive value disables the rolling cleanup — the log is kept forever |
| `PressuredScanBatchSize` | `int` | `20` | `Whizbang__DeadLetterRecovery__PressuredScanBatchSize` | Recovery scan batch when the pass was FORCED through the settledness gate by the bounded-deferral escape — a trickle under load, never a flood (#669) |
| `GenerationReplayStaggerMinutes` | `int` | `30` | `Whizbang__DeadLetterRecovery__GenerationReplayStaggerMinutes` | Window over which a new build's generation replay spreads its re-offers; `0` restores schedule-all-now (#669) |
| `EnableGenerationReplay` | `bool` | `true` | `Whizbang__DeadLetterRecovery__EnableGenerationReplay` | Startup scan auto-replaying rows not yet retried on this build generation |
| `ReplayMissingRegistrationsAfterDeploy` | `bool` | `true` | `Whizbang__DeadLetterRecovery__ReplayMissingRegistrationsAfterDeploy` | The first start of a later build replays each held `SerializerRegistrationMissing` (36) dead letter once, with one attempt; runs only while `EnableGenerationReplay` is on (#3220, see [a missing registration is replayed after a deploy](../dead-letter-queue/recovery#a-missing-registration-is-replayed-after-a-deploy)) |
| `PolicyByReason` | `Dictionary<MessageFailureReason, RecoveryPolicy>` | populated map | `Whizbang__DeadLetterRecovery__PolicyByReason__<Reason>__<Field>` | Per-failure-reason recovery rules (see the recovery page for the default map). `<Reason>` is a `MessageFailureReason` name, matched ignoring case; `<Field>` is `Name`, `MaxRecoveryAttempts`, `Cooldown` or `HoldForReviewAfterExhaustion`. A setting overrides only the field it names on that reason's policy; an unknown reason or an unreadable value changes nothing. {verified: DeadLetterRecoveryPolicyBindingTests.APartialEntry_KeepsTheFieldsItDoesNotNameAsync, DeadLetterRecoveryPolicyBindingTests.AnUnknownReason_ChangesNothingAsync} |

### DeadLetterLoggingOptions {#dead-letter-logging}

The level of the record every dead-letter path logs for a message it dead-letters: EventId 1901,
`MessageDeadLettered`. **Configure:** bound automatically from `Whizbang:DeadLetterLogging` by the worker pipeline
(`AddWhizbangWorkers`) and again by `AddTransportConsumer`, since a host can register the consumer without the
pipeline; registering it twice is harmless. `services.Configure<DeadLetterLoggingOptions>(…)` also applies.
**Details:** [Dead-lettered messages](../observability/logging-categories#dead-lettered-messages).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Level` | `LogLevel` | `Error` | `Whizbang__DeadLetterLogging__Level` | The level of the dead-letter record on every path: the inbox, the outbox publish and drain workers, the perspective worker, the transport consumer, the batchers' flush failure recorders and the Azure Service Bus and RabbitMQ dead-letter drains. `Error` or `Warning`; any other value is refused when the host starts. {verified: DeadLetterLoggingOptionsTests.Default_IsErrorAsync, DeadLetterLoggingOptionsTests.Turnkey_NoSetting_ResolvesErrorAsync, DeadLetterLoggingOptionsTests.Turnkey_LevelWarning_BindsFromConfigurationAsync, DeadLetterLoggingOptionsTests.Validator_AcceptsWarningAndErrorAsync} |

```json{title="Log dead letters at Warning" description="Keeps the dead-letter record below Error for a service whose alerting should not fire on dead letters" category="Configuration" difficulty="BEGINNER" tags=["dead-letter", "logging", "configuration", "DeadLetterLoggingOptions"] tests=["DeadLetterLoggingOptionsTests.Turnkey_LevelWarning_BindsFromConfigurationAsync"]}
{
  "Whizbang": {
    "DeadLetterLogging": {
      "Level": "Warning"
    }
  }
}
```

**Why Error by default.** A dead-lettered message will not be processed unless it is recovered, so its record is
logged where a service that alerts on Error hears about it. A service whose alerting should not fire on dead letters
sets `Warning`, the level dead letters were logged at before. Failures that will be retried are not dead letters and
stay at Warning whatever this says. {verified: DeadLetterLoggingOptionsTests.Default_IsErrorAsync, DeadLetterLoggingOptionsTests.LevelFrom_NoOptions_IsErrorAsync}

**Why only Warning or Error, refused rather than clamped.** `Trace`, `Debug` or `Information` would put a message
that will never succeed below the Warnings its own retried attempts log; `None` would hide it; `Critical` is kept for
failures that put the host or a message's custody at risk. Any of them stops the host at startup with an options
validation error naming the key and the two levels it accepts, for example `Whizbang:DeadLetterLogging:Level is
Information; a dead-lettered message is logged at Error (the default) or Warning, and no other level is accepted.`
It is refused instead of clamped so a setting that does not take effect is never mistaken for one that does.
{verified: DeadLetterLoggingOptionsTests.Validator_RefusesEveryOtherLevel_NamingTheKeyAndTheChoicesAsync, DeadLetterLoggingOptionsTests.Turnkey_UnsupportedLevel_IsRefusedAtStartupAsync}

**One value for every path.** The paths the transports build for themselves (the transport consumer and the Azure
Service Bus and RabbitMQ dead-letter drains, including a drain per namespace or queue fleet) read the same bound
value as the workers. A drainer you construct yourself takes the level as its `deadLetterLogLevel` argument, which
defaults to `Error` and does not read this option.
{verified: DeadLetterLoggingWiringTests.AddWhizbangWorkers_ConfiguredWarning_TheFlushRecordersLogTheRecordAtWarningAsync, DeadLetterLoggingWiringTests.AddTransportConsumer_ConfiguredWarning_TheConsumerLogsDeadLettersAtWarningAsync, AsbDeadLetterDrainerWiringTests.AddAzureServiceBusTransport_ConfiguredWarning_TheDrainerLogsDeadLettersAtWarningAsync, AsbNamespacesDeadLetterDrainerTests.Drain_BuildsEachFleetWithTheDeadLetterLevelAsync, ServiceCollectionExtensionsTests.AddRabbitMQTransport_DeadLetterDrainer_ReadsTheBoundDeadLetterLevelAsync, RabbitMqDeadLetterDrainerTests.Fleet_ConfiguredWarning_ItsQueueDrainersLogTheRecordAtWarningAsync}

**Upgrade note.** Before this option, dead letters were logged at Warning. The default is now Error, so an alert keyed
on Error may start firing for dead letters; set `Whizbang__DeadLetterLogging__Level=Warning` to keep the old
severity.

### HousekeepingCoordinator.Settings

Arbitration tuning for the ranked housekeeping activities (dead-letter recovery, integrity, maintenance). **Configure:** bound by the framework from `Whizbang:Housekeeping` (`Whizbang__Housekeeping__MaxDeferral=02:00:00` works with no service code); a host can also register its own `HousekeepingCoordinator` instance before the framework's TryAdd. **Details:** [Housekeeping Arbitration](../workers/housekeeping-arbitration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxDeferral` | `TimeSpan` | `01:00:00` | `Whizbang__Housekeeping__MaxDeferral` | The longest an activity can be held back by the idle gate: once this much time has passed since its first deferral, the next request forces one pass through (`ProceedDeferralLimit`). Measured per activity (and per integrity requester) and re-armed when a pass completes, so it no longer moves when a tick interval changes. A refusal behind a higher-ranked activity counts toward it, and the first deferral is held in the service's store, so the hour survives a restart ([a higher rank spends the ceiling](../workers/housekeeping-arbitration#a-higher-rank-spends-the-ceiling), [the ceiling survives a restart](../workers/housekeeping-arbitration#the-ceiling-survives-a-restart)). Takes precedence over `MaxConsecutiveDeferrals`; must be positive (a zero or negative value fails options validation at startup). {verified: HousekeepingDeferralCeilingTests.AShortTick_DoesNotForceTheSweepBeforeMaxDeferralAsync, HousekeepingDeferralCeilingTests.ANonPositiveMaxDeferral_IsRejectedByNameAsync} |
| `MaxConsecutiveDeferrals` | `int` | `6` | `Whizbang__Housekeeping__MaxConsecutiveDeferrals` | Legacy fallback. Used only when it is set and `MaxDeferral` is not: busy verdicts tolerated before one pass forces through (`ProceedDeferralLimit`), counted per activity, so the real ceiling is this count times the activity's tick. Prefer `MaxDeferral` |
| `SettledCooldown` | `TimeSpan` | `00:02:00` | `Whizbang__Housekeeping__SettledCooldown` | How long the service must read settled continuously before a sweep is admitted. A bulk load empties its work tables between bursts, so a single settled reading means only "nothing queued right now"; the dwell tells a lull from an ending. `00:00:00` admits on the first settled reading |

### TransportDeadLetterDrainWorkerOptions

**Configure:** bound by the framework from `Whizbang:Workers:TransportDeadLetterDrain`; override in code via `services.Configure<TransportDeadLetterDrainWorkerOptions>(…)`. **Details:** [Transport DLQ Recovery](../dead-letter-queue/transport-recovery#defaults).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Workers__TransportDeadLetterDrain__Enabled` | Killswitch; false leaves broker DLQ messages for manual draining |
| `IntervalMinutes` | `int` | `10` | `Whizbang__Workers__TransportDeadLetterDrain__IntervalMinutes` | Backstop cadence between drain sweeps |
| `MaxPerTick` | `int` | `500` | `Whizbang__Workers__TransportDeadLetterDrain__MaxPerTick` | Max messages re-submitted per drainer per tick |

### ThrottleRetryOptions

In-memory retry budget for broker-side throttling, read by the Azure Service Bus and RabbitMQ publish strategies. **Configure:** bound automatically from `Whizbang:ThrottleRetry`; `services.Configure<ThrottleRetryOptions>(…)` also applies. **Details:** no dedicated page yet (mentioned in [Policy Engine](../infrastructure/policy-engine#other-resilience-components)).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxAttempts` | `int` | `5` | `Whizbang__ThrottleRetry__MaxAttempts` | Max in-memory attempts on throttle, including the initial try |
| `BaseDelay` | `TimeSpan` | `00:00:00.250` | `Whizbang__ThrottleRetry__BaseDelay` | Base delay before the first retry |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__ThrottleRetry__BackoffMultiplier` | Multiplicative growth per retry |
| `MaxDelay` | `TimeSpan` | `00:00:04` | `Whizbang__ThrottleRetry__MaxDelay` | Upper bound on per-attempt delay (total budget ≈ 7.75s at defaults) |

## Transports

### TransportOptions (base class)

Shared knobs every concrete transport inherits; settings are validated against declared transport capabilities at startup (unsupported settings warn and are ignored). **Configure:** no concrete transport derives from this class, so nothing reads it and it has no section ([What Stays Code-Only](#what-stays-code-only)). **Details:** [Transports](../../messaging/transports/transports#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ConcurrentMessageLimit` | `int` | `10` | — *code-only* | Max messages processed concurrently by a single consumer |
| `MessagePrefetchCount` | `int` | `0` (disabled) | — *code-only* | Messages pre-fetched into a local buffer ahead of processing |
| `FailedMessageRetryLimit` | `int` | `10` | — *code-only* | Max deliveries before dead-lettering |
| `AutoProvisionDeadLetterInfrastructure` | `bool` | `true` | — *code-only* | Auto-create DLQ infrastructure |
| `EnableOrderedDelivery` | `bool` | `true` | — *code-only* | Enforce FIFO within a stream/partition |
| `ConcurrentOrderedStreams` | `int` | `64` | — *code-only* | Max ordered streams processed in parallel |
| `AutoProvisionInfrastructure` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__AutoProvisionInfrastructure` | Auto-create topics/subscriptions on subscribe. It decides whether the admin client is registered, so it is read when the transport is registered, from configuration the host registered as an instance (the generic host does); configuration supplied only through a factory leaves the code value. {verified: ServiceCollectionExtensionsTests.AddAzureServiceBusTransport_AutoProvisionInfrastructureFromConfiguration_ShapesTheRegistrationAsync, ServiceCollectionExtensionsTests.AddAzureServiceBusTransport_ConfigurationOnlyFromAFactory_RegistrationFollowsTheCodeValueAsync} |
| `InitialConnectionRetryAttempts` | `int` | `5` | — *code-only* | Startup connection retries before indefinite-retry mode |
| `InitialConnectionRetryDelay` | `TimeSpan` | `00:00:01` | — *code-only* | Delay before the first connection retry |
| `MaxConnectionRetryDelay` | `TimeSpan` | `00:02:00` | — *code-only* | Ceiling on connection retry backoff |
| `ConnectionRetryBackoffMultiplier` | `double` | `2.0` | — *code-only* | Backoff multiplier |
| `RetryConnectionIndefinitely` | `bool` | `true` | — *code-only* | Keep retrying the connection forever |

### AzureServiceBusOptions

**Configure:** bound automatically from `Whizbang:Transports:AzureServiceBus` when the transport is registered; the registration lambda still applies and runs first. **Details:** [Azure Service Bus](../../messaging/transports/azure-service-bus#configuration-options).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `AutoProvisionInfrastructure` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__AutoProvisionInfrastructure` | Auto-create topics/subscriptions on subscribe |
| `SendTimeout` | `TimeSpan` | `00:00:30` | `Whizbang__Transports__AzureServiceBus__SendTimeout` | Max time for a single send before `TimeoutException` |
| `MaxConcurrentCalls` | `int` | `200` | `Whizbang__Transports__AzureServiceBus__MaxConcurrentCalls` | Messages processed in parallel per consumer (non-session mode) |
| `PublishMaxConcurrency` | `int` | `200` | `Whizbang__Transports__AzureServiceBus__PublishMaxConcurrency` | Per-StreamId batches sent in parallel during batch publish |
| `MaxAutoLockRenewalDuration` | `TimeSpan` | `00:05:00` | `Whizbang__Transports__AzureServiceBus__MaxAutoLockRenewalDuration` | How long the client auto-renews a message lock |
| `SubscriptionLockDuration` | `TimeSpan` | `00:05:00` | `Whizbang__Transports__AzureServiceBus__SubscriptionLockDuration` | Broker-side lock duration provisioned onto subscriptions (ASB max) |
| `MaxDeliveryAttempts` | `int` | `10` | `Whizbang__Transports__AzureServiceBus__MaxDeliveryAttempts` | Redeliveries before dead-lettering (set at subscription creation) |
| `DefaultSubscriptionName` | `string` | `default` | `Whizbang__Transports__AzureServiceBus__DefaultSubscriptionName` | Subscription name when none is specified |
| `EnableSessions` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__EnableSessions` | Session-per-StreamId FIFO ordering; non-session subscriptions auto-migrate |
| `MaxConcurrentSessions` | `int` | `200` | `Whizbang__Transports__AzureServiceBus__MaxConcurrentSessions` | Sessions (streams) processed in parallel per consumer |
| `SessionIdleTimeout` | `TimeSpan` | `00:01:00` | `Whizbang__Transports__AzureServiceBus__SessionIdleTimeout` | Max wait for a new message before releasing the session |
| `EnableAdaptiveAcceptors` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__EnableAdaptiveAcceptors` | Scale session acceptors with demand instead of holding `MaxConcurrentSessions` open: start at `AcceptorFloor`, double when sessions fill the pool (or hold ≥ 80% for an interval), step down a quarter per interval once under 25% for `AcceptorShrinkHoldTime`. Applied to the running processor (see [Adaptive acceptors](../../messaging/transports/azure-service-bus#adaptive-acceptors)) |
| `AcceptorFloor` | `int` | `4` | `Whizbang__Transports__AzureServiceBus__AcceptorFloor` | Minimum concurrent acceptors with adaptive acceptors on, so a quiet service still takes the first message of a burst at once. Clamped to `MaxConcurrentSessions` |
| `AcceptorEvaluationInterval` | `TimeSpan` | `00:00:30` | `Whizbang__Transports__AzureServiceBus__AcceptorEvaluationInterval` | How long pressure must hold before the pool grows, the minimum time between decay steps, and the evaluation cadence. Shorter reacts faster but can thrash on noisy occupancy |
| `AcceptorShrinkHoldTime` | `TimeSpan` | `00:05:00` | `Whizbang__Transports__AzureServiceBus__AcceptorShrinkHoldTime` | How long the adaptive pool must stay under 25% occupancy before its first decay step. Shrinks happen only on the periodic tick. Every decrease orphans receivers in the Service Bus SDK, so a longer hold orphans fewer; zero shrinks on the first quiet tick (see [Orphaned receivers](../../messaging/transports/azure-service-bus#orphaned-receivers)) |
| `AcceptorOrphanBudget` | `int` | `500` | `Whizbang__Transports__AzureServiceBus__AcceptorOrphanBudget` | Orphaned receivers one session processor may hold (about 1.2 KB each) before it is recycled at a quiet moment, releasing them. Zero or less turns recycling off; the `whizbang.transport.asb.orphaned_receivers` gauge still reports the count |
| `EnableOpsRateSelfCheck` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__EnableOpsRateSelfCheck` | At each session-enabled subscription start, project the worst-case idle broker-operation rate (subscriptions × `MaxConcurrentSessions` / `SessionIdleTimeout`) and warn above the threshold (see [Idle ops-rate self-check](../../messaging/transports/azure-service-bus#ops-rate-self-check)) |
| `OpsRateWarningThresholdPerSecond` | `double` | `100` | `Whizbang__Transports__AzureServiceBus__OpsRateWarningThresholdPerSecond` | Projected idle operations per second that triggers the warning. A Standard namespace's request quota is on the order of 1,000 ops/sec shared by everything in it |
| `PrefetchCount` | `int` | `50` | `Whizbang__Transports__AzureServiceBus__PrefetchCount` | Messages buffered locally ahead of processing, per receiver |
| `EnableReceiveLivenessWatchdog` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__EnableReceiveLivenessWatchdog` | Detect an "alive but deaf" receiver and replace its subscription |
| `ReceiveLivenessProbeInterval` | `TimeSpan` | `00:01:00` | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessProbeInterval` | Watchdog sweep cadence |
| `ReceiveLivenessSilenceThreshold` | `TimeSpan` | `00:05:00` | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessSilenceThreshold` | Message-less duration before the watchdog checks backlog |
| `ReceiveLivenessStallConfirmation` | `TimeSpan?` | `null` (`MaxAutoLockRenewalDuration` + `SubscriptionLockDuration`, 10 minutes with their defaults) | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessStallConfirmation` | How long the same message must stay the oldest one waiting before the watchdog replaces the subscription, counting only time in which this instance had [room to take it](../../messaging/transports/azure-service-bus#receive-liveness-slots). Keep it at or above your longest message handling time. While it is unset and lock renewal is unlimited, a stall is only logged ([receive liveness](../../messaging/transports/azure-service-bus#receive-liveness)) |
| `ReceiveLivenessBusyCheckInterval` | `TimeSpan` | `00:05:00` | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessBusyCheckInterval` | How often the watchdog checks the oldest waiting message of a subscription that keeps receiving, so a message stuck among others is found too. One admin-plane count and one peek per check. Must be more than zero; creating the transport fails otherwise ([receive liveness](../../messaging/transports/azure-service-bus#receive-liveness)) {verified: AzureServiceBusTransportUnitTests.ReceiveLivenessBusyCheckInterval_DefaultsToFiveMinutesAsync, ReceiveLivenessWatchdogTests.ProbeAsync_BusyCheckIntervalSet_ChecksAReceivingSubscriptionThatOftenAsync} |
| `ReceiveLivenessMaxRecoveryDelay` | `TimeSpan` | `01:00:00` | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessMaxRecoveryDelay` | The longest wait before a subscription is recovered again over the same message; the wait doubles after each recovery that did not help. A value below the confirmation time keeps the confirmation time. Must be more than zero ([when a recovery does not help](../../messaging/transports/azure-service-bus#receive-liveness-repeated)) {verified: AzureServiceBusTransportUnitTests.ReceiveLivenessMaxRecoveryDelay_DefaultsToOneHourAsync, ReceiveLivenessWatchdogTests.ProbeAsync_RecoveryDoesNotHelp_WaitsTwiceAsLongBeforeEachFurtherOneAsync} |
| `ReceiveLivenessRecoverySpread` | `TimeSpan` | `00:02:00` | `Whizbang__Transports__AzureServiceBus__ReceiveLivenessRecoverySpread` | The time over which instances that share a subscription spread the recovery of the same stall; each waits its own share of it longer. `00:00:00` turns the spread off; must not be negative ([several instances](../../messaging/transports/azure-service-bus#receive-liveness-several-instances)) {verified: AzureServiceBusTransportUnitTests.ReceiveLivenessRecoverySpread_DefaultsToTwoMinutesAsync, ReceiveLivenessWatchdogTests.ProbeAsync_RecoverySpread_DelaysThisInstanceByItsShareAsync} |
| `InitialRetryAttempts` | `int` | `5` | `Whizbang__Transports__AzureServiceBus__InitialRetryAttempts` | Connection retries before indefinite-retry mode |
| `InitialRetryDelay` | `TimeSpan` | `00:00:01` | `Whizbang__Transports__AzureServiceBus__InitialRetryDelay` | Delay before the first connection retry |
| `MaxRetryDelay` | `TimeSpan` | `00:02:00` | `Whizbang__Transports__AzureServiceBus__MaxRetryDelay` | Cap on exponential backoff |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__Transports__AzureServiceBus__BackoffMultiplier` | Backoff multiplier |
| `RetryIndefinitely` | `bool` | `true` | `Whizbang__Transports__AzureServiceBus__RetryIndefinitely` | Retry connection forever |

### RabbitMQOptions

**Configure:** bound automatically from `Whizbang:Transports:RabbitMQ` when the transport is registered; the registration lambda still applies and runs first, so a configuration key overrides it. **Details:** [RabbitMQ](../../messaging/transports/rabbitmq#configuration-options).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxChannels` | `int` | `10` | `Whizbang__Transports__RabbitMQ__MaxChannels` | Max pooled channels (one per concurrent publish) |
| `PublishConfirmTimeout` | `TimeSpan` | `00:00:30` | `Whizbang__Transports__RabbitMQ__PublishConfirmTimeout` | How long the broker may stay silent before a publish counts as failed and the outbox sends it again; zero waits without a limit ([publisher confirms](../../messaging/transports/rabbitmq#publisher-confirms)) |
| `MaxDeliveryAttempts` | `int` | `10` | `Whizbang__Transports__RabbitMQ__MaxDeliveryAttempts` | Redeliveries (via `x-delivery-count`) before NACK to the dead-letter exchange |
| `DefaultQueueName` | `string?` | `null` | `Whizbang__Transports__RabbitMQ__DefaultQueueName` | Fallback queue name |
| `PrefetchCount` | `ushort` | `200` | `Whizbang__Transports__RabbitMQ__PrefetchCount` | Broker push-ahead buffer; match to `TransportBatchOptions.BatchSize` |
| `AutoDeclareDeadLetterExchange` | `bool` | `true` | `Whizbang__Transports__RabbitMQ__AutoDeclareDeadLetterExchange` | Auto-declare the dead-letter exchange and queue |
| `EnableSingleActiveConsumer` | `bool` | `false` | `Whizbang__Transports__RabbitMQ__EnableSingleActiveConsumer` | Declare queues with `x-single-active-consumer` for FIFO |
| `InitialRetryAttempts` | `int` | `5` | `Whizbang__Transports__RabbitMQ__InitialRetryAttempts` | Connection retries before indefinite-retry mode |
| `InitialRetryDelay` | `TimeSpan` | `00:00:01` | `Whizbang__Transports__RabbitMQ__InitialRetryDelay` | Delay before the first connection retry |
| `MaxRetryDelay` | `TimeSpan` | `00:02:00` | `Whizbang__Transports__RabbitMQ__MaxRetryDelay` | Cap on exponential backoff |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__Transports__RabbitMQ__BackoffMultiplier` | Backoff multiplier |
| `RetryIndefinitely` | `bool` | `true` | `Whizbang__Transports__RabbitMQ__RetryIndefinitely` | Retry connection forever |

### TransportConsumerOptions

Which destinations to subscribe to. **Configure:** the transport consumer registration; destinations come from routing, `AdditionalDestinations` in the `AddTransportConsumer` callback, and `Whizbang:Transports:<transport>:Consumer:AdditionalDestinations:<n>` (`Address`, optional `RoutingKey`), which adds entries ([Transport Sections](#transport-sections)). `SubscriberName` is not read by the consumer. **Details:** [Transport Consumer](../../messaging/transports/transport-consumer#auto-configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `SubscriberName` | `string?` | `null` (generated) | — *code-only* | Subscriber name used to generate queue names |

### ServiceBusConsumerOptions

**Configure:** registered by `AddAzureServiceBusTransport` and bound from `Whizbang:Transports:AzureServiceBus:Consumer:Subscriptions:<n>` (`TopicName`, `SubscriptionName`, optional `DestinationFilter`); a configured list replaces the code list ([Transport Sections](#transport-sections)). Read by `ServiceBusConsumerWorker` when it is resolved from the container. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Subscriptions` | `List<TopicSubscription>` | `[]` | `Whizbang__Transports__AzureServiceBus__Consumer__Subscriptions` | Topic subscriptions to consume messages from |

### ServiceBusInfrastructureOptions

Service Bus auto-discovery and provisioning. **Configure:** `services.Configure<ServiceBusInfrastructureOptions>(…)`; the framework does not read this class, so it has no section ([What Stays Code-Only](#what-stays-code-only)). **Details:** [Azure Service Bus auto-provisioning](../../messaging/transports/azure-service-bus#auto-provisioning).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `ServiceName` | `string` | `""` | — *code-only* | Name used to generate unique subscription names |
| `RequiredTopics` | `List<TopicRequirement>` | `[]` | — *code-only* | Explicit topic requirements; empty auto-discovers |
| `AutoCreateInProduction` | `bool` | `true` | — *code-only* | Create topics/subscriptions in production via the Management API |
| `GenerateAspireConfigInDev` | `bool` | `true` | — *code-only* | In development, generate and log Aspire AppHost configuration |
| `FailOnProvisioningError` | `bool` | `false` | — *code-only* | Fail startup if provisioning fails in production |

### SubscriptionResilienceOptions

**Configure:** the `AddTransportConsumer(config => config.ResilienceOptions…)` callback, then bound from `Whizbang:Transports:<transport>:SubscriptionResilience` when that transport is registered (`Whizbang:Transports:AzureServiceBus:SubscriptionResilience` for Service Bus); configuration overrides the callback ([Transport Sections](#transport-sections)). **Details:** [Subscription Resilience](../../messaging/transports/transport-consumer#subscription-resilience).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `InitialRetryAttempts` | `int` | `5` | `Whizbang__Transports__<transport>__SubscriptionResilience__InitialRetryAttempts` | Warning-logged retries before indefinite retry mode |
| `InitialRetryDelay` | `TimeSpan` | `00:00:01` | `Whizbang__Transports__<transport>__SubscriptionResilience__InitialRetryDelay` | Delay before the first retry |
| `MaxRetryDelay` | `TimeSpan` | `00:02:00` | `Whizbang__Transports__<transport>__SubscriptionResilience__MaxRetryDelay` | Cap on exponential backoff |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__Transports__<transport>__SubscriptionResilience__BackoffMultiplier` | Backoff multiplier; 1.0 disables |
| `RetryIndefinitely` | `bool` | `true` | `Whizbang__Transports__<transport>__SubscriptionResilience__RetryIndefinitely` | Retry until success or cancellation |
| `HealthCheckInterval` | `TimeSpan` | `00:01:00` | `Whizbang__Transports__<transport>__SubscriptionResilience__HealthCheckInterval` | Sweep interval recovering failed subscriptions |
| `AllowPartialSubscriptions` | `bool` | `true` | `Whizbang__Transports__<transport>__SubscriptionResilience__AllowPartialSubscriptions` | Start the worker even if some subscriptions fail |
| `ReconnectBackoffResetAfter` | `TimeSpan` | `00:00:30` | `Whizbang__Transports__<transport>__SubscriptionResilience__ReconnectBackoffResetAfter` | How long a subscription must stay healthy before its next disconnect reconnects after `InitialRetryDelay` again |
| `ConnectionRecoveryCooldown` | `TimeSpan` | `00:00:30` | `Whizbang__Transports__<transport>__SubscriptionResilience__ConnectionRecoveryCooldown` | Skip further connection recoveries for this long after one finishes ([Connection Recovery](../../messaging/transports/transport-consumer#connection-recovery)) |

### BrokerFilteringOptions

**Configure:** a `BrokerFilteringOptions` instance registered before `AddTransportConsumer` sets the code values; each registered transport then binds its **own copy** from its own section only, so the keys are per transport: `Whizbang:Transports:AzureServiceBus:BrokerFiltering:Mode` and `Whizbang:Transports:AzureServiceBus:BrokerFiltering:FailStartupWhenExclusionCannotApply` for Service Bus, `Whizbang:Transports:RabbitMQ:BrokerFiltering:Mode` and `Whizbang:Transports:RabbitMQ:BrokerFiltering:FailStartupWhenExclusionCannotApply` for RabbitMQ. An unconfigured key keeps the code value. The transport consumer uses the settings of the transport whose exclusion support is registered ([Transport Sections](#transport-sections)). **Details:** [Broker filtering](../../messaging/transports/transport-consumer#broker-filtering). {verified: BrokerFilteringTests.TransportBrokerFiltering_SectionsDiffer_EachTransportSeesItsOwnAsync, BrokerFilteringTests.TransportBrokerFiltering_NoSectionOrNoTransport_KeepsTheCodeValuesAsync, BrokerFilteringTests.AddTransportConsumer_TwoTransportSections_TheConsumerUsesItsOwnTransportsAsync}

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Mode` | `BrokerFilteringMode` | `Exclude` | `Whizbang__Transports__<transport>__BrokerFiltering__Mode` | `Exclude` applies the [excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types) at the broker where the transport can; `ReceiveEverything` filters nothing at the broker and the receive boundary discards what nothing here consumes |
| `FailStartupWhenExclusionCannotApply` | `bool` | `false` | `Whizbang__Transports__<transport>__BrokerFiltering__FailStartupWhenExclusionCannotApply` | Fail startup when an exclusion cannot be applied at the broker (an Azure Service Bus filter over 1,024 characters, or an absorbed namespace) instead of falling back to receiving every event. A transport with no broker exclusion (RabbitMQ) never fails startup for it, absorbed namespace or not |

## Pinned Connection Pool

### WhizbangPinnedPoolOptions

Dedicated long-lived PostgreSQL connections for background workers, bypassing a transaction pooler. **Configure:** bound automatically from `Whizbang:Workers:PinnedPool` by `AddWhizbangPinnedPool()`; `AddWhizbangPinnedWorkerPool(opts => …)` — the library does **not** bind this section itself; the recommended section is `Whizbang:Workers:PinnedPool` (`Whizbang__Workers__PinnedPool__Enabled`), bound inside your configure callback. **Details:** [Pinned Connection Pool](../../fundamentals/workers/pinned-connection-pool#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `ConnectionStringName` | `string?` | `null` | `Whizbang__Workers__PinnedPool__ConnectionStringName` | `ConnectionStrings:*` key resolving to the direct (non-pooler) string; convention `{service}-db-direct` |
| `ConnectionString` | [`SensitiveString?`](sensitive-settings.md) | `null` | `Whizbang__Workers__PinnedPool__ConnectionString` | Inline direct string when `ConnectionStringName` is unset; empty = feature no-op |
| `Enabled` | `bool` | `false` | `Whizbang__Workers__PinnedPool__Enabled` | Master switch |
| `Size` | `int` | `1` | `Whizbang__Workers__PinnedPool__Size` | Pinned connections held open |
| `IncludeFlushWorkers` | `bool` | `true` | `Whizbang__Workers__PinnedPool__IncludeFlushWorkers` | Tier-2 flush workers also borrow from the pool |
| `ExcludeWorkers` | `IList<string>` | `[]` | `Whizbang__Workers__PinnedPool__ExcludeWorkers` | Worker CLR type names excluded even if their tier opts in |
| `ConnectionLifetimeSeconds` | `int` | `1800` | `Whizbang__Workers__PinnedPool__ConnectionLifetimeSeconds` | Per-connection lifetime before recycling |
| `BorrowTimeoutMilliseconds` | `int` | `5000` | `Whizbang__Workers__PinnedPool__BorrowTimeoutMilliseconds` | Max wait to borrow before throwing (surfaces starvation). Zero or less: [no deadline](../../fundamentals/workers/pinned-connection-pool#borrow-deadline) |

## Database Driver (PostgreSQL)

### PostgresOptions

Connection retry and command timeout for the PostgreSQL driver. **Configure:** `services.Configure<PostgresOptions>(…)`, then bound from `Whizbang:Postgres` (every database) and `Whizbang:Postgres:<database>` (one database, overriding it), where `<database>` is the connection-string name the EF Core Postgres driver registers ([Postgres Databases](#postgres-databases)). The Dapper driver's registration lambda stays code-configured. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `InitialRetryAttempts` | `int` | `5` | `Whizbang__Postgres__<database>__InitialRetryAttempts` | Connection retries before indefinite-retry mode |
| `InitialRetryDelay` | `TimeSpan` | `00:00:01` | `Whizbang__Postgres__<database>__InitialRetryDelay` | Delay before the first retry |
| `MaxRetryDelay` | `TimeSpan` | `00:02:00` | `Whizbang__Postgres__<database>__MaxRetryDelay` | Cap on exponential backoff |
| `BackoffMultiplier` | `double` | `2.0` | `Whizbang__Postgres__<database>__BackoffMultiplier` | Backoff multiplier |
| `RetryIndefinitely` | `bool` | `true` | `Whizbang__Postgres__<database>__RetryIndefinitely` | Retry forever until connect or cancellation |
| `MaxInFlightCommands` | `int` | `50` | `Whizbang__Postgres__<database>__MaxInFlightCommands` | Cap on concurrent work-coordinator calls per process; post-configured into `WorkCoordinatorGateOptions.MaxConcurrent` (see [WorkCoordinatorGateOptions](#workcoordinatorgateoptions)), so it is the effective gate cap whenever a Postgres driver is registered; 0 disables the gate |

:::updated
The collective-apply settings left `PostgresOptions` ([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)):
its `CollectiveApplyBatchSize`, `CollectiveApplyStatementTimeoutSeconds` and `CollectiveReplaySpecCacheCapacity` are
now `BatchSize`, `StatementTimeoutSeconds` and `ReplaySpecCacheCapacity` under [`Whizbang:Collectives`](#collectives),
process-wide rather than per database. Move a value set under `Whizbang:Postgres` (or a database's section) there.
:::

## Security and Scope

### MessageSecurityOptions

Message security context establishment. **Configure:** the security registration lambda, then bound from `Whizbang:MessageSecurity` over it; exempt types via `ExemptMessageTypes` (code-only). **Details:** [Message Security](../../fundamentals/security/message-security#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `AllowAnonymous` | `bool` | `false` | `Whizbang__MessageSecurity__AllowAnonymous` | Allow messages without security context (least privilege by default) |
| `RequireContextForLocalDispatch` | `bool` | `false` | `Whizbang__MessageSecurity__RequireContextForLocalDispatch` | Refuse up front, before any handler runs or anything is written, a dispatch handled in this process (send, publish, local invoke, batch or cascade) when the caller has no security context. Off by default: an in-process dispatch is trusted like a mediator call (#1419). See [local dispatch](../../fundamentals/security/message-security#local-dispatch) |
| `RefuseRemoteSendsWithoutContext` | `bool` | `true` | `Whizbang__MessageSecurity__RefuseRemoteSendsWithoutContext` | Refuse at the caller, before anything is written, a send handled nowhere in this process that carries no security context while `AllowAnonymous` is false (`SecurityContextRequiredException`). Set false when the receivers establish the context another way, such as from a token in the payload. Publishes, sends also handled here, control-plane messages, system events and `ExemptMessageTypes` are never refused. See [remote sends](../../fundamentals/security/message-security#remote-sends) {verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync, RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsSent_WhenNothingRequiresAContextAsync} |
| `EnableAuditLogging` | `bool` | `true` | `Whizbang__MessageSecurity__EnableAuditLogging` | Log security context establishment |
| `ValidateCredentials` | `bool` | `true` | `Whizbang__MessageSecurity__ValidateCredentials` | Reserved for verifying signed scope, which is planned; **no effect today**. See [Trust boundary](../../fundamentals/security/message-security#trust-boundary) |
| `Timeout` | `TimeSpan` | `00:00:05` | `Whizbang__MessageSecurity__Timeout` | Max wait for security context establishment |
| `PropagateToOutgoingMessages` | `bool` | `true` | `Whizbang__MessageSecurity__PropagateToOutgoingMessages` | Propagate context to cascaded/outgoing messages |
| `ExemptMessageTypes` | `HashSet<Type>` | empty | — *code-only* | Message types that need no security context |

### WhizbangScopeOptions

GraphQL scope-extraction middleware claim/header mappings. **Configure:** `AddWhizbangScope(o => …)`, then bound from `Whizbang:Scope` over it; `AddWhizbangScope()` with no lambda registers the bound defaults. Options passed straight to `UseWhizbangScope(o => …)` are code-only. **Details:** no dedicated page yet.

Each claim type has a plural list and a singular convenience key. **The singular key replaces the list; indexed keys on the plural list add to its defaults** (the binder appends to a list that already has entries). To make `tid` the only tenant claim, set `Whizbang__Scope__TenantIdClaimType=tid`; `Whizbang__Scope__TenantIdClaimTypes__0=tid` gives `["tenant_id", "tid"]`.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `TenantIdClaimType` / `TenantIdClaimTypes` | `string` / `List<string>` | `["tenant_id"]` | `Whizbang__Scope__TenantIdClaimType`, `Whizbang__Scope__TenantIdClaimTypes__<n>` | Tenant-id claim types tried in order |
| `TenantIdHeaderName` | `string?` | `null` (no header read) | `Whizbang__Scope__TenantIdHeaderName` | Opt-in header for tenant id when the token lacks the claim; only behind a trusted gateway that sets it |
| `UserIdClaimType` / `UserIdClaimTypes` | `string` / `List<string>` | Azure AD `oid` variants, `sub`, `NameIdentifier` | `Whizbang__Scope__UserIdClaimType`, `Whizbang__Scope__UserIdClaimTypes__<n>` | User-id claim types tried in order |
| `UserIdHeaderName` | `string?` | `null` (no header read) | `Whizbang__Scope__UserIdHeaderName` | Opt-in header for user id when the token lacks the claim; only behind a trusted gateway that sets it |
| `OrganizationIdClaimType` / `OrganizationIdClaimTypes` | `string` / `List<string>` | `["org_id"]` | `Whizbang__Scope__OrganizationIdClaimType`, `Whizbang__Scope__OrganizationIdClaimTypes__<n>` | Organization-id claim types |
| `OrganizationIdHeaderName` | `string?` | `null` (no header read) | `Whizbang__Scope__OrganizationIdHeaderName` | Opt-in header for organization id when the token lacks the claim; only behind a trusted gateway that sets it |
| `CustomerIdClaimType` / `CustomerIdClaimTypes` | `string` / `List<string>` | `["customer_id"]` | `Whizbang__Scope__CustomerIdClaimType`, `Whizbang__Scope__CustomerIdClaimTypes__<n>` | Customer-id claim types |
| `CustomerIdHeaderName` | `string?` | `null` (no header read) | `Whizbang__Scope__CustomerIdHeaderName` | Opt-in header for customer id when the token lacks the claim; only behind a trusted gateway that sets it |
| `CorrelationIdHeaderName` | `string` | `X-Correlation-ID` | `Whizbang__Scope__CorrelationIdHeaderName` | Inbound correlation-id header adopted as ambient correlation |
| `RolesClaimType` | `string` | `ClaimTypes.Role` | `Whizbang__Scope__RolesClaimType` | Claim type for roles |
| `PermissionsClaimType` / `PermissionsClaimTypes` | `string` / `List<string>` | `["permissions"]` | `Whizbang__Scope__PermissionsClaimType`, `Whizbang__Scope__PermissionsClaimTypes__<n>` | Permissions claim types |
| `PermissionsAggregation` | `ClaimAggregation` | `FirstMatch` | `Whizbang__Scope__PermissionsAggregation` | First matching claim type, or the union of all |
| `GroupsClaimType` / `GroupsClaimTypes` | `string` / `List<string>` | `["groups"]` | `Whizbang__Scope__GroupsClaimType`, `Whizbang__Scope__GroupsClaimTypes__<n>` | Groups claim types |
| `GroupsAggregation` | `ClaimAggregation` | `FirstMatch` | `Whizbang__Scope__GroupsAggregation` | First matching claim type, or the union of all |
| `ExtensionClaimMappings:<key>` | `Dictionary<string,string>` | empty | `Whizbang__Scope__ExtensionClaimMappings__<key>` | Custom claim type → extension key |
| `ExtensionHeaderMappings:<key>` | `Dictionary<string,string>` | empty | `Whizbang__Scope__ExtensionHeaderMappings__<key>` | Custom header → extension key |
| `PropagatedClaimTypes` | `HashSet<string>` (ordinal) | empty | `Whizbang__Scope__PropagatedClaimTypes__<n>` | Claim types whose values cross a hop on the scope of the messages a request dispatches; every other claim stays in the process. Each listed value is written into message metadata and the stored outbox, inbox and event rows, so never list a token or personal data ([Hop Scope](../../fundamentals/security/message-security#hop-scope-claims)) |

## Tags and System Events

### TagOptions

Payload-size guardrails for tag hooks; hooks themselves register fluently (`UseHook`, `UseUniversalHook`). **Configure:** the size guardrails bind automatically from `Whizbang:Tags`; `AddWhizbang(options => options.Tags…)`. **Details:** [WhizbangCoreOptions — TagOptions](whizbang-options#tagoptions), [Message Tags](../../fundamentals/messages/message-tags#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `PayloadSizeWarningThresholdBytes` | `int?` | `8192` (8 KiB) | `Whizbang__Tags__PayloadSizeWarningThresholdBytes` | Log a warning for built payloads at/above this size; `null` disables |
| `PayloadSizeErrorThresholdBytes` | `int?` | `null` (disabled) | `Whizbang__Tags__PayloadSizeErrorThresholdBytes` | Throw instead of dispatching above this size |
| `PayloadSizeWarningThresholdBytesByTag` | map of tag → `int?` | empty | `Whizbang__Tags__PayloadSizeWarningThresholdBytesByTag__<tag>` | Warning threshold for one tag, overriding the global one; an empty value disables the warning for that tag alone. For payloads that are wide by design, such as an embedding |
| `PayloadSizeErrorThresholdBytesByTag` | map of tag → `int?` | empty | `Whizbang__Tags__PayloadSizeErrorThresholdBytesByTag__<tag>` | Error threshold for one tag, resolved the same way |
| `CoalesceBindings` | map of tag → `CoalescePolicyOptions` | empty | — *code-only*; configure per tag under `Whizbang:Tags:Coalesce:<tag>` ([CoalescePolicyOptions](#coalescepolicyoptions)) | Coalesce policies registered with `Coalesce(…)` |
| `HookRegistrations` | list | empty | — *code-only* (`UseHook`, `UseUniversalHook`) | Registered tag hooks |
| `PriorityDeclarations` | map of tag → `int` | empty | — *code-only* (`DeclarePriority(…)`) | Priority declared per tag |
| `RouteNamespaceBindings` | map of tag → `string` | empty | — *code-only* (`RouteNamespace(…)`) | Transport namespace bound per tag |

### CoalescePolicyOptions

Per-tag coalesce policy folding tagged singles into composites. **Configure:** registered per tag through the tag fluent API, then bound per tag from `Whizbang:Tags:Coalesce:<tag>`, which overrides the code policy ([Coalesce Bindings](#coalesce-bindings)). The delegates are code-only. **Details:** [Message Tags](../../fundamentals/messages/message-tags#configuration).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `SlideSeconds` | `int` | `15` | `Whizbang__Tags__Coalesce__<tag>__SlideSeconds` | Quiet window before pending singles fold; 0 ships individually |
| `MaxDelaySeconds` | `int` | `120` | `Whizbang__Tags__Coalesce__<tag>__MaxDelaySeconds` | Hard freshness cap on continuous sliding |
| `MaxBatchCount` | `int` | `500` | `Whizbang__Tags__Coalesce__<tag>__MaxBatchCount` | Max singles folded into one composite |
| `Atomicity` | `FanoutAtomicity` | `Independent` | `Whizbang__Tags__Coalesce__<tag>__Atomicity` | Per-child failure policy of the shipped composite |
| `CompositeFactory` | `Func<CoalesceFoldBatch, CompositeEventBase>?` | `null` (generic composite) | — *code-only* | Builds the composite |
| `PriorityFold` | `CompositePriorityFold` | `MostUrgent` | `Whizbang__Tags__Coalesce__<tag>__PriorityFold` | How the composite's priority folds from its children's |

### SystemEventOptions

Which system events are enabled and how audit records ship. **Configure:** the system-events registration lambda, then bound from `Whizbang:SystemEvents` over it. The settings bind; the audit toggles are fluent calls (`EnableAudit()` and the rest) and stay code-only. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `LocalOnly` | `bool` | `true` | `Whizbang__SystemEvents__LocalOnly` | Store system events locally without publishing to the outbox |
| `AuditMode` | `AuditMode` | `OptOut` | `Whizbang__SystemEvents__AuditMode` | Audit all events unless excluded, vs only explicitly marked |
| `AuditBodyDefault` | `AuditBodyDefault` | `Omit` | `Whizbang__SystemEvents__AuditBodyDefault` | Whether audit records copy the audited event's body; `Omit` records a pointer and scope ([Audit body](../../fundamentals/events/system-events#audit-body)) |
| `AuditShipSlideSeconds` | `int` | `15` | `Whizbang__SystemEvents__AuditShipSlideSeconds` | Quiet window before audit singles fold into a composite; 0 bypasses |
| `AuditShipMaxDelaySeconds` | `int` | `120` | `Whizbang__SystemEvents__AuditShipMaxDelaySeconds` | Safety floor and hard cap on continuous sliding |
| `AuditShipMaxBatchCount` | `int` | `500` | `Whizbang__SystemEvents__AuditShipMaxBatchCount` | Max audit records per shipped composite |
| `AuditPriority` | `int` | `450` (`WorkPriority.IDLE`) | `Whizbang__SystemEvents__AuditPriority` | Work-priority band audit records ship at |
| `AccessDeniedEnabled` | `bool` | `true` | `Whizbang__SystemEvents__AccessDeniedEnabled` | Store `AccessDenied` on `$wb-system` ([Security events](../../fundamentals/events/system-events#security-events)) |
| `PermissionChangedEnabled` | `bool` | `true` | `Whizbang__SystemEvents__PermissionChangedEnabled` | Store `PermissionChanged` on `$wb-system` |
| `AccessGrantedEnabled` | `bool` | `false` | `Whizbang__SystemEvents__AccessGrantedEnabled` | Store `AccessGranted` on `$wb-system`; one per allowed read, so opt-in |
| `ScopeContextEstablishedEnabled` | `bool` | `false` | `Whizbang__SystemEvents__ScopeContextEstablishedEnabled` | Store `ScopeContextEstablished` on `$wb-system`; one per request, so opt-in |
| `EventNameHumanizer` | `Func<string, string?>?` | `null` (built-in) | — *code-only* | Custom event-type → label mapping |
| `EventDescriptionHumanizer` | `Func<string, string?>?` | `null` (built-in) | — *code-only* | Custom description generator |

## Temporal Scheduling

### TemporalOptions

The temporal engine's schedule worker. **Configure:** bound automatically from `Whizbang:Temporal` — no registration call needed. `services.Configure<TemporalOptions>(…)` still applies and runs before configuration, so a configuration key overrides it. **Details:** [Temporal Engine](/v1.0.0/fundamentals/temporal/temporal-engine).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|--------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__Temporal__Enabled` | Killswitch — worker registers but never fires |
| `BackstopIntervalMilliseconds` | `int` | `5000` | `Whizbang__Temporal__BackstopIntervalMilliseconds` | Reconcile cadence for due schedules absent a doorbell |
| `ClaimBatchLimit` | `int` | `100` | `Whizbang__Temporal__ClaimBatchLimit` | Max schedules claimed per call |
| `LeaseDurationSeconds` | `int` | `300` | `Whizbang__Temporal__LeaseDurationSeconds` | Outbox lease granted to a spawned occurrence |
| `OverdueWarningMilliseconds` | `int` | `60000` | `Whizbang__Temporal__OverdueWarningMilliseconds` | How long past due an Active schedule may stay unfired before a warning and the `Whizbang.Temporal` gauges report it; `0` or less turns the check off ([details](/v1.0.0/fundamentals/temporal/temporal-engine#a-schedule-that-does-not-fire-is-reported)) |

## Resilience Primitives

### CircuitBreakerOptions

**Configure:** passed to `CircuitBreaker<TResult>` construction; resolve it by name with `IOptionsMonitor<CircuitBreakerOptions>.Get("<name>")` to bind `Whizbang:CircuitBreakers:<name>` over `services.Configure<CircuitBreakerOptions>("<name>", …)` ([Circuit Breakers](#circuit-breakers)). **Details:** [Policy Engine](../infrastructure/policy-engine).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `FailureThreshold` | `int` | `5` | `Whizbang__CircuitBreakers__<name>__FailureThreshold` | Consecutive failures before the circuit opens |
| `InitialCooldownSeconds` | `int` | `3` | `Whizbang__CircuitBreakers__<name>__InitialCooldownSeconds` | Initial cooldown on first open; then exponential |
| `CooldownBackoffMultiplier` | `double` | `2.0` | `Whizbang__CircuitBreakers__<name>__CooldownBackoffMultiplier` | Multiplier per consecutive open |
| `MaxCooldownSeconds` | `int` | `300` | `Whizbang__CircuitBreakers__<name>__MaxCooldownSeconds` | Cap on cooldown backoff |
| `SuccessCacheDurationSeconds` | `int` | `5` | `Whizbang__CircuitBreakers__<name>__SuccessCacheDurationSeconds` | Seconds to cache a successful result; 0 disables |

### StreamRateLimiterOptions

**Configure:** bound automatically from `Whizbang:StreamRateLimiter`; `services.Configure<StreamRateLimiterOptions>(…)` also applies. The framework itself constructs no limiter: the `StreamRateLimiter` an application resolves from DI reads these settings, and one constructed by hand uses the options passed to it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `MaxEventsPerWindow` | `int` | `50` | `Whizbang__StreamRateLimiter__MaxEventsPerWindow` | Max events per stream within the window before throttling |
| `WindowDuration` | `TimeSpan` | `00:01:00` | `Whizbang__StreamRateLimiter__WindowDuration` | Sliding window duration |
| `CooldownDuration` | `TimeSpan` | `00:00:30` | `Whizbang__StreamRateLimiter__CooldownDuration` | How long a throttled stream is paused |
| `StaleEntryTimeout` | `TimeSpan` | `00:05:00` | `Whizbang__StreamRateLimiter__StaleEntryTimeout` | Idle duration before a stream's tracking entry is cleaned up |

## HTTP Hosting (ASP.NET)

### WhizbangAvailabilityOptions

The schema-availability gate `AddWhizbangAspNet` injects automatically. **Configure:** bound automatically from `Whizbang:AspNet:Availability` on the turnkey path (`AddWhizbangAspNet`, which `AddWhizbang` folds in); `services.Configure<WhizbangAvailabilityOptions>(…)` also applies. **Details:** [Database Availability Middleware](../../resilience/database-availability-middleware).

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__AspNet__Availability__Enabled` | Whether the availability gate is injected |
| `Mode` | `AvailabilityGateMode` | `MutationsOnly` | `Whizbang__AspNet__Availability__Mode` | Pre-readiness policy (default: serve reads, 503 writes) |
| `ExemptPaths` | `IReadOnlyList<string>?` | `null` (`/alive`, `/health`, `/version`) | `Whizbang__AspNet__Availability__ExemptPaths__<n>` | Path prefixes that always pass through |

### WhizbangCorrelationOptions

**Configure:** bound automatically from `Whizbang:AspNet:Correlation` on the turnkey path (`AddWhizbangAspNet`, which `AddWhizbang` folds in); `services.Configure<WhizbangCorrelationOptions>(…)` also applies. **Details:** no dedicated page yet.

`HeaderNames` keeps its default entry: an indexed key **adds** a header after `X-Correlation-ID` rather than replacing it.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `HeaderNames` | `IList<string>` (get-only, mutable) | `["X-Correlation-ID"]` | `Whizbang__AspNet__Correlation__HeaderNames__<n>` | Request headers read for an inbound correlation id, in priority order |

### WhizbangSecurityHeadersOptions

Hardened response headers; `null` or an empty value suppresses a header (an empty value is how configuration turns one off). **Configure:** bound automatically from `Whizbang:AspNet:SecurityHeaders` on the turnkey path (`AddWhizbangAspNet`, which `AddWhizbang` folds in); `services.Configure<WhizbangSecurityHeadersOptions>(…)` also applies. Middleware placed by hand with `UseWhizbangSecurityHeaders(options => …)` takes only the options passed to it. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `Enabled` | `bool` | `true` | `Whizbang__AspNet__SecurityHeaders__Enabled` | Master switch; false makes the middleware a pass-through |
| `StrictTransportSecurity` | `string?` | `max-age=31536000; includeSubDomains; preload` | `Whizbang__AspNet__SecurityHeaders__StrictTransportSecurity` | HSTS value (HTTPS/TLS-proxied requests only) |
| `XContentTypeOptions` | `string?` | `nosniff` | `Whizbang__AspNet__SecurityHeaders__XContentTypeOptions` | `X-Content-Type-Options` value |
| `XFrameOptions` | `string?` | `DENY` | `Whizbang__AspNet__SecurityHeaders__XFrameOptions` | `X-Frame-Options` value |
| `ContentSecurityPolicy` | `string?` | `frame-ancestors 'none'` | `Whizbang__AspNet__SecurityHeaders__ContentSecurityPolicy` | CSP value; HTML-serving services should replace with a full policy |
| `ReferrerPolicy` | `string?` | `strict-origin-when-cross-origin` | `Whizbang__AspNet__SecurityHeaders__ReferrerPolicy` | `Referrer-Policy` value |
| `PermissionsPolicy` | `string?` | `camera=(), microphone=(), geolocation=()` | `Whizbang__AspNet__SecurityHeaders__PermissionsPolicy` | `Permissions-Policy` value |
| `AllowedMethods` | `IList<string>` (get-only, mutable) | `[]` (filtering off) | `Whizbang__AspNet__SecurityHeaders__AllowedMethods__<n>` | HTTP methods accepted; others get 405 before routing |

## GraphQL

### WhizbangGraphQLOptions

System-wide GraphQL defaults, overridable per lens. **Configure:** the GraphQL registration lambda. Code-only: nothing in the framework reads this class at run time today (paging sizes come from each lens attribute at compile time), so a section would have no reader. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `DefaultScope` | `GraphQLLensScopes` | `DataOnly` | — *code-only* | Scope when the lens attribute doesn't specify one |
| `DefaultPageSize` | `int` | `10` | — *code-only* | Default cursor-paging page size |
| `MaxPageSize` | `int` | `100` | — *code-only* | Max allowed page size |
| `IncludeMetadataInFilters` | `bool` | `true` | — *code-only* | Include metadata fields in filter/sort types |
| `IncludeScopeInFilters` | `bool` | `true` | — *code-only* | Include scope fields in filter/sort types |

### WhizbangStartupStatusGraphOptions

Settings for the GraphQL startup-status query field. **Configure:** `AddWhizbangStartupStatus(includeReasons: …)`; `Whizbang:StartupStatusGraph:IncludeReasons`, when present and a valid `bool`, overrides the code value. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `IncludeReasons` | `bool` | `false` (the registration argument) | `Whizbang__StartupStatusGraph__IncludeReasons` | Include per-step `reason` strings and raw fleet failure text (opt-in — reasons originate in exception messages) |

## Sagas

### SagaOptions

**Configure:** `AddWhizbangSagas(opts => …)`, then bound from `Whizbang:Sagas` over it. Every saga service the container builds, generated from `[Saga]` or written by hand and given these options, reads these values. **Details:** no dedicated page yet.

| Property | Type | Default | Environment variable | Purpose |
|----------|------|---------|----------------------|---------|
| `PerItemStreamNamespace` | `Guid` | `SagaItemStreams.DefaultNamespace` | — *code-only* | Namespace UUID deriving per-item stream ids; changing it later orphans existing projection rows. Stream identity, applied at registration, so never read from configuration |
| `MinWatchdogDelay` | `TimeSpan` | `00:00:30` | `Whizbang__Sagas__MinWatchdogDelay` | Floor for the watchdog's next-fire delay |
| `MaxWatchdogDelay` | `TimeSpan` | `00:30:00` | `Whizbang__Sagas__MaxWatchdogDelay` | Ceiling, so a stalled saga is still re-checked |
| `WatchdogSafetyMargin` | `TimeSpan` | `00:00:30` | `Whizbang__Sagas__WatchdogSafetyMargin` | Slack added to the ETA-based next-tick delay |
| `MaxConsecutiveStalls` | `int` | `4` | `Whizbang__Sagas__MaxConsecutiveStalls` | Zero-progress ticks before the run is [stalled](../../fundamentals/sagas/closing-the-books#stalled-runs) (not final; its abandon deadline still runs) |
| `StallBackoffMultiplier` | `double` | `2.0` | `Whizbang__Sagas__StallBackoffMultiplier` | Exponential widening of the next-tick delay per stalled tick |
| `StrandedSagaIdleGuard` | `TimeSpan` | `00:05:00` | `Whizbang__Sagas__StrandedSagaIdleGuard` | How long a saga must be idle before the maintenance sweep treats its watchdog chain as ended |
| `StrandedSagaRearmInterval` | `TimeSpan` | `01:00:00` | `Whizbang__Sagas__StrandedSagaRearmInterval` | How often the sweep re-arms stranded sagas; must be positive |
| `ClaimRetention` | `TimeSpan` | `7.00:00:00` | `Whizbang__Sagas__ClaimRetention` | How long spent saga claims are kept before pruning; must be positive |
| `ClosingSummaryFailureLimit` | `int` | `1000` | `Whizbang__Sagas__ClosingSummaryFailureLimit` | The most failed items a run's [closing event](../../fundamentals/sagas/closing-the-books#the-closing-event) names; the rest are counted. Must be positive |
| `RunStateCacheTtl` | `TimeSpan` | `00:00:02` | `Whizbang__Sagas__RunStateCacheTtl` | How long the [refusal gate](../../fundamentals/sagas/closing-the-books#refusing-new-work) trusts an answer that a run is open before reading its claims again; a final or closed answer is kept for good. Zero reads every call; must not be negative |
| `CanceledRunQuietPeriod` | `TimeSpan` | `00:00:30` | `Whizbang__Sagas__CanceledRunQuietPeriod` | How long a [canceled run](../../fundamentals/sagas/closing-the-books#canceling-a-run)'s items must be still before its books close; must not be negative. Also the quiet period of a run [abandoned at its deadline](../../fundamentals/sagas/closing-the-books#abandon-timeframe) |
| `Types:<SagaName>:AbandonAfter` | `TimeSpan` | the saga's `[Saga(AbandonAfter = ...)]` or `AddSagaService` declaration | `Whizbang__Sagas__Types__<SagaName>__AbandonAfter` | Overrides one saga's declared [abandon timeframe](../../fundamentals/sagas/closing-the-books#abandon-timeframe) in this environment; never replaces the declaration. Must be greater than zero, or the host fails at start naming the key |
| `ClosedRunReclaimGrace` | `TimeSpan` | `7.00:00:00` | `Whizbang__Sagas__ClosedRunReclaimGrace` | How long a run's books must have been closed, on the database clock, before its progress is [reclaimed](../../fundamentals/sagas/closing-the-books#reclaiming-progress); must not be negative |
| `ReclaimBatchSize` | `int` | `100` | `Whizbang__Sagas__ReclaimBatchSize` | Item streams per reclaim call, each a transaction of its own; must be positive |
| `Types:<SagaName>:ReclaimGrace` | `TimeSpan` | `ClosedRunReclaimGrace` | `Whizbang__Sagas__Types__<SagaName>__ReclaimGrace` | One saga's [reclaim grace](../../fundamentals/sagas/closing-the-books#reclaiming-progress); must not be negative, or the host fails at start naming the key |
| `Types:<SagaName>:ProgressDisposition` | `SagaProgressDisposition` | the saga's `[Saga(Progress = ...)]`, else `Delete` | `Whizbang__Sagas__Types__<SagaName>__ProgressDisposition` | `Delete`, `Archive` or `Keep`: what happens to one saga's [closed runs' progress](../../fundamentals/sagas/closing-the-books#choosing-a-disposition); wins over the declaration |

`SagaOptions.ClosedRunReclaimMaxDuration` (`TimeSpan`, default 4 hours, must be positive) is the longest one delivery
of a closed run's reclaim trigger may run before it is canceled and retried. See
[reclaiming progress](../../fundamentals/sagas/closing-the-books#what-reclaim-removes).

## Per-Call Options (Not Startup Configuration)

These option types are parameters to individual API calls, not startup configuration — they never bind from `IConfiguration`:

- `DispatchOptions` — per-dispatch cancellation, timeout, perspective-wait, and scheduling (`ScheduledFor`)
- `CollectiveApplyOptions`: what one handler's apply does differently from [`CollectiveDefaults`](#collectives): coverage of records that are not plain live records, batch size and statement timeout; set on the spec a handler returns ([collective options](../../fundamentals/messaging/collective-events#collective-options))
- `MessageBodyUploadOptions` / `MessageBodyDownloadOptions` / `MessageBodyDeleteOptions` — per-call body-store knobs (metadata, TTL, byte caps, provider hints)
- `PerspectiveSyncOptions` — filter tree and timeout for one synchronization call
- `ApplyStackQueryOptions` — filters for one apply-stack query
- `SerializationOptions` — forward-extensible serialize-call options bag

## Fluent-Only Configuration Surfaces

These classes have no settable properties; they are configured entirely through fluent registration APIs (and therefore have no meaningful configuration keys):

- `RoutingOptions` — domain ownership and inbox/outbox routing strategies (fluent builder on the routing registration)
- `LensOptions` — named lens scopes via `DefineScope(name, configure)`
- `SecurityOptions` — RBAC/ABAC roles and permission extractors via fluent registration

## Database-side settings (`wh_settings`) {#database-side-settings}

{verified: RetentionSettingsBridgeTests.UnsetOptions_AreNotWritten_SoAValueSetInSqlStandsAsync, MaintenanceWorkerRetentionSyncTests.EachCycle_PublishesTheConfiguredValuesInOneWriteAsync, RetentionSettingsSyncSqlTests.AConfiguredWindow_IsTheOneTheSweepAppliesAsync, DapperRetentionSettingsSyncTests.AConfiguredWindow_IsTheOneTheSweepAppliesAsync}

The maintenance sweep runs in SQL, so it reads its retention windows from `wh_settings`, one row per setting in
each service database, rather than from the host's options. Each setting below is published from an option:

- **Each maintenance cycle publishes every option you set, in one write, before the sweep reads it.** A change
  takes effect on the next cycle, without a restart. A value changed in SQL behind a configured option is put
  back on the next cycle, so configuration is the authority for every option it sets.
- **An option you leave unset is never written.** The stored value stands: the database default, or a value an
  operator set in SQL. So adopting this release changes nothing until you set an option.
- **`debug_mode` is always published,** in both directions, from `Whizbang:WorkCoordinator:DebugMode`. A stale
  `true` would switch the purge off for good.
- **A negative value is rejected at startup,** naming the key. A negative window would put the sweep's cutoff in
  the future and make every row of the table eligible at once. `0` is allowed for a window. The purge batches
  (`CompletedInboxPurgeBatchSize`, `CompletedOutboxPurgeBatchSize`, `StuckInboxPurgeBatchSize`,
  `CompletedPerspectiveEventPurgeBatchSize` and `DeduplicationPurgeBatchSize`) must be `1` or greater, since a batch
  of zero would never purge; a value below `1` stored in SQL is treated as `1`
  ([the completed-inbox purge is bounded](../infrastructure/maintenance#completed-inbox-purge-is-bounded),
  [every purge is bounded](../infrastructure/maintenance#every-purge-is-bounded)).
- **A failed write never fails the cycle.** It is logged as a warning naming the keys it was publishing, and the
  sweep keeps the values already stored.
- **Both the EF Core and the Dapper engines publish them,** with the same statement. Rows the framework wrote
  have `updated_by = 'whizbang'` and an `updated_at` of the last cycle.

| Option | Environment variable | Database default | `wh_settings` key |
|---|---|---|---|
| `WorkCoordinatorOptions.DebugMode` | `Whizbang__WorkCoordinator__DebugMode` | `false` | `debug_mode` (always published) |
| `MaintenanceWorkerOptions.Retention.DeduplicationDays` | `Whizbang__Workers__Maintenance__Retention__DeduplicationDays` | `30` | `dedup_retention_days` |
| `MaintenanceWorkerOptions.Retention.StuckInboxDays` | `Whizbang__Workers__Maintenance__Retention__StuckInboxDays` | `7` | `stuck_inbox_retention_days` |
| `MaintenanceWorkerOptions.Retention.CompletedInboxPurgeBatchSize` | `Whizbang__Workers__Maintenance__Retention__CompletedInboxPurgeBatchSize` | `50000` | `completed_inbox_purge_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.Retention.CompletedOutboxPurgeBatchSize` | `Whizbang__Workers__Maintenance__Retention__CompletedOutboxPurgeBatchSize` | `50000` | `completed_outbox_purge_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.Retention.StuckInboxPurgeBatchSize` | `Whizbang__Workers__Maintenance__Retention__StuckInboxPurgeBatchSize` | `50000` | `stuck_inbox_purge_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.Retention.CompletedPerspectiveEventPurgeBatchSize` | `Whizbang__Workers__Maintenance__Retention__CompletedPerspectiveEventPurgeBatchSize` | `50000` | `completed_perspective_event_purge_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.Retention.DeduplicationPurgeBatchSize` | `Whizbang__Workers__Maintenance__Retention__DeduplicationPurgeBatchSize` | `50000` | `deduplication_purge_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.Retention.RecoveredDeadLetterDays` | `Whizbang__Workers__Maintenance__Retention__RecoveredDeadLetterDays` | `7` | `dead_letter_retention_days` |
| `MaintenanceWorkerOptions.Retention.AbandonedStreamHours` | `Whizbang__Workers__Maintenance__Retention__AbandonedStreamHours` | `1` | `abandoned_stream_hours` |
| `MaintenanceWorkerOptions.Retention.InstanceEvictionTombstoneHours` | `Whizbang__Workers__Maintenance__Retention__InstanceEvictionTombstoneHours` | `24` | `instance_eviction_retention_hours` |
| `MaintenanceWorkerOptions.Retention.InstanceExitDays` | `Whizbang__Workers__Maintenance__Retention__InstanceExitDays` | `30` | `instance_exit_retention_days` |
| `MaintenanceWorkerOptions.Retention.OrphanPerspectiveEventGraceHours` | `Whizbang__Workers__Maintenance__Retention__OrphanPerspectiveEventGraceHours` | `1` | `orphan_perspective_grace_hours` |
| `MaintenanceWorkerOptions.Retention.CollectiveOrderingHeadDays` | `Whizbang__Workers__Maintenance__Retention__CollectiveOrderingHeadDays` | `7` | `collective_ordering_head_retention_days` |
| `MaintenanceWorkerOptions.Retention.LogDays` | `Whizbang__Workers__Maintenance__Retention__LogDays` | `14` | `log_retention_days` |
| `MaintenanceWorkerOptions.Retention.ScheduleRunDays` | `Whizbang__Workers__Maintenance__Retention__ScheduleRunDays` | `30` | `schedule_run_retention_days` |
| `MaintenanceWorkerOptions.Retention.StreamPurgeAuditDays` | `Whizbang__Workers__Maintenance__Retention__StreamPurgeAuditDays` | `0` | `stream_purge_audit_retention_days` |
| `MaintenanceWorkerOptions.Retention.IntegrityLedgerMaxEntries` | `Whizbang__Workers__Maintenance__Retention__IntegrityLedgerMaxEntries` | `100000` | `integrity_ledger_max_entries` |
| `MaintenanceWorkerOptions.Retention.CollectiveApplyProgressDays` | `Whizbang__Workers__Maintenance__Retention__CollectiveApplyProgressDays` | `7` | `collective_apply_progress_retention_days` |
| `MaintenanceWorkerOptions.Retention.TraceDays` | `Whizbang__Workers__Maintenance__Retention__TraceDays` | `30` | `trace_retention_days` |
| `MaintenanceWorkerOptions.Retention.RouteIdleDays` | `Whizbang__Workers__Maintenance__Retention__RouteIdleDays` | `365` | `route_idle_days` |
| `EventStoreMetadataOptions.WriteForm` | `Whizbang__EventStore__Metadata__WriteForm` | `Linked` | `metadata_write_form` (always published, every tick) |
| `EventStoreMetadataOptions.FullFor` (and `[StoredMetadata(Full)]` types) | `Whizbang__EventStore__Metadata__FullFor__0` | none | `metadata_full_for` (always published, every tick) |
| `EventStoreMetadataOptions.StagingDays` | `Whizbang__EventStore__Metadata__StagingDays` | `2` | `metadata_staging_days` |
| `EventStoreMetadataOptions.ConvertHistory` | `Whizbang__EventStore__Metadata__ConvertHistory` | `true` | `metadata_convert_history` (always published, every tick) |
| `MaintenanceWorkerOptions.Partitioning.Enabled` | `Whizbang__Workers__Maintenance__Partitioning__Enabled` | `false` | `partition_maintenance_enabled` (always published) |
| `EphemeralOptions.RewindGraceSeconds` | `Whizbang__Ephemeral__RewindGraceSeconds` | `300` | `ephemeral_rewind_grace_seconds` |
| `EphemeralOptions.PointerPrune.Enabled` | `Whizbang__Ephemeral__PointerPrune__Enabled` | `false` | `ephemeral_deep_maintenance_enabled` |
| `EphemeralOptions.PointerPrune.RetentionDays` | `Whizbang__Ephemeral__PointerPrune__RetentionDays` | `90` | `ephemeral_pointer_retention_days` |
| `EphemeralOptions.PointerPrune.IntervalDays` | `Whizbang__Ephemeral__PointerPrune__IntervalDays` | `30` | `ephemeral_pointer_prune_interval_days` |
| `EphemeralOptions.PointerPrune.BatchSize` | `Whizbang__Ephemeral__PointerPrune__BatchSize` | `1000` | `ephemeral_pointer_prune_batch_size` (at least `1`) |
| `MaintenanceWorkerOptions.TableRewriteBloatThreshold` | `Whizbang__Workers__Maintenance__TableRewriteBloatThreshold` | `3.0` (migration 089) | `table_rewrite_bloat_threshold` (always published, every start) |
| `MaintenanceWorkerOptions.TableRewriteMinRows` | `Whizbang__Workers__Maintenance__TableRewriteMinRows` | `1000` (migration 089) | `table_rewrite_min_rows` (always published, every start) |
| `MaintenanceWorkerOptions.TableRewriteMinBytes` | `Whizbang__Workers__Maintenance__TableRewriteMinBytes` | `67108864` (read when the row is absent) | `table_rewrite_min_bytes` (always published, every start) |
| `MaintenanceWorkerOptions.TableRewriteRegrowthFactor` | `Whizbang__Workers__Maintenance__TableRewriteRegrowthFactor` | `1.5` (read when the row is absent) | `table_rewrite_regrowth_factor` (always published, every start) |

The four table-rewrite settings are the exception to "an option you leave unset is never written": the boot-time
`Rewrite` step writes the effective value of each on every start, set or not (the threshold's default depends on how
that start rewrites), before it reads the rewrite candidates, so a value edited in SQL is put back on the next start
rather than the next cycle. A failed write is logged as a warning and the start goes on with the stored values. See
[Rewrite thresholds](../infrastructure/storage-maintenance#rewrite-thresholds).
{verified: TableRewriteStartupStepTests.EveryStart_PublishesTheEffectiveSettings_BeforeReadingTheCandidatesAsync, TableRewriteStartupStepTests.AFailedPublish_IsLoggedWithTheSettings_AndTheStepGoesOnAsync, RewriteRegrowthFloorSqlTests.EveryStart_PutsBackAHandEditedSetting_WithTheEffectiveValueAsync}

The same settings in `appsettings.json`:

```json{
title: "Retention windows set from configuration"
description: "Publishes a 14-day deduplication window, a 3-day recovered dead-letter window and the ephemeral pointer prune to wh_settings on the next maintenance cycle."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["retention", "maintenance", "wh_settings", "appsettings"]
tests: ["RetentionSettingsBindingTests.MaintenanceRetention_BindsFromItsEnvironmentVariablesAsync", "RetentionSettingsBindingTests.EphemeralRetention_BindsFromItsEnvironmentVariablesAsync"]
}
{
  "Whizbang": {
    "Workers": {
      "Maintenance": {
        "Retention": {
          "DeduplicationDays": 14,
          "RecoveredDeadLetterDays": 3
        }
      }
    },
    "Ephemeral": {
      "PointerPrune": {
        "Enabled": true,
        "RetentionDays": 120,
        "BatchSize": 1000,
        "CycleBudget": "00:01:00"
      }
    }
  }
}
```

These settings have no option yet and are set in SQL only:

| key | default | Environment variable | purpose |
|---|---|----------------------|---|
| `notify_debounce_seconds` | `7` | — *code-only* | Doorbell debounce window (must stay below the C# `NotifyDrainLingerSeconds`, default 8). Non-positive disables |
| `integrity_epoch_max_stall_seconds` | `3600` | — *code-only* | Digest-epoch stall escape: a lane whose frontier has not advanced this long closes its first blocked epoch anyway (once per sweep). Non-positive disables |
| `integrity_origin_rewrite_log_rows` | `10000` | none, SQL only | How many origin generation bumps the rewrite log (`wh_integrity_origin_rewrites`) keeps. A consumer whose recorded generation is further behind is answered as unknown and resets its seal to 0; within it, a seal falls only as far as a rewrite reached. See [a rewrite lowers a seal only as far as it reached](/v1.0.0/resilience/stream-integrity#rewrite-floor) |
| `integrity_origin_rewrite_log_from` | the generation when migration 396 ran | none, written by migration 396 | The generation the rewrite log starts at; a bump before it recorded no floor, so a consumer whose recorded generation is older is answered as unknown. Not meant to be changed |
| `ledger_sweep_max_batches` | `20` | none, SQL only | The most batches each looping task of the ledger sweep (`reap_unbounded_ledgers`) deletes per call; a task that stops there with rows left reports `capped`. See [Ledger retention](../../fundamentals/workers/maintenance-steps#ledger-retention) |
| `stream_lifecycle_ephemeral_release_version` | `0`, or `1` on a ledger with no rows | none, written by migration 443 | Gates the one-time release of ephemeral streams from the stream lifecycle ledger (`0` to do, `1` done). Set `0` to run it again. See [Ephemeral streams leave the ledger](../../fundamentals/events/stream-end-of-life#ephemeral-streams) |
| `stream_lifecycle_ephemeral_release_cursor` | the empty uuid | none, written by migration 443 | The last stream id the release committed; the next batch starts after it. Not meant to be changed |
| `intake_check_rows` | `5000` (used when the row is absent) | none, SQL only | How many rows of each work table (outbox, inbox, perspective work) each [safety sweep](../../fundamentals/work-coordinator/claim-loop#the-safety-sweep) checks for an intake owner that lost the row's partition, going on where the last sweep stopped. A higher value finds such a row sooner and reads more per sweep; below `1` counts as `1`. See [The intake owner](../../fundamentals/work-coordinator/partition-assignment#the-intake-owner) {verified: IntakeRestampSqlTests.TheCheck_GoesOnWhereItStopped_SoItReachesEveryRow_AndStartsAgainAtTheEndAsync} |
| `intake_check_after_wh_outbox`, `intake_check_after_wh_inbox_state`, `intake_check_after_wh_perspective_events` | absent until a sweep stops partway | none, written by the safety sweep | The last row of each table that check read; the next sweep goes on after it. Not meant to be changed |
| `perspective_storage_manual_tables` | empty | none, SQL only | Comma-separated perspective tables whose fillfactor and autovacuum settings are managed by hand: each start neither sets nor resets them, logs the list and warns of declared values it ignores. Read at every start. See [Manually managed tables](../../fundamentals/perspectives/physical-fields#manually-managed-tables) |

## Turnkey-bound options sections (complete sweep)

Every options class the framework registers now binds from configuration (issue #646) — a
documented section that binds to nothing is treated as a defect. Newly bound sections:
`Whizbang:Ephemeral`, `Whizbang:PerspectiveRowRetention`, `Whizbang:SchemaInitialization`,
`Whizbang:UnobservedExceptionDiagnostics`, `Whizbang:BacklogAge`, `Whizbang:WorkCoordinator`,
`Whizbang:Temporal`, `Whizbang:SignalBus`, `Whizbang:OrderedStreamProcessor`, `Whizbang`
(root, e.g. `ShowBanner`), `Whizbang:StreamIntegrity`, and under `Whizbang:Workers:` —
`BackupTick`, `Heartbeat`, `OutboxCompletionFlush`, `PerspectiveCompletionFlush`,
`FailureFlush`, `LeaseRenewal`, `InboxHandler`, `InboxDispatch`,
`Maintenance`, `OutboxDrain`, `InboxDrain`, `RecentlyProcessedEventCache`,
`InboxDeserializeCache`, `LeaseHandle`, `OutboxBatch`, `InboxBatch`, `Perspective`,
`PinnedPool`. Section shape mirrors each options class's properties; every binding is
locked by a test in `AllOptionsBindingMatrixTests`. `Whizbang:WorkCoordinatorGate`
(`WorkCoordinatorGateOptions`) binds the same way from the worker pipeline; its binding is locked
by `WorkCoordinatorGateRegistrationTests`.

The process-wide classes followed (#1014), each locked by a test that sets every key:
`Whizbang:Core`, `Whizbang:Redelivery`, `Whizbang:ThrottleRetry`, `Whizbang:StreamRateLimiter`,
`Whizbang:SystemEvents`, `Whizbang:MessageSecurity`, `Whizbang:Health`, `Whizbang:Lifecycle`,
`Whizbang:StandbyWatcher`, `Whizbang:DebuggerAwareClock`, `Whizbang:Perspectives:Snapshots`,
`Whizbang:Perspectives:Rewind`, `Whizbang:Perspectives:Rebuild`, `Whizbang:Perspectives:StreamLock`,
`Whizbang:Workers:PerspectiveAffinity`, `Whizbang:AspNet:Availability`,
`Whizbang:AspNet:Correlation`, `Whizbang:AspNet:SecurityHeaders`, `Whizbang:Sagas`,
`Whizbang:Scope` and `Whizbang:StartupStatusGraph`. The tests are `ProcessWideOptionsBindingTests`,
`AspNetOptionsConfigurationBindingTests`, `SagaOptionsConfigurationBindingTests` and
`HotChocolateOptionsConfigurationBindingTests`. Three classes stay code-only by design:
`ServiceRegistrationOptions` (read during registration), `PerStreamSerializerOptions` (an immutable
record per serializer) and `WhizbangGraphQLOptions` (read by nothing at run time).

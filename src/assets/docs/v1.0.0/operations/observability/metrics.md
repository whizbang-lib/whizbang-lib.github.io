---
title: Metrics Reference
pageType: reference
verifiedAgainstCommit: 'bf8517ac'
verifiedDate: 2026-11-23
version: 1.0.0
category: Observability
order: 6
description: >-
  Complete reference for all built-in OpenTelemetry metrics emitted by Whizbang -
  counters, histograms, and gauges across dispatcher, lifecycle, transport,
  perspective, work coordinator, and lifecycle coordinator subsystems
tags: 'metrics, opentelemetry, counters, histograms, monitoring, Prometheus, Grafana, passive-counters, maintenance'
codeReferences:
  - src/Whizbang.Core/Observability/IntegrityCompletion.cs
  - src/Whizbang.Core/Messaging/IntegrityPairGuard.cs
  - src/Whizbang.Core/Observability/WhizbangMetrics.cs
  - src/Whizbang.Data.Postgres/ArchiveSweepMetrics.cs
  - src/Whizbang.Core/Observability/PassiveCounter.cs
  - src/Whizbang.Core/Observability/GuidOrderingMetrics.cs
  - src/Whizbang.Core/Observability/MaintenanceMetrics.cs
  - src/Whizbang.Core/Observability/PendingReclamation.cs
  - src/Whizbang.Core/Observability/PendingReclamationSampler.cs
  - src/Whizbang.Data.Postgres/Migrations/401_CleanupReportsWhatItHasLeft.sql
  - src/Whizbang.Core/Observability/DispatcherMetrics.cs
  - src/Whizbang.Core/Observability/LifecycleMetrics.cs
  - src/Whizbang.Core/Observability/LifecycleCoordinatorMetrics.cs
  - src/Whizbang.Core/Lifecycle/LifecycleCoordinator.cs
  - src/Whizbang.Core/Observability/TransportMetrics.cs
  - src/Whizbang.Core/Observability/PerspectiveMetrics.cs
  - src/Whizbang.Core/Workers/PendingEventsStatisticsRefresh.cs
  - src/Whizbang.Core/Observability/WorkCoordinatorMetrics.cs
  - src/Whizbang.Core/Observability/CompositeMetrics.cs
  - src/Whizbang.Core/Workers/InboxHandlerWorker.cs
  - src/Whizbang.Core/Messaging/WorkCoordinatorGate.cs
  - src/Whizbang.Core/Observability/InboxMetrics.cs
  - src/Whizbang.Core/Observability/DeadLetterMetrics.cs
  - src/Whizbang.Core/Observability/EventCategoryMetrics.cs
  - src/Whizbang.Core/Observability/PinnedPoolMetrics.cs
  - src/Whizbang.Core/Observability/TableStatisticsMetrics.cs
  - src/Whizbang.Core/Observability/TableStatisticsCollector.cs
  - src/Whizbang.Core/Observability/EventTypeBytesSampler.cs
  - src/Whizbang.Core/Observability/TableStatisticsOptions.cs
  - src/Whizbang.Core/Observability/TableStatisticsServiceCollectionExtensions.cs
  - src/Whizbang.Core/Observability/ITableStatisticsProvider.cs
  - src/Whizbang.Data.Postgres/Observability/PostgresTableStatisticsProvider.cs
  - src/Whizbang.Core/Observability/TableRewriteAttempt.cs
  - src/Whizbang.Core/Observability/TypeRegistryMetrics.cs
  - src/Whizbang.Core/Observability/StreamIntegrityMetrics.cs
  - src/Whizbang.Core/Workers/TransportDeadLetterDrainWorker.cs
  - src/Whizbang.Core/Routing/MessageDiscardPolicy.cs
  - src/Whizbang.Data.Postgres/Notifications/NotifyMetrics.cs
  - src/Whizbang.Core/Capabilities/CapabilityMetrics.cs
  - src/Whizbang.Sagas/Observability/SagaMetrics.cs
  - src/Whizbang.Core/Observability/InstanceLivenessMetrics.cs
  - src/Whizbang.Core/Observability/ProbeCadenceMetrics.cs
  - src/Whizbang.Core/Observability/BacklogAgeMetrics.cs
  - src/Whizbang.Core/Observability/BacklogAgeWorker.cs
  - src/Whizbang.Core/Transports/ITrafficClassOpsRateSource.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbTrafficClassOpsRateSource.cs
  - src/Whizbang.Core/DataProtection/SubjectDataProtectionMetrics.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDrainModeTests.WriteBehind.cs
  - tests/Whizbang.Core.Tests/Observability/TableRewriteMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityBacklogMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityCompletionMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsRepairedEventsTests.cs
  - tests/Whizbang.Core.Tests/Observability/MaintenanceMetricsPendingTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/PendingReclamationSamplerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PendingReclamationSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayRunnerTests.cs
  - tests/Whizbang.Core.Tests/Observability/InstanceLivenessMetricsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/LifecycleTrackingEndsTests.cs
  - tests/Whizbang.Core.Tests/Observability/ProbeCadenceMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/PassiveCounterTests.cs
  - tests/Whizbang.Core.Tests/Observability/PassiveCounterDriftLockTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingEntryPointValidationTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingSuppressionTests.cs
  - tests/Whizbang.Core.Tests/Observability/MaintenanceMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/DispatcherMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/LifecycleMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/LifecycleCoordinatorMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/MetricsRecordingSiteGuardTests.cs
  - tests/Whizbang.Core.Tests/Observability/TransportMetricsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/BrokerFilteringTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerRecoveryStormTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusThrottleRecoveryTests.cs
  - tests/Whizbang.Core.Tests/Observability/PerspectiveMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/PerspectiveRewindMetricsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PendingEventsStatisticsRefreshTests.cs
  - >-
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsBackfillGaugeTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityLedgerHealRemainingGaugesSqlTests.cs
    tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerStartupAndMaintenanceTests.cs
  - tests/Whizbang.Core.Tests/Observability/WorkCoordinatorMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SlidingWindowOutboxFlushFailureTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SlidingWindowInboxFlushFailureTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/WorkCoordinatorGateHolderDiagnosticsTests.cs
  - tests/Whizbang.Core.Tests/Observability/InboxMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/DeadLetterMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/EventCategoryMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsMetricsStorageTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsMetricsEventTypeTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/EventTypeBytesSamplerTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsRegistrationTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/TableStatisticsCollectorTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/TableStatisticsCollectorStorageTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/TableStatisticsCollectorIntervalTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/TableStatisticsCollectorUnusedIndexTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsMetricsUnusedIndexTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PostgresTableStatisticsProviderTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperTableStatisticsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperTableStatisticsDatabaseTests.cs
  - tests/Whizbang.Core.Tests/Observability/TableStatisticsMetricsDatabaseTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/TableStatisticsCollectorDatabaseTests.cs
  - tests/Whizbang.Core.Tests/Observability/TypeRegistryMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Capabilities/CapabilityMetricsTests.cs
  - tests/Whizbang.Sagas.Tests/SagaMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/CompositeMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCompositeCommitTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxHandlerWorkerQueueDepthTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.UnreadableRows.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectDataProtectionMetricsTests.cs
lastMaintainedCommit: 'bf8517ac'
---

# Metrics Reference

Whizbang emits structured OpenTelemetry metrics from every major subsystem. Each subsystem owns a dedicated `Meter` so you can selectively subscribe to the instruments you care about. All metrics are near-zero cost when no exporter is attached - the .NET `System.Diagnostics.Metrics` API short-circuits recording when there are no listeners.

The six core meters cover the main request lifecycle:

| Meter | Class | Scope |
|-------|-------|-------|
| `Whizbang.Dispatcher` | `DispatcherMetrics` | Send, Publish, LocalInvoke, cascade, serialization |
| `Whizbang.Lifecycle` | `LifecycleMetrics` | Stage execution, receptor invocation, tag hooks |
| `Whizbang.LifecycleCoordinator` | `LifecycleCoordinatorMetrics` | Coordinator state, WhenAll tracking, stage firing |
| `Whizbang.Transport` | `TransportMetrics` | Inbox receive, outbox publish, event store, subscriptions, body offloads |
| `Whizbang.Perspectives` | `PerspectiveMetrics` | Perspective worker batches, checkpoints, event loading, rewinds |
| `Whizbang.WorkCoordinator` | `WorkCoordinatorMetrics` (+ `InboxMetrics`) | Strategy flushes, batch store failures, publisher worker, maintenance, gate holds, inbox dispatch |

Additional subsystem meters:

| Meter | Class | Scope |
|-------|-------|-------|
| `Whizbang.DeadLetters` | `DeadLetterMetrics` | Internal DLQ adds, recoveries, holds, generation replay, per-stack arrivals, canary campaign verdicts and trickle waves |
| `Whizbang.TransportDeadLetterDrain` | `TransportDeadLetterDrainWorker` | Broker-side DLQ drain counts |
| `Whizbang.Maintenance` | `MaintenanceMetrics` | Per-task maintenance outcomes (rows affected, duration), row-retention adoption, and what cleanup has left to do (pending rows, ephemeral history walk remaining) |
| `Whizbang.EventCategories` | `EventCategoryMetrics` | Category-routed event dispatch and fanout |
| `Whizbang.Workers.PinnedPool` | `PinnedPoolMetrics` | Pinned connection pool borrows, timeouts, recycles |
| `Whizbang.TableStatistics` | `TableStatisticsMetrics` | Queue depths, and every table's size, size split, rows and bloat |
| `Whizbang.TypeRegistry` | `TypeRegistryMetrics` | Message type registry renames and drift |
| `Whizbang.Ephemeral` | `EphemeralBlockerMetrics` | Events of ephemeral types kept Sourced by durable types in the same streams |
| `Whizbang.StreamIntegrity` | `StreamIntegrityMetrics` | Continuity checkpoints, gap/divergence detection, repair and manifest flows |
| `Whizbang.Housekeeping` | `HousekeepingCoordinator` | Arbitration verdicts, the running activity, per-activity volume rollup, and idle seconds-since-activity |
| `Whizbang.Core.Routing.MessageDiscard` | `MessageDiscardPolicy` | Unsubscribed-message skips at the inbox and outbox gates |
| `Whizbang.Postgres.Notifications` | `NotifyMetrics` | LISTEN/NOTIFY signal delivery and connection state |
| `Whizbang.Archive.AzureBlob` | `ArchiveSweepMetrics` (Whizbang.Data.Postgres; the meter keeps the name of its first package) | Orphan sweeps of the archive coordinator refused, by reason |
| `Whizbang.Transports.AzureServiceBus` | `AsbAcceptorMetrics` (Whizbang.Transports.AzureServiceBus) | Receivers orphaned by adaptive acceptor shrinks, and the session processors recycled to release them ([transport-asb](#transport-asb)) |
| `Whizbang.Capabilities` | `CapabilityMetrics` | Which external capabilities (Postgres extensions first) each scope can use, by state |
| `Whizbang.GuidOrdering` | `GuidOrderingMetrics` | Distinct event, message and stream ids that entered without the UUIDv7 time order they need ([time-ordering checks](#time-ordering-checks)) |
| `Whizbang.Sagas` | `SagaMetrics` | Saga initiation, completion, item and hook outcomes |
| `Whizbang.Liveness` | `InstanceLivenessMetrics` | Heartbeat watchdog and slow beats, death announcements and retractions |
| `Whizbang.Probes` | `ProbeCadenceMetrics` | Periodic probe ticks by worker and outcome (the idle footprint), suppressed duty attempts |
| `Whizbang.OperatingMode` | `OperatingStateEngine`, `ExternalEffectGate`, `OperatingModeLocks` | The operating mode: transitions, restriction, held and denied capabilities, suppressed and substituted external effects, parked messages ([operating-mode](#operating-mode)) |
| `Whizbang.AddressedDelivery` | `AddressedDeliveryMetrics` | Publish stamping by reason, the consumer directory's handshake, drift and retirements ([addressed-delivery](#addressed-delivery)) |
| `Whizbang.Central` | `CentralMetrics` (Whizbang.Central) | The central service's key requests and keys served per calling service, and token exchanges by outcome ([central-service](#central-service)) |

## Configuration {#configuration}

All metrics classes are automatically registered as singletons by `AddWhizbang()`. The shared `WhizbangMetrics` class holds the `IMeterFactory` reference that each subsystem uses to create its meter.

```csharp{title="Metrics Registration" description="Subscribe every Whizbang meter without naming them" category="Configuration" difficulty="BEGINNER" tags=["Metrics", "Configuration", "DI"] unverified="metrics config/query — not exercised by a test"}
// Metrics are registered automatically - no opt-in required
services.AddWhizbang(options => {
  // ... your configuration
});

// To export metrics, configure the OpenTelemetry SDK.
builder.Services.AddOpenTelemetry()
    .WithMetrics(metrics => {
      // Every meter Whizbang publishes, including ones added in later versions.
      metrics.AddWhizbangInstrumentation();   // Whizbang.Observability

      // Export to Prometheus, OTLP, or Aspire
      metrics.AddPrometheusExporter();
      // or: metrics.AddOtlpExporter();
    });
```

If you would rather not take the `Whizbang.Observability` package, `WhizbangMeters.All` lives in
`Whizbang.Core` and does the same job:

```csharp{title="Subscribing without Whizbang.Observability" description="WhizbangMeters.All from Whizbang.Core" category="Configuration" difficulty="BEGINNER" tags=["Metrics", "Configuration"] unverified="metrics config/query — not exercised by a test"}
metrics.AddMeter([.. WhizbangMeters.All]);   // Whizbang.Core.Observability
```

:::warning[Do not hand-list meter names]
Naming meters individually looks harmless and fails silently. The list is written once against the
meters that exist that day, and every meter added afterwards emits nothing. Nothing logs and nothing
throws, because a meter with no subscriber is not an error: the instrument is created, the counters
increment, and the values are discarded at the subscription boundary. The application looks correctly
instrumented from the inside, and the gap only becomes visible by comparing what the framework
declares against what actually reaches your backend.

Measured in a real deployment: **16 of 21 meters emitted nothing at all**, across every service, for
the life of the environment. The silent ones included the dead-letter, maintenance, poison-message
and startup meters, which are the first things an operator looks for when something is wrong.

`WhizbangMeters.All` is the framework's own list and grows as optional packages self-register, so it
stays complete without edits. A reflection drift-lock test asserts every `METER_NAME` constant
appears in it, which is what makes the list trustworthy rather than merely convenient.
:::

### WhizbangMetrics

The `WhizbangMetrics` class is the shared parent that owns the `IMeterFactory` reference. All subsystem metrics classes inject it to create their meters. When `IMeterFactory` is available (e.g., via OpenTelemetry SDK registration), meters are created through the factory. Otherwise, a standalone `Meter` is created as a fallback.

```csharp{title="WhizbangMetrics" description="Shared parent that provides IMeterFactory to all subsystem metrics" category="Reference" difficulty="BEGINNER" tags=["Metrics", "Architecture", "DI"] unverified="metrics config/query — not exercised by a test"}
// Registered automatically as singleton
public sealed class WhizbangMetrics(IMeterFactory? meterFactory = null) {
  public IMeterFactory? MeterFactory { get; } = meterFactory;
}
```

## Counters are passive {#passive-counters}
{verified: PassiveCounterTests.UntaggedSeries_ExistsAtZero_BeforeAnyAddAsync, PassiveCounterTests.Touch_DeclaresClosedDomainSeriesAtZeroAsync, PassiveCounterDriftLockTests.EveryCoreMetricsClass_ReportsEveryCounterAtTheFirstCollectionAsync}

Every framework counter and up-down counter is a `PassiveCounter<T>`. The worker that does the work adds to a live count held in memory; nothing is pushed to the metrics pipeline. At every collection the meter reads the counts it holds and reports them, one measurement per tag set. On the meter the instrument is an observable counter (cumulative, monotonic) or an observable up-down counter, so exporters compute rates and deltas exactly as they do for a pushed counter, and dashboards see the same series names and tags. The tables on this page keep calling them counters and up-down counters; on the meter they are `ObservableCounter<T>` and `ObservableUpDownCounter<T>`. The add itself is an in-memory accumulate under a lock, so it costs the same with or without a listener.

The consequence that matters to an operator: every series exists from the moment the counter is constructed, at zero. A quiet subsystem reads as zero, never as a missing meter. A dead-letter meter that shows `0` is a service with no dead letters. Before this change the same service showed nothing, and nothing is also what a mis-subscribed meter shows, so the two could not be told apart from the backend.

Tag domains:

- The untagged series always exists.
- A closed tag domain (an enum, a fixed category set) is declared at construction with `Touch`, so each labeled series exists at zero before its first real count.
- Open tag values (type names, origins, stream ids) appear on first use. Nothing is fabricated.

Histograms keep the push model: a distribution has no meaningful value before its first sample.

What "no series at all" means now: the meter is not subscribed. Check that `AddWhizbangInstrumentation()` (or `WhizbangMeters.All`) is in the metrics pipeline; see [Configuration](#configuration).

A custom passive counter on a consumer meter:

```csharp{
title: "A passive counter on a consumer meter"
description: "Creates a passive counter with CreatePassiveCounter, declares a closed tag domain with Touch so every kind reads as zero from the first collection, and adds tagged counts that the meter observes at collection."
framework: "NET10"
category: "Observability"
difficulty: "INTERMEDIATE"
tags: ["metrics", "passive-counter", "observable-counter", "tags", "meter"]
tests: ["PassiveCounterTests.Touch_DeclaresClosedDomainSeriesAtZeroAsync", "PassiveCounterTests.Add_AccumulatesAndReportsTheCumulativeValueAtCollectionAsync"]
}
using System.Diagnostics.Metrics;
using Whizbang.Core.Observability;

public sealed class ImportMetrics {
  private readonly PassiveCounter<long> _filesProcessed;

  public ImportMetrics(IMeterFactory meterFactory) {
    var meter = meterFactory.Create("MyApp.Import");
    _filesProcessed = meter.CreatePassiveCounter<long>(
      "myapp.import.files_processed",
      description: "Files the importer has processed; tagged by kind");

    // A closed domain: every kind reads as zero from the first collection.
    _filesProcessed.Touch("kind", ["csv", "json"]);
  }

  public void RecordFile(string kind) =>
    _filesProcessed.Add(1, new KeyValuePair<string, object?>("kind", kind));
}
```

`CreatePassiveUpDownCounter<T>` is the up-down form. For test authors: a `MeterListener` only sees a passive counter when it calls `RecordObservableInstruments()`. The measurement callback fires at collection, not on `Add`, so a listener that waits for a pushed measurement never sees one.

## Every instrument is recorded {#every-instrument-is-recorded}

**Design choice.** An instrument a metrics class declares is recorded by the code path its description names, or it is neither declared nor listed here. An instrument nobody records still publishes a series, and a permanent zero on a dashboard reads as "none happened", not "not measured".

A test enforces it: `MetricsRecordingSiteGuardTests.EveryDeclaredInstrument_IsUsedSomewhere_OrIsAKnownGapAsync` reads the library's source and fails when an instrument property has no use outside its own declaration, so a new instrument cannot ship without a recording site. Its list of known gaps only shrinks: `MetricsRecordingSiteGuardTests.EveryKnownGap_IsStillAGapAsync` fails when a listed instrument gains a recording site or is removed, until its entry is deleted.

:::warning[Instruments that are declared but not yet recorded]
These publish a series that stays at zero (a counter) or has no measurements (a histogram) until their recording is added. Do not alert on them yet.

- `Whizbang.Transport` ([#3465](https://github.com/whizbang-lib/whizbang/issues/3465)): the transport instruments that issue lists.
- `Whizbang.WorkCoordinator` ([#3429](https://github.com/whizbang-lib/whizbang/issues/3429)): `whizbang.publisher.lease_renewals` and `whizbang.publisher.buffered_messages`, which are removed with the channel-based outbox publish worker.
:::

Every instrument of `Whizbang.Dispatcher`, `Whizbang.Lifecycle` and `Whizbang.Sagas` is recorded ([#3500](https://github.com/whizbang-lib/whizbang/issues/3500)). Three dispatcher instruments that could not be recorded truthfully were removed instead; [the upgrade guide](../../upgrading/upgrade-guide.md#unrecorded-dispatcher-instruments-removed) says what replaces each.

{verified: MetricsRecordingSiteGuardTests.EveryDeclaredInstrument_IsUsedSomewhere_OrIsAKnownGapAsync, MetricsRecordingSiteGuardTests.EveryKnownGap_IsStillAGapAsync}

## Whizbang.Dispatcher {#dispatcher}

Meter name: `Whizbang.Dispatcher`

Instruments covering the full dispatch path - from `SendAsync` entry through receptor invocation, cascade extraction, serialization, and perspective synchronization.

### Timing Histograms

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.dispatcher.send.duration` | ms | SendAsync: envelope creation, receptor, cascade, lifecycle |
| `whizbang.dispatcher.publish.duration` | ms | PublishAsync: local handlers, outbox queue, flush |
| `whizbang.dispatcher.local_invoke.duration` | ms | LocalInvokeAsync: receptor invocation only |
| `whizbang.dispatcher.local_invoke_and_sync.duration` | ms | LocalInvokeAndSyncAsync: invoke + perspective wait |
| `whizbang.dispatcher.cascade.duration` | ms | CascadeMessageAsync: extraction, routing, outbox/local |
| `whizbang.dispatcher.send_many.duration` | ms | SendManyAsync: batch dispatch total |

### Sub-Operation Histograms

| Metric Name | Unit | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.dispatcher.receptor.duration` | ms | `message_type` | Time in the receptor the dispatcher runs for a send or a local invoke, recorded when the receptor returns. One measurement per invocation; when two or more local receptors handle the message it covers all of them. See [which meter times a receptor](#which-meter-times-a-receptor) |
| `whizbang.dispatcher.perspective_sync.duration` | ms | `perspective`, `outcome` | The wait a receptor's `[AwaitPerspectiveSync]` asks for before it runs, once per perspective waited for. `outcome` is how the wait ended (`Synced`, `TimedOut`, ...) |
| `whizbang.dispatcher.perspective_wait.duration` | ms | | The wait for every perspective to process what a dispatch emitted (`DispatchOptions.WaitForPerspectives`), recorded whether it caught up or ran out |
| `whizbang.dispatcher.serialization.duration` | ms | | Time serializing one message's envelope for its outbox row |

### Throughput Counters

| Metric Name | Type | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.dispatcher.messages_dispatched` | Counter\<long\> | `message_type`, `pattern` | Total messages dispatched |
| `whizbang.dispatcher.events_cascaded` | Counter\<long\> | `event_type`, `destination` | Events cascaded from receptor results |
| `whizbang.dispatcher.messages_serialized` | Counter\<long\> | | Messages serialized for the outbox, one per outbox row built. Untagged: it is counted on the path of every stored message |
| `whizbang.dispatcher.perspective_sync_timeouts` | Counter\<long\> | `wait` | Perspective waits that ran out: `before_receptor` (an `[AwaitPerspectiveSync]` wait, whether the receptor then ran or the dispatch threw) or `after_dispatch` (a `WaitForPerspectives` wait). Both series exist at zero from startup |
| `whizbang.dispatcher.errors` | Counter\<long\> | `message_type`, `error_type` | Dispatch-level errors |
| `whizbang.dispatcher.publish_once.claims_won` | Counter\<long\> | `message_type` | PublishOnceAsync calls that won the claim and emitted the event |
| `whizbang.dispatcher.publish_once.claims_lost` | Counter\<long\> | `message_type` | PublishOnceAsync calls that lost the claim and intentionally no-opped |

### Batch Histograms

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.dispatcher.cascade.event_count` | Histogram\<int\> | Messages extracted from one receptor result and cascaded, for a receptor the dispatcher ran and for one a worker ran. A result that holds no message records nothing. Untagged |
| `whizbang.dispatcher.send_many.batch_size` | Histogram\<int\> | Messages per SendMany call |

### Which meter times a receptor {#which-meter-times-a-receptor}

**Design choice.** Two instruments time a receptor and two name tag processing, and each measurement has one owner, so nothing is counted twice:

- `whizbang.dispatcher.receptor.duration` is the receptor the dispatcher itself calls for a send or a local invoke. `whizbang.lifecycle.receptor.duration` is a receptor fired at a lifecycle stage by a worker or a flush (tagged `stage`). The two code paths do not overlap.
- Tag processing is timed by the tag processor, on `whizbang.lifecycle.tag_processing.duration` (tagged `stage`), for every caller including the dispatcher's pass after a receptor completes. The dispatcher has no tag instrument of its own: its step that calls the processor completes synchronously without allocating, and a second histogram around it would repeat the same measurement.

A receptor that throws records no `receptor.duration`; it is counted on `whizbang.dispatcher.errors`. The allocation-free path of a void local invoke (an async receptor with no tracing, no lifecycle receptor after it and no tag to process) hands the caller the receptor's own task without awaiting it, so it records neither `receptor.duration` nor `local_invoke.duration`: timing it would add an awaiting state machine to the one path kept free of them.

{verified: DispatcherObservabilityTests.ReceptorInvoked_ItsTimeIsRecordedOnce_TaggedByMessageTypeAsync, DispatcherObservabilityTests.VoidLocalInvoke_OnTheAllocationFreePath_RecordsNoReceptorTimeAsync, MessageTagProcessorMetricsTests.TaggedMessage_ItsWholePassIsTimedOnce_TaggedByStageAndMessageTypeAsync}

### Held writes {#held-writes}

A receptor handling holds its outbox writes until its body returns
([Command Refusal](../../fundamentals/receptors/command-refusal#long-work-holds-its-writes)).

| Metric Name | Type | Unit | Tags | Description |
|-------------|------|------|------|-------------|
| `whizbang.dispatcher.held_writes.duration` | Histogram | ms | `receptor`, `message_type` | How long a handling held its writes before releasing them. Recorded once per handling that held at least one write; a refusal records nothing. |
| `whizbang.dispatcher.held_writes.long_holds` | Counter | | `receptor`, `message_type` | Handlings that held past `Whizbang:Guardrails:HeldWritesWarningThreshold`; each also logged a warning. Alert on its rate. |
| `whizbang.dispatcher.writes_after_release` | Counter | | `holder` | Writes made by work a receptor started after its handling released its writes ([work that outlives the receptor](../../fundamentals/receptors/command-refusal#work-that-outlives-the-receptor)). Each is written through, never dropped. |

## Whizbang.Lifecycle {#lifecycle}

Meter name: `Whizbang.Lifecycle`

Instruments for all 20 lifecycle stages, individual receptor invocations, and the tag hook pipeline.

### Stage Timing

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.lifecycle.stage.duration` | ms | Time executing all receptors for a stage |
| `whizbang.lifecycle.receptor.duration` | ms | Individual receptor invocation time |

### Stage Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.lifecycle.stage.invocations` | Counter\<long\> | Total invocations per lifecycle stage |
| `whizbang.lifecycle.receptor.invocations` | Counter\<long\> | Individual receptor invocations |
| `whizbang.lifecycle.receptor.errors` | Counter\<long\> | Receptor failures per stage |

### Tag Hook Timing

Recorded by the tag processor for every caller: the dispatcher's pass after a receptor completes and the pass a lifecycle stage runs.

| Metric Name | Unit | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.lifecycle.tag_hook.duration` | ms | `hook_type`, `stage` | Time in one hook, recorded whether it returned or threw |
| `whizbang.lifecycle.tag_processing.duration` | ms | `stage`, `message_type` | One pass over a tagged message: every tag, every hook. A message with no tag records nothing |

### Tag Hook Counters

| Metric Name | Type | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.lifecycle.tag_hook.invocations` | Counter\<long\> | `hook_type`, `stage` | Hooks invoked, including one that then threw |
| `whizbang.lifecycle.tag_hook.errors` | Counter\<long\> | `hook_type`, `stage`, `error_type` | Hooks that threw; the exception still reaches the caller |

## Whizbang.LifecycleCoordinator {#lifecycle-coordinator}

Meter name: `Whizbang.LifecycleCoordinator`

Instruments for the coordinator that tracks active events through the lifecycle, manages perspective WhenAll gates, and fires PostAllPerspectives/PostLifecycle stages.

### Active Tracking Gauges

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.lifecycle_coordinator.active_tracked_events` | UpDownCounter\<int\> | Events currently in lifecycle tracking |
| `whizbang.lifecycle_coordinator.pending_perspective_states` | UpDownCounter\<int\> | Events awaiting perspective WhenAll completion |
| `whizbang.lifecycle_coordinator.pending_when_all_states` | UpDownCounter\<int\> | Events awaiting segment WhenAll completion |
| `whizbang.lifecycle_coordinator.tracked_entries` | ObservableGauge\<int\> | Tracking entries the coordinator holds right now, read at every export. Steady under load in a healthy service; a climb that never falls back is a path that begins tracking without ending it |

{verified: LifecycleTrackingEndsTests.TrackedEntriesGauge_ReportsTheLiveTrackedCountAsync}

### Completion Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.lifecycle_coordinator.perspective_completions_signaled` | Counter\<long\> | Individual perspective complete signals received |
| `whizbang.lifecycle_coordinator.all_perspectives_completed` | Counter\<long\> | Events where all perspectives finished |
| `whizbang.lifecycle_coordinator.expectations_not_registered` | Counter\<long\> | Events with no perspective expectations (key mismatch detector) |

### Stage Firing Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.lifecycle_coordinator.post_all_perspectives_fired` | Counter\<long\> | PostAllPerspectives stage executions |
| `whizbang.lifecycle_coordinator.post_lifecycle_fired` | Counter\<long\> | PostLifecycle stage executions |
| `whizbang.lifecycle_coordinator.post_lifecycle_errors` | Counter\<long\> | PostLifecycle stage failures |
| `whizbang.lifecycle_coordinator.stage_transitions` | Counter\<long\> | Lifecycle stages tracked events entered, one per event per stage; tagged by `stage` (the `LifecycleStage` name). A stage an event already entered is not counted again |

### Cleanup Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.lifecycle_coordinator.stale_tracking_cleaned` | Counter\<long\> | Stale tracking entries cleaned by inactivity threshold |
| `whizbang.lifecycle_coordinator.partial_tracking_ended` | Counter\<long\> | Partial entries the stale sweep ended: some expected perspectives reported, the rest never did within the inactivity bound, so PostAllPerspectives does not fire for the event in this process. Each end is also logged at Debug with the perspectives that never reported |
| `whizbang.lifecycle_coordinator.completed_tracking_swept` | Counter\<long\> | Completed entries the stale sweep removed. Every path ends its entries at its exit, so a nonzero count names a path that skipped its exit |

{verified: LifecycleTrackingEndsTests.Sweep_EndsAPartialEntry_OnceNoPerspectiveHasReportedForTheBound_NamingTheMissingPerspectivesAsync, LifecycleTrackingEndsTests.Sweep_NeverRetainsACompletedEntry_HoweverRecentAsync}

:::updated
`whizbang.lifecycle_coordinator.stale_tracking_preserved_partial_perspectives` was removed. The stale sweep no longer preserves partial entries; it ends them. Point dashboards and alerts that used it at `whizbang.lifecycle_coordinator.partial_tracking_ended`. See [Stale Tracking Cleanup](../../fundamentals/lifecycle/lifecycle-coordinator.md#stale-tracking-cleanup).
:::

## Whizbang.Transport {#transport}

Meter name: `Whizbang.Transport`

Instruments covering the inbox receive pipeline, outbox publish pipeline, transport subscriptions, and event store operations.

### Inbox Timing

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.transport.inbox.receive.duration` | ms | Full _handleMessageAsync: receive, process, complete |
| `whizbang.transport.inbox.dedup.duration` | ms | First FlushAsync (INSERT ... ON CONFLICT) |
| `whizbang.transport.inbox.processing.duration` | ms | OrderedStreamProcessor.ProcessInboxWorkAsync |
| `whizbang.transport.inbox.completion.duration` | ms | Second FlushAsync (report completions) |
| `whizbang.transport.inbox.security_context.duration` | ms | SecurityContextHelper.EstablishFullContextAsync |
| `whizbang.transport.inbox.concurrency_wait.duration` | ms | Time waiting for a concurrency semaphore slot |
| `whizbang.transport.inbox.batch.wait.duration` | ms | Time the first message in a batch waited before flush |

### Inbox Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.inbox.messages_received` | Counter\<long\> | Messages received from transport |
| `whizbang.transport.inbox.messages_processed` | Counter\<long\> | Successfully processed |
| `whizbang.transport.inbox.messages_deduplicated` | Counter\<long\> | Rejected as duplicates |
| `whizbang.transport.inbox.messages_discarded` | Counter\<long\> | Stored and settled without processing on receive, tagged `reason` (`no_local_consumer`, `foreign_target`, `owned_echo`, `returned_own_event`, `self_echo`, `unknown_event_type`) and `message_type`. See [skipped messages](../../messaging/transports/transport-consumer#skipped-messages) |
| `whizbang.transport.inbox.messages_failed` | Counter\<long\> | Processing failures. The ones tagged `reason=InboxStoreFailed` count the messages the inbox store refused and the consumer dead-lettered, so the rest of their delivery was stored. See [a message the store refuses](../../messaging/transports/transport-consumer#a-message-the-store-refuses) |
| `whizbang.transport.inbox.subscription_retries` | Counter\<long\> | Transport subscription retry attempts |
| `whizbang.transport.inbox.batch.flushes` | Counter\<long\> | Total inbox batch flushes |
| `whizbang.transport.inbox.batch.flush_failures` | Counter\<long\> | Transport batch flushes that failed and were kept for a backed-off retry, tagged `error_type` (the root exception type: the one carrying a SQLSTATE when there is one). See [failed flushes back off](../../messaging/transports/transport-consumer#failed-flushes-back-off) |
| `whizbang.transport.inbox.batch.size` | Histogram\<double\> | Messages per inbox batch flush |
| `whizbang.transport.inbox.concurrent_messages` | UpDownCounter\<int\> | Current concurrent message handlers |

Until the store-before-settling change, a message the consumer skipped on receive (no local consumer,
directed at another service, an echo, an unknown event) was dropped before the store and counted in
`messages_deduplicated`. It is now stored settled and counted in `messages_discarded` under its `reason`,
so `messages_deduplicated` counts duplicates only. A dashboard or alert that read
`messages_deduplicated` as "skipped" should move to `messages_discarded`.
{verified: TransportConsumerWorkerStoresBeforeSkippingTests.ASkip_IsCountedUnderItsReason_NotAsADuplicateAsync}

### Outbox Timing

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.transport.outbox.publish.duration` | ms | _publishStrategy.PublishAsync to transport |
| `whizbang.transport.outbox.readiness_wait.duration` | ms | Time waiting for transport readiness |

### Outbox Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.outbox.messages_published` | Counter\<long\> | Messages published to transport |
| `whizbang.transport.outbox.messages_failed` | Counter\<long\> | Publish failures by reason |
| `whizbang.transport.outbox.publish_retries` | Counter\<long\> | Retry attempts |
| `whizbang.transport.outbox.publish_throttled` | Counter\<long\> | Broker-side throttle events observed during publish; tagged by `transport` |

### Subscription Gauges

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.active_subscriptions` | UpDownCounter\<int\> | Currently active transport subscriptions |

### Connection Recovery {#transport-connection-recovery}

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.connection_recoveries` | Counter\<long\> | Connection recoveries run, each replacing every live subscription of the consumer ([connection recovery](../../messaging/transports/transport-consumer#connection-recovery)) |
| `whizbang.transport.connection_recoveries_suppressed` | Counter\<long\> | Connection recoveries asked for and skipped, tagged `reason`: `in_flight` while another recovery runs, `cooldown` within `ConnectionRecoveryCooldown` of the last one. A steady rate means the transport keeps reporting connection errors |

{verified: TransportConsumerWorkerRecoveryStormTests.ManySimultaneousConnectionErrors_RunExactlyOneRecovery_AndKeepEachSubscriptionsRetryAttemptsAsync, TransportConsumerWorkerRecoveryStormTests.ConnectionErrorWithinTheCooldown_IsSuppressed_AndOneAfterTheCooldownRunsAsync}

### Broker filtering {#transport-broker-filtering}

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.exclusion_not_applied` | Counter\<long\> | Event subscriptions whose [excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types) are not applied at the broker, counted once per subscription when the transport consumer builds its destinations at startup. Tagged `transport` (the transport's section key, e.g. `AzureServiceBus`), `topic`, `subscription`, and `reason`: `filter_too_long` (an Azure Service Bus filter over 1,024 characters), `absorbed_namespace` (the topic is an absorbed namespace, on a transport that excludes at the broker), or `transport_has_no_broker_exclusion` (RabbitMQ on every topic, absorbed or not, working as designed). The first two are the [visible fallback](../../messaging/transports/transport-consumer#broker-filtering-fallback) |

{verified: BrokerFilteringTests.RecordNotApplied_CountsEachSubscriptionTagged_AndKeepsTheLatestEntryAsync, BrokerFilteringTests.RecordNotApplied_WithoutMetrics_StillRecordsAsync}

### Event Store

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.event_store.append.duration` | ms | AppendAsync latency |
| `whizbang.event_store.query.duration` | ms | GetEventsBetweenPolymorphicAsync latency |
| `whizbang.event_store.events_stored` | Counter\<long\> | Events appended |
| `whizbang.event_store.events_queried` | Counter\<long\> | Event queries executed |

### Body Offload (Claim-Check)

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.transport.body_offload.count` | Counter\<long\> | Messages whose body was offloaded (claim-check tripped); tagged by `message.type` + `message.namespace` |
| `whizbang.transport.body_offload.bytes` | Histogram\<long\> (By) | Original serialized size that triggered an offload |
| `whizbang.transport.body_claim.rehydrated.count` | Counter\<long\> | Claim envelopes rehydrated on receive; tagged by `message.type` + `message.namespace` |
| `whizbang.transport.body_claim.rehydrated.bytes` | Histogram\<long\> (By) | Rehydrated body size downloaded from the body store |

## Whizbang.AddressedDelivery {#addressed-delivery}

Meter name: `Whizbang.AddressedDelivery` (`AddressedDeliveryMetrics.METER_NAME`). The consumer directory and publish
stamping (#2847). Every counter series exists at zero, so a dashboard tells "none yet" from "not reporting".
**Details:** [Addressed Delivery](../../messaging/addressed-delivery#metrics).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.addressed.stamped` | ObservableCounter\<long\> | Messages stamped on publish; tagged `reason` = `addressed` (recipients from a settled directory), `cold`, `warming_up`, `framework`, `unknown_type` (each a broadcast) or `disabled` {verified: AddressedDeliveryMetricsTests.Stamped_HasASeriesPerReason_AndCountsEachStampAsync} |
| `whizbang.addressed.handshake.sent` | ObservableCounter\<long\> | Handshake messages sent; tagged `kind` = `hello`, `here`, `keep_set`, `retired` or `retirement_applied` {verified: AddressedDeliveryMetricsTests.Handshake_HasASeriesPerKindAndOutcome_AndCountsDriftAsync} |
| `whizbang.addressed.handshake.received` | ObservableCounter\<long\> | Handshake messages received; tagged `outcome` = `handled`, `own`, `not_addressed`, `incompatible` or `unreadable` |
| `whizbang.addressed.drift_detected` | ObservableCounter\<long\> | Exchanges redone because an integrity checkpoint carried a keep-set hash this service does not hold |
| `whizbang.addressed.entries_retired` | Counter\<long\> | Directory entries retired, here or at another service's request |
| `whizbang.addressed.directory_entries` | ObservableGauge\<int\> | Services in this service's consumer directory {verified: AddressedDeliveryMetricsTests.DirectoryGauges_ReportTheEntriesAndWhetherItIsSettledAsync} |
| `whizbang.addressed.directory_settled` | ObservableGauge\<int\> | `1` when publishes are addressed, `0` when they are broadcast |

A dashboard reads `whizbang.addressed.stamped{reason!="addressed"}` as the share of publishes that would be
over-delivered once subscriptions switch to Addressed mode.

## Whizbang.Perspectives {#perspectives}

Meter name: `Whizbang.Perspectives`

Instruments for the perspective worker pipeline - batch processing, claim, event loading, runner execution, and checkpointing.

### Timing Histograms

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.perspective.batch.duration` | ms | One perspective worker drain cycle, from picking up work to its post-lifecycle stages |
| `whizbang.perspective.claim.duration` | ms | Time of each `ClaimWorker` claim (`claim_work`), the call that hands out perspective work along with outbox and inbox work. |
| `whizbang.perspective.event_load.duration` | ms | GetEventsBetweenPolymorphicAsync query |
| `whizbang.perspective.runner.duration` | ms | IPerspectiveRunner execution per stream |
| `whizbang.perspective.checkpoint.duration` | ms | GetPerspectiveCursorAsync |

{verified: ClaimWorkerMetricsTests.AClaim_RecordsItsDurationAsync}

### Throughput Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.perspective.events_processed` | Counter\<long\> | Events applied to perspectives |
| `whizbang.perspective.batches_processed` | Counter\<long\> | Batches completed |
| `whizbang.perspective.streams_updated` | Counter\<long\> | Unique streams updated |
| `whizbang.perspective.errors` | Counter\<long\> | Processing errors |
| `whizbang.perspective.empty_batches` | Counter\<long\> | Polling cycles with no work |
| `whizbang.perspective.read_failures` | Counter\<long\> | Rows a perspective could not read. Tags: `perspective_name`, `reason` (`stored_form_unreadable` for a stored form no reader takes) |
| `whizbang.perspective.deleted_events_skipped` | Counter\<long\> | Events skipped because their stream's record was [soft-deleted](../../fundamentals/perspectives/perspectives-with-actions.md#events-after-a-delete) and no Apply undeleted it or started a new life. Tag: `perspective_name` |
| `whizbang.perspective.undelete_conflicts` | Counter\<long\> | [Undeletes](../../fundamentals/perspectives/perspectives-with-actions.md#undelete) refused because the stream already had a live record; nothing changed. Tag: `perspective_name` |
| `whizbang.perspective.deleted_lives.archive_cycles` | Counter\<long\> | Cycles of the `perspective-deleted-lives-archive` step, by whether the cycle spent its budget. Tag: `outcome` (`draining`: more deleted records are due; `done`). A run of `draining` cycles means deleted records come due faster than one cycle moves them. See [retention of deleted records](../../fundamentals/perspectives/perspectives-with-actions.md#retention-of-deleted-records) |

{verified: SoftDeleteRunnerTests.LaterBatch_AfterDelete_IsSkipped_AndCountedAsync, ArchivedLivesSqlTests.TheStep_CountsEachCycle_ByWhetherItWasDrainingAsync, SoftDeleteRunnerTests.Undelete_OnALiveStream_IsAReportedConflict_AndChangesNothingAsync}

### Stored-form fallbacks

Counted on the same meter by the readers of a stored document, not by the worker. Each one says a
row the stored-form rewrite did not reach was read anyway, in an older form; the readers announce the
first of each kind once, at Warning. The rendering branch is removed once these read zero across a
release cycle. See [dates, times and durations](../../fundamentals/perspectives/jsonb-containment.md#dates-times-and-durations).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.perspective.temporal_form_fallbacks` | Counter\<long\> | A date, time or duration read from its rendering rather than the canonical number. Tag: `kind` |
| `whizbang.perspective.identifier_form_fallbacks` | Counter\<long\> | A tracked identifier read from its scalar form rather than the object form. Tag: `type` |
| `whizbang.perspective.dictionary_form_fallbacks` | Counter\<long\> | A dictionary read as a JSON object, the form an earlier release wrote, rather than an array of key/value pairs. Tag: `type`. See [rows written by an earlier release](../../fundamentals/perspectives/dictionary-members.md#stored-form-rewrite) |

{verified: CanonicalTemporalReaderToleranceTests.ReadingARenderingIsCountedByKindAsync, CanonicalTemporalReaderToleranceTests.TheFirstRenderingOfEachKindIsAnnouncedOnceAsync, CanonicalTemporalReaderToleranceTests.ReadingAScalarIdentifierIsCountedAndAnnouncedAsync, DictionaryMemberFormTests.AnObjectFormReadIsCountedAndAnnouncedAsync, PerspectiveReadFailureMetricsTests.ReadFailures_RecordsWithPerspectiveAndReasonAsync}

### Backlog & Rewind

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.perspective.pending_events` | ObservableGauge | Pending perspective events awaiting processing. Refreshed about once a minute; see [when the refresh fails](#pending-events-refresh-failures) |
| `whizbang.perspective.pending_events_refresh_failures` | Counter\<long\> | Refreshes of the `pending_events` gauge whose statistics query failed, leaving the gauge at its last value |
| `whizbang.perspective.rewinds` | Counter\<long\> | Rewind operations that completed. Tags: `perspective_name`, `has_snapshot`. The name is kept although it counts completions, not triggers, so existing panels keep reading |
| `whizbang.perspective.rewinds_triggered` | Counter\<long\> | Rewinds started, counted before the replay runs. Tag: `perspective_name` |
| `whizbang.perspective.rewinds_failed` | Counter\<long\> | Rewinds that threw. Tag: `perspective_name` |
| `whizbang.perspective.rewinds_in_flight` | ObservableGauge | Rewinds running right now |
| `whizbang.perspective.rewind.duration` | ms | Rewind replay duration |
| `whizbang.perspective.rewind.events_replayed` | Histogram\<int\> | Events replayed per rewind |
| `whizbang.perspective.rewind.events_behind` | Histogram\<int\> | Events behind cursor when rewind triggered |
| `whizbang.perspective.repair_rewinds_deferred` | Counter\<long\> | Repair rewinds left pending for a later claim because the instance already ran `Whizbang:Perspectives:Rewind:MaxConcurrentRepairRewinds` of them. Tag: `perspective_name`. See [repair rewinds yield to live work](../../fundamentals/perspectives/rewind#repair-rewinds-yield-to-live-work) |
| `whizbang.perspective.stragglers_dropped` | Counter\<long\> | Late events an ephemeral perspective dropped instead of rewinding for them, because no readable snapshot floor preceded them. Counted once per event. Tag: `perspective_name`. The skipped rewind still counts in `rewinds`. See [ephemeral runtime guards](../../fundamentals/events/ephemeral-events.md#runtime-guards) |
| `whizbang.perspective.cursor_generation_mismatches` | Counter\<long\> | Fetched work whose cursor generation differed from the cursor the worker held, so the worker read the cursor again before applying: a writer (the receive chain, the position fill, a repair) asked for a rewind after the worker read it. A rate close to the rate of rewinds other writers ask for is expected; one far above it names a writer that raises the generation with no rewind following. Tag: `perspective_name`. See [the cursor generation](../../fundamentals/perspectives/rewind.md#cursor-generation) |
| `whizbang.perspective.snapshots_deferred` | Counter\<long\> | Snapshots of a row with collectives that were due and not taken, because a collective of the row was in flight when the row was read, or moved before the row was written. The snapshot stays due and the next apply takes it. A count that keeps rising for one perspective means its collectives are almost never at rest, so its rewinds start from older snapshots. Tag: `perspective_name`. See [snapshots of a row with collectives](../../fundamentals/perspectives/snapshots.md#collectives-deferred) Since stamping ([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)) a collective the sink stamps is never in flight, so only applies recorded before stamping defer a snapshot |
| `whizbang.perspective.collective_replay.specs` | Counter\<long\> | Collective specs a rebuild or rewind folded into a row, by whether the fold compiled the collective's predicate and setters (`compiled`), reused the form compiled for an earlier row (`reused`), or reused it together with its values because every value the collective sets is immutable, so no row builds its spec again (`shared`, [#3055](https://github.com/whizbang-lib/whizbang/issues/3055)). Over a rebuild `reused` and `shared` grow with the rows and `compiled` with the collectives; `compiled` keeping pace with them means one tenant has more collectives for a model than `Whizbang:Collectives:ReplaySpecCacheCapacity` (in a rebuild, than `Whizbang:Collectives:MaxReplayCollectivesKept`). Tag: `result`. See [a replay compiles each collective once](../../fundamentals/messaging/collective-events.md#replay-compiles-each-collective-once) |
| `whizbang.perspective.collective_replay.events` | Counter\<long\> | Collectives the rebuilds and rewinds of a process read, by whether the replay took the payload another replay holds (`shared`) or holds one of its own (`own`). `own` keeping pace with the replays means the model's collectives set values a row could change in place (a list, a class), which each replay must hold its own copy of. Tag: `result`. See [replays hold one copy of each collective](../../fundamentals/messaging/collective-events.md#replays-hold-one-copy-of-each-collective) |
| `whizbang.perspective.collective_replay.collectives_lost` | Counter\<long\> | Collectives applied before stamping whose payload is gone (their stream archived and the archive deleted, or purged), counted once each by the first replay that met them; untagged. Each is also logged once, at Error. See [a collective whose payload is gone](../../fundamentals/messaging/collective-events.md#a-collective-whose-payload-is-gone) |
| `whizbang.collective.redecisions_per_rewind` | Histogram\<long\> (`{apply}`) | Applies one rewind decided again after its row's history changed. Tag: `model`. A rewind above `Whizbang:Collectives:RedecisionWarnThreshold` also warns, naming the row. See [a history change decides again](../../fundamentals/messaging/collective-events.md#a-history-change-decides-again) |
| `whizbang.perspective.flagged_rewinds_carried` | Counter\<long\> | Cursors flagged `RewindRequired` with no queued work whose trigger was queued, by the startup scan or the `flagged-rewind-carry` maintenance step; untagged. See [a flag with no queued work](../../fundamentals/perspectives/rewind.md#a-flag-with-no-queued-work) |
| `whizbang.perspective.flagged_rewinds_cleared` | Counter\<long\> | Rewind flags cleared because no event at or after the trigger still has a body the perspective reads, so the rewind could never replay anything; each is logged at Warning; untagged |
| `whizbang.perspective.replay_order_catch_up.remaining` | ObservableGauge | **Transitional, removed before 1.0.** Cursors the replay-order catch-up's walk has still to read; falls to zero once the walk completes. See [replay-order catch-up](../../fundamentals/perspectives/rewind.md#replay-order-catch-up) |
| `whizbang.perspective.replay_order_catch_up.out_of_order` | Counter\<long\> | Transitional. Cursors the catch-up found applied in an order other than the replay order (counted in `DryRun` and `Declare`); untagged |
| `whizbang.perspective.replay_order_catch_up.declared` | Counter\<long\> | Transitional. Rewinds the catch-up declared (`Declare` mode only); untagged |
| `whizbang.perspective.received_stream_resequence.out_of_order` | Counter\<long\> | Received streams the scheduled re-sequence found out of their origins' order; tagged by `mode`: `declare` (it stored them) or `dry_run` (it only counted). See [re-sequencing received streams](../infrastructure/resequencing-received-streams.md#on-a-schedule) |
| `whizbang.perspective.received_stream_resequence.declared` | Counter\<long\> | Perspective rewinds the scheduled received-stream re-sequence declared (`Declare` mode only), at most `Whizbang:ReceivedStreamResequence:MaxRewindsPerPass` a pass; tagged `perspective_name` with the perspective each rewind flagged (untagged from a re-sequence that does not name them). See [what it costs](../infrastructure/resequencing-received-streams#what-it-costs) |

{verified: CollectivePayloadLossTests.ACollectiveAppliedBeforeStamping_WhosePayloadIsGone_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync, CollectiveStampedReplayTests.ARewindThatDecidesAgain_RecordsHowMany_AndWarnsNamingTheRow_AboveTheThresholdAsync, CollectiveStampedReplayTests.ACollectiveTheSinkWillStamp_IsNotInFlightWhileQueued_ButOneWithAnUnstampedApplyIsAsync, PerspectiveMetricsTests.PerspectiveMetrics_StragglersDropped_CountsUnderItsNameWithThePerspectiveTagAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_EphemeralStragglerWithNoSnapshotFloor_IsDroppedOnceAcrossLapsAsync, CollectiveReplayRunnerTests.ADeferredSnapshot_StaysDue_AndTheNextQuietApplyTakesItAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_ARewindAskedForAfterTheCursorWasCached_IsSeenOnTheFetchedRow_AndRewoundAsync}

`rewinds_triggered` reads with `rewinds` and `rewinds_failed` as one identity: triggered = completed + failed
+ in flight. Completions lagging triggers means rewinds are failing or queueing. See
[rewind metrics](../../fundamentals/perspectives/rewind.md#metrics).

#### When the pending-events refresh fails {#pending-events-refresh-failures}

:::new
The perspective worker refreshes `whizbang.perspective.pending_events` about once a minute from the
pending-events statistics query (`IWorkCoordinator.GatherStatisticsAsync`). A failed refresh used to be
swallowed: the gauge kept its last value with nothing to explain it, and a frozen number read as real lag or
real health. The failure is now reported.
:::

The worker keeps running when the query fails (a timeout, a missing permission, a function a partial
migration never created); the gauge is not critical. What changes is that the stale gauge is visible:

| When | What the worker does |
|---|---|
| The first refresh of a failure streak fails | Logs a **Warning** with the exception, naming the query and saying the `whizbang.perspective.pending_events` gauge keeps its last value |
| Further refreshes in the same streak fail | Logs at **Debug** with the number of failed refreshes in a row, so an outage does not repeat the warning every minute |
| Every failed refresh | Adds 1 to `whizbang.perspective.pending_events_refresh_failures` |
| The first refresh that succeeds after a streak | Updates the gauge and logs at **Information** how many refreshes it missed |

Cancellation is not a failure: it propagates to the worker loop, which handles shutdown.

On a dashboard, `pending_events_refresh_failures` rising while `pending_events` holds still says the gauge
is stale; the worker's warning names the cause.

{verified: PendingEventsStatisticsRefreshTests.Success_SetsTheGauge_AndLogsNothingAsync, PendingEventsStatisticsRefreshTests.Failure_WarnsNamingTheQueryAndTheStaleGauge_KeepsTheLastValue_AndCountsItAsync, PendingEventsStatisticsRefreshTests.FailureStreak_WarnsOnce_ThenLogsAtDebug_AndCountsEveryFailureAsync, PendingEventsStatisticsRefreshTests.RecoveryAfterAStreak_ReportsTheGaugeCurrentAgain_AndTheNextFailureWarnsAgainAsync, PendingEventsStatisticsRefreshTests.Cancellation_IsNotAFailure_AndPropagatesAsync, PerspectiveWorkerStartupAndMaintenanceTests.Maintenance_StatisticsGatherFails_WarnsNamingTheQuery_AndCountsTheFailureAsync}

### Collective stamps and recorded decisions {#collective-stamps}

Instruments of [collective stamping](../../fundamentals/messaging/collective-events.md#stamps)'s retention, recapture and
legacy settling ([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)), on the same meter.

| Metric | Type | Description |
|--------|------|-------------|
| `whizbang.collective.stamps.total` | ObservableGauge (`{stamp}`) | Stamps held in both stamp tables, as the planner estimates them; set by each `collective-stamp-prune` cycle. See [stamp retention](../../fundamentals/messaging/collective-events.md#stamp-retention) |
| `whizbang.collective.stamps.prunable` | ObservableGauge (`{stamp}`) | Prunable stamps the last prune cycle found: those it deleted and those left in the stream it stopped in. Staying high means the cycle's budget is too small for the rate floors advance at |
| `whizbang.collective.stamps.pruned` | Counter\<long\> (`{stamp}`) | Stamps the prune deleted because their record's replay floor had passed them; untagged |
| `whizbang.collective.stamps.oldest_above_floor_age` | ObservableGauge (`s`) | How long ago the oldest apply still holding a stamp was applied. **An age that keeps growing means floors do not advance**: stamps grow until history is archived and its archive deleted |
| `whizbang.collective.stream_purge_refused` | Counter\<long\> | Operator purges of a collective's stream refused because an apply of the collective still needs it, one per refused purge (a dry run is not counted). See [a collective stream keeps its history](../../fundamentals/messaging/collective-events.md#a-collective-stream-keeps-its-history) |
| `whizbang.collective.stream_purge_forced` | Counter\<long\> (`{apply}`) | Applies whose collective's stream an operator [purged anyway](../../fundamentals/messaging/collective-events.md#forcing-a-purge), each recorded in the loss report. Any count is a recorded loss: replays of the records those applies reached leave them out |
| `whizbang.collective.apply.fingerprint_mismatch` | Counter\<long\> | Recorded applies whose options, predicate or setters differ from what today's code and defaults render, counted once per apply per process. Tag: `kind` (`options`, `predicate`, `setters`). `setters` advises a rebuild. See [when the code or the defaults change](../../fundamentals/messaging/collective-events.md#when-the-code-or-the-defaults-change) |
| `whizbang.collective.recapture.rows` | Counter\<long\> | Records a [recapture](../../fundamentals/messaging/collective-events.md#recapturing-recorded-decisions) decided again. Tag: `result` (`added`, `dropped`, `unchanged`, `frozen`) |
| `whizbang.collective.legacy.settled_rows` | Counter\<long\> | Records the [legacy settling](../../fundamentals/messaging/collective-events.md#settling-legacy-applies) pass wrote with their legacy applies settled; untagged |
| `whizbang.collective.legacy.unsettled_applies` | ObservableGauge | Collective applies recorded before stamping and not settled yet. Falls to zero once every model with legacy applies is settled |

{verified: CollectiveStampPruneTests.TheStep_RecordsTheStampsTotal_ThePrunableAndPruned_AndTheOldestHeldAgeAsync, CollectiveRetentionGateTests.APurge_WithLiveStampsOrOpenAbsences_IsRefusedAsync, CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync, CollectiveFingerprintTests.APredicateChange_IsAWarning_AndASettersChange_IsReportedRebuildAdvisedAsync, CollectiveOptionsRecaptureTests.H59_APredicateChangeThatAddsAndDropsRows_CountsReported_RowsAgreeAsync, CollectiveLegacySettlingTests.ThePass_StopsAtItsBudget_AndResumesAtItsCursorAsync}

### Write-behind {#perspective-write-behind}

Reported only when a perspective uses the opt-in [write-behind mode](../../fundamentals/perspectives/write-modes.md#write-behind),
which holds folded models in memory across drains and writes each one later. See
[write-behind metrics](../../fundamentals/perspectives/write-modes.md#write-behind-metrics) for how to read them.

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.perspective.write_behind.models` | ObservableGauge | Models the write-behind cache holds |
| `whizbang.perspective.write_behind.bytes` | ObservableGauge (By) | Bytes the held models take, measured as their serialized size |
| `whizbang.perspective.write_behind.lookups` | Counter\<long\> | Write-behind pairs prepared on a held model (`hit`) or a database read (`miss`); the hit rate is hits over both. Tags: `perspective_name`, `result` |
| `whizbang.perspective.write_behind.flush_lag` | ms | Time from a model's first held batch to its flush. Tag: `reason` |
| `whizbang.perspective.write_behind.forced_flushes` | Counter\<long\> | Held models flushed before their interval. Tag: `reason` (`sync`, `bypass`, `bounds`, `batches`, `requested`, `rebuild`, `stop`, `handover`) |
| `whizbang.perspective.write_behind.dropped` | Counter\<long\> | Held models dropped unwritten: their rows' lease ran out, or their flush was [fenced](../../fundamentals/work-coordinator/partition-assignment#fencing) because their partition's ownership moved on. They replay from their checkpoints |

{verified: PerspectiveWorkerDrainModeTests.WriteBehind_AHotStreamsBatches_AreHeld_ThenWrittenOnceWhenTheIntervalElapsesAsync, PerspectiveWorkerDrainModeTests.WriteBehind_ASyncWaitOnAHeldEvent_FlushesItsModelAtOnceAsync, PerspectiveWorkerDrainModeTests.WriteBehind_AModelThatOutlivesItsLease_IsDropped_NeverWrittenAsync, PerspectiveWorkerDrainModeTests.WriteBehind_AHandover_SavesTheModelsOfTheMovedStreams_AndKeepsTheOthersHeldAsync, PerspectiveWorkerDrainModeTests.WriteBehind_AFencedFlush_DropsTheModel_AndCompletesNothingAsync}

### Batch Composition Histograms

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.perspective.batch.work_items` | Histogram\<int\> | Work items claimed per batch |
| `whizbang.perspective.batch.event_count` | Histogram\<int\> | Events loaded per batch |
| `whizbang.perspective.batch.stream_groups` | Histogram\<int\> | Distinct streams per batch |

## Whizbang.WorkCoordinator {#work-coordinator}

Meter name: `Whizbang.WorkCoordinator`

Instruments for the core work coordination pipeline - flush orchestration, publisher worker, and maintenance tasks.

A flush stores rows with `store_outbox_messages` / `store_inbox_messages`, and `claim_work` runs separately in `ClaimWorker`. The `flush.*` instruments below are recorded by every flush, whichever strategy runs it; the claim's time is `whizbang.perspective.claim.duration` on the [Perspectives meter](#perspectives).

:::updated
The `process_batch.*` (`duration`, `calls`, `errors`), `batch.*` (`outbox_messages`, `inbox_messages`, `completions`, `failures`) and `returned.*` (`outbox_work`, `inbox_work`, `perspective_work`) instruments are retired. They timed, counted and sized a single orchestrator SQL call that a flush used to make, which was removed (migration 029 drops it). Nothing had recorded them since, so they reported no data. A dashboard or alert on them should move to `flush.duration` for flush time, `whizbang.perspective.claim.duration` for claim time, and `pg_stat_statements` for per-function SQL timing.
:::

### Timing Histograms

| Metric Name | Unit | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.flush.duration` | ms | Time to store a flush's rows and hand off its completions and failures, including the distribute lifecycle stages; tagged by `strategy`. An empty flush records nothing here and counts as `flush.empty_calls` |

{verified: WorkCoordinatorFlushHelperTests.AFlush_RecordsItsDurationTaggedWithTheStrategyAsync, WorkCoordinatorFlushHelperTests.AnEmptyFlush_RecordsNoDurationAsync}

### Counters

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.flush.calls` | Counter\<long\> | Total FlushAsync calls |
| `whizbang.work_coordinator.flush.empty_calls` | Counter\<long\> | Flushes with no queued work; tagged by `strategy` |
| `whizbang.work_coordinator.outbox.emission_deduplicated` | Counter\<long\> | Outbox rows skipped because the same message id was already stored: the republishes a retry would have produced; tagged by `message_type`. Recorded by the EF Core coordinator (the Dapper coordinator deduplicates through the same primary key but does not count). Sustained non-zero points at the completion path, see [Emission identity](/v1.0.0/fundamentals/dispatcher/message-cascade#emission-identity) |
| `whizbang.derived_ids.collisions` | Counter\<long\> | Messages refused because their derived id is already stored for a different emission (the two derivation fingerprints differ), each counted once whether the refusal was raised to the caller or dead-lettered; tagged by `store` (`outbox`, `event_store`, `inbox`, `inbox_event_store`). Never counted on `emission_deduplicated`. Any non-zero value is worth investigating; see [a collision is refused](/v1.0.0/fundamentals/dispatcher/message-cascade#a-collision-is-refused) |

{verified: WorkCoordinatorMetricsTests.WCMetrics_OutboxEmissionDeduplicated_CountsPerMessageTypeAsync, EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_SameMessageStoredTwice_CountsTheSkippedRowByTypeAsync}

### Partition ownership {#work-coordinator-ownership}

Recorded by both PostgreSQL work coordinators when the service [owns partitions by map](../../fundamentals/work-coordinator/partition-assignment#ownership-by-map).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.fenced_writes` | Counter\<long\> | Writes that landed nowhere because the partition's ownership moved on since the work was claimed ([fencing](../../fundamentals/work-coordinator/partition-assignment#fencing)); the work stays for the current owner. Tag: `kind`, what was fenced: `outbox_completion`, `perspective_event_completion`, `perspective_cursor`, `handler_commit`, `perspective_write`, or a failure as `<category>_failure` (such as `outbox_failure`). Each is also logged at Debug |
| `whizbang.work_coordinator.partition_map_unavailable` | Counter\<long\> | Claims that claimed nothing because no valid partition map is published (none yet, or one naming an instance that is no longer live past its lease). The first claim of a streak is also logged at Warning; the next warning comes only after a claim has found a map again |
| `whizbang.work_coordinator.perspective_claims_unindexed` | Counter\<long\> | Perspective claims that ran without their stream-order indexes (`idx_perspective_stream_order`, `idx_perspective_stream_probe`). Such a claim still takes each stream's work in the stream's order, reading each selected stream's pending rows once, at about the cost it has with them; the first one in a process is also logged at Warning. Above zero after the indexes should have been built means the [index build](../infrastructure/migrations#indexes-built-after-the-migrations) has not finished or keeps failing ([the claim](../../fundamentals/work-coordinator/claim-loop#perspective-walk-by-version)) {verified: PerspectiveClaimIndexNoticesTests.AClaimWithoutTheIndexes_IsCountedEachTime_AndWarnedOnceAsync} |

A steady trickle of `fenced_writes` during a rolling deploy is a handover doing its job: a write the old owner made after
its partition moved. A rate that keeps up with traffic outside a deploy says an instance keeps working partitions it no
longer owns, usually one that misses its handover deadline. Any sustained `partition_map_unavailable` is a service with
no claims at all: look at the partition assigner's election and its liveness.

{verified: CoordinatorOwnershipNoticesTests.AFencedWrite_IsCountedByKind_AndLoggedAsync, CoordinatorOwnershipNoticesTests.AFencedPerspectiveCompletion_IsCountedAsync, CoordinatorOwnershipNoticesTests.AFencedFlush_IsCountedAsync, CoordinatorOwnershipNoticesTests.AClaimWithNoValidMap_IsCounted_AndWarnedOncePerStreakAsync, DapperOwnershipNoticesTests.AFencedWrite_IsCountedByKind_AndAFencedHandlerCommitIsNotAFailureAsync, DapperOwnershipNoticesTests.AClaimWithNoValidMap_IsCounted_AndWarnedOncePerStreakAsync, PerspectiveWritesAreFencedTests.TheFence_InsideTheWritesTransaction_OnAHostWithoutMetricsOrLogging_StillFencesAsync}

### Queue statistics refresh {#queue-statistics-refresh}

Recorded by both PostgreSQL work coordinators from the warning a claim's
[statistics refresh](../../fundamentals/work-coordinator/claim-loop#the-statistics-refresh-never-waits) raises when it
could not analyze a stale queue table.

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.queue_statistics.refresh_skipped` | Counter\<long\> | Queue tables whose stale planner statistics a claim could not refresh, counted once per back-off (the table is then left alone for 60 seconds). Tags: `table`, and `reason`: `lock_not_available` (another session held a lock that conflicts with `ANALYZE`, such as a concurrent index build or a transaction that locked the table), `lock_timeout` (a lock wait passed the refresh's bound), `failed` (`ANALYZE` raised an error). Each is also logged at Warning, naming the table, the reason and what happened |

A claim never waits for a refresh it cannot run, so this counter is the only sign of one: claims go on planned on
stale statistics until the refresh succeeds. A count that recurs every minute or so for the same table means whatever
holds it has not let go; for `lock_not_available`, look for a long concurrent index build or an old open transaction
(`pg_stat_activity`, oldest `xact_start` first), and see [a rebuild never waits for hours](../infrastructure/storage-maintenance#a-rebuild-never-waits-for-hours).

{verified: ClaimWorkStaleStatisticsTests.ClaimWork_WhileTheRefreshCannotAnalyze_NeverWaits_CountsTheSkip_AndWarnsOncePerBackoffAsync, DapperClaimNeverWaitsOnMaintenanceTests.AClaimWhoseRefreshCannotAnalyze_CountsTheSkip_AndWarnsOncePerBackoffAsync}

### Batch store failures {#batch-store-failures}

:::new
Recorded by the outbox and inbox batchers when a stream's batch store fails. See
[when an outbox flush fails](/v1.0.0/extending/internals/outbox-batch-strategy#when-a-flush-fails) and
[when an inbox flush fails](/v1.0.0/extending/internals/inbox-batch-strategy#when-a-flush-fails).
:::

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.outbox_flush.retries` | Counter\<long\> | Retries of a stream's outbox batch after a transient database failure; tagged `reason` (`connection_lost`, `insufficient_resources`, `command_timeout`, `deadlock`, `serialization_failure`, `statement_canceled`, `lock_timeout`, `provider_transient`). A steady rate is a database or pool that cannot keep up with the concurrent per-stream stores |
| `whizbang.work_coordinator.outbox_flush.failed_messages` | Counter\<long\> | Outbox messages the batcher accepted and could not store; tagged `cause` (`RetriesExhausted`, `NotRetryable`, `AbandonedAtShutdown`) and `outcome` (`dead_lettered`, or `not_recorded` when the dead-letter write failed too). Alert on any `not_recorded`: those messages exist only in the error log |
| `whizbang.work_coordinator.inbox_flush.retries` | Counter\<long\> | The same retries for the inbox batcher; tagged `reason` |
| `whizbang.work_coordinator.inbox_flush.failed_messages` | Counter\<long\> | Inbox messages the inbox batcher accepted and could not store; tagged `cause` and `outcome` as above |

{verified: SlidingWindowOutboxFlushFailureTests.FlushFailsOnceForSomeStreams_EveryAcceptedMessageIsStoredAsync, SlidingWindowOutboxFlushFailureTests.FlushFailsTransientlyOnEveryAttempt_DeadLettersTheBatchAfterMaxFlushAttemptsAsync, SlidingWindowInboxFlushFailureTests.FlushFailsOnceForSomeStreams_EveryAcceptedMessageIsStoredAsync, SlidingWindowInboxFlushFailureTests.FlushFailsTransientlyOnEveryAttempt_DeadLettersTheBatchAfterMaxFlushAttemptsAsync}

Both `failed_messages` counters report a zero point for each `outcome` from startup ([passive counters](#passive-counters)), so an alert on
`not_recorded` has a series to watch before the first failure. The outbox and inbox batch stores also record
`whizbang.gate.hold_duration_ms` under the callers `OutboxBatchFlush` and `InboxBatchFlush`.

### Gate & Inbox Dispatch

Both instruments live on the `Whizbang.WorkCoordinator` meter (`InboxMetrics` deliberately reuses it):

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.gate.hold_duration_ms` | ms | WorkCoordinatorGate slot-held duration; tagged with caller |
| `whizbang.inbox.dispatch.duration_ms` | ms | Per-message inbox dispatch wall time, tagged with short message type |

`whizbang.gate.hold_duration_ms` is a history. For a point-in-time view, `WorkCoordinatorGate.SnapshotHolders()` returns every held slot as `(Caller, HeldMs)`, and the gate's acquire-deadline Warning (EventId 1, `WorkCoordinatorGate.AcquireAsync timed out ...`) appends the same snapshot grouped by caller, `Holders: <Caller> xN (oldest S s), ...`, so a saturation warning names what is holding the gate. {verified: WorkCoordinatorGateHolderDiagnosticsTests.SnapshotHolders_NamesEveryCurrentHolder_AndForgetsReleasedOnesAsync, WorkCoordinatorGateHolderDiagnosticsTests.Deadline_NamesTheHoldersInTheWarningAsync}

## Whizbang.Liveness {#liveness}

Meter name: `Whizbang.Liveness` (`InstanceLivenessMetrics`)

Passive counters for instance liveness: the heartbeat writer's out-of-cadence and slow beats, and the lifecycle monitor's death announcements and retractions. Every series exists at zero from construction, so a fleet that never had a false death shows the retraction counter at zero rather than as a missing meter. Design and operator guidance: [Instance liveness](/v1.0.0/fundamentals/workers/instance-liveness#observability).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.liveness.watchdog_beats` | Counter\<long\> | Heartbeats forced ahead of cadence because the regular beat ran late enough to approach the stale threshold |
| `whizbang.liveness.slow_beats` | Counter\<long\> | Heartbeats whose round trip took at least one fast interval |
| `whizbang.liveness.deaths_announced` | Counter\<long\> | `InstanceDied` signals published by the lifecycle monitor |
| `whizbang.liveness.deaths_retracted` | Counter\<long\> | Announced deaths retracted because the instance was alive again on a later tick; a beat was late, not absent |

{verified: InstanceLivenessMetricsTests.Counters_ReportWhatWasAddedWhenPolledAsync, InstanceLivenessMetricsTests.Meter_IsNamedForTheLivenessDomainAsync, InstanceLivenessMetricsTests.WithoutAMeterFactory_StillConstructsAsync}

## Whizbang.SequenceIntegrity {#sequence-integrity}

Meter name: `Whizbang.SequenceIntegrity` (`SequenceHoldMetrics`)

How long the outbox has held an event for its commit-order stamp. Each instance reads its own holdings every `Whizbang:Core:SequenceHoldSampleInterval` and logs a warning past `Whizbang:Core:SequenceHoldWarningAge`. Design and operator guidance: [Sequence Integrity](/v1.0.0/fundamentals/messaging/sequence-integrity#watching-held-messages).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.outbox.sequence_hold.oldest_age_seconds` | ObservableGauge\<double\> | Age in seconds of the oldest outbox event this instance holds for its stamp; `0` when it holds none, no value when the reading failed |

{verified: SequenceHoldWorkerTests.OnItsInterval_ReadsThisInstancesOldestHold_AndPublishesItsAgeAsync, SequenceHoldWorkerTests.NothingHeld_ReadsZero_AndAFailedReading_ReportsNothingAsync}

## Whizbang.Temporal {#temporal}

Meter name: `Whizbang.Temporal` (`TemporalMetrics`)

The Active schedules overdue beyond `Whizbang:Temporal:OverdueWarningMilliseconds` that no instance has fired, read on every schedule worker drain pass. Every instance reads the whole table, so each reports the same set. Design and operator guidance: [Temporal Engine](/v1.0.0/fundamentals/temporal/temporal-engine#a-schedule-that-does-not-fire-is-reported).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.temporal.schedules.overdue` | ObservableGauge\<double\> | Active schedules overdue beyond the bound; `0` when none is, no value when the reading is unknown |
| `whizbang.temporal.schedules.overdue.oldest_age_seconds` | ObservableGauge\<double\> | Seconds since the oldest overdue schedule was due; `0` when none is overdue, no value when the reading is unknown |

{verified: ScheduleWorkerOverdueTests.CheckOverdue_AScheduleOverdueBeyondTheBound_WarnsOnce_AndPublishesItAsync, ScheduleWorkerOverdueTests.CheckOverdue_WhenTheOverdueSetClears_SaysSoOnceAsync, ScheduleWorkerOverdueTests.CheckOverdue_AnUnknownReading_LeavesTheGaugesEmptyAsync}

## Whizbang.DataProtection {#subject-data-protection}

Meter name: `Whizbang.DataProtection` (`SubjectDataProtectionMetrics`)

Erasures and key activity of [subject data protection](/v1.0.0/fundamentals/security/subject-data-protection#metrics).
Registered with the subject key store, so a service that registers one reports them with nothing more to wire. Every
series exists at zero from construction. An erasure's **level** is read from its selector's shape (`subject`: one
subject; `class`: one class of one subject; `purpose`: one purpose of one class of one subject; `selector`: anything
wider, which includes every retention batch), and its **origin** is why it ran (`on_demand`, `scheduled`,
`retention`). The erasure series are counted where the erasure is asked for; the cascade series are counted in each
service for what that service's own cascade cleared, when the cascade completes, so an erasure cascaded again after a
failure is counted once.

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.data_protection.erasure.requests` | ObservableCounter\<long\> | Erasures requested, dry runs excluded; tags `level` and `origin`. An erasure that found its keys already gone is still a request |
| `whizbang.data_protection.erasure.keys_destroyed` | ObservableCounter\<long\> | Subject keys destroyed; tag `origin` |
| `whizbang.data_protection.cascade.streams_rebuilt` | ObservableCounter\<long\> | Perspective streams this service's cascade rebuilt redacted (one per perspective and stream) |
| `whizbang.data_protection.cascade.rows_redacted` | ObservableCounter\<long\> | Perspective rows no rebuild reaches whose erased members were removed in place |
| `whizbang.data_protection.cascade.rows_purged` | ObservableCounter\<long\> | Rows of ephemeral projections purged |
| `whizbang.data_protection.cascade.snapshots_redacted` | ObservableCounter\<long\> | Perspective snapshots whose erased members were removed |
| `whizbang.data_protection.cascade.hashes_cleared` | ObservableCounter\<long\> | Perspective rows whose keyed hashes under an erased key were removed |
| `whizbang.data_protection.cascade.lag` | ObservableGauge\<long\> | Erasures in the key store's feed this service has not cascaded, as of this instance's last completed poll (the feed's head less the service's cursor); for a service with no ledger, the erasures whose keys this instance has not yet dropped |
| `whizbang.data_protection.cascade.lag.age` | ObservableGauge\<double\> | Seconds since the key store committed the erasure whose cascade is failing in this instance; `0` when none is |
| `whizbang.data_protection.cascade.stalled` | ObservableGauge\<int\> | `1` while an erasure's cascade is failing in this instance, `0` otherwise. The same condition the `subject-erasure` health component reports as Degraded |
| `whizbang.data_protection.key_cache.hits` | ObservableCounter\<long\> | Keys an acquire found resident in this instance's key cache |
| `whizbang.data_protection.key_cache.misses` | ObservableCounter\<long\> | Keys an acquire had to ask the key store for (found there or not) |
| `whizbang.data_protection.key_fetch.waits` | ObservableCounter\<long\> | Synchronous document reads or writes that had to wait for the key store because the key was not cached; zero for a service whose drain and lens queries are asynchronous |
| `whizbang.data_protection.erasure.notices_published` | ObservableCounter\<long\> | Erasure notifications the central service published on the broker after a destroy committed ([erasure notifications](/v1.0.0/fundamentals/security/central-service#erasure-notifications)); zero without a transport |
| `whizbang.data_protection.erasure.notice_publish_failures` | ObservableCounter\<long\> | Erasure notifications the central service could not publish; each is logged, the destroy still succeeded, and services learn of it from the feed |
| `whizbang.data_protection.erasure.notices_received` | ObservableCounter\<long\> | Erasure notifications this service received; each only wakes its follower, and a repeated or older one wakes nothing |
| `whizbang.data_protection.keys.rewrapped` | ObservableCounter\<long\> | Subject keys (every version of each) and index keys re-wrapped under the current key encryption key by a [key encryption key rotation](/v1.0.0/fundamentals/security/subject-data-protection#rotating-the-key-encryption-key) or a backend migration, counted by the instance that ran the re-wrap |
| `whizbang.data_protection.keys.versions_created` | ObservableCounter\<long\> | New data-key versions made by [rotating subject keys](/v1.0.0/fundamentals/security/subject-data-protection#data-key-versions) |
| `whizbang.data_protection.reencryption.documents` | ObservableCounter\<long\> | Documents an [eager re-encryption](/v1.0.0/fundamentals/security/subject-data-protection#eager-re-encryption) sealed again under the current key versions; tag `kind` (`event`, `row`, `snapshot`) |
| `whizbang.data_protection.kek.oldest_age` | ObservableGauge\<double\> | Seconds since the oldest key still in the key store was wrapped: how long its key encryption key has been in use. Measured when the key database starts and with every re-wrap status; `0` until measured. Alert on it to enforce a rotation period |

{verified: SubjectDataProtectionMetricsTests.EveryErasureSeries_ExistsAtZero_BeforeAnythingIsErasedAsync, SubjectDataProtectionMetricsTests.AnErasure_CountsOneRequestAtItsLevelAndOrigin_AndTheKeysItDestroyedAsync, SubjectDataProtectionMetricsTests.ADryRun_CountsNothingAsync, SubjectDataProtectionMetricsTests.ACascade_CountsWhatItCleared_AndAFailedOneIsStalledUntilItSucceedsAsync, SubjectDataProtectionMetricsTests.TheLagGauge_ReportsTheLastPollsDistance_AndAServiceWithNoLedgerIsMeasuredByItsEvictionsAsync, SubjectDataProtectionMetricsTests.TheFollowersPoll_ReportsHowFarTheServiceIsBehindTheFeedAsync, SubjectDataProtectionMetricsTests.TheKeyCache_CountsAHitForAResidentKey_AndAMissForOneItFetchesAsync, SubjectDataProtectionMetricsTests.TheKeyFetchWaits_ReportTheLeasesBlockingFetchesAsync, SubjectDataProtectionMetricsTests.ErasureNotices_PublishedFailedAndReceived_ExistAtZero_AndCountAsync, CentralErasureNoticeTests.ADestroy_PublishesTheFeedsNewHead_OnlyAfterItCommitted_AndOnlyWhenItRemovedKeysAsync, CentralErasureNoticeTests.APublishThatFails_NeverFailsTheDestroy_AndIsLoggedAndCountedAsync, ScheduledErasureTests.AScheduledErasure_SurvivesARestart_FiresOnceAtItsTime_AndErasesAsOneAskedForDirectlyDoesAsync, RetentionSweepTests.ADryRun_EqualsTheSweep_WhichErasesOnlyKeysOlderThanThePeriod_InBatches_RecordedAsRetentionAsync}

What to alert on: `cascade.stalled` at `1` (a perspective cannot fold a redacted value, or a rebuild keeps failing: see
[a stalled cascade](/v1.0.0/fundamentals/security/subject-data-protection#a-stalled-cascade)); `cascade.lag` that stays
above zero; and `key_fetch.waits` that grows, which names synchronous lens queries over protected models. The lag and
stalled gauges describe the instance that reports them: the lag is refreshed by each completed poll, so an instance
whose polls fail keeps its last reading while `stalled` and the health component say why.

## Whizbang.Probes {#probes}

Meter name: `Whizbang.Probes` (`ProbeCadenceMetrics`)

Passive counters for the periodic probes that make up a service's idle footprint on its database. The `idle` series are the footprint; on an empty queue they should grow slowly. Design: [Idle footprint](/v1.0.0/fundamentals/workers/idle-footprint).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.probes.ticks` | Counter\<long\> | Probe ticks by worker and outcome; tags `probe` (`durable-signal-tail`, `instance-lifecycle`, `backlog-age`) and `outcome` (`work`, `idle`). Both series of every known probe are touched at zero from construction |

{verified: ProbeCadenceMetricsTests.KnownProbes_HaveBothOutcomeSeriesAtZeroFromConstructionAsync, ProbeCadenceMetricsTests.RecordTick_IncrementsTheSeriesForTheOutcomeAsync, ProbeCadenceMetricsTests.Meter_IsNamedForTheProbeDomainAsync}

## Whizbang.Central {#central-service}

Meter name: `Whizbang.Central`

Key access at the [central service](/v1.0.0/fundamentals/security/central-service#destroy-audit), counted per calling
service rather than recorded per call. Created by a host that holds the central role (`AddWhizbangCentral`) and
registers metering.

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.central.key_requests` | Counter\<long\> | Key requests; tags `caller` (the enrolled service, or `anonymous`), `operation` (`get-or-create`, `get`, `describe`, `destroy`, `index-keys`) and `outcome` (`ok`, `unauthenticated`, `forbidden`, `bad_request`, `operating_mode`) |
| `whizbang.central.keys_served` | Counter\<long\> | Keys returned or destroyed; tags `caller` and `operation` |
| `whizbang.central.token_exchanges` | Counter\<long\> | Token exchanges; tag `outcome` (`issued`, `refused`, `issuer_unavailable`) |

{verified: CentralEndpointsTests.KeyAccess_IsCountedPerCallingService_AndTokenExchangesByOutcomeAsync}

## Whizbang.OperatingMode {#operating-mode}

Meter name: `Whizbang.OperatingMode` (`OperatingStateEngine.METER_NAME`)

The application's operating state: which mode is in force, which capabilities it holds or denies, what the external-effect gate suppressed or substituted, and the messages parked while a capability holds. The engine's and the gate's instruments are created by every service that registers the operating state; the two `whizbang.locks` gauges are created with a Postgres driver, which keeps the lock tables. Design and operator guidance: [Operating mode observability](/v1.0.0/operations/operating-mode/observability#metrics).

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.operating_mode.transitions` | Counter\<long\> | Effective-mode transitions; tags `from`, `to` and `source` (`Configuration`, `Runtime`, `Fence`, `Fleet`, `Datastore`) |
| `whizbang.operating_mode.restricted` | ObservableGauge\<int\> | 1 while the effective mode is not `Normal`; tag `mode` |
| `whizbang.operating_mode.disconnected` | ObservableGauge\<int\> | 1 while the instance is [disconnected](../operating-mode/disconnected) from its database; tag `reason` |
| `whizbang.operating_mode.disconnections` | Counter\<long\> | Times the instance disconnected and returned; tags `direction` and `reason` |
| `whizbang.operating_mode.disconnection.duration` | Histogram\<double\> (`s`) | How long each disconnection lasted; tag `reason` |
| `whizbang.operating_mode.held` | ObservableUpDownCounter\<int\> | 1 for each capability held right now, 0 for the others; tag `capability`. Whether a capability is held, not how many items wait |
| `whizbang.operating_mode.denied` | Counter\<long\> | Effects refused with `CapabilityDeniedException` (new commands while `whizbang.commands.accept` is denied, and the external-effect gate under `Deny`); tag `capability` |
| `whizbang.operating_mode.suppressed` | Counter\<long\> | External effects the operating state suppressed, an allowlist refusal included, through any [application hook](/v1.0.0/operations/operating-mode/app-hooks); each also writes a [dry-run ledger](/v1.0.0/operations/operating-mode/modes-and-capabilities#dry-run-ledger) entry; tag `capability` |
| `whizbang.operating_mode.substituted` | Counter\<long\> | External effects a registered substitute ran in place of, every substitute counted: the gate's (and so the decorator's and the HTTP filter's) and a `[RequiresCapability]` receptor's; tag `capability` |
| `whizbang.locks.waiters` | ObservableGauge\<long\> | Messages [parked](/v1.0.0/operations/operating-mode/app-hooks#parked-messages) on an operating-mode hold, waiting to return to the inbox |
| `whizbang.locks.waiters.oldest_age` | ObservableGauge\<double\> (s) | Seconds the oldest parked message has waited; `0` when none is parked |

{verified: OperatingModeObservabilityTests.HeldAndDenied_AreCountedPerCapabilityAsync, OperatingModeObservabilityTests.Transition_IncrementsTheTransitionsCounter_WithFromToAndSourceAsync, ExternalEffectGateTests.Gate_Suppress_ReturnsSuppressed_RecordsTheLedger_AndIncrementsTheCounterAsync, OperatingModeLocksTests.Health_ReportsParkedMessagesAsPausedByDesign_AndTheGaugesCountThemAsync, RequiresCapabilityTests.RequiresCapability_Substitute_CountsTheSubstitution_AsTheGateDoesAsync}

Alert on `restricted == 1` in production, and on a growing `whizbang.locks.waiters.oldest_age`: a hold that keeps messages waiting is by design, but it should end.

## Whizbang.DeadLetters {#dead-letters}

Meter name: `Whizbang.DeadLetters` (`DeadLetterMetrics`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.dead_letters.added` | Counter\<long\> | Rows moved into `wh_dead_letters`; tagged by `source_table` + `reason` |
| `whizbang.dead_letters.recovered` | Counter\<long\> | Successful recovery re-emits; tagged by `source_table` |
| `whizbang.dead_letters.held` | Counter\<long\> | Transitions to HoldForReview; tagged by `policy_name` + `reason`. A transition **rate**, not inventory — it never decreases and resets on restart. For how many rows are held right now, read `whizbang.queue.estimated_depth{queue_name="dead_letters_held"}` |
| `whizbang.dead_letters.permanently_failed` | Counter\<long\> | Transitions to PermanentlyFailed; tagged by `policy_name` + `reason` |
| `whizbang.dead_letters.recovery_attempts` | Counter\<long\> | Recovery attempts dispatched (any outcome); tagged by `reason` |
| `whizbang.dead_letters.generation_replay_scheduled` | Counter\<long\> | Rows scheduled by the generation-replay sweep; tagged by `generation` |
| `whizbang.dead_letters.arrivals_by_stack` | Counter\<long\> | Dead-letter arrivals tagged by normalized `stack_id` + `source_table` + `reason` — the real-time half of the stack telemetry contract. A `stack_id` with no prior history right after a deploy is the new-failure-mode alarm. `none` = no error text; `overflow` = past the per-process 500-distinct-tag cap (counted, never dropped) |
| `whizbang.dead_letters.cohort_verdicts` | Counter\<long\> | Canary campaign verdicts; tagged by `cohort` (error fingerprint) + `verdict` (`Pass`/`Fail`/`Mixed`). A campaign closed as `Abandoned` (still pending from a generation no longer running, #3080) records no verdict here ([campaigns outlive their process](../dead-letter-queue/canary-recovery#campaigns-outlive-their-process)) |
| `whizbang.dead_letters.release_waves` | Counter\<long\> | Trickle release waves for Mixed cohorts; tagged by `cohort` + `outcome` (`clean`/`halted`) |
| `whizbang.dead_letters.stack_history_pruned` | Counter\<long\> | Rolling stack-history rows pruned by the recovery worker's idle-gated cleanup — the maintenance facet of the stack layer. Also feeds `whizbang.housekeeping.items{activity=Maintenance}` |
| `whizbang.dead_letters.new_stacks` | Counter\<long\> | Never-before-seen normalized stack ids first recorded — **the new-failure-mode alarm**. A spike right after a deploy is a new bug shipped; no "stack_id with no history" query required |
| `whizbang.dispatcher.re_emissions` | Counter\<long\> | Events published that this service also consumes — the re-emission cascade signature (#587), tagged by `type`. A spike during a bulk operation is amplification |
| `whizbang.work_coordinator.commit_handler.fallbacks` | Counter\<long\> | Handler-commit batches that fell back from the bulk tier to per-handler savepoints (#573). Sustained non-zero: read the paired warning's SQLSTATE |

### Handler commit queue {#handler-commit-queue}

{verified: InboxHandlerWorkerQueueDepthTests.QueuedHandlerCommits_AreObservableAsAGauge_UntilTheyCommitAsync}

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.work_coordinator.handler_commits.queued` | Gauge\<long\> | Handler results dispatched but not yet committed: what waits in the commit channel plus what the flusher has taken up and is committing. This queue is the one place dispatched work waits in memory; under a bulk fan-out it once held whole composite expansions while the lease count stayed capped and nothing said where the memory was (#740). Composite expansions no longer pass through it |

## Whizbang.Composites {#composites-and-collectives}

Meter name: `Whizbang.Composites` (`CompositeMetrics`)

A composite disappears once it is expanded (its row is completed and only its children remain), so these counters are the only place the amplification of a fan-out is visible. Read them as ratios: `expansions / received` should be one (above one is a composite being expanded more than once, the shape of a re-offer racing a queued commit); `children_created / expansions` is the fan-out width; `children_unsubscribed / (children_created + children_unsubscribed)` is the share of a composite this consumer never wanted.
{verified: CompositeMetricsTests.Counters_ReportWhatWasAddedWhenPolledAsync, InboxDispatchWorkerCompositeCommitTests.Composite_Meters_CountReceivedExpansionsChildrenAndUnsubscribedDropsAsync}

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.composites.received` | Counter\<long\> | Composite inbox rows the dispatcher took up |
| `whizbang.composites.expansions` | Counter\<long\> | Times a composite was expanded into children; above `received` means a composite was expanded more than once |
| `whizbang.composites.children_created` | Counter\<long\> | Child inbox rows produced by expansions |
| `whizbang.composites.children_unsubscribed` | Counter\<long\> | Children dropped at expansion because this consumer has no subscription for their type; they are never stored |
| `whizbang.composites.children_refused` | Counter\<long\> | Children refused by the consumer's expansion budget (`MaxCompositeChildrenPerExpansion`) |
| `whizbang.composites.children_returned_own` | Counter\<long\> | Children refused at expansion as this service's own events: of a type this service owns, attributed to another service that sent them back; they are never stored (see [an event this service wrote comes back](../../resilience/stream-integrity#an-event-this-service-wrote-comes-back), #3246) |
| `whizbang.composites.dead_lettered` | Counter\<long\> | Composite rows moved to the dead-letter store instead of being expanded |
| `whizbang.composites.commit_failures` | Counter\<long\> | Expansions whose synchronous commit failed; the row is failed, retried with backoff, and dead-lettered once its attempts pass `MaxInboxAttempts` (see [transactional expansion](../../fundamentals/messaging/composite-events#transactional-expansion)) |
| `whizbang.collectives.received` | Counter\<long\> | Collective events the collective sink took up from a leased sink row |
| `whizbang.collectives.applied` | Counter\<long\> | Collective events the sink applied through the collective dispatcher |
| `whizbang.collectives.skipped` | Counter\<long\> | Leased sink rows completed without an apply because no collective event was behind them (the cursor had already passed, or a stale re-lease); a rising count is the re-lease loop showing itself |
| `whizbang.collectives.unhandled` | Counter\<long\> | Leased sink rows completed without an apply because no `[CollectiveApplyFor]` handler on this service applies their collective event type; the event is kept, and a perspective rebuild applies it once a handler is added. Each batch also logs one Warning per type, `PerspectiveWorker` EventId 80 (see [unhandled collective events](../workers/perspective-worker#unhandled-collective-events)); a steady count means this service receives a namespace's collective events it does not handle |
| `whizbang.collectives.predecessor_timed_out` | Counter\<long\> | Collective events applied without their predecessor on the ordering key after waiting `CollectivePredecessorWaitSeconds` for it ([ordering across services](../../fundamentals/messaging/collective-events#ordering-across-services)); a rising count means links name collectives this receiver handles but never gets |

The collective counters are recorded at the sink, the one place an applied collective leaves no row behind to count. {verified: PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Meters_CountAReceivedAndAppliedCollective_Async, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Meters_CountALeasedSinkRowWithNoEventAsSkipped_Async, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Predecessor_NeverArrives_AppliesWhenTheWaitRunsOutAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_CollectiveRowsNoHandlerHereApplies_AreCompletedWithoutApplying_WarnedOncePerTypeAndCountedAsync}

## Whizbang.TransportDeadLetterDrain {#transport-dlq}

Meter name: `Whizbang.TransportDeadLetterDrain` (created by `TransportDeadLetterDrainWorker`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport_dlq.drained` | Counter\<long\> | Messages re-submitted from a broker's dead-letter queue; tagged by `transport` |

## Whizbang.Transports.AzureServiceBus {#transport-asb}

Meter name: `Whizbang.Transports.AzureServiceBus` (created by `AsbAcceptorMetrics`, registered by `AddAzureServiceBusTransport`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.transport.asb.orphaned_receivers` | ObservableGauge\<int\> | Receivers the live session processor has orphaned through concurrency decreases, tagged `topic` and `subscription`. The Service Bus SDK frees them only when the processor closes; the transport recycles a processor past `AcceptorOrphanBudget` ([orphaned receivers](../../messaging/transports/azure-service-bus#orphaned-receivers)) |
| `whizbang.transport.asb.processor_recycles` | Counter\<long\> | Session processors recycled to release their orphaned receivers, tagged `topic` and `subscription`. A fast rate means the pool is oscillating; a longer `AcceptorShrinkHoldTime` cuts it |
| `whizbang.transport.asb.receive_throttled` | Counter\<long\> | Receives and session accepts the namespace refused as throttled (`ServiceBusy`, 50009), tagged `topic` and `subscription`. Each is answered by the [throttle pause](../../messaging/transports/azure-service-bus#namespace-throttling), never by a connection recovery; a steady rate means the namespace is over its throughput |

{verified: AsbAcceptorOrphanedReceiverTests.OrphanedReceiversGauge_ReportsTheLiveProcessorsCountAsync, AsbAcceptorMetricsTests.TurnkeyList_CarriesTheMeterName_MatchingTheOwningConstantAsync, AzureServiceBusThrottleRecoveryTests.ServiceBusy_IsCountedPerTopicAndSubscriptionAsync}

## Whizbang.Maintenance {#maintenance}

Meter name: `Whizbang.Maintenance` (`MaintenanceMetrics`)

`perform_maintenance` returns one result row per task (dedup sweep, ephemeral body reap, expired perspective-row reap, and so on). These instruments make those outcomes queryable and alertable across the fleet instead of only visible in per-pod logs. The primary consumer is perspective row retention: `rows_affected` tagged `task=reap_expired_perspective_rows` is the "is retention working" signal, and a sustained zero with expired rows accumulating means the maintenance cadence is losing to churn.

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.maintenance.rows_affected` | Counter\<long\> | Rows a maintenance task deleted or processed in one cycle; tagged by `task`. Records only when the count is above zero |
| `whizbang.maintenance.task_duration` | ms | A task's per-cycle wall time; tagged by `task`. Records every cycle, the liveness half of the signal |
| `whizbang.maintenance.retention_adopted` | Counter\<long\> | Rows past a declared retention window at the moment the maintenance cycle adopted it and opened the enrolled reap's gate; tagged by `perspective` (the model's CLR type name). A zero backlog still records, so the series marks the adoption. The value is the backlog the drain will remove, not a rate |
| `whizbang.maintenance.passes` | Counter\<long\> | Maintenance passes this process ran; tagged by `trigger` (`FirstAfterStart`, `Interval`) and `admission` (`Settled`, `Unmeasured`, `ForcedAfterDeferrals`, `Ungated`). Every series exists at zero. A deferred tick, or one that was another instance's turn, is not a pass. A rising `ForcedAfterDeferrals` series means the service does not settle between passes, so cleanup and every [maintenance step](../../fundamentals/workers/maintenance-steps#observing-a-pass) run under load |
| `whizbang.maintenance.queue_index_rebuild.gave_up` | Counter\<long\> | Concurrent rebuilds of a queue index that gave up because a lock wait passed `Whizbang:Workers:Maintenance:ReindexLockTimeout`; tagged by `index` and `table`. The rebuild is tried again on a later cycle, and its Warning names each session it waited on with how long its transaction has been open. Sustained non-zero means a transaction stays open across maintenance cycles ([a rebuild never waits for hours](../infrastructure/storage-maintenance#a-rebuild-never-waits-for-hours)) |
| `whizbang.maintenance.damaged_index.blank_entries` | Gauge\<long\> | Blank entries in an index a table rewrite damaged and the last cycle could not repair; tagged by `index` and `table`. See [damaged indexes](#damaged-indexes) |
| `whizbang.maintenance.damaged_index.duplicate_keys` | Gauge\<long\> | Keys of a damaged unique index that two or more rows hold, which keeps it from being rebuilt; tagged by `index` and `table` |
| `whizbang.maintenance.damaged_index.repaired` | Counter\<long\> | Indexes a table rewrite had damaged, or may have, that the maintenance cycle rebuilt; tagged by `index` and `table` |
| `whizbang.maintenance.task_failures` | Counter\<long\> | Maintenance tasks and registered steps that failed, one per failed cycle; tagged by `task` ([a task that keeps failing is reported](../infrastructure/maintenance#a-task-that-keeps-failing-is-reported)) |
| `whizbang.maintenance.consecutive_failures` | Gauge\<long\> | The cycles in a row a task or step that is failing has failed; tagged by `task`. The name leaves the gauge once it runs again. At `Whizbang:Workers:Maintenance:FailedCyclesBeforeError` (default 3) the failure is logged once as an error. Alert on it |

### Queue-index rebuild {#queue-index-rebuild}

`whizbang.maintenance.queue_index_rebuild.gave_up` (above) is the one signal that the maintenance cycle's queue-index
rebuild is waiting behind an old transaction: before the bound, such a rebuild held the table's lock for as long as the
transaction stayed open, and nothing said so.

{verified: QueueIndexReindexStepTests.Run_ARebuildThatGaveUp_WarnsNamingTheBlockers_CountsIt_AndDropsItsCopyAsync, QueueIndexReindexSqlTests.TheStep_BehindAnIdleTransaction_GivesUp_NamesTheBlocker_CountsIt_AndLeavesNoLeftoverAsync}

Maintenance task cost is measured here and nowhere else: the `whizbang.maintenance.task.duration` and `whizbang.maintenance.task.rows_affected` histograms `Whizbang.WorkCoordinator` once declared were never recorded and are removed; use `whizbang.maintenance.task_duration` and `whizbang.maintenance.rows_affected` above.

### Damaged indexes {#damaged-indexes}

{verified: DamagedIndexRepairStepTests.WhatIsLeft_IsMeasuredByIndexAndTable_UntilTheReadingIsWithdrawnAsync, DamagedIndexRepairStepTests.ADamagedIndexWithOneRowPerKey_IsRebuilt_WarnsAndCountsItAsync}

An earlier pg_squeeze rewrite could leave [blank entries in an index](../infrastructure/storage-maintenance#blank-index-entries).
The maintenance cycle finds and repairs them, and these instruments show what it did and what it could not do. All three
carry the tags `index` and `table`.

- **The two gauges are what is left** after the last cycle. Only the holder of the maintainer duty reports them, and it
  stops when it loses the duty. An index that is sound or repaired has no series.
- **Above zero means a repair is still owed.** Until then a lookup by the full key can miss rows. `blank_entries` alone
  usually goes away on a later cycle, once the rebuild gets its locks. `duplicate_keys` that stays above zero needs a
  person: see [resolve two rows by hand](../infrastructure/storage-maintenance#damaged-index-by-hand).
- **`repaired` counts rebuilt indexes,** the ones rebuilt only as a precaution included.

```promql{title="Damaged indexes that still owe a repair" description="PromQL: the indexes the maintenance cycle has not been able to repair, and the repairs of the last day." category="Observability" difficulty="BEGINNER" tags=["metrics", "index", "prometheus", "storage"] tests=["DamagedIndexRepairStepTests.WhatIsLeft_IsMeasuredByIndexAndTable_UntilTheReadingIsWithdrawnAsync"]}
# Alert: two rows still hold one key
max by (table, index) (whizbang_maintenance_damaged_index_duplicate_keys) > 0

# Alert when it lasts: blank entries the cycle has not repaired
max by (table, index) (whizbang_maintenance_damaged_index_blank_entries) > 0

# Repairs in the last day
sum by (table) (increase(whizbang_maintenance_damaged_index_repaired_total[1d]))
```

### What cleanup has left to do {#pending-reclamation}

{verified: MaintenanceMetricsPendingTests.PendingRows_AreReportedPerTask_TaggedWithWhetherTheCountWasCappedAsync, MaintenanceMetricsPendingTests.HistoryWalkRemaining_IsReportedPerEventTypeAsync, MaintenanceMetricsPendingTests.AReading_ReplacesThePreviousOne_SoAnUnmeasuredTaskStopsReportingAsync, PendingReclamationSqlTests.EachTask_CountsWhatItWouldRemove_AndNothingElseAsync, PendingReclamationSqlTests.ACountPastTheCap_StopsAtTheCap_AndSaysSoAsync, PendingReclamationSqlTests.UnderDebugMode_TheTasksThatSkip_ReportNothingAsync, PendingReclamationSqlTests.AnIncompleteEphemeralWalk_ReportsWhatItHasLeft_AndACompleteOneNothingAsync, PendingReclamationSqlTests.AWindowAnotherInstanceTook_ReadsNothingAsync, PendingReclamationSamplerTests.TheInstanceThatTakesTheWindow_ReportsTheReadingAsync, PendingReclamationSamplerTests.AnInstanceThatDoesNotTakeTheNextWindow_ClearsItsReadingAsync, PendingReclamationSamplerTests.AZeroInterval_NeverAsksTheProviderAsync, DapperTableStatisticsTests.ADapperHost_ReportsWhatCleanupHasLeftAsync}

`rows_affected` says what each task removed; these gauges say what each would remove now and has not, so a dashboard
can tell "nothing left to clean" from "cleanup is falling behind", for example while the maintenance sweep is not
admitted ([housekeeping arbitration](../workers/housekeeping-arbitration#the-starvation-floor)).

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.maintenance.pending_rows` | Gauge\<long\> | Rows a maintenance task would remove now; tagged by `task` (the same values as `rows_affected`) and `capped` (`true` when the count stopped at `PendingReclamationCountCap`, meaning at least that many) |
| `whizbang.maintenance.eligible_not_yet_deleted` | Gauge\<long\> | Streams due for a cut that the stream-integrity seal gate holds back; tagged by `task` (`truncate` or `archive`) and `capped`. See [integrity instruments](../../resilience/stream-integrity#integrity-instruments) |
| `whizbang.maintenance.eligible_not_yet_deleted_by_origin` | Gauge\<long\> | The same held streams per audited origin whose seal holds them; tagged by `origin_service_id` and `capped` (counted up to 100,000). Read beside that origin's `sealed_through` and its derived `verified_percent` ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)); see [a seal a repair gave up on](../../resilience/stream-integrity#a-seal-repair-gave-up-on) |
| `whizbang.ephemeral.history_walk_remaining` | Gauge\<long\> | Events an incomplete ephemeral history walk has yet to visit (its type's event count at the walk's start, less the events its cursor has passed); tagged by `event_type`. A completed walk reports nothing |

**Which tasks report.** Each count copies the task's own predicate and the setting it reads, with the same default,
and reads through the index that serves the predicate:

| `task` | counts | index |
|--------|--------|-------|
| `purge_completed_perspective_events` | completed perspective-event rows | `idx_perspective_events_processed` |
| `purge_old_deduplication` | dedup rows past `dedup_retention_days` | `idx_message_dedup_first_seen` |
| `purge_instance_evictions` | eviction tombstones past `instance_eviction_retention_hours` | `idx_instance_evictions_evicted_at` |
| `prune_collective_ordering_heads` | ordering heads idle past `collective_ordering_head_retention_days` | `idx_collective_ordering_heads_updated_at` |
| `purge_idle_routes` | routes not taken for `route_idle_days` | `idx_routes_last_seen` |
| `prune_ancient_ephemeral_pointers` | ephemeral pointers the opt-in [pointer prune](../../fundamentals/events/ephemeral-events#pruning-ancient-pointers) would remove (past the horizon, body reaped, no pending work, not the newest of their stream unless a [framework stream](../../fundamentals/events/ephemeral-events#a-framework-stream-leaves-whole) leaves whole); reported only while the prune is enabled and due. It reads at most the cap plus one pointers past the horizon and reports what those held, so a capped count is a lower bound (migration 1006, #2912) | `idx_event_store_ephemeral_reap` |
| `convert_metadata_history` | event rows the [historical metadata conversion](../../data/event-store#history-conversion-remaining) has yet to read past its cursor; `0` once complete, nothing while it is skipped | the `wh_event_body` key |
| `convert_audit_record_bodies` | audit records the [audit body conversion](../../fundamentals/events/system-events#audit-body-conversion) has yet to read, from its walk's stored progress; `0` once complete, nothing before it starts | none needed: read from `wh_type_history_walks` |

A task whose predicate no index serves reports nothing, rather than a guess or a full scan on a sampling cadence:
`purge_completed_outbox` and `purge_completed_inbox` (every `processed_at` index is partial on unprocessed rows),
`purge_recovered_dead_letters`, `reap_consumed_ephemeral_bodies` (its per-type grace and the TTL held in body
metadata leave the ephemeral index unbounded, because pointers whose bodies were already reaped stay in it),
`reap_expired_perspective_rows` and the perspective row caps (`expires_at` is not indexed), and the other ledger
trims. A missing series therefore means "not measured", never zero. Under `debug_mode`, the tasks that skip under it
(`purge_completed_perspective_events`, `purge_idle_routes`, `prune_ancient_ephemeral_pointers`,
`convert_metadata_history`) report nothing, because they would remove nothing.
{verified: EphemeralPointerPruneSqlTests.Pending_CountsWhatThePruneWouldRemove_OnlyWhileItIsEnabledAsync, EphemeralPointerPruneSqlTests.Pending_ReadsAtMostTheCapPlusOnePointers_AndSaysAtLeastWhatItFoundAsync, EphemeralPointerPruneSqlTests.Pending_IsReadOnlyWhileThePruneIsDueAsync, MetadataHistoryConversionSqlTests.Remaining_CountsTheRowsPastTheCursor_AndReachesZeroAsync, AuditBodyConversionSqlTests.Step_ConvertsInBoundedBatches_Resumes_AndReportsWhatIsLeftAsync}

**Why it is shaped this way.**

| choice | why |
|--------|-----|
| A bounded count per task: at most `PendingReclamationCountCap` rows read, not returned (default 10000), with `capped=true` when the count reaches it. | A reading costs the same however large the backlog is; an unbounded count on a schedule would make the meter the heaviest statement on the database exactly when cleanup is behind. The count reads one row past the cap, so exactly the cap is still reported as exact. |
| Read by `PendingReclamationSampler` every `PendingReclamationSampleInterval` (default 30 minutes; it was 5), in [windows phased per database](#when-the-readings-run), never inside the maintenance cycle. | The cycle's statements hold locks the completion path needs; counting there would lengthen the very sweep the reading is about. |
| One instance per window, as the event-type sample: the instance that claims the window in `wh_unique_emission_claims` reports, every other instance clears its reading. | The backlog is the service's, not the instance's, so a sum across instances counts it once; `max()` by `task` reads the same value. |
| Tasks without a supporting index report nothing. | A sampled guess reads as a measurement, and a dashboard cannot tell the two apart. |

Both settings live under `Whizbang:TableStatistics` ([configuration](../configuration/configuration-reference#tablestatisticsoptions)).
An interval of `00:00:00` turns the reading off; a negative interval or a cap below 1 fails at host start.
`PendingReclamationSampler.SampleCompleted` is raised after each reading with whether this instance took the window.

### Stream end of life {#stream-end-of-life}

{verified: MaintenanceMetricsDispositionTests.ADisposedStream_CountsItselfAndItsEvents_AndOnePutOffIsCountedByReasonAsync, MaintenanceMetricsDispositionTests.TheBacklog_IsOneSeriesWithItsCap_AndItsOldestAge_AndAWithdrawnOneIsNoneAsync, StreamPolicyBacklogSqlTests.ItCountsExactlyWhatThePicksWouldReturn_EachTriggerOnceAsync, StreamPolicyBacklogSqlTests.TheCount_StopsAtTheCap_AndSaysSo_AndAtExactlyTheCapDoesNotAsync}

What the [end-of-life step](../../fundamentals/events/stream-end-of-life#scheduled-disposition) did, and what it has yet
to reach:

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.maintenance.stream_disposition.streams` | Counter\<long\> | Streams disposed of, by `outcome` (`archived`, `purged`, `compacted`, `truncated`) and `trigger` (`FinalizeGrace`, `IdleTtl`, `MaxAge`, `TenantByteCap`, `VersionCap`) |
| `whizbang.maintenance.stream_disposition.events` | Counter\<long\> | Events that left the hot store with them; same tags |
| `whizbang.maintenance.stream_disposition.put_off` | Counter\<long\> | Streams put off or refused, once for each try, by `reason` and `trigger` |
| `whizbang.maintenance.stream_disposition.waiting` | Gauge\<long\> | Streams past their policy or grace that the step has not reached, after its last run; counted up to 100,000 (`capped=true`: at least that many) |
| `whizbang.maintenance.stream_disposition.oldest_waiting_age_seconds` | s | How long ago the first of them came due; tagged by `capped` |
| `whizbang.maintenance.stream_disposition.duration` | ms | How long one run took |

`reason` is `hook_canceled`, `hook_deferred`, `keys_live`, `appended_since`, `unavailable`, `books_not_prepared`,
`books_not_closed`, `run_open`, `run_work_pending`, `failed`, or the status the archive store or prefix truncate
answered, such as `blocked`, `held` or `awaiting_seal`.

The two gauges come from the maintainer duty's holder only. A stream that was put off is not counted as waiting until its
next try. A version cap or tenant byte cap names no due time, so those streams have no age. Alert when `waiting` keeps
rising across runs.

## Whizbang.EventCategories {#event-categories}

Meter name: `Whizbang.EventCategories` (`EventCategoryMetrics`)

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.event_category.dispatch.duration` | ms | Dispatch / expansion duration at the category seam (collective dispatcher or composite expander) |
| `whizbang.event_category.fanout` | Histogram\<int\> | Fan-out factor — affected rows for collective, inner-event count for composite |
| `whizbang.event_category.dispatched` | Counter\<long\> | Dispatches per category |
| `whizbang.event_category.errors` | Counter\<long\> | Dispatch failures per category |

## Whizbang.Workers.PinnedPool {#pinned-pool}

Meter name: `Whizbang.Workers.PinnedPool` (`PinnedPoolMetrics`)

| Metric Name | Unit / Type | Description |
|-------------|-------------|-------------|
| `whizbang.workers.pinned_pool.borrow.duration` | ms | Time from borrow request to connection handed back by the pinned pool |
| `whizbang.workers.pinned_pool.borrow.timeouts` | Counter\<long\> | Borrow attempts that reached `BorrowTimeoutMilliseconds` without a connection |

## Whizbang.TableStatistics {#table-statistics}

Meter name: `Whizbang.TableStatistics` (`TableStatisticsMetrics`)

How big every table is, what the size is made of, how many rows it holds, and how deep the queues are. Both PostgreSQL drivers report it: the EF Core driver and the Dapper driver register the same provider (`PostgresTableStatisticsProvider`), the meter and the collector with no extra call. {verified: DapperTableStatisticsTests.ADapperHost_ReportsTableStatisticsAsync, TableStatisticsRegistrationTests.RegisteringTwice_RunsOneCollectorAsync}

A ready-made Grafana dashboard for these gauges, the maintenance meter and the capability state ships in the library repository: see [Storage Dashboard](storage-dashboard).

Every gauge on this meter also carries a `database` tag, the name of the database it was read from, alongside the tags listed below. See [One series per database](#table-statistics-database).

| Metric Name | Type | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.table.estimated_bytes` | ObservableGauge (bytes) | `table_name` | The table's whole size on disk: heap, TOAST and indexes together |
| `whizbang.table.component_bytes` | ObservableGauge (bytes) | `table_name`, `component` | The same size split three ways. `component` is `heap` (the rows stored inline, with the free space and visibility maps), `toast` (values too large to store inline, such as large JSON documents, with the TOAST index) or `indexes` (every index on the table). The three add up exactly to `estimated_bytes` |
| `whizbang.table.live_rows` | ObservableGauge (rows) | `table_name` | The planner's row count, which `ANALYZE` and `VACUUM` (and so autovacuum) refresh. A table never analyzed reports the server's running count of live rows instead |
| `whizbang.table.bloat_ratio` | ObservableGauge (ratio) | `table_name`, `method`, `part` | Bytes per live row divided by what those rows should need, for the heap and for the TOAST relation. Around 1.0 is lean; a sustained large multiple is space the table holds but cannot use: dead tuples awaiting vacuum, or the bytes of a dropped column, which stay in every row written before the drop until the table is rewritten. Reported only for tables with more than 1,000 live rows, where the per-row average measures the rows rather than page overhead, and for the heap only once the table has [column statistics](../infrastructure/storage-maintenance#bloat-no-column-statistics). `method` says how the value was obtained: `estimate` for every table's catalog estimate, and `approx` for a second series on a table the maintenance cycle measured with `pgstattuple_approx` before queuing it for a rewrite ([how bloat is measured](../infrastructure/storage-maintenance#how-bloat-is-measured)). `part` says which relation: `heap` (heap bytes over live rows times the null-weighted row width) and `toast` (TOAST bytes over live chunks times a quarter page, reported only once VACUUM has counted the chunks) for the estimate, and `table` for a measurement, which is the worse of the two ([the heap and the TOAST relation](../infrastructure/storage-maintenance#bloat-heap-and-toast)) {verified: TableStatisticsMetricsBloatMethodTests.AMeasuredTable_IsASeriesOfItsOwn_TaggedWithItsMethodAsync, TableRewriteMetricsTests.TheBloatRatio_ReportsTheHeapAndTheToastRelation_ByPartAsync, PostgresTableStatisticsProviderTests.GetTableStorageAsync_ReportsTheToastRelationsBloat_AndTheBytesARewriteWouldFreeAsync} |
| `whizbang.table.unused_index_bytes` | ObservableGauge (bytes) | `table_name`, `index_name` | The size of each index on a `wh_` table that no query has scanned since the statistics were last reset. See [Unused indexes](#unused-indexes) |
| `whizbang.queue.estimated_depth` | ObservableGauge (messages) | `queue_name` | Unprocessed message count per queue. `queue_name` values: `inbox`, `outbox`, `dead_letters_held` (HoldForReview quarantine), `dead_letters_pending` (recovery backlog), `dead_letters_failed` (PermanentlyFailed). The dead-letter slices are emitted even at zero: standing inventory is a positively-reported value, not an absent series. See [How fresh the queue depth is](#queue-depth-freshness) |

{verified: TableStatisticsMetricsStorageTests.ComponentBytes_ReportsHeapToastAndIndexesPerTableAsync, TableStatisticsMetricsStorageTests.LiveRows_ReportsTheRowCountPerTableAsync, PostgresTableStatisticsProviderTests.GetTableStorageAsync_SplitsEachTableIntoHeapToastAndIndexesAsync, PostgresTableStatisticsProviderTests.GetTableStorageAsync_ReportsLiveRowsAsync, PostgresTableStatisticsProviderTests.GetTableStorageAsync_ATableNeverAnalyzed_ReportsItsCountedRowsAsync, PostgresTableStatisticsProviderTests.GetTableBloatRatiosAsync_SmallTables_AreNotReportedAsBloatedAsync, PostgresTableStatisticsProviderTests.GetTableBloatRatiosAsync_TablePastTheThreshold_IsMeasuredAsync, PostgresTableStatisticsProviderTests.GetQueueDepthsAsync_CountsDeadLettersByStatusAsync}

### How fresh the queue depth is {#queue-depth-freshness}

`whizbang.queue.estimated_depth` is an exact count of the rows still to be processed, read when the statistics are
collected and held until the next collection. It is not a live number and not an estimate from planner statistics.

| Question | Answer |
|---|---|
| What is counted? | Rows not yet processed: inbox work state and outbox rows with no `processed_at`, and dead letters by recovery status. A processed row that is still stored (kept for deduplication or until cleanup) is not depth, so a table holding thousands of handled rows reports 0 {verified: PostgresTableStatisticsProviderTests.GetQueueDepthsAsync_WithUnprocessedMessages_ReturnsCorrectDepthAsync, PostgresTableStatisticsProviderTests.GetQueueDepthsAsync_FreshDatabase_ReturnsZeroDepthsAsync} |
| When is it read? | Once the database is ready at startup, then every [`Whizbang:TableStatistics:CollectionInterval`](../configuration/configuration-reference) (five minutes by default, with jitter) |
| What does a service report before its first reading? | Nothing: the series is absent, not 0. "Not measured yet" and "empty" are different answers {verified: TableStatisticsMetricsCoverageTests.EstimatedDepthGauge_BeforeTheFirstReading_ReportsNoSeriesAsync} |
| What does a service that runs for a few minutes report? | The depth at its first reading, which is taken at startup and is therefore usually 0, for the whole run. A backlog that builds and drains between two readings is never seen on this gauge |
| What should I read for a backlog that moves in seconds? | The flow counters (`whizbang.transport.inbox.messages_received`, `whizbang.inbox.dispatch.duration_ms`) and the backlog gauges of [traffic classes](#traffic-classes), or set a shorter collection interval for a short-lived run |

`estimated_bytes` divided by `live_rows` is bytes per row, and either gauge over time is growth (for example `deriv()` or `delta()` in PromQL), so neither needs an instrument of its own.

### Which tables are reported {#table-statistics-tables}

Every table in the service's schema whose name starts with `wh_`: the framework's own tables (the event store and its bodies, the inbox and outbox, deduplication, dead letters, lifecycle completions and the rest) and every perspective table (`wh_per_*`). The tables are found in the database catalog on every refresh rather than listed, so a perspective added in a release is reported from its first start. {verified: PostgresTableStatisticsProviderTests.GetEstimatedTableSizesAsync_ReportsEveryFrameworkAndPerspectiveTableAsync}

- **Schema.** The EF Core driver reads the model's default schema; the Dapper driver reads the connection's current schema, which is where its search path puts its tables. A table in another schema belongs to another service and is not reported, and neither is a table, view or other object whose name does not start with `wh_`. {verified: PostgresTableStatisticsProviderTests.GetTableStorageAsync_LeavesOutOtherTablesAndOtherSchemasAsync, PostgresTableStatisticsProviderTests.WithoutASchema_TheConnectionsCurrentSchemaIsReadAsync}
- **Partitioned tables** are reported once, under the partitioned table's name, with their partitions' bytes and rows summed. They report no bloat ratio. {verified: PostgresTableStatisticsProviderTests.GetTableStorageAsync_APartitionedTable_IsReportedOnceWithItsPartitionsSummedAsync}
- **A table missing from a refresh** (dropped, or folded into `other` below) stops reporting at once rather than keeping its last value, so no table is counted twice in a sum. {verified: TableStatisticsMetricsStorageTests.ATableMissingFromTheNextReading_StopsReportingAsync}

### Cardinality {#table-statistics-cardinality}

A service can declare any number of perspectives, so the number of `table_name` values is capped by [`Whizbang:TableStatistics:MaxTrackedTables`](../configuration/configuration-reference#tablestatisticsoptions) (default 500). Past the cap the smallest tables are summed under `table_name="other"`: bytes, components and rows are added, so every total stays right, and the bloat ratio, which cannot be added, is not reported for them. {verified: PostgresTableStatisticsProviderTests.GetTableStorageAsync_PastTheCap_SumsTheSmallestUnderOtherAsync, TableStatisticsRegistrationTests.MaxTrackedTables_BindsFromTheTableStatisticsSectionAsync, DapperTableStatisticsDatabaseTests.TheConfiguredCap_FoldsTheSmallestTablesUnderOtherAsync}

With the cap at N, the meter reports at most N + 1 series of `estimated_bytes` and `live_rows`, 3 x (N + 1) of `component_bytes`, 2 x N of `bloat_ratio` with `method="estimate"` (`part="heap"`, and `part="toast"` for a table with a measured TOAST relation; plus one `method="approx"`, `part="table"` series per table measured for the rewrite queue), 2 x (N + 1) of `reclaimable_bytes`, N of `rewrite.floor`, 4 of `rewrite.queue`, N + 1 of `unused_index_bytes`, and 5 of `queue.estimated_depth`.

### One series per database {#table-statistics-database}

Every gauge on the `Whizbang.TableStatistics` meter (the table gauges, the queue depths and the event-type bytes) carries `database`: the name of the database the provider reads, as PostgreSQL reports it (`current_database()`). Services on different databases report the same `wh_` tables, so without it, two services' `wh_outbox` would be one series that each overwrites. With it, each database is its own series, and a sum by `database` is one database's total. {verified: DapperTableStatisticsDatabaseTests.TwoDatabases_ReportSeparateSeriesForTheSameTableAsync, TableStatisticsMetricsDatabaseTests.OnceTheDatabaseIsKnown_EveryGaugeCarriesItAsync}

```mermaid{caption="Two services on two databases report the same table as two series, told apart by the database tag." tests=["DapperTableStatisticsDatabaseTests.TwoDatabases_ReportSeparateSeriesForTheSameTableAsync", "TableStatisticsCollectorDatabaseTests.TheProvidersDatabase_TagsTheGauges_AndIsAskedForOnceAsync"]}
flowchart LR
  A[Service A] -->|reads| DA[(orders)]
  B[Service B] -->|reads| DB[(billing)]
  DA --> SA["estimated_bytes<br/>table_name=wh_outbox<br/>database=orders"]
  DB --> SB["estimated_bytes<br/>table_name=wh_outbox<br/>database=billing"]
```

- **Read once.** The collector asks the provider for the name until it has one, then keeps it, since a provider's database does not change. {verified: TableStatisticsCollectorDatabaseTests.TheProvidersDatabase_TagsTheGauges_AndIsAskedForOnceAsync, PostgresTableStatisticsProviderTests.GetDatabaseNameAsync_IsTheDatabaseTheConnectionReadsAsync}
- **Cardinality.** The caps above are per database: each database reports at most the series listed under [Cardinality](#table-statistics-cardinality).
- **Custom providers.** `ITableStatisticsProvider.GetDatabaseNameAsync` answers null by default. A provider that does not override it reports its gauges without the tag, exactly as before. {verified: TableStatisticsContractTests.AProviderThatCannotNameItsDatabase_AnswersNullAsync, TableStatisticsCollectorDatabaseTests.AProviderThatCannotNameItsDatabase_ReportsUntaggedGaugesAsync}

### How the values are refreshed {#table-statistics-refresh}

`TableStatisticsCollector` refreshes the gauges every [`Whizbang:TableStatistics:CollectionInterval`](../configuration/configuration-reference#tablestatisticsoptions) (default 5 minutes) on every instance, once the schema is ready, and keeps the last reading in the gauges in between. Each refresh runs one catalog statement for all the tables (sizes, split, rows and bloat together), one for the unused indexes and one for the queue depths. Nothing reads a table's rows, so the cost depends on how many tables and indexes the schema has and not on how much they hold: tens of milliseconds for 500 tables. {verified: TableStatisticsCollectorStorageTests.AStorageReading_FeedsEveryTableGauge_FromOneReadAsync}

**A cadence of minutes, spread across the fleet (#2349).** The figures are sizes, bloat and unused indexes, which move over minutes, yet the collector read them every 30 seconds on every instance; on a measured deployment that was about 5% of all statement time. The default is now 5 minutes. Each wait is also lengthened by a random share of the interval, up to `CollectionJitter` (0.2 by default, so 5 to 6 minutes), so instances started together by a deploy do not read the catalog at the same moment from then on. The random source is injectable, so a test fixes the wait exactly. Set `CollectionJitter` to 0 for a fixed interval. {verified: TableStatisticsCollectorIntervalTests.WithoutSettings_TheWaitIsFiveMinutesPlusItsJitterAsync, TableStatisticsCollectorIntervalTests.TwoCollectors_WaitDifferentTimes_SoTheirReadsSpreadAsync}

```mermaid{caption="One table statistics refresh: one catalog read for every table, one for the queues, then the gauges and the CycleCompleted event." tests=["TableStatisticsCollectorStorageTests.AStorageReading_FeedsEveryTableGauge_FromOneReadAsync", "DapperTableStatisticsTests.ADapperHost_ReportsTableStatisticsAsync", "TableStatisticsCollectorIntervalTests.TheConfiguredInterval_IsTheWaitBetweenCyclesAsync"]}
flowchart LR
  C[TableStatisticsCollector<br/>every CollectionInterval] -->|one statement| S[GetTableStorageAsync<br/>every wh_ table: heap, toast,<br/>indexes, rows, bloat]
  C -->|one statement| U[GetUnusedIndexesAsync]
  C -->|one statement| Q[GetQueueDepthsAsync]
  S --> M[TableStatisticsMetrics<br/>estimated_bytes, component_bytes,<br/>live_rows, bloat_ratio,<br/>unused_index_bytes]
  U --> M
  Q --> M
  M --> E[CycleCompleted]
```

`TableStatisticsCollector.CycleCompleted` is raised after every refresh has written all the gauges, and not for a refresh that failed (which is logged and retried on the next cycle). A health check or a test that needs current statistics waits on it rather than on time. {verified: TableStatisticsCollectorTests.Collector_PublishesTableBloatRatioAsync, TableStatisticsCollectorIntervalTests.TheConfiguredInterval_IsTheWaitBetweenCyclesAsync, TableStatisticsCollectorIntervalTests.WithoutSettings_TheWaitIsThirtySecondsAsync}

A custom `ITableStatisticsProvider` that predates the combined reading keeps working: when `GetTableStorageAsync` answers empty, the collector asks `GetEstimatedTableSizesAsync` and `GetTableBloatRatiosAsync` instead, and the split and row gauges report nothing for it.

### Unused indexes {#unused-indexes}

{verified: PostgresTableStatisticsProviderTests.GetUnusedIndexesAsync_ReportsTheIndexesNothingScanned_WithTheirSizeAsync, TableStatisticsMetricsUnusedIndexTests.EachUnusedIndex_ReportsItsBytes_UnderItsTableAndNameAsync, TableStatisticsCollectorUnusedIndexTests.AnUnusedIndex_IsOnTheGauge_AndInTheLogAsync}

Every index costs on every write to its table and holds space on disk, so one that nothing reads is worth knowing
about. Each refresh reads PostgreSQL's index scan counters (`pg_stat_user_indexes`) and reports every index on a `wh_`
table that has not been scanned since the statistics were last reset, with its size, on
`whizbang.table.unused_index_bytes`. The same set is written to the log at Information level when it changes, naming
each index, its table and its size, so an operator is told once rather than on every refresh.

**Nothing is ever dropped.** An index with no scans may serve a rare path: a monthly report, a recovery query, the
first read after a deployment. Whether to drop one is the operator's decision, made with the knowledge of what the
service runs.

- **Constraints are not reported.** A unique, primary-key or exclusion index enforces a rule whether or not a query
  reads it, so it is never listed as unused. {verified: PostgresTableStatisticsProviderTests.GetUnusedIndexesAsync_ReportsTheIndexesNothingScanned_WithTheirSizeAsync}
- **Partitioned tables.** An index on a partitioned table is reported once, under its own name and the partitioned
  table's, with its partitions' scans and bytes summed, so the series do not grow with the partitions. {verified: PostgresTableStatisticsProviderTests.GetUnusedIndexesAsync_APartitionedTablesIndex_IsReportedOnceWithItsPartitionsSummedAsync}
- **Cardinality.** At most `MaxTrackedTables` indexes are reported by name, the largest first; the rest are summed
  under `index_name="other"` and `table_name="other"`. {verified: PostgresTableStatisticsProviderTests.GetUnusedIndexesAsync_PastTheCap_SumsTheSmallestUnderOtherAsync}
- **Read it after a representative period.** The counters start at zero when the database starts, after
  `pg_stat_reset()`, and when an index is created, so just after any of those every index reads as unused. An index
  that a query has since scanned stops reporting on the next refresh. {verified: TableStatisticsMetricsUnusedIndexTests.AnIndexMissingFromTheNextReading_StopsReportingAsync, TableStatisticsCollectorUnusedIndexTests.TheSameSetAgain_IsNotLoggedAgain_ButAChangedSetIsAsync, TableStatisticsCollectorUnusedIndexTests.NoUnusedIndexes_IsNotLogged_AndASetThatReturnsIsLoggedAgainAsync}

```sql{title="When the index statistics were last reset" description="Reads when the scan counters behind the unused-index report last started from zero" category="Observability" difficulty="BEGINNER" tags=["indexes", "statistics", "postgres"]}
SELECT stats_reset FROM pg_stat_database WHERE datname = current_database();
```

### When the readings run {#when-the-readings-run}
{verified: SampleWindowsTests.TheSameDatabase_NamesTheSameWindows_OnEveryInstanceAsync, SampleWindowsTests.DatabasesOnOneServer_SpreadAcrossTheIntervalAsync, SampleWindowsTests.TheHash_IsStableAcrossProcessesAsync, SampleWindowsTests.TheNextRun_IsTheNextWindow_StartedAtTheDrawnShareOfItsJitteredHeadAsync, SampleWindowsTests.TheJitter_IsBounded_SoARunNeverLeavesItsWindowAsync, SampleWindowsTests.ATimerThatFiredEarly_NeverRunsTheSameWindowAgainAsync, PendingReclamationSamplerTests.AStart_WaitsForTheDatabasesNextWindow_NotTheIntervalsMultipleAsync, PendingReclamationSamplerTests.TheJitter_DelaysTheRunInsideItsWindow_AndTheClaimIsStillTheWindowAsync}

The [event-type sample](#event-type-bytes) and the [pending-reclamation reading](#pending-reclamation) are fleet-wide
readings: one instance of a database takes each window. Their windows used to start on multiples of the interval, so on
a server shared by many databases every database read at the same instant, and a start read at once. Now:

- **Each database's windows are shifted by a phase** read from a stable hash of its name. Every instance of one
  database names the same windows, so one instance still claims each, while the databases on a server spread across the
  interval.
- **Each run starts at a random point in the head of its window**, at most `Whizbang:TableStatistics:SampleJitter` of
  the interval in (default 0.25, from 0 to 0.5), so the instances of one database spread too, and a run never leaves the
  window it claims.
- **A start waits for its database's next window**, instead of reading at once.

```mermaid{caption="Three databases on one server, one interval: each database's windows start at its own phase, so their readings no longer land together, and each run starts inside the jittered head of its window." tests=["SampleWindowsTests.DatabasesOnOneServer_SpreadAcrossTheIntervalAsync","SampleWindowsTests.TheNextRun_IsTheNextWindow_StartedAtTheDrawnShareOfItsJitteredHeadAsync"]}
gantt
    dateFormat HH:mm
    axisFormat %H:%M
    section orders
    window (jittered head)   :a1, 00:07, 8m
    section billing
    window (jittered head)   :b1, 00:21, 8m
    section catalog
    window (jittered head)   :c1, 00:44, 8m
```

A database whose name cannot be read is phased as an unnamed database, and that is logged once at Warning; the reading
still runs. The first maintenance pass after a start is spread the same way
([the first pass after a start](../../fundamentals/workers/maintenance-steps#the-first-pass-after-a-start)).
{verified: PendingReclamationSamplerTests.ADatabaseNameThatCannotBeRead_IsLogged_AndTheReadingStillRunsAsync, EventTypeBytesSamplerTests.ADatabaseNameThatCannotBeRead_IsLogged_AndTheSampleStillRunsAsync}

### Bytes per event type {#event-type-bytes}

The table sizes say how large the event store is; these say which event types the bytes belong to, and where each event's bytes sit. That is the reading behind the storage decisions an operator makes per type: exclude it from audit, mark it ephemeral, or slim its metadata.

| Metric Name | Type | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.event_store.sampled_bytes_per_event` | ObservableGauge (bytes) | `event_type`, `part` | The mean stored size of one row of the part, after compression. See [Parts](#event-type-bytes-parts) |
| `whizbang.event_store.estimated_type_bytes` | ObservableGauge (bytes) | `event_type`, `part` | The part's bytes for every event of the type, extrapolated from the share sampled. A sum by `event_type` is the type's whole footprint; a sum by `part` is where the store's bytes sit |

{verified: TableStatisticsMetricsEventTypeTests.ASample_ReportsEveryPartOnBothGauges_UnderItsPartTagAsync, PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsEachTypesBytesAsync, PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync}

#### Parts {#event-type-bytes-parts}

{verified: TableStatisticsMetricsEventTypeTests.ASample_ReportsEveryPartOnBothGauges_UnderItsPartTagAsync, TableStatisticsMetricsEventTypeTests.APartTheSampleReadNoRowsOf_IsNotReported_WhileOneItReadIsAsync, PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync}

An event is stored in up to three places, and each place has its own remedy, so each is its own `part`:

| `part` | Where | What it measures | Per row of |
|--------|-------|------------------|------------|
| `data` | `wh_event_body.event_data` | The payload | event with a stored body |
| `metadata` | `wh_event_body.metadata` | The envelope metadata, mostly hops | event with a stored body |
| `pointer` | `wh_event_store` | The whole event-store row: identity, stream, type, scope and ordering | event |
| `outbox_metadata` | `wh_outbox.metadata` | The metadata an outbox row carries inline beside the event it publishes | outbox row holding an event |

```mermaid{caption="One event's bytes, by part: the body in the body table, the pointer row in the event store, and the metadata the outbox carries inline until its row is purged." tests=["PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync", "TableStatisticsMetricsEventTypeTests.ASample_ReportsEveryPartOnBothGauges_UnderItsPartTagAsync"]}
flowchart LR
  E[One event of a type] --> B["wh_event_body<br/>part=data, part=metadata"]
  E --> P["wh_event_store<br/>part=pointer"]
  E --> O["wh_outbox<br/>part=outbox_metadata"]
  B --> G["estimated_type_bytes<br/>sum by event_type = the type's footprint"]
  P --> G
  O --> G
```

Why each choice is what it is:

- **The pointer is its own part.** Every event keeps its event-store row whatever becomes of its body, so a type whose bodies are reaped (an ephemeral type) still costs its pointers, and only this part shows it. It is measured as the stored width of the whole row (`pg_column_size` of the row), so a wide scope shows as a wide pointer. {verified: PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync}
- **The outbox's metadata, not its payload.** The outbox carries the event's metadata a second time until its row is purged, and metadata (hops) is what grows with every hop and what slimming reduces, so it is the part reported. The outbox's own copy of the payload is not split out by type; it is in `wh_outbox`'s table size.
- **Only outbox rows that hold an event.** A command waiting in the outbox is not an event type's bytes, so rows with `is_event` false are not read. The outbox's type names are normalized the same way as the event store's, so one type is one series whichever producer wrote it. {verified: PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync}
- **The mean is per row of the part.** `outbox_metadata` is a mean over outbox rows, which exist only for events not yet purged, and `data` and `metadata` over events whose body is still stored; the estimated total of each part is what to add up, not the means.
- **A part the sample read no rows of is not reported**, rather than reported as zero: it has no mean, and a zero would claim a measurement that was not made. A type whose bodies are all reaped reports `pointer` alone; one outbox row read is enough for `outbox_metadata` to report. {verified: TableStatisticsMetricsEventTypeTests.APartTheSampleReadNoRowsOf_IsNotReported_WhileOneItReadIsAsync}
- **The total is split by part too.** `estimated_type_bytes` carries `part` as well, so a dashboard can stack a type's footprint by where it sits, and a sum by `event_type` is still the type's whole footprint.

```promql{title="A type's footprint and where the store's bytes sit" description="Sums the extrapolated event-type bytes by type across every part, and by part across every type" category="Observability" difficulty="INTERMEDIATE" tags=["metrics", "event-store", "storage", "promql"]}
# The ten largest event types, every part counted
topk(10, sum by (event_type) (max by (database, event_type, part) (whizbang_event_store_estimated_type_bytes)))

# Where the event types' bytes sit: data, metadata, pointer, outbox_metadata
sum by (part) (max by (database, event_type, part) (whizbang_event_store_estimated_type_bytes))
```

#### How the sample is taken {#event-type-bytes-sample}

- **A sample, not a scan.** `EventTypeBytesSampler` reads a share of the pages (`TABLESAMPLE SYSTEM`) every `EventTypeSampleInterval` (default one hour; it was 15 minutes), so the cost is a small fraction of each table, never all of it. Each table's share is the smaller of `EventTypeSamplePercent` (default 1%) and the share that reads about `EventTypeSampleMaxRows` rows (default 5000) by the catalog's row estimate, so a sample costs the same however large the store grows. {verified: EventTypeSampleSharesTests.TheShare_ReadsAboutTheCap_AndNeverMoreThanAskedAsync, EventTypeSampleSharesTests.TheShares_AreReadFromTheCatalogsEstimate_PerTableAsync, EventTypeSampleSharesTests.AFullShare_StillReportsTheStoredBytesExactlyAsync} The body table, the event store and the outbox are each sampled on their own at their own share, in one statement, and each part's total is that part's sampled bytes divided by the share; a type rare enough to miss the sample is not reported in that window. {verified: TableStatisticsMetricsEventTypeTests.Extrapolate_ScalesTheSampledBytesByTheShareReadAsync}
- **Deterministic in tests.** The provider's tests sample 100% of the pages, which reads every row, so the expected values are the stored totals exactly and no random seed is involved. {verified: PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsEachTypesBytesAsync, PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsThePointerRowsAndTheOutboxMetadataAsPartsAsync}
- **One instance per window.** The windows are [phased per database](#when-the-readings-run), so every instance of one database names them the same way; the instance that claims it in `wh_unique_emission_claims` samples, and every other instance clears its reading. One instance reports at a time, so a sum across instances does not count the store twice; `max()` by `event_type` and `part` reads the same value. {verified: EventTypeBytesSamplerTests.TheInstanceThatTakesTheWindow_ReportsItsSample_UnderTheWindowsClaimAsync, EventTypeBytesSamplerTests.AnInstanceThatDoesNotTakeTheNextWindow_ClearsItsReadingAsync, PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_ASecondClaimOfTheWindow_ReadsNothingAsync}
- **Type names.** `event_type` is the stored wire form (`Namespace.Type, Assembly`), with any assembly version removed, so one type written by producers of different versions is one series. {verified: PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_AtAFullSample_ReportsEachTypesBytesAsync}
- **Cardinality.** The largest `MaxEventTypes` types by bytes, every part counted (default 50), are reported by name; the rest are summed under `event_type="other"`, part by part, so every total stays right. At most 4 x (N + 1) series of each gauge. {verified: PostgresTableStatisticsProviderTests.SampleEventTypeBytesAsync_PastTheCap_SumsTheSmallestUnderOtherAsync}
- **Failures and shutdown.** A failed sample is logged as a warning and costs that window only. An interval of `00:00:00` turns the sampler off. {verified: EventTypeBytesSamplerTests.AFailedSample_IsLogged_AndTheNextWindowIsStillSampledAsync, EventTypeBytesSamplerTests.AZeroInterval_NeverAsksTheProviderAsync}

`EventTypeBytesSampler.SampleCompleted` is raised after each sample with whether this instance took the window, for a test or a health check that needs to wait on it rather than on time.

### Table rewrites {#table-rewrites}

{verified: TableRewriteMetricsTests.ARewrittenAttempt_IsCounted_Timed_AndItsBytesAddedAsync, TableRewriteMetricsTests.AnAttemptThatReturnedNothing_IsCountedByItsOutcome_AndAddsNoBytesAsync, TableRewriteMetricsTests.ARewriteWhoseSizeWasNotRead_AddsNoBytes_AndAFillFactorReasonIsTaggedAsync, TableRewriteMetricsTests.TheDatabase_TagsTheRecordedInstrumentsOnceKnownAsync, TableRewriteMetricsTests.EachStrategy_IsTaggedByItsToolAsync, TableRewriteMetricsTests.Reclaimed_IsTheDropClampedAtZero_AndNeedsBothSizesAsync, TableRewriteMetricsTests.TheQueueGauge_ReportsEachStateAsync, TableRewriteMetricsTests.TheFloorGauge_ReportsTheLatestFloors_AndDropsAStaleTableAsync, TableRewriteMetricsTests.TheReclaimableGauge_ReportsEachPartAStatisticsPassMeasuredAsync, OnlineTableRewriteStepTests.EachAttempt_IsMetered_WithItsOutcome_Duration_AndReturnedBytesAsync, OnlineTableRewriteStepTests.TheQueueGauge_ReportsTheCycle_IncludingWhatTheBudgetPassedOverAsync, OnlineTableRewriteStepTests.AnEmptyCycle_StillReportsTheQueueAsync, TableRewriteStartupStepTests.EachVacuumFull_IsMetered_WithItsOutcome_Duration_AndReturnedBytesAsync, TableRewriteStartupStepTests.ARewriteThatRewroteNothing_IsMeteredAsFailedAsync, TableRewriteStartupStepTests.ARewriteThatThrows_IsMeteredAsFailed_AndStillThrowsAsync}

Every table rewrite Whizbang attempts is metered on the same `Whizbang.TableStatistics` meter: the online rewrite
from the maintenance cycle (pg_squeeze, pg_repack, a blue-green rebuild) and the boot-time `VACUUM FULL`. So an
operator can see what was rewritten, what it returned, how long it took, what is waiting and why. The tag key and the
unit follow this meter's existing per-table gauges (`table_name`, `bytes`), so the series join them. See
[Storage maintenance](../infrastructure/storage-maintenance#online-rewrite) for the rewrites themselves.

| Metric Name | Type | Unit | Tags | Description |
|-------------|------|------|------|-------------|
| `whizbang.table.rewrites` | Counter (passive) | `{rewrite}` | `table_name`, `tool`, `reason`, `outcome` | One per attempted rewrite. `tool` is `pg_squeeze`, `pg_repack`, `vacuum_full` or `blue_green`. `reason` is `bloat`, or `fillfactor` for a [lowered fillfactor](../infrastructure/storage-maintenance#fillfactor-decrease). `outcome` is `rewritten` (it measured better, or applied a lowered fillfactor, and its request was cleared), `no_gain` (it ran but the table measures no better; its request ended, and the table is held back until it regrows), `dead_rows_kept` (a `VACUUM FULL` ran but [had to keep dead rows](../infrastructure/storage-maintenance#rewrite-held-by-an-older-transaction) an older transaction might still see, and the table is still bloated; the request stays queued) or `failed` (it threw, or rewrote nothing: a prerequisite unmet, a role that does not own the table; the request stays queued) |
| `whizbang.table.rewrite.reclaimed_bytes` | Counter (passive) | `bytes` | `table_name`, `tool` | What a rewrite returned: the table's whole size (`pg_total_relation_size`: heap, TOAST and indexes) before less after, at least 0. Added only for `outcome="rewritten"`, and only when both sizes were read |
| `whizbang.table.rewrite.duration` | Histogram | `ms` | `table_name`, `tool`, `outcome` | How long each attempt took, timed with the host's `TimeProvider` |
| `whizbang.table.rewrite.queue` | ObservableGauge | `{table}` | `state` | The latest online rewrite cycle's queue. `state` is `requested` (tables in `pending_table_rewrites`), `candidate` (offered this cycle), `held_by_floor` (at or above the threshold but held back by their [post-rewrite floor](../infrastructure/storage-maintenance#post-rewrite-floor)) or `over_budget` (offered but passed over because they did not fit `OnlineRewriteMaxBytesPerCycle`). Reported by the instance that runs the cycle, including a cycle with nothing to rewrite |
| `whizbang.table.rewrite.floor` | ObservableGauge | `ratio` | `table_name` | The bloat ratio each table's latest recorded rewrite left it at (`bloat_after` in `wh_table_rewrite_history`), the floor the post-rewrite guard measures regrowth from: the table is offered again at this value times `TableRewriteRegrowthFactor`, or at the threshold if that is higher. Read on each table statistics refresh; a table with no recorded rewrite does not report |
| `whizbang.table.reclaimable_bytes` | ObservableGauge | `bytes` | `table_name`, `part` | The bytes a rewrite would free now, from the same TOAST-aware estimate: `part="heap"` is the heap's size less what its live rows are expected to occupy, and `part="toast"` the TOAST relation's size less what its live chunks occupy, each at least 0. A heap with no [column statistics](../infrastructure/storage-maintenance#bloat-no-column-statistics) does not report. Capped and rolled up like the other per-table gauges: past `MaxTrackedTables`, the smallest tables are summed under `table_name="other"` |

The two counters and the histogram also carry the `database` tag once the provider has named its database, as the
gauges do ([One series per database](#table-statistics-database)).

```promql{title="Table rewrites: what ran, what it returned, what waits" description="PromQL over the table rewrite meters: failed rewrites by tool, bytes returned per day, and tables the post-rewrite floor holds back." category="Observability" difficulty="INTERMEDIATE" tags=["metrics", "table-rewrite", "prometheus", "storage"]}
# Rewrites that failed in the last day, by tool
sum by (tool) (increase(whizbang_table_rewrites_total{outcome="failed"}[1d]))

# Bytes the rewrites returned in the last day
sum(increase(whizbang_table_rewrite_reclaimed_bytes_total[1d]))

# Tables at or above the threshold that the post-rewrite floor holds back
whizbang_table_rewrite_queue{state="held_by_floor"}

# The tables with the most space a rewrite would free now
topk(10, sum by (table_name) (whizbang_table_reclaimable_bytes))
```

## Whizbang.TypeRegistry {#type-registry}

Meter name: `Whizbang.TypeRegistry` (`TypeRegistryMetrics`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.type_registry.renamed` | Counter\<long\> | Registry rows reconciled old→new for an acknowledged rename; tagged by `service` |
| `whizbang.type_registry.drift_detected` | Counter\<long\> | Un-acknowledged registry drift left untouched; tagged by `service` |

## Whizbang.Ephemeral {#ephemeral}

{verified: EphemeralBlockerMetricsTests.BlockedEvents_ReportsEachPair_TaggedByEphemeralAndBlockingTypeAsync, EphemeralBlockerMetricsTests.BlockedEvents_APairThatLeftTheReport_ReadsZero_NotItsLastCountAsync}

Meter name: `Whizbang.Ephemeral` (`EphemeralBlockerMetrics`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.ephemeral.blocked_events` | ObservableGauge\<long\> | Events of an ephemeral type kept Sourced because their streams hold a durable event type; tagged by `ephemeral_type` and `blocking_type`. A pair that is released or cleared reads zero. See [What holds ephemeral history back](../../fundamentals/events/ephemeral-events#what-holds-ephemeral-history-back) |

## Whizbang.StreamIntegrity {#stream-integrity}

{verified: StreamIntegrityMetricsTests.Counters_AreCreatedWithExpectedNamesAsync, StreamIntegrityMetricsTests.Counters_AreNotNullAsync, IntegrityPairGuardTests.Admit_AnOldPeerWithinTheRange_AgreesUnderItsVersion_ReportsTheChangeOnce_AndGaugesItAsync, IntegrityPairGuardTests.Admit_APeerThatUpgrades_MovesThePairUp_AndOneOnAnOlderSqlRuleMovesItDownAsync}

Meter name: `Whizbang.StreamIntegrity` (`StreamIntegrityMetrics`)

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.stream_integrity.checkpoints_published` | Counter\<long\> | Continuity checkpoints published (empty windows included - the liveness beat) |
| `whizbang.stream_integrity.checkpoints_received` | Counter\<long\> | Continuity checkpoints received; tagged by `origin` |
| `whizbang.stream_integrity.gaps_detected` | Counter\<long\> | Confirmed continuity gaps; tagged by `origin` + `event_type` |
| `whizbang.stream_integrity.divergences_detected` | Counter\<long\> | Confirmed audit divergences; tagged by `origin` + `event_type` |
| `whizbang.stream_integrity.coverage_gaps_detected` | Counter\<long\> | Local perspective coverage gaps; tagged by `perspective` |
| `whizbang.stream_integrity.coverage_gaps_needing_operator` | Counter\<long\> | Local coverage gaps reported for an operator and not auto-rebuilt ([auto-repair spends its budget on gaps a rebuild can fix](../../resilience/stream-integrity#coverage-gaps-needing-an-operator)); tagged by `perspective` and `reason` (state_based \| unchanged_after_rebuild) |
| `whizbang.stream_integrity.repairs_requested` | Counter\<long\> | Scoped re-delivery repair requests sent; tagged by `source` (checkpoint \| audit) + `origin` |
| `whizbang.stream_integrity.rebuilds_requested` | Counter\<long\> | Local rebuilds dispatched for coverage gaps; tagged by `perspective` |
| `whizbang.stream_integrity.coverage_catch_ups_requested` | Counter\<long\> | Bulk coverage catch-ups the audit queued for a perspective past `CoverageCatchUpThreshold` ([a large backlog is caught up in bulk](../../resilience/stream-integrity#a-large-backlog-is-caught-up-in-bulk)); tagged by `perspective` |
| `whizbang.stream_integrity.coverage_catch_up_streams` | Counter\<long\> | Gap streams a bulk coverage catch-up handed to its batches' rebuilds: the catch-up's repair rate; tagged by `perspective` |
| `whizbang.stream_integrity.coverage_walk_queries` | Counter\<long\> | Queries the audit's coverage walk ran; it moves while [a lap spread over several audits](../../resilience/stream-integrity#a-lap-of-a-large-store-takes-several-audits) goes on |
| `whizbang.stream_integrity.coverage_laps_completed` | Counter\<long\> | Laps of the coverage walk completed, from the start of the store to its end |
| `whizbang.stream_integrity.coverage_lap_duration` | Histogram\<double\> (s) | One completed lap, the time between its audits included: the longest a new coverage gap waits to be found |
| `whizbang.stream_integrity.manifests_requested` | Counter\<long\> | Manifest requests sent to origins; tagged by `origin` + `sweep` |
| `whizbang.stream_integrity.manifest_chunks_sent` | Counter\<long\> | Manifest chunks answered as an origin; tagged by `level` |
| `whizbang.stream_integrity.drill_downs_requested` | Counter\<long\> | Type-level mismatches escalated to stream-level requests; tagged by `origin` |
| `whizbang.stream_integrity.unplaced_buckets` | Counter\<long\> | Windowed stream buckets left undecided because events are held without the origin's commit sequence; not recorded or repaired, the full-history comparison decides them ([events held without an origin sequence](../../resilience/stream-integrity#events-held-without-an-origin-sequence)); tagged by `origin` |
| `whizbang.stream_integrity.placement_explained_buckets` | Counter\<long\> | Buckets a whole-history (table-level) comparison found differing from the origin only by composite children placed by correspondence, whose stored digest still folds the ids they are held under: known, explained by their recorded placements, and never reported, repaired or kept open ([a stored digest differing only by placed children is known](../../resilience/stream-integrity#a-stored-digest-differing-only-by-placed-children-is-known)); tagged by `origin` and `level` |
| `whizbang.stream_integrity.stream_digest_drift_corrected` | Counter\<long\> | Stream digest buckets the id-lane backfill found drifted from their events and corrected, each also logged at Warning ([one digest fold](../../resilience/stream-integrity#id-lane-backfill)); tagged by `kind` (drift_updated \| drift_removed \| drift_added) |
| `whizbang.stream_integrity.ledger_rows_rechecked` | Counter\<long\> | Ledger rows the [idle ledger re-check](../../resilience/stream-integrity#idle-ledger-recheck) claimed and asked their owner to answer again; tagged by `origin` |
| `whizbang.stream_integrity.ledger_rows_recheck_cleared` | Counter\<long\> | Ledger rows a re-check answer removed because their bucket now matches or is undecided ([idle ledger re-check](../../resilience/stream-integrity#idle-ledger-recheck)); tagged by `origin` |
| `whizbang.stream_integrity.redelivered_children_reattributed` | Counter\<long\> | Redelivery bundle children stored under their type's owner because the bundle's origin does not own the type; each such bundle is also logged at Warning ([an origin that does not own the type](../../resilience/stream-integrity#an-origin-that-does-not-own-the-type)) |
| `whizbang.stream_integrity.misattributed_origins_corrected` | Counter\<long\> | Stored events recorded under an origin that does not own their type, re-attributed to the owner by the correction maintenance step; each batch is also logged at Warning per type, origin and owner ([an origin that does not own the type](../../resilience/stream-integrity#misattributed-origin-correction)) |
| `whizbang.stream_integrity.backfills_requested` | Counter\<long\> | Types queued for the [paced backfill](../../resilience/stream-integrity#paced-backfill) on consumed-set growth (value = new type count) |
| `whizbang.stream_integrity.backfill_windows_requested` | Counter\<long\> | Paced backfill windows asked of owners, retries included; tagged by `event_type` |
| `whizbang.stream_integrity.backfill_events_received` | Counter\<long\> | Events the answered paced backfill windows selected; tagged by `event_type` |
| `whizbang.stream_integrity.backfills_ended` | Counter\<long\> | Paced backfills that ended; tagged by `outcome` (complete \| unanswered) |
| `whizbang.stream_integrity.backfill_windows_in_flight` | ObservableGauge\<int\> | Paced backfill windows asked for and awaiting their answer |
| `whizbang.stream_integrity.backfill_remaining_events` | ObservableGauge\<long\> | Events each running paced backfill is estimated to have left; tagged by `event_type`; falls to zero as it finishes |
| `whizbang.stream_integrity.redelivery_answers_capped` | Counter\<long\> | Redelivery answers an origin stopped at its event bound with more selected, or at its archive read budget; tagged by `kind` (window \| ordinary \| archive_budget). See [repair reads the archive through](/v1.0.0/resilience/stream-integrity#repair-reads-the-archive-through) |
| `whizbang.stream_integrity.redelivery_events_refused` | Counter\<long\> | Events an origin left out of a redelivery answer because they cannot be shipped; tagged by `reason` (`too_large`: the event alone is over the transport's message size limit and no body store is configured; `archive_unreadable`: the archive object holding it is missing, unreadable, fails its check, or does not hold it). See [a repair answer fits the transport](/v1.0.0/resilience/stream-integrity#a-repair-answer-fits-the-transport) and [repair reads the archive through](/v1.0.0/resilience/stream-integrity#repair-reads-the-archive-through) |
| `whizbang.stream_integrity.digest_buckets_verified` | Counter\<long\> | Settled digest buckets checked by the trust-but-verify sweep |
| `whizbang.stream_integrity.digest_drift_healed` | Counter\<long\> | Digest buckets the sweep healed; tagged by `kind` (updated \| removed \| added) |
| `whizbang.stream_integrity.repair_drain_holds` | Counter\<long\> | Times the paced repair drain stopped claiming because `MaxOutstandingRepairAnswers` buckets awaited their answer; counted once per hold, not per tick ([outstanding repair answers are capped](../../resilience/stream-integrity#outstanding-repair-answers-are-capped)) |
| `whizbang.stream_integrity.redelivery_requests_received` | Counter\<long\> | Re-delivery requests served as an origin (repair + backfill flows) |
| `whizbang.stream_integrity.sealed_through` | ObservableGauge\<long\> | Per-origin verified watermark: the exclusive end of the highest window that audited clean and complete; tagged by `origin_service_id` ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.unhealed_buckets` | ObservableGauge\<long\> | Divergent buckets currently tracked by the ledger, in every state (repairable, awaiting an answer, answered, unhealable, exhausted); counts buckets, not events ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.unhealed_deficit_events` | ObservableGauge\<long\> | The data left to heal: missing events, summed, in the deficit buckets repair can still act on (neither unhealable nor exhausted); a bucket whose deficit is unknown adds nothing ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.unhealable_buckets` | ObservableGauge\<long\> | Ledger rows marked unhealable (a redelivery could not change them), exhausted or not; splits `unhealed_buckets` into repairable and unhealable ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.repair_exhausted_buckets` | ObservableGauge\<long\> | Unhealed buckets that spent their repair budget and stopped asking; these need an operator, the one number worth an alert ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.oldest_unhealed_age_seconds` | ObservableGauge\<double\> | Age of the longest-standing unhealed divergence; tells a transient blip from a stuck bucket ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.repair_answer_pending_buckets` | ObservableGauge\<long\> | Buckets whose repair request is out and whose answer has not landed; not requested again meanwhile ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.repair_answered_buckets` | ObservableGauge\<long\> | Buckets a redelivery answered that wait for the next comparison to decide healed or still divergent ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.deliveries_pending` | ObservableGauge\<long\> | Integrity deliveries waiting for the maintainer's drain ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.oldest_delivery_age_seconds` | ObservableGauge\<double\> | How long the oldest waiting integrity delivery has waited (0 when none) ([integrity gauges](../../resilience/stream-integrity#integrity-gauges)) |
| `whizbang.stream_integrity.unhealed_buckets_by_kind` | ObservableGauge\<long\> | `unhealed_buckets` split by `kind` (deficit \| surplus \| digest_mismatch \| unknown); the four add up to it, and only a deficit is one repair heals ([unhealed buckets by kind](../../resilience/stream-integrity#unhealed-buckets-by-kind)) |
| `whizbang.stream_integrity.ledger_open_buckets` | ObservableGauge\<long\> | Open ledger buckets by `origin` and `state` (unhealable \| exhausted \| waiting \| answered \| open); reported by the maintainer duty's holder only, so a sum across instances counts the backlog once ([repair backlog and ETA](../../resilience/stream-integrity#repair-backlog-and-eta)) |
| `whizbang.stream_integrity.outbound_deliveries` | ObservableGauge\<long\> | Integrity deliveries waiting in the queue the maintainer drains; reported by the maintainer duty's holder only ([repair backlog and ETA](../../resilience/stream-integrity#repair-backlog-and-eta)) |
| `whizbang.stream_integrity.ledger_buckets_opened` | Counter\<long\> | Ledger buckets opened; tagged by `how` (new \| reopened) ([repair backlog and ETA](../../resilience/stream-integrity#repair-backlog-and-eta)) |
| `whizbang.stream_integrity.ledger_buckets_closed` | Counter\<long\> | Ledger buckets closed, each once; tagged by `how` (healed \| forgotten \| unhealable). Completion over a window is `closed / opened` ([repair backlog and ETA](../../resilience/stream-integrity#repair-backlog-and-eta)) |
| `whizbang.stream_integrity.verified_percent` | ObservableGauge\<double\> (`%`) | Derived: each origin's `sealed_through` as a percentage of the latest commit sequence its checkpoints announced; tagged by `origin_service_id`. Switch: `VerifiedPercentGaugeEnabled` ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)) |
| `whizbang.stream_integrity.verified_percent_all_origins` | ObservableGauge\<double\> (`%`) | Derived: `verified_percent` over all origins, weighted by what each committed. Switch: `VerifiedPercentGaugeEnabled` ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)) |
| `whizbang.stream_integrity.repair_close_ratio_percent` | ObservableGauge\<double\> (`%`) | Derived: buckets closed as a percentage of buckets opened over `CompletionWindowMinutes`, per service; maintainer only. A direction signal (above 100 the backlog shrinks, below 100 it grows), not how much is left: that is `ledger_open_buckets` and `backlog_eta_seconds`. Switch: `RepairCloseRatioGaugeEnabled` ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)) |
| `whizbang.stream_integrity.repair_progress_percent` | ObservableGauge\<double\> (`%`) | *Deprecated* (#2317): the old name of `repair_close_ratio_percent`, reporting the same value for one release and removed in the next ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)) |
| `whizbang.stream_integrity.backlog_eta_seconds` | ObservableGauge\<double\> (`s`) | Derived: repairable open buckets over the window's net close rate; no measurement while the backlog is flat or growing; maintainer only. Switch: `BacklogEtaGaugeEnabled` ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)) |
| `whizbang.stream_integrity.repaired_events` | Counter\<long\> | Repaired events by how their receptors were decided; tagged by `delivery` (state_only \| receptors) and `reason` ([repaired events and receptors](../../resilience/stream-integrity#repaired-events-and-receptors)) |
| `whizbang.stream_integrity.pair_rules_version` | ObservableGauge\<long\> | The rules version each agreed service pair compares under, the highest both services support; tagged by `peer`, `side` and `axis` (semantics \| eligibility_sql). See [rule version negotiation](../../resilience/stream-integrity#rule-version-negotiation) |
| `whizbang.stream_integrity.pair_rules_version_changes` | Counter\<long\> | Changes of the rules version a service pair compares under, each also logged once at Information; tagged by `side` and `direction` (down \| up). See [rule version negotiation](../../resilience/stream-integrity#rule-version-negotiation) |
| `whizbang.stream_integrity.origin_positions_unfilled` | ObservableGauge\<long\> | Digest-eligible received events still held without an origin position; tagged by `origin_service_id`. Falls as fills land. Read by the position fill and, since #3245, by the integrity health reading on the maintainer's tick. See [filling missing origin positions](../../resilience/stream-integrity#filling-missing-origin-positions) |
| `whizbang.stream_integrity.origin_positions_requested` | Counter\<long\> | Received events named in position requests sent to their origins; tagged by `origin` |
| `whizbang.stream_integrity.origin_positions_filled` | Counter\<long\> | Received events whose missing origin position an origin's answer filled; tagged by `origin` |
| `whizbang.stream_integrity.origin_positions_not_filled` | Counter\<long\> | Position answers that filled nothing; tagged by `origin` and `answer` (not_yet_stamped \| unknown) |
| `whizbang.stream_integrity.origin_position_rewinds` | Counter\<long\> | Perspective cursors rewound because a filled origin position changed their own replay order |
| `whizbang.stream_integrity.origin_position_rewinds_skipped` | Counter\<long\> | Rewinds a filled origin position asked for and skipped, because every event the replay would read had its body reaped |
| `whizbang.stream_integrity.origin_stream_versions_requested` | Counter\<long\> | Received events named in requests for their origin stream version; tagged by `origin`. Zero until every live instance orders streams by origin stream version. See [history is given its versions](../../fundamentals/event-store/origin-version-order#history-is-given-its-versions) |
| `whizbang.stream_integrity.origin_stream_versions_filled` | Counter\<long\> | Received events given the origin stream version an origin's answer carried; tagged by `origin` |
| `whizbang.stream_integrity.origin_position_fill.no_progress` | Counter\<long\> | Fill cycles in which an origin's count of received events without a position has not moved for three cycles or more; tagged by `origin`. See [a fill that makes no progress](../../resilience/stream-integrity#a-fill-that-makes-no-progress) |
| `whizbang.stream_integrity.origin_position_fill_source_failures` | Counter\<long\> | Ask sources of the origin-position fill that failed in a cycle while the others still ran; tagged by `source` (`twinned-children`, `exclusions`, `places`, `placed-children`, `walk`, `stream-versions`) ([why](../../resilience/stream-integrity#filling-missing-origin-positions)) |
| `whizbang.stream_integrity.incompatible_answers` | Counter\<long\> | Integrity answers that were not evidence because the answering instance's level could not answer the question; tagged by `kind` (`composite_child_unknown`, `placed_child_ids`) ([why](../../resilience/stream-integrity#an-answer-counts-only-for-the-questions-its-level-can-answer)) |
| `whizbang.stream_integrity.instances_by_level` | Gauge\<long\> | Live instances of this service by the integrity capability level each announces in its heartbeat; tagged by `level` (an instance of an earlier release counts as level 0). Read each maintenance cycle by the `integrity-level-report` step ([the integrity capability](../../messaging/addressed-delivery#the-integrity-capability)) |
| `whizbang.stream_integrity.identity_unresolved_buckets` | Gauge\<long\> | Identity-unresolved ledger rows (composite children held under legacy ids whose origin ids are not resolved yet), kept apart from losses; tagged by `origin_service_id` and `announced` (`true` when the origin announced it names ids, `false` when it never did, so it is never asked) ([why](../../resilience/stream-integrity#identity-unresolved-is-not-a-loss)) |
| `whizbang.stream_integrity.held_subset_searches` | Counter\<long\> | Held-subset searches of one-epoch windows, one per bucket searched; tagged by `outcome` (`placed`, `no-match`, `ambiguous`, `candidates-over-cap`, `subset-size-over-cap`, `combinations-over-cap`, `search-over-bound`, `not-one-epoch`, `no-deficit`) ([why](../../resilience/stream-integrity#a-held-subset-the-digest-difference-names-is-placed)) |
| `whizbang.stream_integrity.doubled_digest_bucket_repairs` | Counter\<long\> | Digest buckets a restore before migration 1255 counted twice, taken by the repair; tagged by `outcome` (`repaired`, `already-true`, `gone`, or a refusal, `not-wholly-live` or `unrecognized`) ([why](../../resilience/stream-integrity#a-bucket-an-older-restore-counted-twice)) |
| `whizbang.stream_integrity.doubled_digest_buckets` | Gauge\<long\> | Marked buckets left; tagged by `state` (`pending`, waiting for the repair, or `refused`, kept marked and never written) |
| `whizbang.stream_integrity.removed_row_findings` | Gauge\<long\> | Groups whose removed counts have no event behind them; tagged by `shape` (`held-live` or `unbalanced`). A group the audit could not check in time is not counted here; it is logged once and kept in `wh_removed_row_findings` with the shape `unchecked` ([why](../../resilience/stream-integrity#a-removed-count-with-no-event-behind-it)) |
| `whizbang.stream_integrity.removed_row_check_groups_left` | Gauge\<long\> | Groups the walk that checks every group once for a removed count with no event behind it has still to check: those a removed row or a recorded event names, past its cursor; 0 once done, no reading while another instance holds the walk (#3237) ([why](../../resilience/stream-integrity#a-removed-count-with-no-event-behind-it)) |
| `whizbang.stream_integrity.purged_surplus_excluded` | Counter\<long\> | Received events excluded by rule because their origin proved it purged their whole stream; tagged by `origin` ([why](../../resilience/stream-integrity#an-event-of-a-stream-the-origin-purged)) |
| `whizbang.stream_integrity.removed_row_give_backs` | Counter\<long\> | Groups the removed-row work took, one per group; tagged by `outcome` (`given-back`, `rebuilt`, `undecided`, `reading`, `unbalanced`, `refused`) |
| `whizbang.stream_integrity.ledger_backpressure_open_rows` | Gauge\<long\> | Open ledger stream rows of each origin at the ledger cap; while it reports, that origin's audit opens no new stream row and the differences wait for rows to close; tagged by `origin_service_id` ([why](../../resilience/stream-integrity#the-ledger-is-a-bounded-work-queue)) |

The ledger gauges above, from `sealed_through` to `oldest_delivery_age_seconds`, with `unhealed_buckets_by_kind` and
`verified_percent`, are read together in one round trip at the start of every maintenance tick on every instance, so
every instance of a service reports the same values: read each as one value per service (the maximum across
instances), never a sum. `ledger_open_buckets`, `outbound_deliveries`, `repair_close_ratio_percent` (and its deprecated old name) and
`backlog_eta_seconds` are the exception: only the maintainer duty's holder reports them, and every other instance
reports no series, so a sum counts them once. The counters are counted where the work happens; sum them across
instances. `unhealed_deficit_events` is the
amount of data left to heal; `unhealed_buckets` counts buckets in every state. See
[which number to watch](../../resilience/stream-integrity#integrity-gauges).

## Whizbang.Capabilities {#capabilities}
{verified: CapabilityMetricsTests.Gauge_ReportsOneSeriesPerCapabilityAndScope_WithEveryTagAsync, CapabilityMetricsTests.Gauge_TagsEachSeriesWithHowTheVerdictRequiresItAsync, CapabilityMetricsTests.Gauge_ReadsTheLatestAnswerAtEachCollectionAsync, CapabilityMetricsTests.Gauge_IsNamedOnTheWhizbangCapabilitiesMeter_InTheTurnkeyListAsync}

Meter name: `Whizbang.Capabilities` (`CapabilityMetrics`), created with the capability registry and
included in `WhizbangMeters.All`.

| Metric Name | Type | Description |
|-------------|------|-------------|
| `whizbang.capability.state` | ObservableGauge\<int\> | One series per capability and scope, value 1, tagged `provider` (for example `postgres`), `capability` (for example `pg_squeeze`), `scope` (for Postgres, the database) `state` (`Ready`, `Provisionable`, `NotPermitted`, `NeedsServerChange`, `NoPrivilege`, `Missing`, `Unknown`) and `required` (`explicit` when an operator-set feature requires it, `implicit` when only a default does, otherwise `none`, from the latest [verdict](../infrastructure/capabilities.md#validation)). Every series reads `Unknown` until the startup probe has run, and wherever the provider could not probe |

Value 1 on a state tag lets a dashboard count or alert by state without decoding a number, for example
"any capability `NotPermitted` anywhere". What each state means is on
[Capabilities](../infrastructure/capabilities.md#states); the Postgres provider's states are on
[Postgres Extensions](../infrastructure/postgres-extensions.md#states).

## Whizbang.TrafficClasses {#traffic-classes}

Meter name: `Whizbang.TrafficClasses` (`BacklogAgeMetrics`)

Per-entity broker backlog and per-namespace broker load, broken out by traffic class. Every series carries
`transport_namespace` and `traffic_class` because the question is comparative: one class starving another, or one
namespace's request quota spent while its neighbor idles. A single number for the whole host hides exactly that.

All three are observable gauges, read from a cache the backlog-age duty (`BacklogAgeWorker`) refreshes once per tick
(`Whizbang:BacklogAge:Interval`, default 1 minute, stretching while nothing is waiting; see
[backlog age](../../resilience/managed-resource-health#backlog-age)). A tick replaces the whole cache, so an entity or
namespace that stops reporting drops out of the next collection instead of holding its last value. With no transport
that supplies a peek or an ops-rate source, or with `Whizbang:BacklogAge:Enabled` set to `false`, the meter reports
nothing.
{verified: BacklogAgeDutyTests.PeekOnce_PerClassAndPerNamespace_AreCarriedThroughToTheGaugesAsync, BacklogAgeDutyTests.PeekOnce_PublishesTheOpsRateGaugePerNamespaceAsync}

| Metric Name | Unit / Type | Tags | Description |
|-------------|-------------|------|-------------|
| `whizbang.traffic_class.backlog_depth` | `messages`, ObservableGauge\<long\> | `entity`, `transport`, `transport_namespace`, `traffic_class` | Messages waiting in each subscription or queue this instance consumes from |
| `whizbang.traffic_class.backlog_age_seconds` | `s`, ObservableGauge\<double\> | `entity`, `transport`, `transport_namespace`, `traffic_class` | Age of the oldest waiting message per entity. A deep but young backlog is a burst draining normally; a shallow but old one is a consumer that stopped. Reported only where the transport can read the age without consuming: Azure Service Bus reports it, RabbitMQ reports depth only |
| `whizbang.traffic_class.ops_rate` | `{operation}/s`, ObservableGauge\<double\> | `transport`, `transport_namespace`, `traffic_class` | Projected broker operations per second per namespace, idle receive polling included. One series per namespace, never summed: each namespace has its own request quota. Supplied by a transport's `ITrafficClassOpsRateSource`; Azure Service Bus supplies one |

To watch for a stopped consumer, alert on `backlog_age_seconds` rather than on depth; the `backlog` health component
degrades on the same reading once it passes `Whizbang:BacklogAge:AgeThreshold` (default 15 minutes). To find the
namespace whose quota is exhausted, compare `ops_rate` across `transport_namespace` values.

## Whizbang.GuidOrdering {#time-ordering-checks}

{verified: GuidOrderingEntryPointValidationTests.ValidateMessageId_AtWarning_LogsAndCountsEachIdOnceAsync, GuidOrderingEntryPointValidationTests.ReportStreamId_NonV7AtTheDefault_IsAcceptedLoggedOnceAndCountedAsync, GuidOrderingEntryPointValidationTests.GuidOrderingMetrics_IsInTheFrameworkMeterListAsync}

Meter name: `Whizbang.GuidOrdering` (`GuidOrderingMetrics`), registered by `AddWhizbang()` and included in
`WhizbangMeters.All`.

The [time-ordering checks](../../fundamentals/identity/whizbang-ids#time-ordering-checks) run where event and message
ids enter the framework. These counters count the ids that entered without the time order they need. Each distinct id
is counted once, so a total is a number of distinct ids, and the goal is a flat line at zero.

| Metric Name | Type | Tags | Description |
|-------------|------|------|-------------|
| `whizbang.guid_ordering.non_v7_message_ids` | Counter\<long\> | `entry_point`, `version`, `suppressed` | Distinct event and message ids accepted although they are not UUIDv7. Counted when `GuidOrderingViolationSeverity` is `Warning` or `Info`, or at `Error` for a message type carrying `[SuppressGuidOrderingValidation]`; any other non-v7 id at `Error`, the default, is refused instead, and at `None` nothing is counted, with or without the attribute |
| `whizbang.guid_ordering.non_v7_stream_ids` | Counter\<long\> | `entry_point`, `version` | Distinct stream ids that are not UUIDv7. A stream id's version affects only index locality, so these are reported, not refused, unless `StreamIdOrderingViolationSeverity` is raised to `Error`. Counted at `Warning` (the default) or `Info`; an id of a type declared with `AcceptAnyVersion` is never counted. See [Stream id versions](../../fundamentals/identity/whizbang-ids#stream-id-versions) |

`entry_point` names the check that saw the id, for example `EFCoreWorkCoordinator.OutboxWrite`,
`BatchStrategy.QueueInbox` or `EFCoreEventStore.Append`, which points at the code that wrote it. `version` is the
id's UUID version as received.

`suppressed` is always present on `non_v7_message_ids` and says why the id was accepted: `true` when its message type
carries [`[SuppressGuidOrderingValidation]`](../../fundamentals/identity/whizbang-ids#suppressing-the-time-ordering-check),
`false` when the configured severity alone let it through. Suppressed and unsuppressed ids are separate series, so
driving the `suppressed=false` series to zero leaves only the deliberate opt-outs. `non_v7_stream_ids` never carries
the tag, because the attribute does not affect stream ids
{verified: GuidOrderingSuppressionTests.ValidateMessageId_TheCount_CarriesTheSuppressedTagAsync, GuidOrderingSuppressionTests.ValidateMessageId_SuppressedAndNot_AreSeparateSeriesAsync, GuidOrderingSuppressionTests.ReportStreamId_TheStreamCount_CarriesNoSuppressedTagAsync}.

The memory of ids already counted holds up to 100,000 ids and is cleared when it fills,
so on a service that sees more distinct offending ids than that, an id may be counted again.

To find the code that mints non-v7 ids in an existing application, set `Whizbang:GuidOrderingViolationSeverity` to
`Warning`, fix each `entry_point` this counter names until its `suppressed=false` series stays at zero, then return to `Error`.

## Other Meters {#other-meters}

| Meter | Metric Name | Type | Description |
|-------|-------------|------|-------------|
| `Whizbang.Core.Routing.MessageDiscard` | `whizbang.message.skipped` | Counter\<long\> | Messages intentionally skipped at a discard gate, tagged `gate` (`receive` \| `inbox`), `reason` and `payload_type`. The skipped message's id is never a tag, because it would make one series per message; it is on the log record of the skip (`MessageId`) {verified: MessageDiscardPolicyCoverageTests.RecordDiscard_WithAMessageId_KeepsItOffTheCounterAndWritesItToTheLogAsync}. The outbox gate is removed with the channel-based outbox publisher, the only caller it had ([#3397](https://github.com/whizbang-lib/whizbang/issues/3397)); its series never counted. The built-in transports no longer skip at receive: a message the consumer skips there is stored settled and counted by `whizbang.transport.inbox.messages_discarded` |
| `Whizbang.Archive.AzureBlob` | `whizbang.archive.orphan_sweep.refused` | Counter\<long\> | Orphan sweeps that deleted nothing because the container could not be proven this database's; tagged by reason (foreign_marker/marker_unclaimable/unknown_location). See [one database per container](../deployment/restoring-an-environment-with-an-archive#one-database-per-container) |
| `Whizbang.Archive.AzureBlob` | `whizbang.archive.location.copies_reset` | Counter\<long\> | Object copies marked unverified because their location's container lost its owner marker while the database recorded them, as a restore that empties a container does; the repair step copies them back. Tagged by container and endpoint. See [an emptied location is refilled](../deployment/restoring-an-environment-with-an-archive#an-emptied-location-is-refilled) |
| `Whizbang.Archive.AzureBlob` | `whizbang.archive.position_index.unreadable` | Counter\<long\> | Archived objects the event-position read-back could not read or check, each logged, left unindexed and read again on a later pass; untagged. See [events archived to an object store keep their position](../../resilience/stream-integrity#events-archived-to-an-object-store-keep-their-position) |
| `Whizbang.Archive.AzureBlob` | `whizbang.archive.position_index.remaining` | ObservableGauge\<long\> (`{object}`) | Archived objects of the configured location still to read back for their events' positions or for the received events a cut carried without one, as the last maintenance cycle measured them; reports nothing until the first cycle, falls to zero once caught up; untagged. See [events archived to an object store without a position are placed](../../resilience/stream-integrity#events-archived-to-an-object-store-without-a-position-are-placed) |
| `Whizbang.Postgres.Notifications` | `whizbang.postgres.notifications.signals_received` | Counter\<long\> | NOTIFY signals delivered to subscribers; tagged by category (outbox/inbox/perspective/unknown) |
| `Whizbang.Postgres.Notifications` | `whizbang.postgres.notifications.connection_state` | UpDownCounter\<int\> | +1 when LISTEN/NOTIFY is healthy, -1 on disconnect; sum = number of connected pods |
| `Whizbang.Postgres.Notifications` | `whizbang.postgres.notifications.signaling_mode` | Counter\<long\> | Mode-decision events (startup + runtime transitions); tagged by mode and reason |
| `Whizbang.Sagas` | `whizbang.sagas.initiated` | Counter\<long\> | Runs started (an initiation or a start over), counted once the initiation event is published. Tagged `saga_name` |
| `Whizbang.Sagas` | `whizbang.sagas.completed` | Counter\<long\> | Runs that ended `Completed` or `CompletedWithFailures`, counted by the completion that won the run's finality claim, so once per run across instances. Tagged `saga_name`, `final_status` |
| `Whizbang.Sagas` | `whizbang.sagas.failed` | Counter\<long\> | Runs that ended `Failed` (a fail fast), counted by the completion that won the finality claim. Tagged `saga_name` |
| `Whizbang.Sagas` | `whizbang.sagas.duration` | Histogram\<double\> (s) | From a run's initiation to its ending, recorded once as its books close, for every ending. Not recorded when the initiation time is unknown. Tagged `saga_name`, `final_status` |
| `Whizbang.Sagas` | `whizbang.sagas.items_completed` | Histogram\<int\> | Items completed in a run, recorded once as its books close. Tagged `saga_name` |
| `Whizbang.Sagas` | `whizbang.sagas.items_failed` | Histogram\<int\> | Items failed in a run, recorded once as its books close. Tagged `saga_name` |
| `Whizbang.Sagas` | `whizbang.sagas.items_reset` | Counter\<long\> | Items reset (`ResetItemAsync`), counted once the reset event is published. Tagged `saga_name` |
| `Whizbang.Sagas` | `whizbang.sagas.hooks_completed` | Counter\<long\> | Hooks whose work ran to the end. A hook skipped because it had already finished is not counted. Tagged `saga_name`, `hook_name` |
| `Whizbang.Sagas` | `whizbang.sagas.hooks_failed` | Counter\<long\> | Hooks whose work threw; the exception still reaches the caller. Tagged `saga_name`, `hook_name` |
| `Whizbang.Sagas` | `whizbang.sagas.items_after_final` | Counter\<long\> | Saga items that reported (started, completed or failed) after their run was final, and were refused. Tagged `saga_name`. A steady count means item handlers keep working on canceled or finished runs; see [refusing new work](../../fundamentals/sagas/closing-the-books.md#refusing-new-work) |
| `Whizbang.Sagas` | `whizbang.sagas.runs_abandoned` | Counter\<long\> | Saga runs abandoned because their declared abandon timeframe elapsed with no outcome. Tagged `saga_name`. A saga whose runs keep being abandoned has a timeframe too short or runs that stall; see [abandon timeframe](../../fundamentals/sagas/closing-the-books.md#abandon-timeframe) |

## Grafana and Prometheus Integration {#grafana-prometheus}

Whizbang metrics are standard OpenTelemetry instruments, making them compatible with any OTel-aware backend. The most common production setup is Prometheus scraping with Grafana dashboards.

### Prometheus Exporter

```csharp{title="Prometheus Setup" description="Configure Prometheus exporter for Whizbang metrics" category="Configuration" difficulty="INTERMEDIATE" tags=["Metrics", "Prometheus", "Configuration"] unverified="metrics config/query — not exercised by a test"}
builder.Services.AddOpenTelemetry()
    .WithMetrics(metrics => {
      metrics.AddMeter("Whizbang.Dispatcher");
      metrics.AddMeter("Whizbang.Lifecycle");
      metrics.AddMeter("Whizbang.LifecycleCoordinator");
      metrics.AddMeter("Whizbang.Transport");
      metrics.AddMeter("Whizbang.Perspectives");
      metrics.AddMeter("Whizbang.WorkCoordinator");
      metrics.AddPrometheusExporter();
    });

// Expose /metrics endpoint
app.MapPrometheusScrapingEndpoint();
```

### Storage dashboard

`dashboards/grafana/whizbang-storage.json` in the library repository charts table sizes, growth, bloat and rewrites, maintenance, bytes per event type by part, and storage extension state. [Storage Dashboard](storage-dashboard) covers importing it, its variables and every panel's query.

### Useful Grafana Queries

```promql{title="Grafana PromQL Examples" description="Common Prometheus queries for Whizbang dashboards" category="Operations" difficulty="INTERMEDIATE" tags=["Metrics", "Grafana", "Prometheus", "PromQL"]}
# Dispatch throughput (messages/sec)
rate(whizbang_dispatcher_messages_dispatched_total[5m])

# p99 send latency
histogram_quantile(0.99, rate(whizbang_dispatcher_send_duration_bucket[5m]))

# Inbox processing error rate
rate(whizbang_transport_inbox_messages_failed_total[5m])
  / rate(whizbang_transport_inbox_messages_received_total[5m])

# Active events in lifecycle coordinator (gauge)
whizbang_lifecycle_coordinator_active_tracked_events

# Perspective lag (empty batches indicate worker is caught up)
rate(whizbang_perspective_empty_batches_total[5m])

# Strategy flush rate
rate(whizbang_work_coordinator_flush_calls_total[5m])
```

### Aspire Dashboard

For .NET Aspire projects, metrics appear automatically in the Aspire dashboard:

```csharp{title="Aspire Metrics Integration" description="Configure Whizbang meters for Aspire dashboard" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Observability", "C#", "Aspire", "Metrics"] unverified="metrics config/query — not exercised by a test"}
// In ServiceDefaults project
builder.Services.AddOpenTelemetry()
    .WithMetrics(metrics => {
      metrics.AddMeter("Whizbang.Dispatcher");
      metrics.AddMeter("Whizbang.Lifecycle");
      metrics.AddMeter("Whizbang.LifecycleCoordinator");
      metrics.AddMeter("Whizbang.Transport");
      metrics.AddMeter("Whizbang.Perspectives");
      metrics.AddMeter("Whizbang.WorkCoordinator");
    });
```

## Instrument Types {#instrument-types}

Whizbang uses four OpenTelemetry instrument types:

| Instrument | Purpose | Example |
|------------|---------|---------|
| `Counter<T>` | Monotonically increasing totals | `messages_dispatched`, `errors` |
| `Histogram<T>` | Value distributions (latency, batch sizes) | `send.duration`, `batch.event_count` |
| `UpDownCounter<T>` | Gauges that can increase or decrease | `active_tracked_events`, `active_subscriptions` |
| `ObservableGauge` | Pull-based point-in-time values | `pending_events`, `queue.estimated_depth` |

**Histograms** are ideal for latency percentiles (p50, p95, p99) and batch size distributions. **Counters** track cumulative totals - use `rate()` in Prometheus to derive per-second throughput. **UpDownCounters** represent current state and are useful for alerting on resource saturation.

Counters and up-down counters are registered on the meter as observable instruments and exist at zero from construction; see [Counters are passive](#passive-counters). Histograms and observable gauges are unchanged.

## See Also

- [Tracing](./tracing) - Handler-level distributed tracing with OpenTelemetry spans
- [OpenTelemetry Integration](./opentelemetry-integration) - Tag-based telemetry and metric hooks
- [Diagnostics](./diagnostics) - System diagnostics and health monitoring
- [Logging Categories](./logging-categories) - Configure log output verbosity
- [Profiling a service running Whizbang](../performance/profiling.md) - Which of these meters to watch for a slow outbox drain, an inbox backlog or perspective lag

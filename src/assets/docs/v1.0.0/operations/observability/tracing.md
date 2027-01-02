---
title: Tracing
pageType: concept
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: Observability
order: 1
description: >-
  Configure Whizbang's distributed tracing for handler invocations, message
  processing, and performance monitoring via OpenTelemetry and structured logging
tags: 'tracing, opentelemetry, observability, diagnostics, performance, telemetry'
codeReferences:
  - src/Whizbang.Core/Tracing/TracingOptions.cs
  - src/Whizbang.Core/Tracing/Tracer.cs
  - src/Whizbang.Core/Tracing/TraceComponents.cs
  - src/Whizbang.Core/Tracing/TraceVerbosity.cs
  - src/Whizbang.Core/Tracing/ITracer.cs
  - src/Whizbang.Core/Tracing/HandlerStatus.cs
  - src/Whizbang.Core/Tracing/WhizbangTraceAttribute.cs
  - src/Whizbang.Core/Observability/WhizbangActivitySource.cs
  - src/Whizbang.Observability/DependencyInjection/WhizbangTracingRegistration.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.DrainGroups.cs
testReferences:
  - tests/Whizbang.Observability.Tests/TracerTests.cs
  - tests/Whizbang.Observability.Tests/TracerPatternMatchingTests.cs
  - tests/Whizbang.Core.Tests/Tracing/TracingOptionsTests.cs
  - tests/Whizbang.Observability.Tests/WhizbangActivitySourceTests.cs
  - tests/Whizbang.Observability.Tests/DependencyInjection/WhizbangTracingRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerBranchCoverageTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDrainModeTests.Spans.cs
lastMaintainedCommit: '01f07906'
---

# Tracing

Whizbang provides comprehensive distributed tracing for message handlers, lifecycle stages, and background workers. Traces integrate with OpenTelemetry collectors (Aspire, Jaeger, Application Insights) and structured logging.

## Quick Start

```csharp{title="Enable Tracing" description="Configure tracing in AddWhizbang" category="Configuration" difficulty="BEGINNER" tags=["Tracing", "Configuration"] unverified="DI-wiring — AddWhizbang tracing quick-start, no verifying test"}
services.AddWhizbang(options => {
  options.Tracing.Verbosity = TraceVerbosity.Normal;
  options.Tracing.Components = TraceComponents.Handlers | TraceComponents.Errors;
});
```

## Configuration {#configuration}

### TracingOptions

The `TracingOptions` class controls all tracing behavior. Configure via `AddWhizbang()` or bind from `appsettings.json`.

```csharp{title="TracingOptions Properties" description="Full configuration reference for TracingOptions" category="Reference" difficulty="INTERMEDIATE" tags=["Tracing", "Configuration", "API"] tests=["TracingOptionsTests.Verbosity_CanBeSetAsync", "TracingOptionsTests.Components_CanBeSetAsync", "TracingOptionsTests.EnableOpenTelemetry_CanBeSetToFalseAsync", "TracingOptionsTests.EnableStructuredLogging_CanBeSetToFalseAsync", "TracingOptionsTests.EnableWorkerBatchSpans_CanBeSetToTrueAsync", "TracingOptionsTests.TracedHandlers_CanBePopulatedAsync", "TracingOptionsTests.TracedMessages_CanBePopulatedAsync"]}
services.AddWhizbang(options => {
  // Global verbosity level (default: Off)
  options.Tracing.Verbosity = TraceVerbosity.Verbose;

  // Which components emit traces (default: None)
  options.Tracing.Components = TraceComponents.All;

  // OpenTelemetry span emission (default: true)
  options.Tracing.EnableOpenTelemetry = true;

  // Structured logging via ILogger (default: true)
  options.Tracing.EnableStructuredLogging = true;

  // Emit parent spans for worker batch processing (default: false)
  options.Tracing.EnableWorkerBatchSpans = true;

  // Emit per-event spans for perspective processing (default: false)
  options.Tracing.EnablePerspectiveEventSpans = true;

  // Always trace specific handlers regardless of global verbosity
  options.Tracing.TracedHandlers["OrderReceptor"] = TraceVerbosity.Debug;
  options.Tracing.TracedHandlers["Payment*"] = TraceVerbosity.Verbose;

  // Always trace handlers receiving specific messages
  options.Tracing.TracedMessages["CreateOrderCommand"] = TraceVerbosity.Debug;
  options.Tracing.TracedMessages["*Event"] = TraceVerbosity.Normal;
});
```

### Configuration via appsettings.json

```json{title="appsettings.json Configuration" description="Bind tracing options from configuration" category="Configuration" difficulty="BEGINNER" tags=["Tracing", "Configuration", "JSON"]}
{
  "Whizbang": {
    "Tracing": {
      "Verbosity": "Verbose",
      "Components": "All",
      "EnableOpenTelemetry": true,
      "EnableStructuredLogging": true,
      "EnableWorkerBatchSpans": false,
      "EnablePerspectiveEventSpans": false,
      "TracedHandlers": {
        "OrderReceptor": "Debug",
        "Payment*": "Verbose"
      },
      "TracedMessages": {
        "ReseedSystemEvent": "Debug"
      }
    }
  }
}
```

### TracingOptions Properties Reference

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `Verbosity` | `TraceVerbosity` | `Off` | Global verbosity level |
| `Components` | `TraceComponents` | `None` | Which components emit traces |
| `EnableOpenTelemetry` | `bool` | `true` | Emit OpenTelemetry spans via ActivitySource |
| `EnableStructuredLogging` | `bool` | `true` | Emit structured logs via ILogger |
| `EnableWorkerBatchSpans` | `bool` | `false` | Emit parent spans for worker batches |
| `EnablePerspectiveEventSpans` | `bool` | `false` | Emit per-event spans in perspective processing |
| `TracedHandlers` | `Dictionary<string, TraceVerbosity>` | Empty | Handler patterns to always trace |
| `TracedMessages` | `Dictionary<string, TraceVerbosity>` | Empty | Message patterns to always trace |

Every property above binds from `Whizbang:Tracing`, the two span switches included. {verified: ServiceCollectionExtensionsTests.AddWhizbang_TracingSpanSwitches_BoundFromIConfigurationAsync}

## Tracer {#tracer}

The `Tracer` class implements `ITracer` and emits traces via OpenTelemetry ActivitySource and structured logging.

### ITracer Interface

```csharp{title="ITracer Interface" description="Core tracing interface for handler invocations" category="Reference" difficulty="INTERMEDIATE" tags=["Tracing", "Interface", "API"] tests=["TracerTests.BeginHandlerTrace_CreatesSpanWithHandlerTagsAsync", "TracerTests.EndHandlerTrace_Success_SetsOkStatusAsync"]}
public interface ITracer {
  void BeginHandlerTrace(
      string handlerName,
      string messageTypeName,
      int handlerCount,
      bool isExplicit);

  void EndHandlerTrace(
      string handlerName,
      string messageTypeName,
      HandlerStatus status,
      double durationMs,
      long startTimestamp,
      long endTimestamp,
      Exception? exception);
}
```

### Trace Output

The `Tracer` emits:

1. **OpenTelemetry Spans** - When `EnableOpenTelemetry` is true, creates `Activity` spans with tags:
   - `whizbang.handler.name` - Fully qualified handler name
   - `whizbang.message.type` - Message type name
   - `whizbang.handler.count` - Number of handlers for this message
   - `whizbang.trace.explicit` - Whether trace was elevated via configuration
   - `whizbang.handler.status` - Completion status
   - `whizbang.handler.duration_ms` - Execution duration

2. **Structured Logs** - When `EnableStructuredLogging` is true, uses source-generated `LoggerMessage`:
   - `[TRACE]` prefix for explicit/elevated traces (logged at Information level)
   - `[trace]` prefix for normal traces (logged at Debug level)

### Custom Tracer Implementation

Replace the default tracer for custom trace destinations:

```csharp{title="Custom Tracer" description="Implement ITracer for custom trace destinations" category="Extensibility" difficulty="ADVANCED" tags=["Tracing", "Extensibility", "Custom"] unverified="extensibility example — custom ITracer implementation with a user backend, no verifying test"}
public class CustomTracer : ITracer {
  private readonly IMyTracingBackend _backend;

  public CustomTracer(IMyTracingBackend backend) {
    _backend = backend;
  }

  public void BeginHandlerTrace(
      string handlerName,
      string messageTypeName,
      int handlerCount,
      bool isExplicit) {
    _backend.StartSpan(handlerName, messageTypeName);
  }

  public void EndHandlerTrace(
      string handlerName,
      string messageTypeName,
      HandlerStatus status,
      double durationMs,
      long startTimestamp,
      long endTimestamp,
      Exception? exception) {
    _backend.EndSpan(handlerName, status, durationMs, exception);
  }
}

// Register in DI
services.AddSingleton<ITracer, CustomTracer>();
```

## TraceComponents {#components}

The `TraceComponents` flags enum controls which parts of Whizbang emit traces.

### Component Flags

| Component | Value | Description |
|-----------|-------|-------------|
| `None` | 0 | No tracing enabled |
| `Handlers` | 1 | Handler invocations, completions, failures |
| `Lifecycle` | 2 | Lifecycle stage transitions |
| `Dispatcher` | 4 | Dispatcher operations and receptor discovery |
| `Messages` | 8 | Message dispatch and routing |
| `Events` | 16 | Event creation and publishing |
| `Outbox` | 32 | Outbox writes and delivery |
| `Inbox` | 64 | Inbox reads and processing |
| `EventStore` | 128 | Event store reads and writes |
| `Perspectives` | 256 | Perspective updates and queries |
| `Tags` | 512 | Tag hook processing |
| `Security` | 1024 | Security context propagation |
| `Workers` | 2048 | Background worker operations |
| `Errors` | 4096 | Error and exception handling |

### Convenience Combinations

| Combination | Included Components |
|-------------|---------------------|
| `All` | All components enabled |
| `AllWithoutWorkers` | All except Workers (reduces noise) |
| `Core` | Handlers, Dispatcher, Messages |
| `Messaging` | Messages, Events, Outbox, Inbox |
| `Storage` | EventStore, Perspectives |
| `Production` | Handlers, Errors, Security |

### Usage Examples

```csharp{title="TraceComponents Configuration" description="Combine component flags for targeted tracing" category="Configuration" difficulty="BEGINNER" tags=["Tracing", "Components", "Configuration"] unverified="config example — component flag assignment; convenience combos (Production, Core, AllWithoutWorkers) not exercised by candidate tests"}
// Trace only handlers and errors
options.Tracing.Components = TraceComponents.Handlers | TraceComponents.Errors;

// Production defaults (recommended for production)
options.Tracing.Components = TraceComponents.Production;

// Debug everything except noisy workers
options.Tracing.Components = TraceComponents.AllWithoutWorkers;

// Core message processing only
options.Tracing.Components = TraceComponents.Core;

// Full debugging
options.Tracing.Components = TraceComponents.All;
```

## TraceVerbosity

Verbosity levels are hierarchical - higher levels include all output from lower levels.

| Level | Value | Description |
|-------|-------|-------------|
| `Off` | 0 | No tracing output |
| `Minimal` | 1 | Errors, failures, and explicit traces only |
| `Normal` | 2 | Command/Event lifecycle stage transitions |
| `Verbose` | 3 | Outbox/Inbox operations, handler discovery |
| `Debug` | 4 | Full payload, timing breakdown, perspectives |

## Explicit Tracing with [WhizbangTrace]

Mark types for **always-on tracing** regardless of global verbosity:

```csharp{title="WhizbangTrace Attribute" description="Mark types for explicit tracing" category="Usage" difficulty="BEGINNER" tags=["Tracing", "Attributes", "Explicit"]}
// Trace all invocations of this receptor
[WhizbangTrace]
public class OrderReceptor : IReceptor<CreateOrder, OrderCreated> {
  public ValueTask<OrderCreated> HandleAsync(
      CreateOrder message,
      CancellationToken ct) {
    // All invocations traced regardless of global verbosity
  }
}

// Trace at Debug verbosity for more detail
[WhizbangTrace(Verbosity = TraceVerbosity.Debug)]
public class PaymentReceptor : IReceptor<ProcessPayment, PaymentProcessed> {
  // Full payload and timing breakdown included
}

// Trace all handlers that receive this event
[WhizbangTrace]
public sealed record ReseedSystemEvent : IEvent;
```

### When Explicit Traces Are Elevated

Traces are marked as "explicit" when:

1. Handler or message has `[WhizbangTrace]` attribute
2. Handler matches a pattern in `TracedHandlers` dictionary
3. Message type matches a pattern in `TracedMessages` dictionary

Explicit traces:
- Are emitted at `Information` log level (instead of `Debug`)
- Include `whizbang.trace.explicit = true` tag in OpenTelemetry spans
- Allow filtering in dashboards (Aspire, Jaeger, App Insights)

## Pattern Matching

Handler and message patterns support wildcards:

```csharp{title="Pattern Matching Examples" description="Wildcard patterns for handler and message tracing" category="Configuration" difficulty="INTERMEDIATE" tags=["Tracing", "Patterns", "Configuration"]}
options.Tracing.TracedHandlers["OrderReceptor"] = TraceVerbosity.Debug;        // Exact match
options.Tracing.TracedHandlers["Payment*"] = TraceVerbosity.Verbose;           // Prefix wildcard
options.Tracing.TracedHandlers["*Receptor"] = TraceVerbosity.Normal;           // Suffix wildcard
options.Tracing.TracedHandlers["MyApp.Handlers.*"] = TraceVerbosity.Debug;     // Namespace wildcard

options.Tracing.TracedMessages["CreateOrderCommand"] = TraceVerbosity.Debug;   // Exact match
options.Tracing.TracedMessages["*Event"] = TraceVerbosity.Normal;              // Suffix wildcard
```

**Pattern Matching Rules**:
- Case-insensitive comparison
- `*` matches zero or more characters
- Patterns match fully qualified names or short names
- `OrderReceptor` matches `MyApp.Handlers.OrderReceptor`

## OpenTelemetry Integration

Whizbang traces integrate with any OpenTelemetry collector:

```csharp{title="OpenTelemetry Setup" description="Configure OpenTelemetry with Whizbang tracing" category="Configuration" difficulty="INTERMEDIATE" tags=["Tracing", "OpenTelemetry", "Aspire"] unverified="OTel-exporter setup — AddOpenTelemetry/AddSource DI wiring, not exercised by tests"}
builder.Services.AddOpenTelemetry()
    .WithTracing(tracing => {
      tracing.AddSource("Whizbang.Tracing");  // Tracer spans
      tracing.AddSource("Whizbang.MessageTags");  // Tag hook spans
      tracing.AddAspireInstrumentation();
    });

builder.Services.AddWhizbang(options => {
  options.Tracing.Verbosity = TraceVerbosity.Normal;
  options.Tracing.Components = TraceComponents.Production;
  options.Tracing.EnableOpenTelemetry = true;
});
```

### Collecting activities {#collecting-activities}

Whizbang's spans come from `ActivitySource`s named `Whizbang.*`: `Whizbang.Execution`, `Whizbang.Transport`,
`Whizbang.Hosting`, `Whizbang.Tracing`, [`Whizbang.Integrity`](../../resilience/stream-integrity#integrity-traces) and
`Whizbang.MessageTags`. `WhizbangActivitySource.All` lists every one of them, and `AddWhizbangInstrumentation()` on a
tracer builder (in `Whizbang.Observability`) subscribes that list, as the metrics overload subscribes
`WhizbangMeters.All`. A source a later release adds joins the list, so the subscription follows it with no edit:

```csharp{title="Subscribe to every Whizbang activity source" description="The turnkey subscription, or one wildcard source" category="Configuration" difficulty="BEGINNER" tags=["Tracing", "OpenTelemetry"] unverified="OTel-exporter setup, not exercised by tests"}
builder.Services.AddOpenTelemetry()
    .WithTracing(tracing => tracing.AddWhizbangInstrumentation())
    .WithMetrics(metrics => metrics.AddWhizbangInstrumentation());

// Equivalent for tracing: one wildcard source.
builder.Services.AddOpenTelemetry()
    .WithTracing(tracing => tracing.AddSource("Whizbang.*"));
```

A test fails the build when an `ActivitySource` declared on `WhizbangActivitySource` is missing from the list
(`IntegrityTracingTests.EveryActivitySourceWhizbangDeclares_IsOnTheListAsync`).

An `ActivitySource` is not an EventSource, so `dotnet-trace collect --providers Whizbang.Execution` collects nothing:
no EventPipe provider has that name. To collect activities from a running process without an OpenTelemetry SDK in it,
go through the runtime's DiagnosticSource bridge: enable `Microsoft-Diagnostics-DiagnosticSource` with its Events
keyword (`0x2`; `0x3` adds the bridge's own diagnostic messages) and an activity filter that names the source.

```bash{title="Collect one Whizbang activity source with dotnet-trace" description="The DiagnosticSource bridge with an [AS] activity filter" category="Operations" difficulty="INTERMEDIATE" tags=["Tracing", "dotnet-trace", "Diagnostics"] unverified="diagnostic tooling command, not exercised by tests"}
dotnet-trace collect -p <pid> \
  --providers 'Microsoft-Diagnostics-DiagnosticSource:0x3:5:FilterAndPayloadSpecs="[AS]Whizbang.Execution"'
```

The `[AS]` filter matches a source by its exact name, or every source in the process with `[AS]*`; it does not take a
prefix such as `Whizbang.*`. Several filters go in one value separated by newlines, which is easier in a
`dotnet-monitor` configuration file than on a command line.

### Cost with nothing listening {#cost-with-nothing-listening}

Every dispatch and every perspective sync wait starts an activity named for its message type (`Dispatch OrderPlaced`,
`PerspectiveSync OrderPlaced`). The name is built only once something listens to the source: with no listener, the
framework reads no type name and allocates nothing for the activity. Type names are also read once per type and kept,
so a traced service pays for a name's text, not for rereading it after each garbage collection (see
[Each form is read once per type](../../fundamentals/identity/type-formatting#names-read-once-per-type))
{verified: DispatchActivityTests.StartForType_WithNothingListening_BuildsNoNameAndAllocatesNothingAsync, DispatchActivityTests.StartForType_WithAListener_NamesTheActivityByTheTypeAsync}.

### Perspective spans {#perspective-spans}

With the `Perspectives` component on, the perspective worker starts one span per stream and perspective it applies,
named `Perspective {PerspectiveName}`, on the `Whizbang.Tracing` source. It does so on both of its paths: for streams it
drains (the path every service takes by default) and for work items it claims one by one
{verified: PerspectiveWorkerDrainModeTests.DrainMode_PerspectivesComponentOn_RunsThePairUnderAPerspectiveSpanInTheEventsTraceAsync, PerspectiveWorkerDeepPathChannelTests.Worker_BatchSpansWithListener_SetsBatchTagsAndExtractsTraceContextAsync}.

```
POST /api/orders                              (the request that stored the event)
└── Dispatch CreateOrder
    └── Perspective OrderSummaryPerspective   (Perspectives component)
        ├── Apply OrderCreated                (EnablePerspectiveEventSpans)
        └── Apply OrderLineAdded
```

| Question | Answer |
|---|---|
| Which trace is the span in? | The trace of the message that stored the **first** event of the batch: the span's parent is the trace context that event's hop carries. A batch that holds events from several requests is one span, in the first event's trace |
| What if the event carries no trace context? | The span is a child of the worker's batch span (`PerspectiveProcessWorker ProcessChannelBatch`) when `EnableWorkerBatchSpans` is on, and a root span otherwise {verified: PerspectiveWorkerDrainModeTests.DrainMode_EventWithoutATraceParent_ParentsThePerspectiveSpanUnderTheBatchSpanAsync} |
| Where are the `Apply {EventType}` spans? | Children of the perspective span, because the runner applies inside it. They are emitted only with `EnablePerspectiveEventSpans` |
| What does the span carry? | `whizbang.perspective.name`, `whizbang.stream.id`, `whizbang.perspective.events_loaded`, `whizbang.perspective.has_parent_context`, `whizbang.perspective.first_event_traceparent`, and the runner's summary tags `whizbang.perspective.events_applied` and `whizbang.perspective.event_types` |
| What if the component is off? | No perspective span is started, and the runner's summary tags go to whichever span is current, which is the batch span when that is on {verified: PerspectiveWorkerDrainModeTests.DrainMode_PerspectivesComponentOff_StartsNoPerspectiveSpanAsync} |

A perspective that writes behind (its rows are written as one batch with other streams') is applied together with the
other streams of its batch, so its first lap has no span of its own; its later laps are traced as above.

### Span Tags

All Whizbang spans include these tags:

| Tag | Description |
|-----|-------------|
| `whizbang.handler.name` | Fully qualified handler name |
| `whizbang.message.type` | Message type name |
| `whizbang.handler.count` | Number of handlers for message |
| `whizbang.trace.explicit` | Whether trace was elevated |
| `whizbang.handler.status` | `Success`, `Failed`, `EarlyReturn` (`HandlerStatus` enum) |
| `whizbang.handler.duration_ms` | Execution duration in milliseconds |

### Exception Recording {#exception-recording}

Each receptor invocation runs in its own span, `Receptor <receptor id>` on the `Whizbang.Tracing` source. When the
receptor throws, its span records:

- status `ActivityStatusCode.Error`, with the exception's message as the status description;
- one OpenTelemetry `exception` span event (`Activity.AddException`) carrying:
  - `exception.type`: the exception's full type name
  - `exception.message`: the exception's message
  - `exception.stacktrace`: the full stack trace

A receptor that returns records no `exception` event.

{verified: ReceptorInvokerBranchCoverageTests.InvokeAsync_SampledActivity_ThrowingReceptor_MarksTheSpanErrorAndRecordsOneExceptionEventAsync, ReceptorInvokerBranchCoverageTests.InvokeAsync_SampledActivity_SuccessfulReceptor_RecordsNoExceptionEventAsync}

**Why an event, not tags.** The `exception` event is OpenTelemetry's convention for a failed operation, and backends
key off it: Azure Monitor, for example, turns it into an exception record tied to the trace. It is also the only
place the stack trace travels, so with it a handler no longer has to catch and log the exception itself to keep the
trace and the stack trace together. The span's own `exception.type` and `exception.message` tags only duplicated the
event's attributes and are no longer set.

**Upgrade note.** A trace query that read the `exception.type` or `exception.message` tag on a receptor span reads
the `exception` event's attributes of the same names instead; the values are the same.

## Best Practices

### Production Configuration

```csharp{title="Production Tracing" description="Recommended production tracing configuration" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Operations", "Observability", "C#", "Production", "Tracing"] unverified="best-practices config — production AddWhizbang recipe, DI-wiring not exercised by tests"}
services.AddWhizbang(options => {
  options.Tracing.Verbosity = TraceVerbosity.Minimal;
  options.Tracing.Components = TraceComponents.Production;
  options.Tracing.EnableOpenTelemetry = true;
  options.Tracing.EnableStructuredLogging = true;

  // Always trace critical handlers
  options.Tracing.TracedHandlers["PaymentReceptor"] = TraceVerbosity.Normal;
  options.Tracing.TracedHandlers["OrderReceptor"] = TraceVerbosity.Normal;
});
```

### Development Configuration

```csharp{title="Development Tracing" description="Verbose tracing for development" category="Best-Practices" difficulty="BEGINNER" tags=["Operations", "Observability", "C#", "Development", "Tracing"] unverified="best-practices config — development AddWhizbang recipe, DI-wiring not exercised by tests"}
services.AddWhizbang(options => {
  options.Tracing.Verbosity = TraceVerbosity.Debug;
  options.Tracing.Components = TraceComponents.AllWithoutWorkers;
  options.Tracing.EnableOpenTelemetry = true;
  options.Tracing.EnableStructuredLogging = true;
});
```

### Debugging Specific Issues

```csharp{title="Targeted Debugging" description="Enable verbose tracing for specific components" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Tracing", "Debugging", "Best-Practices"] unverified="best-practices config — targeted debugging recipe; EnablePerspectiveEventSpans has no test"}
// Debug perspective processing
options.Tracing.Verbosity = TraceVerbosity.Debug;
options.Tracing.Components = TraceComponents.Perspectives | TraceComponents.EventStore;
options.Tracing.EnablePerspectiveEventSpans = true;

// Debug specific handler
options.Tracing.TracedHandlers["ProblematicReceptor"] = TraceVerbosity.Debug;
```

## See Also

- [OpenTelemetry Integration](./opentelemetry-integration) - Tag-based telemetry and metrics
- [Observability & Message Hops](../../fundamentals/persistence/observability) - Hop-based distributed tracing
- [Message Tags](../../fundamentals/messages/message-tags) - Declarative cross-cutting concerns

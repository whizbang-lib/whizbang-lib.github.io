---
title: Cascade Context & Security Propagation
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 6
description: >-
  Propagate correlation, causation, and security context across message flows
  with CascadeContext, enrichers, and scope context integration
tags: 'cascade-context, security-propagation, scope-context, enrichers, multi-tenant, correlation'
codeReferences:
  - src/Whizbang.Core/Observability/CascadeContext.cs
  - src/Whizbang.Core/Observability/CascadeContextFactory.cs
  - src/Whizbang.Core/Observability/IMessageEnvelope.cs
  - src/Whizbang.Core/Observability/CascadeEnvelopeWrapper.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Observability/ICascadeContextEnricher.cs
  - src/Whizbang.Core/Observability/SecurityContext.cs
  - src/Whizbang.Core/Security/IScopeContextAccessor.cs
  - src/Whizbang.Core/Security/ScopeContextAccessor.cs
  - src/Whizbang.Core/Security/ScopedMessageContext.cs
  - src/Whizbang.Core/Security/SecurityContextHelper.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Core/Messaging/CompositeInboxFanout.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/IMessageContext.cs
  - src/Whizbang.Core/MessageContext.cs
testReferences:
  - tests/Whizbang.Observability.Tests/CascadeContextTests.cs
  - tests/Whizbang.Observability.Tests/CascadeContextFactoryTests.cs
  - tests/Whizbang.Observability.Tests/SecurityContextTests.cs
  - tests/Whizbang.Core.Tests/MessageContextTests.cs
  - tests/Whizbang.Core.Component.Tests/Security/ScopeContextAccessorTests.cs
  - tests/Whizbang.Core.Component.Tests/Security/ScopeContextAccessorInitiatingContextTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/ScopedMessageContextTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/SecurityContextHelperTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCascadeCausationTests.cs
  - tests/Whizbang.Core.Tests/Observability/EmissionCauseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxCascadeIdentityPersistenceIntegrationTests.cs
lastMaintainedCommit: '1fe307a4'
---

# Cascade Context & Security Propagation

When a message produces child messages, **CascadeContext** carries everything those children need: correlation tracking, causation chains, security identity, and custom metadata. It is the single transfer object for context propagation, replacing manual extraction of individual properties.

## How It Fits Together

```mermaid{caption="Cascade context assembly — an incoming envelope becomes a CascadeContext via the factory, enrichers add metadata, then MessageContext.Create builds the child message's context." tests=["CascadeContextFactoryTests.FromEnvelope_AppliesEnrichersWithEnvelopeAsync", "CascadeContextFactoryTests.EnricherPipeline_AppliesEnrichersInOrderAsync", "MessageContextTests.Create_WithCascadeContext_CopiesCorrelationIdAsync"]}
graph TB
    IE["Incoming Envelope"]
    F["CascadeContextFactory<br/>.FromEnvelope()"]
    CC["CascadeContext<br/>CorrelationId<br/>CausationId<br/>SecurityContext<br/>Metadata"]
    EN["ICascadeContextEnricher (1..N)"]
    EC["Enriched CascadeContext"]
    MC["MessageContext.Create(cascade)"]
    CE["Child Message Envelope"]

    IE --> F --> CC --> EN --> EC --> MC --> CE

    style IE fill:#fff3cd,stroke:#ffc107
    style CE fill:#fff3cd,stroke:#ffc107
    style CC fill:#d4edda,stroke:#28a745
    style EC fill:#d4edda,stroke:#28a745
```

---

## CascadeContext

A lightweight, immutable record containing only the data that must propagate from parent to child messages.

```csharp{title="CascadeContext" description="Immutable record carrying propagation data" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Messages", "CascadeContext"] tests=["CascadeContextTests.Constructor_WithRequiredProperties_InitializesCorrectlyAsync", "CascadeContextTests.Constructor_WithNullSecurityContext_AllowsNullAsync", "CascadeContextTests.Constructor_WithMetadata_SetsMetadataAsync"]}
public sealed record CascadeContext {
    public required CorrelationId CorrelationId { get; init; }
    public required MessageId CausationId { get; init; }
    public SecurityContext? SecurityContext { get; init; }
    public IReadOnlyDictionary<string, object>? Metadata { get; init; }
}
```

### Properties

| Property | Type | Purpose |
|----------|------|---------|
| `CorrelationId` | `CorrelationId` | Links all messages in a workflow (inherited from parent) |
| `CausationId` | `MessageId` | The parent message's `MessageId` (forms the causation chain) |
| `SecurityContext` | `SecurityContext?` | UserId and TenantId for multi-tenant security |
| `Metadata` | `IReadOnlyDictionary<string, object>?` | Extensible key-value store populated by enrichers |

### Creating a Root Context

When starting a brand-new message flow with no parent, use the static factory methods:

```csharp{title="Root Context Creation" description="Starting a new message flow" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Messages", "CascadeContext", "Root"] tests=["CascadeContextTests.NewRoot_GeneratesNewCorrelationIdAsync", "CascadeContextTests.NewRootWithAmbientSecurity_WithAmbientContext_InheritsSecurityAsync", "CascadeContextTests.NewRootWithAmbientSecurity_NoAmbientContext_ReturnsNullSecurityAsync"]}
// No security context
var root = CascadeContext.NewRoot();

// Inherits UserId/TenantId from ambient AsyncLocal scope
var rootWithSecurity = CascadeContext.NewRootWithAmbientSecurity();
```

`NewRoot()` generates fresh `CorrelationId` and `CausationId` values. `NewRootWithAmbientSecurity()` adopts an inbound correlation id captured at the edge (e.g. an `X-Correlation-ID` header) when one is present — otherwise minting one aligned to the ambient OpenTelemetry trace — and additionally reads the current `ImmutableScopeContext` from `ScopeContextAccessor` (if propagation is enabled) and copies `UserId`/`TenantId` into a `SecurityContext`.

### Adding Metadata

CascadeContext is immutable. The `WithMetadata` methods return new instances:

```csharp{title="WithMetadata" description="Adding custom metadata to cascade context" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "CascadeContext", "Metadata"] tests=["CascadeContextTests.WithMetadata_SingleKey_AddsMetadataAsync", "CascadeContextTests.WithMetadata_Dictionary_MergesAllEntriesAsync", "CascadeContextTests.WithMetadata_OverwritesExistingKey_WhenSameKeyProvidedAsync"]}
// Add a single key
var enriched = cascade.WithMetadata("FeatureFlag", "new-checkout-v2");

// Merge a dictionary (overwrites existing keys)
var additional = new Dictionary<string, object> {
    ["ExperimentId"] = "exp-42",
    ["Region"] = "eu-west-1"
};
var merged = cascade.WithMetadata(additional);
```

### SecurityContext (Observability)

The `SecurityContext` carried by `CascadeContext` is a simple record capturing authentication identity at a point in time:

```csharp{title="SecurityContext" description="Authentication identity in cascade context" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Messages", "SecurityContext"] tests=["SecurityContextTests.Constructor_SetsUserIdAsync", "SecurityContextTests.Constructor_SetsTenantIdAsync", "SecurityContextTests.RecordEquality_SameValues_AreEqualAsync"]}
public record SecurityContext {
    public string? UserId { get; init; }
    public string? TenantId { get; init; }
}
```

This is distinct from the richer `IScopeContext` (which includes roles, permissions, and claims). `SecurityContext` is intentionally minimal because it travels inside message envelopes across service boundaries.

---

## CascadeContextFactory {#factory}

The factory centralizes creation and enrichment of `CascadeContext`. Register it as a singleton:

```csharp{title="CascadeContextFactory Registration" description="DI registration for CascadeContextFactory" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Messages", "CascadeContext", "Factory"] unverified="DI registration — no behavior to assert"}
services.AddSingleton<CascadeContextFactory>();
```

### Factory Methods

```csharp{title="CascadeContextFactory API" description="Factory methods for creating CascadeContext" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "CascadeContext", "Factory"] tests=["CascadeContextFactoryTests.FromEnvelope_ExtractsCorrelationIdFromFirstHopAsync", "CascadeContextFactoryTests.FromMessageContext_CopiesCorrelationIdAsync", "CascadeContextFactoryTests.NewRoot_GeneratesNewIdentifiersAsync"]}
public sealed class CascadeContextFactory(IEnumerable<ICascadeContextEnricher>? enrichers) {
    // From an incoming envelope (most common in workers)
    public CascadeContext FromEnvelope(IMessageEnvelope envelope);

    // From an existing IMessageContext (e.g., in receptors)
    public CascadeContext FromMessageContext(IMessageContext messageContext);

    // New root for entry points (HTTP controllers, background jobs)
    public CascadeContext NewRoot();
}
```

| Method | CorrelationId | CausationId | Security |
|--------|---------------|-------------|----------|
| `FromEnvelope` | From envelope's first hop (or new) | Envelope's `MessageId` | Ambient preferred, envelope fallback |
| `FromMessageContext` | From message context | Message context's `MessageId` | Message context preferred, ambient fallback |
| `NewRoot` | New | New | Ambient |

All three methods apply registered `ICascadeContextEnricher` instances in registration order before returning.

### Typical Usage

```csharp{title="Using CascadeContextFactory in a Worker" description="Extracting cascade context from incoming envelope" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "CascadeContext", "Factory", "Worker"] tests=["CascadeContextFactoryTests.FromEnvelope_ExtractsCorrelationIdFromFirstHopAsync", "CascadeContextFactoryTests.FromEnvelope_SetsCausationIdToEnvelopeMessageIdAsync"]}
public class OrderWorker {
    private readonly CascadeContextFactory _cascadeFactory;
    private readonly IDispatcher _dispatcher;

    public OrderWorker(CascadeContextFactory cascadeFactory, IDispatcher dispatcher) {
        _cascadeFactory = cascadeFactory;
        _dispatcher = dispatcher;
    }

    public async Task HandleAsync(IMessageEnvelope envelope, CancellationToken ct) {
        // Extract cascade context from the incoming envelope
        var cascade = _cascadeFactory.FromEnvelope(envelope);

        // Create a child message context inheriting correlation + security
        var childContext = MessageContext.Create(cascade);

        // The child message carries the same CorrelationId,
        // has CausationId pointing to the parent, and
        // inherits UserId/TenantId for multi-tenant filtering
    }
}
```

---

## ICascadeContextEnricher {#enrichers}

Enrichers inject custom data into the cascade context during factory creation. They run in registration order and must be stateless, idempotent, and thread-safe.

```csharp{title="ICascadeContextEnricher" description="Interface for enriching cascade context" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "CascadeContext", "Enricher"] tests=["CascadeContextFactoryTests.EnricherPipeline_AppliesEnrichersInOrderAsync", "CascadeContextFactoryTests.FromEnvelope_AppliesEnrichersWithEnvelopeAsync"]}
public interface ICascadeContextEnricher {
    CascadeContext Enrich(CascadeContext context, IMessageEnvelope? sourceEnvelope);
}
```

### Example: Feature Flag Enricher

```csharp{title="FeatureFlagEnricher" description="Custom enricher adding feature flags to cascade metadata" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "CascadeContext", "Enricher", "Example"] unverified="illustrative custom enricher — user-domain IFeatureFlagService, not framework code; the enricher pipeline is verified in the ICascadeContextEnricher block above"}
public class FeatureFlagEnricher : ICascadeContextEnricher {
    private readonly IFeatureFlagService _flags;

    public FeatureFlagEnricher(IFeatureFlagService flags) {
        _flags = flags;
    }

    public CascadeContext Enrich(CascadeContext context, IMessageEnvelope? sourceEnvelope) {
        var activeFlags = _flags.GetActiveFlags(context.SecurityContext?.TenantId);

        return context.WithMetadata("ActiveFeatureFlags", activeFlags);
    }
}

// Register in DI
services.AddSingleton<ICascadeContextEnricher, FeatureFlagEnricher>();
```

### Enricher Guidelines

- Return the **same instance** if no enrichment is needed (avoid unnecessary allocations)
- Use `with` expressions or `WithMetadata()` to create modified copies
- **Never throw exceptions** - log and return the original context if enrichment fails
- Enrichers receive `null` for `sourceEnvelope` when called from `NewRoot()` or `FromMessageContext()`

---

## IScopeContext & Scope Context Accessor {#scope-context}

`IScopeContext` provides the **rich** security context (roles, permissions, claims, security principals) for the current operation. It is populated from HTTP claims, message headers, or explicit injection.

```csharp{title="IScopeContext" description="Rich authorization context interface" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "ScopeContext", "Security"] unverified="interface declaration — no behavior to assert; concrete implementations are outside the current coverage map"}
public interface IScopeContext {
    PerspectiveScope Scope { get; }              // TenantId, UserId
    IReadOnlySet<string> Roles { get; }
    IReadOnlySet<Permission> Permissions { get; }
    IReadOnlySet<SecurityPrincipalId> SecurityPrincipals { get; }
    IReadOnlyDictionary<string, string> Claims { get; }
    string? ActualPrincipal { get; }
    string? EffectivePrincipal { get; }
    SecurityContextType ContextType { get; }

    bool HasPermission(Permission permission);
    bool HasRole(string roleName);
    bool IsMemberOfAny(params SecurityPrincipalId[] principals);
    // ... additional authorization methods
}
```

### IMessageContext.ScopeContext

Messages **own and carry** their scope context. When `IMessageContext` is created, it captures the current `IScopeContext` so that the message carries its authorization state throughout its lifecycle:

```csharp{title="IMessageContext ScopeContext" description="Messages carry their authorization state" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "ScopeContext", "MessageContext"] unverified="interface surface — no behavior to assert"}
public interface IMessageContext {
    // ... MessageId, CorrelationId, CausationId, etc.

    // The message OWNS and CARRIES its scope context
    IScopeContext? ScopeContext { get; }
}
```

This is critical for deferred lifecycle stages (like `PostPerspectiveDetached`) where the original HTTP context is no longer available. The scope context persists because the message carries it.

---

## Initiating Context {#initiating-context}

The **Initiating Context** is the `IMessageContext` that started the current scope. It serves as the **source of truth** for security identity (`UserId`, `TenantId`).

```csharp{title="IScopeContextAccessor" description="Accessor with InitiatingContext as source of truth" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "InitiatingContext", "ScopeContextAccessor"] unverified="interface declaration with pointer-property defaults — ScopeContextAccessorTests covers only the instance Current property, not UserId/TenantId resolution from InitiatingContext"}
public interface IScopeContextAccessor {
    IScopeContext? Current { get; set; }

    // SOURCE OF TRUTH for security context
    IMessageContext? InitiatingContext { get; set; }

    // Pointer properties - read directly from InitiatingContext
    string? UserId => InitiatingContext?.UserId;
    string? TenantId => InitiatingContext?.TenantId;

    // Rich authorization context
    IScopeContext? ScopeContext => Current;
}
```

### Why InitiatingContext Matters

In event-sourcing systems, **messages carry state**. The `InitiatingContext` stores the `IMessageContext` that began the current processing scope, providing:

- **Single source of truth** for `UserId` and `TenantId`
- **Full tracing context** (`MessageId`, `CorrelationId`, `CausationId`)
- **Debugging support** - inspect the exact message that initiated the scope

### ScopeContextAccessor (AsyncLocal Implementation)

`ScopeContextAccessor` uses `AsyncLocal<T>` for ambient context that flows across async calls:

```csharp{title="ScopeContextAccessor Static Accessors" description="Static accessors for singleton services" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Messages", "ScopeContextAccessor", "AsyncLocal"] unverified="static accessor declaration — ScopeContextAccessorTests exercises the instance Current property, not these static pointer accessors"}
public sealed class ScopeContextAccessor : IScopeContextAccessor {
    // Static accessors for singleton services (e.g., Dispatcher)
    public static IScopeContext? CurrentContext { get; set; }
    public static IMessageContext? CurrentInitiatingContext { get; set; }
    public static string? CurrentUserId => CurrentInitiatingContext?.UserId;
    public static string? CurrentTenantId => CurrentInitiatingContext?.TenantId;
}
```

#### Priority Resolution

`CurrentContext` resolves with the following priority:

1. `_current` if it is an `ImmutableScopeContext` with `ShouldPropagate = true` (set by `ReceptorInvoker` for security propagation to cascaded events)
2. `InitiatingContext.ScopeContext` (the message context's owned scope)
3. `_current` (backward-compatibility fallback)

This ensures that when security infrastructure explicitly sets an `ImmutableScopeContext` with propagation enabled, it takes precedence.

### Correlation Propagation — One Resolver {#correlation-propagation}

Correlation and causation must flow **unchanged** down a whole causal tree: an inbound command, every event it produces, every event *those* events produce, and so on, all share **one** correlation id, while causation links each message to its immediate parent. Whizbang decides this in exactly **two** places — a matched pair — so the rule lives in one spot instead of being re-implemented at every context-establishment site:

| Resolver | Side | Used when |
|----------|------|-----------|
| `CascadeContext.ResolveHopFirstIdentity(sourceEnvelope)` | **publish** | stamping the hop of a message being *emitted* (outbox / event-store hop builders). The source envelope captured at the call site is authoritative: the emitted message takes the source hop's correlation id and the source message's id as its causation id (see [Returned message lineage](#returned-message-lineage)), falling back to `ResolveCascadeIdentity` (ambient initiating context, then a trace-aligned fresh root) |
| `CascadeContext.ResolveInheritedIdentity(sourceEnvelope)` | **handle** | establishing the message context of a message being *processed* (transport workers, the local cascade, the receptor invoker, the perspective worker, composite fan-out) |

`ResolveInheritedIdentity` applies a fixed priority:

1. **The message's own envelope hop** — an inbound message carries its authoritative correlation/causation.
2. **The ambient parent message context** — a *locally-cascaded* message has no envelope, so it inherits from the receptor whose handler emitted it. This branch also **rescues** an inbound message whose hop somehow lost its correlation, so a dropped hop can never silently fork a fresh correlation tree (defence in depth).
3. **A fresh root** — only when there is genuinely no parent (a true entry point).

```csharp{title="ResolveInheritedIdentity" description="The single handle-side correlation resolver" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Messages", "Correlation", "Cascade"] tests=["SecurityContextHelperTests.SetMessageContextFromEnvelope_HopHasCorrelation_UsesHopNotAmbientParentAsync", "SecurityContextHelperTests.SetMessageContextFromEnvelope_HopHasNoCorrelation_RescuesFromAmbientParentAsync"]}
// Every message-context establishment site routes through this — never re-implement the rule inline.
var (correlation, causation) = CascadeContext.ResolveInheritedIdentity(envelope);
var messageContext = new MessageContext {
    MessageId = envelope.MessageId,
    CorrelationId = correlation,   // hop -> ambient parent (rescue) -> fresh root
    CausationId = causation,
    // ... scope, user, tenant ...
};
```

> **Why one resolver?** Correlation resolution used to be copy-pasted (`envelope.GetCorrelationId() ?? CorrelationId.New()`) across every establishment site. Each copy independently decided what to do when the correlation was missing, and one site at a time drifted into minting a *fresh* correlation — which orphaned everything downstream (for example, a saga-trigger's event and its completion notification) onto a brand-new tree. Routing every site through `ResolveInheritedIdentity` means there is a **single place** to get this right, and the ambient-parent rescue removes the silent-fresh failure mode entirely.

### Returned message lineage {#returned-message-lineage}

**Design choice.** A message a receptor returns is caused by the message that receptor was handling, and belongs to that message's flow:

- its **causation id is the handled message's id**, never the handled message's own causation id (which names *its* parent, one level too far up);
- its **correlation id is the flow's**, at every level of a local chain.

```mermaid{caption="Lineage of a local chain: receptor A handles M0 and returns X; receptor B handles X in-process and returns Y. One correlation id all the way down; each causation id is the direct parent's message id." tests=["DispatcherCascadeCausationTests.LocalChain_ThreeLevels_CorrelationIsTheRoots_AndEachCausationIsTheDirectParentAsync", "DispatcherCascadeCausationTests.WorkerInvokedReceptor_LocalChain_CorrelationIsTheReceivedMessages_AndEachCausationIsTheDirectParentAsync"]}
graph LR
    M0["M0 (handled by A)<br/>MessageId: m0<br/>CorrelationId: c"]
    X["X (returned by A, handled by B)<br/>MessageId: x<br/>CorrelationId: c<br/>CausationId: m0"]
    Y["Y (returned by B)<br/>MessageId: y<br/>CorrelationId: c<br/>CausationId: x"]
    M0 --> X --> Y
```

**Why.** A causation id *is* the parent message's `MessageId` ([Message Context](message-context.md#causationid)). Anything that walks a chain from a stored message (causal lookups, audit records, tracing tools) follows causation ids one message at a time and groups a flow by its correlation id. If a returned message named its grandparent, it would read as a sibling of the message that produced it and the walk would skip a level; if a level of a local chain started a new correlation id, everything below it would drop out of the flow.

The rule holds on every path a receptor's result takes: a local invoke, a send, a publish with a local receptor, a receptor a worker runs for a received message, and each level of an in-process chain. It holds for every shape of result (one message, a tuple, a collection, a `Routed<T>` wrapper) and every route that stores or sends a copy (`Route.Local`, `Route.Outbox`, `Route.Both`, `Route.EventStoreOnly`): the members of one result are siblings, each caused by the handled message.

**The id a stored message is known by.** When the handled message has a stored copy, the causation id is the id that copy is stored under, so the chain can be followed in the store. A send that is also handled in-process keeps a separate id for the local run (so what the handler emits orders after its cause); what the handler returns still names the stored copy's id.

**A message published from inside a receptor body** (through `IDispatcher.PublishAsync` rather than returned) takes the ambient message context of the handling: its causation id is the handled message's id and its correlation id is the flow's. A worker establishes that context for every message it runs a receptor for when the message context accessors are registered.

**Messages stored before this rule.** Versions before this rule stamped a returned message with the handled message's *own* causation id, and a second-level message of a local chain with a new correlation id. Stored messages keep the values they were written with; a reader that follows stored chains sees both forms. No stored value is rewritten, and nothing in the library compares the causation id of a message written before the change with one written after it.

```csharp{title="Returned message lineage" description="What a receptor returns is caused by the message it handled" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "Causation", "Correlation", "Cascade"] tests=["DispatcherCascadeCausationTests.LocalInvoke_ReturnedEvent_OutboxCopyIsCausedByTheHandledMessageAsync", "DispatcherCascadeCausationTests.CascadeMessage_FromInboundEnvelope_OutboxCopyIsCausedByTheInboundMessage_NotItsParentAsync", "DispatcherCascadeCausationTests.Send_ReturnedEvent_OutboxCopyIsCausedByTheStoredCopyOfTheSentCommandAsync", "DispatcherCascadeCausationTests.WorkerInvokedReceptor_PublishesFromItsBody_OutboxCopyIsCausedByTheHandledMessageAsync"]}
public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    public ValueTask<OrderCreated> HandleAsync(CreateOrder message, CancellationToken cancellationToken = default) =>
        // The stored copy of OrderCreated carries:
        //   CorrelationId = CreateOrder's correlation id
        //   CausationId   = CreateOrder's message id
        ValueTask.FromResult(new OrderCreated(message.OrderId));
}
```

These tests fail if the choice flips: `DispatcherCascadeCausationTests` (every path and result shape), `CascadeContextTests.ResolveHopFirstIdentity_HopPresent_WinsOverDifferentAmbientAsync` (the resolver), and `EmissionCauseTests` (the id an envelope reports as the cause of what its handling emits).

---

## Pointer Properties {#pointer-properties}

Both `IScopeContextAccessor` and `ScopeContextAccessor` expose `UserId` and `TenantId` as **pointer properties**. They are not copies - they read directly from `InitiatingContext`:

```csharp{title="Pointer Properties" description="UserId and TenantId read from InitiatingContext" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "PointerProperties", "ScopeContextAccessor"] unverified="pointer-property declaration — no candidate test exercises accessor UserId/TenantId resolution from InitiatingContext"}
// IScopeContextAccessor interface default implementations
string? UserId => InitiatingContext?.UserId;
string? TenantId => InitiatingContext?.TenantId;

// ScopeContextAccessor static equivalents
public static string? CurrentUserId => CurrentInitiatingContext?.UserId;
public static string? CurrentTenantId => CurrentInitiatingContext?.TenantId;
```

If `InitiatingContext` changes (e.g., a new message enters the processing scope), the pointer properties automatically reflect the new values with no stale-copy risk.

---

## ScopedMessageContext {#scoped-message-context}

`ScopedMessageContext` is an internal DI-injectable `IMessageContext` that reads from both `IMessageContextAccessor` and `IScopeContextAccessor`. It provides the correct `UserId` and `TenantId` by applying a priority chain:

| Priority | Source | When Used |
|----------|--------|-----------|
| 1 | `InitiatingContext` | SOURCE OF TRUTH - the IMessageContext that started this scope |
| 2 | `IScopeContext.Scope` | Populated from envelope hop SecurityContext |
| 3 | `IMessageContextAccessor.Current` | Backward-compatibility fallback |

This ensures tenant context is always available, even in deferred lifecycle stages like `PostPerspectiveDetached` where the original HTTP context is gone.

---

## MessageContext.New() {#message-context-new}

`MessageContext.New()` captures the current ambient scope so the message **owns and carries** its security context:

```csharp{title="MessageContext.New()" description="Creates message context with ambient security capture" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "MessageContext", "New"] tests=["MessageContextTests.New_CapturesScopeContextFromInitiatingContextAsync", "MessageContextTests.New_InitiatingContextTakesPrecedenceOverAmbientForScopeContextAsync"]}
// Priority for UserId/TenantId:
// 1. InitiatingContext (SOURCE OF TRUTH)
// 2. CurrentContext.Scope (backward-compatibility fallback)

var context = MessageContext.New();
// context.UserId = captured from ambient scope
// context.TenantId = captured from ambient scope
// context.ScopeContext = captured IScopeContext (message now OWNS it)
```

### Creating from CascadeContext

When creating child messages from a cascade:

```csharp{title="MessageContext.Create(cascade)" description="Creates message context from cascade context" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Messages", "MessageContext", "CascadeContext"] tests=["MessageContextTests.Create_WithCascadeContext_CopiesCorrelationIdAsync", "MessageContextTests.Create_WithCascadeContext_UsesCascadeCausationIdAsContextCausationIdAsync", "MessageContextTests.Create_WithCascadeContext_GeneratesNewMessageIdAsync", "MessageContextTests.Create_WithCascadeContext_CopiesSecurityContextAsync"]}
var cascade = cascadeFactory.FromEnvelope(envelope);
var childContext = MessageContext.Create(cascade);

// childContext.CorrelationId = cascade.CorrelationId (inherited)
// childContext.CausationId = cascade.CausationId (parent's MessageId)
// childContext.UserId = cascade.SecurityContext?.UserId
// childContext.TenantId = cascade.SecurityContext?.TenantId
// childContext.MessageId = new (unique per message)
```

---

## End-to-End Flow

Here is how cascade context flows through a complete message lifecycle:

```mermaid{caption="End-to-end cascade lifecycle — NewRoot at the HTTP entry point, FromMessageContext when a receptor emits an event, envelope hops across the outbox and Service Bus, and FromEnvelope rehydration in the worker; one correlation flows throughout." tests=["CascadeContextFactoryTests.NewRoot_GeneratesNewIdentifiersAsync", "CascadeContextFactoryTests.FromMessageContext_CopiesCorrelationIdAsync", "CascadeContextFactoryTests.FromEnvelope_ExtractsCorrelationIdFromFirstHopAsync", "SecurityContextHelperTests.Cascade_MultiLevelChain_CorrelationPropagatesAndCausationLinksThroughAllLevelsAsync"]}
graph TB
    S1["1. HTTP Request arrives<br/>ScopeContextAccessor.Current = IScopeContext (from claims)<br/>ScopeContextAccessor.InitiatingContext = IMessageContext"]
    S2["2. Controller dispatches command<br/>CascadeContextFactory.NewRoot()<br/>Enrichers add metadata<br/>CascadeContext { CorrelationId, CausationId, SecurityContext }"]
    S3["3. Receptor processes command, emits event<br/>CascadeContextFactory.FromMessageContext(messageContext)<br/>Event gets new MessageId, inherits CorrelationId<br/>CausationId = command's MessageId"]
    S4["4. Event published to outbox → Service Bus<br/>Envelope carries SecurityContext in hops"]
    S5["5. Worker receives event<br/>CascadeContextFactory.FromEnvelope(envelope)<br/>Ambient security restored from envelope hops<br/>Child messages inherit full context chain"]

    S1 --> S2 --> S3 --> S4 --> S5

    style S3 fill:#d4edda,stroke:#28a745
    style S4 fill:#fff3cd,stroke:#ffc107
```

---

## Best Practices

### DO

- Let `CascadeContextFactory` handle context creation (never manually assemble `CascadeContext`)
- Register enrichers as singletons - they must be stateless
- Use `InitiatingContext` as the source of truth for `UserId`/`TenantId`
- Rely on `ScopedMessageContext` in receptors for correct security resolution

### DON'T

- Mutate `CascadeContext` directly (use `with` or `WithMetadata`)
- Store sensitive data in `Metadata` (it travels across service boundaries)
- Bypass the factory to create `CascadeContext` manually in production code
- Assume `SecurityContext` is always non-null (it is null for unauthenticated or system-initiated flows)

---

## Further Reading

**Message Infrastructure**:
- [Message Context & Tracing](message-context.md) - MessageId, CorrelationId, CausationId deep dive
- [Message Context Extraction](message-context-extraction.md) - How context is extracted from envelopes

**Security**:
- [Security](../security/security.md) - IScopeContext, authorization, and multi-tenant security

**Messaging**:
- [Message Envelopes](../../messaging/message-envelopes.md) - Hop-based observability and envelope structure
- [Outbox Pattern](../../messaging/outbox-pattern.md) - Reliable messaging with context propagation

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-03-26*

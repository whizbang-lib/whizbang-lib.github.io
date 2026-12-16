---
title: "Message Security Context Propagation"
pageType: concept
verifiedAgainstCommit: ff096461
verifiedDate: 2026-08-28
version: 1.0.0
category: "Core Concepts"
order: 10
description: >-
  Automatic security context establishment for incoming messages in distributed
  systems. Covers security extractors, scope context population, transport
  metadata, and audit event emission for compliance.
tags: 'message-security, security-context, extractors, distributed-security, scope-context, transport-metadata, audit, scope-markers, hop-scope, scope-extensions, claim-propagation'
codeReferences:
  - src/Whizbang.Core/Security/IMessageSecurityContextProvider.cs
  - src/Whizbang.Core/Security/DefaultMessageSecurityContextProvider.cs
  - src/Whizbang.Core/Security/ISecurityContextExtractor.cs
  - src/Whizbang.Core/Security/Extractors/MessageHopSecurityExtractor.cs
  - src/Whizbang.Core/Security/MessageSecurityOptions.cs
  - src/Whizbang.Core/Security/SecurityContextHelper.cs
  - src/Whizbang.Core/Security/IMessageContextAccessor.cs
  - src/Whizbang.Core/Security/MessageSecurityServiceCollectionExtensions.cs
  - src/Whizbang.Core/Security/ImmutableScopeContext.cs
  - src/Whizbang.Core/Security/SecurityExtraction.cs
  - src/Whizbang.Core/Security/SecurityContextType.cs
  - src/Whizbang.Core/Security/ISecurityContextCallback.cs
  - src/Whizbang.Core/Security/Exceptions/SecurityContextRequiredException.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Messaging/MessageFailureReason.cs
  - src/Whizbang.Core/Messaging/DeadLetterRecoveryTypes.cs
  - src/Whizbang.Core/SystemEvents/Security/ScopeContextEstablished.cs
  - src/Whizbang.Core/Observability/MessageHop.cs
  - src/Whizbang.Core/IMessageContext.cs
  - src/Whizbang.Core/Dispatch/DispatcherSecurityBuilder.cs
  - src/Whizbang.Core/Security/HopScope.cs
  - src/Whizbang.Core/Security/StoredScope.cs
  - src/Whizbang.Core/Security/ScopeDelta.cs
  - src/Whizbang.Transports.HotChocolate/Middleware/WhizbangScopeMiddleware.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/MessageSecurityContextProviderTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/RemoteSendSecurityComponentTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerSecurityContextRequiredTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DefaultDeadLetterRecoveryPolicyTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/MessageSecurityIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/MessageSecurityOptionsTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/MessageSecurityServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/MessageHopSecurityExtractorTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/ImmutableScopeContextTests.cs
  - tests/Whizbang.Core.Component.Tests/Security/MessageContextAccessorTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/SecurityContextHelperTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatch/DispatcherSecurityBuilderTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatch/SystemDispatcherBuilderTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatch/ImpersonationDispatcherBuilderTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/HopScopeTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/HopScopeTwoHopWireTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/HopScopeDispatchParityTests.cs
  - tests/Whizbang.Core.Component.Tests/Security/HopScopeSourceGuardTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/StoredScopeTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStoredScopeReadBackTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreStoredScopeReadBackTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/ScopeHopPropagationTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangScopeMiddlewareTests.cs
lastMaintainedCommit: '01f07906'
---

# Message Security Context Propagation

Whizbang provides automatic security context establishment for incoming messages, ensuring that security identity flows across service boundaries in distributed systems.

## Overview {#overview}

When messages arrive from external transports (Azure Service Bus, RabbitMQ, etc.), security context must be established **before** any business logic executes. The message security system:

- Extracts security information from message hops, payloads, or transport metadata
- Populates `IScopeContextAccessor.Current` for scoped services
- Invokes callbacks for custom service initialization
- Emits audit events for security compliance

## Architecture {#architecture}

```mermaid{caption="Message security establishment — the provider runs extractors in priority order, the first successful extraction becomes the ImmutableScopeContext, then callbacks fire." tests=["MessageSecurityContextProviderTests.EstablishContextAsync_MultipleExtractors_CallsInPriorityOrderAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_MultipleExtractors_StopsAfterFirstSuccessfulExtractionAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_ReturnsImmutableScopeContextAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_WithCallbacks_CallsAllCallbacksAfterContextEstablishedAsync"]}
flowchart TD
    Arrives["Message Arrives"]
    Provider["IMessageSecurityContextProvider<br/>(DefaultMessageSecurityContextProvider)"]
    Extractors["ISecurityContextExtractor[]<br/>• MessageHopSecurityExtractor (100, built-in)<br/>• JwtPayloadExtractor (200, custom)<br/>• TransportMetadataExtractor (300, custom)"]
    Context["ImmutableScopeContext<br/>(wraps SecurityExtraction)"]
    Accessor["Populates IScopeContextAccessor.Current"]
    Callbacks["ISecurityContextCallback[]<br/>• UserContextManagerCallback<br/>• AuditLogCallback"]

    Arrives --> Provider
    Provider -->|"Calls extractors in priority order"| Extractors
    Extractors -->|"First successful extraction wins"| Context
    Context --> Accessor
    Context -->|"Invokes callbacks"| Callbacks
```

## Quick Start {#quick-start}

### Extraction {#extraction}

The message security system uses a provider/extractor pattern to establish security context from incoming messages. The `IMessageSecurityContextProvider` orchestrates multiple `ISecurityContextExtractor` implementations in priority order until one successfully extracts security information.

**Key Concepts**:
- **Provider**: Coordinates extractors and establishes the security context
- **Extractors**: Each attempts to extract security from a specific source (hops, JWT, transport metadata)
- **Priority**: Lower numbers run first (100, 200, 300, etc.)
- **First Wins**: The first successful extraction establishes the context

### Registration {#registration}

```csharp{title="Registration" description="Registration" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Registration"] tests=["MessageSecurityServiceCollectionExtensionsTests.AddWhizbangMessageSecurity_WithConfiguration_AppliesOptionsAsync", "MessageSecurityServiceCollectionExtensionsTests.AddSecurityExtractor_RegistersExtractorAsync", "MessageSecurityServiceCollectionExtensionsTests.AddSecurityContextCallback_RegistersCallbackAsync"]}
services.AddWhizbangMessageSecurity(options => {
  // AllowAnonymous defaults to FALSE (least privilege)
  // Must explicitly opt-in to allow anonymous messages
  options.AllowAnonymous = false;

  // Exempt specific message types
  options.ExemptMessageTypes.Add(typeof(HealthCheckMessage));
  options.ExemptMessageTypes.Add(typeof(SystemDiagnosticMessage));

  // Adjust timeout for slow token validation
  options.Timeout = TimeSpan.FromSeconds(10);
});

// Register custom extractors
services.AddSecurityExtractor<AppMessageTokenExtractor>();

// Register callbacks
services.AddSecurityContextCallback<UserContextManagerCallback>();
```

### How It Works

### Explicit Security Context API {#explicit-security-context-api}

For system-triggered operations or impersonation scenarios, use the explicit security context API. This is documented in detail in the [Explicit Security Context API](#explicit-context) section below.

### Security Context Helper {#security-context-helper}

The `IMessageSecurityContextProvider` provides helper methods for establishing security context from different sources. The provider coordinates extractors and manages the context lifecycle.

### Scoped Message Context {#scoped-message-context}

When `ServiceBusConsumerWorker` receives a message:

1. Creates DI scope
2. Calls `IMessageSecurityContextProvider.EstablishContextAsync()`
3. Provider iterates through extractors in priority order (lower = earlier)
4. First successful extraction populates `IScopeContextAccessor.Current`
5. All callbacks are invoked with the established context
6. Business logic runs with security context available

## Configuration Options {#configuration}

```csharp{title="Configuration Options" description="Configuration Options" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Configuration", "Options"] tests=["MessageSecurityOptionsTests.AllowAnonymous_Default_IsFalseAsync", "MessageSecurityOptionsTests.EnableAuditLogging_Default_IsTrueAsync", "MessageSecurityOptionsTests.ValidateCredentials_Default_IsTrueAsync", "MessageSecurityOptionsTests.Timeout_Default_IsFiveSecondsAsync", "MessageSecurityOptionsTests.ExemptMessageTypes_Default_IsEmptyAsync", "MessageSecurityOptionsTests.PropagateToOutgoingMessages_Default_IsTrueAsync", "RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync"]}
public sealed class MessageSecurityOptions {
  // When true, allows messages without security context.
  // DEFAULT: FALSE (least privilege - must explicitly enable)
  public bool AllowAnonymous { get; set; }

  // When true, logs security context establishment for audit.
  // DEFAULT: TRUE
  public bool EnableAuditLogging { get; set; } = true;

  // Reserved for verifying signed scope, which is planned. NO EFFECT TODAY:
  // the scope on a message is applied as written (see "Trust boundary" below).
  // DEFAULT: TRUE
  public bool ValidateCredentials { get; set; } = true;

  // Maximum time to wait for security context establishment.
  // DEFAULT: 5 seconds
  public TimeSpan Timeout { get; set; } = TimeSpan.FromSeconds(5);

  // Message types exempt from security requirements.
  public HashSet<Type> ExemptMessageTypes { get; } = new();

  // When true, propagates security context to cascaded events.
  // DEFAULT: TRUE
  public bool PropagateToOutgoingMessages { get; set; } = true;

  // When true, an in-process dispatch whose caller has no context is refused up front.
  // DEFAULT: FALSE (see "Local Dispatch" below)
  public bool RequireContextForLocalDispatch { get; set; }

  // When true, a send handled nowhere in this process, whose caller has no context, is refused
  // at the caller before anything is written (AllowAnonymous must be false).
  // DEFAULT: TRUE (see "Remote sends" below)
  public bool RefuseRemoteSendsWithoutContext { get; set; } = true;
}
```

## Trust boundary {#trust-boundary}

{verified: MessageHopSecurityExtractorTests.ExtractAsync_ValidateCredentialsIsReserved_TheExtractionIsTheSameEitherWayAsync}

The scope a message carries (tenant, user, roles, permissions and security principals, merged from its hops) is
**trusted as written**. It is not signed, and no receiver verifies where it came from. Anyone who can publish to
your broker, or write rows into the outbox or inbox tables, can therefore set any scope on a message, including
one with more privileges than its real sender has.

That makes **write access to the transport and to the database the trust boundary** for message scope:

- Restrict who can send to your queues, topics and exchanges with the broker's own authentication and
  authorization (Azure Service Bus SAS or Entra ID roles scoped to send, RabbitMQ users and vhost permissions).
- Restrict who can write to the Whizbang schema in the database; the application's own credentials should be the
  only writer.
- Encrypt the connections to both (see [Cryptography and post-quantum readiness](cryptography#what-to-configure)),
  so a party on the network cannot alter messages in flight.

`MessageSecurityOptions.ValidateCredentials` does not change this. It is **reserved**: it defaults to `true`, no
built-in extractor reads it, and turning it on or off changes nothing today. When signed scope ships, it becomes the
switch that makes receivers verify it, so leave it at its default. A custom extractor that validates its own
credentials (a token in the payload, for example) may read it, and owns that validation.

Signed scope is planned: authenticating the scope on the wire, with the algorithm named per message so it can move
to a post-quantum signature without a format break. Until it ships, treat the boundary above as the control.

## Local Dispatch {#local-dispatch}

`AllowAnonymous = false` refuses a message that **arrives from a transport** without a security context. A
dispatch **handled in this process** (a send, publish, local invoke, batch, or a cascade's local run) is
trusted by default, like a mediator call: it runs whether or not the caller has a context, and the lifecycle
stages after its handler do not refuse it either. A refusal after the handler has run would protect nothing.

To require a context for in-process dispatch too, set `RequireContextForLocalDispatch`. The dispatch is
then refused with `SecurityContextRequiredException` **up front**, before any handler runs and before
anything is written to the outbox or event store.

```csharp{title="Requiring a caller context for local dispatch" description="With RequireContextForLocalDispatch, a context-less local dispatch is refused before anything runs" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Local Dispatch"] tests=["LocalDispatchSecurityComponentTests.EveryLocalEntry_WithoutACallerContext_RunsByDefaultAsync", "LocalDispatchSecurityComponentTests.EveryLocalEntry_WithoutACallerContext_IsRefusedUpFrontWhenRequiredAsync", "LocalDispatchSecurityComponentTests.EveryLocalEntry_WithACallerContext_RunsWhenRequiredAsync", "LocalDispatchSecurityComponentTests.AnExemptMessage_WithoutACallerContext_RunsEvenWhenRequiredAsync"]}
services.AddWhizbangMessageSecurity(options => {
  options.RequireContextForLocalDispatch = true;
  options.ExemptMessageTypes.Add(typeof(WarmCache)); // still runs without a context
});

await dispatcher.SendAsync(new ShipOrder(orderId));
// throws SecurityContextRequiredException: no handler ran, nothing was written

await dispatcher.AsSystem().ForTenant(tenantId).SendAsync(new ShipOrder(orderId));
// runs: the caller has a context
```

| Message | Default | `RequireContextForLocalDispatch = true` |
|---|---|---|
| Caller has a context | Runs | Runs |
| No context | Runs | Refused up front |
| No context, type in `ExemptMessageTypes` | Runs | Runs |
| No context, framework control-plane message or system event | Runs | Runs |

A dispatch that is **also** sent to another service (a send with a local handler that also writes an outbox copy)
still runs here under these rules. Its copy is judged by each receiver's own policy, and a send that is handled
nowhere here is refused at the caller instead: see [remote sends](#remote-sends).

## Remote sends {#remote-sends}

{verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync, RemoteSendSecurityComponentTests.ARemoteOnlySend_WithACallerContext_IsSentAsync, RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsSent_WhenNothingRequiresAContextAsync, InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_DeadLettersAsSecurityContextRequired_NotMaxAttemptsAsync}

A message sent to another service without a security context fails at the receiver, not at the sender: the receiver's
policy requires a context (`AllowAnonymous = false`, the default), finds none on the message, and refuses it. The
caller that could fix it never hears about it, and before #3079 the receiver retried the refusal until its attempts
ran out, filed it as `MaxAttemptsExceeded`, and retried it once more from the dead-letter store, which wrote a second
dead letter for the same refusal. Two changes fix both ends.

```mermaid{caption="A send with no caller context under a policy that requires one: a send handled nowhere here is refused at the caller before anything is written; a send also handled here runs, and a receiver that requires a context dead-letters its copy at once as SecurityContextRequired, held for review." tests=["RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync","RemoteSendSecurityComponentTests.ASendAlsoHandledHere_WithoutACallerContext_KeepsRunningLocally_AndWritesItsCopyAsync","InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_DeadLettersAsSecurityContextRequired_NotMaxAttemptsAsync","DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextRequired_HoldsForReviewWithoutRetryAsync"]}
flowchart TD
  S[SendAsync or SendManyAsync, no caller context] --> H{Handled here?}
  H -->|no: outbox only| R[Refused at the caller: SecurityContextRequiredException, nothing written]
  H -->|yes, also sent| L[Runs here as before, copy written to the outbox]
  L --> V{Receiver's policy requires a context?}
  V -->|no| P[Processed]
  V -->|yes| D[Dead-lettered at the first refusal: SecurityContextRequired, held for review, never retried]
```

### The sender refuses a send handled nowhere here {#remote-send-refusal}

{verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync, RemoteSendSecurityComponentTests.ASendRoutedToTheOutboxOnly_OfAMessageWithALocalHandler_IsRefusedToo_AndItsHandlerDoesNotRunAsync, RemoteSendSecurityComponentTests.ABatchWithARemoteOnlySend_WithoutACallerContext_IsRefusedWhole_BeforeAnythingRunsOrIsWrittenAsync, RemoteSendSecurityComponentTests.ATypedBatchOfRemoteOnlySends_WithoutACallerContext_IsRefusedAsync}

With message security registered and `AllowAnonymous` false, a **send** that is handled nowhere in this process (it
only goes to the outbox, for another service) and carries no caller context throws `SecurityContextRequiredException`
naming the message type, before anything is written. Every receiver under the same policy would refuse it, so the
error belongs with the caller that can fix it.

```csharp{title="A send to another service with no caller context is refused" description="A command handled nowhere in this process is refused at SendAsync when the policy requires a context and the caller has none; sent under a context, it is written to the outbox." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["message-security", "remote-sends", "SecurityContextRequiredException", "outbox"] tests=["RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync", "RemoteSendSecurityComponentTests.ARemoteOnlySend_WithACallerContext_IsSentAsync"]}
services.AddWhizbangMessageSecurity();   // AllowAnonymous = false, RefuseRemoteSendsWithoutContext = true

// RsRemoteCommand has no receptor in this service: it only goes to the outbox.
await dispatcher.SendAsync(new RsRemoteCommand(Guid.CreateVersion7()));
// throws SecurityContextRequiredException naming RsRemoteCommand: nothing was written

await dispatcher.AsSystem().ForTenant("tenant-remote-send").SendAsync(new RsRemoteCommand(Guid.CreateVersion7()));
// written to the outbox: the caller has a context
```

The exception's message says what to do: send it with a context (`AsSystem()`, a tenant, or the caller's own),
exempt the type, or opt out. What decides is the scope the message would carry: the caller's context, the ambient
one, or the marker a control-plane message or an exempt type gets.

| The send | Refused up front? |
|---|---|
| Handled nowhere here (no local receptor, or routed to the outbox only with `Route.Outbox`), no caller context | **Yes**, before anything is written |
| Handled nowhere here, with a caller context (`AsSystem()`, a tenant, the caller's own) | No: written to the outbox |
| Also handled here (a local receptor runs now, or when its scheduled copy comes back) | No: it runs as before ([local dispatch](#local-dispatch)), and each receiver judges its copy |
| A framework control-plane message, a system event, or a type in `ExemptMessageTypes` | No |
| `AllowAnonymous = true`, no message security registered, or `RefuseRemoteSendsWithoutContext = false` | No |
| A **publish** (`PublishAsync`, `PublishManyAsync`) | No: see below |

{verified: RemoteSendSecurityComponentTests.ASendAlsoHandledHere_WithoutACallerContext_KeepsRunningLocally_AndWritesItsCopyAsync, RemoteSendSecurityComponentTests.AScheduledSendAlsoHandledHere_WithoutACallerContext_IsWrittenAsBeforeAsync, RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsSent_WhenNothingRequiresAContextAsync, RemoteSendSecurityComponentTests.APublishedBatch_WithoutACallerContext_IsNotASendAndRunsAsBeforeAsync}

**A batch is checked whole.** `SendManyAsync` checks every message before any of them runs or is written, and refuses
the whole batch when any message it sends is handled nowhere here and lacks the context, naming that message's type.
No message of the batch runs locally and no copy is written, so nothing is left half sent. A batch whose every
message is handled here runs as before.
{verified: RemoteSendSecurityComponentTests.ABatchWithARemoteOnlySend_WithoutACallerContext_IsRefusedWhole_BeforeAnythingRunsOrIsWrittenAsync, RemoteSendSecurityComponentTests.ATypedBatchOfRemoteOnlySends_WithoutACallerContext_IsRefusedAsync, RemoteSendSecurityComponentTests.ABatchOfRemoteOnlySends_WhenOptedOut_IsSentWholeAsync, RemoteSendSecurityComponentTests.ABatchHandledHereWhole_WithoutACallerContext_RunsAsBeforeAsync}

| Choice | Reason | Verified |
|---|---|---|
| Only a send handled nowhere here is refused; one also handled here keeps running without a context. | An in-process dispatch is trusted like a mediator call ([local dispatch](#local-dispatch), #1419). Its outbox copy is caught by each receiver's own policy instead. | {verified: RemoteSendSecurityComponentTests.ASendAlsoHandledHere_WithoutACallerContext_KeepsRunningLocally_AndWritesItsCopyAsync, RemoteSendSecurityComponentTests.AScheduledSendAlsoHandledHere_WithoutACallerContext_IsWrittenAsBeforeAsync} |
| Publishes are never refused at the caller. | A published event is a fact other services subscribe to, and the publisher does not know who they are or what each one's policy is. The receiver-side reason below catches a missing context there. | {verified: RemoteSendSecurityComponentTests.APublishedBatch_WithoutACallerContext_IsNotASendAndRunsAsBeforeAsync} |
| The refusal is thrown before anything is written, and a batch is refused whole. | A partly written send would leave copies a receiver refuses; a partly run batch would leave the caller unsure what happened. | {verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync, RemoteSendSecurityComponentTests.ABatchWithARemoteOnlySend_WithoutACallerContext_IsRefusedWhole_BeforeAnythingRunsOrIsWrittenAsync} |
| It can be switched off with `RefuseRemoteSendsWithoutContext = false`. | Some applications' receivers establish the context another way, such as a custom extractor that reads a token from the payload; for them a message with no hop scope is not a refusal. | {verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsSent_WhenNothingRequiresAContextAsync, RemoteSendSecurityComponentTests.ABatchOfRemoteOnlySends_WhenOptedOut_IsSentWholeAsync} |

```json{title="Opting out of the remote-send refusal" description="For an application whose receivers read the security context from the payload, so a send with no caller context is not refused at the sender." category="Configuration" difficulty="INTERMEDIATE" tags=["message-security", "remote-sends", "configuration", "RefuseRemoteSendsWithoutContext"]}
{
  "Whizbang": {
    "MessageSecurity": {
      "RefuseRemoteSendsWithoutContext": false
    }
  }
}
```

:::updated
**Upgrade.** A service that sends to another service with no caller context, under the default policy, now gets
`SecurityContextRequiredException` from `SendAsync` or `SendManyAsync` where before the send was written and every
receiver refused it. Send under `AsSystem()`, a tenant, or the caller's own context; or, if your receivers read the
context from the payload, set `Whizbang:MessageSecurity:RefuseRemoteSendsWithoutContext` to `false`.
:::

### The receiver holds a message with no context {#missing-context-dead-letter}

{verified: InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_DeadLettersAsSecurityContextRequired_NotMaxAttemptsAsync, InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_WithNoDeadLetterStore_FailsTheAttemptUnderItsOwnReasonAsync, InboxDispatchWorkerSecurityContextRequiredTests.ClassifyHandlerFailure_ASecurityContextRefusal_IsSecurityContextRequiredAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextRequired_HoldsForReviewWithoutRetryAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextEstablishmentFailure_IsNotHeldLikeARefusalAsync}

A message that reaches a receiver with no context its policy can establish (a publish, a send from a service that
opted out, a copy of a send also handled at its sender, or a message from an older sender) is refused by the inbox
dispatch worker before any receptor runs. At its **first** refusal the worker moves the inbox row to the dead-letter
store under its own reason, `MessageFailureReason.SecurityContextRequired` (35). Its
[recovery rule](../../operations/dead-letter-queue/recovery#default-policy-by-failure-reason) holds it for review
with no attempts, because the same stored envelope is refused the same way every time. Without a dead-letter store,
the attempt fails under the same reason.

The fix is never a retry:

- **At the sender:** send the message with a context (`AsSystem()`, a tenant, or the caller's own). Copies already
  stored carry no context and stay refused; give their cohort up with
  [`POST /whizbang/dlq/cohorts/{fingerprint}/give-up`](../../operations/dead-letter-queue/operator-api#cohort-give-up).
- **In the receiver's policy:** exempt the type (`ExemptMessageTypes`) or allow anonymous messages, then retry the held
  rows, or let a deploy's [canary campaign](../../operations/dead-letter-queue/canary-recovery) probe and release
  them.

`SecurityContextEstablishmentFailure` (10) keeps its meaning: establishing the context **timed out**, which is
transient and still retried. A missing context is not a timeout, and is never filed as one.

## Why an Event Has No Scope {#scope-markers}

A stored event whose scope is absent used to mean three different things at once,
and nothing in the data told them apart:

- framework infrastructure that has no user *by design*
- an application event whose author knows it carries no authority
- an event whose scope was **lost** — a defect

Because all three stored `null`, "this event has no scope" could not be treated as
a fault. It had to be investigated every time, and the investigation started from a
column that looked fine.

Whizbang now records the reason:

| stored `scope` | meaning | who sets it |
| --- | --- | --- |
| `{"sys": true}` | Framework infrastructure — checkpoints, manifests, redelivery requests. No user, ever. | the framework |
| `{"dec": true}` | The application author declared this type carries no authority — pre-authentication events, health checks. | the author, via `ExemptMessageTypes` |
| `null` | **The scope was lost.** A defect. | nobody |

With the intentional cases marked, an absent scope becomes an assertable invariant
instead of a research project:

```sql{title="Find events that lost their scope" description="Audit query for unscoped events once the intentional cases are marked" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Scope", "Audit"] tests=["SystemScopeSentinelTests.ASystemScopeIsDistinguishableFromAnAbsentOneAsync"]}
-- Anything here is a bug worth chasing.
SELECT event_type, count(*)
FROM wh_event_store
WHERE jsonb_typeof(scope::jsonb) = 'null'
GROUP BY 1 ORDER BY 2 DESC;
```

> **`jsonb_typeof(...) = 'null'`, not `scope IS NULL`.** The column stores the JSON
> null *literal*, which `IS NULL` does not match. An audit written the obvious way
> reports the column fully populated and returns nothing.

### Declaring your own event unscoped {#declaring-unscoped}

Use the exemption list you already use to tell the security check to stand down.
The same declaration now records the intent in the stored data:

```csharp{title="Declaring an event unscoped" description="Registering a type whose events legitimately carry no security scope" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Scope", "Configuration"] tests=["DeclaredUnscopedMarkerTests.ADeclaredTypeIsMarkedDeclaredRatherThanLeftBlankAsync"]}
services.AddWhizbangMessageSecurity(options => {
  // No authenticated user exists yet at this point in the flow.
  options.ExemptMessageTypes.Add(typeof(LoginAttemptEvent));
  options.ExemptMessageTypes.Add(typeof(HealthCheckMessage));
});
```

Events of those types are stamped `{"dec": true}` when they would otherwise be
unscoped. Nothing else changes — the exemption behaves as it always has.

### Intent, never permission {#markers-are-not-authority}

Both markers resolve to **no tenant, no user, no principal**. They say *why* an
event carries no authority; they never grant any. A marker that resolved to a
tenant would be privilege escalation wearing a diagnostic's clothing — and the
place it would do the most damage is a pre-authentication event, which is exactly
what `{"dec": true}` tends to mark.

### Why two markers instead of one {#two-markers}

"The framework published this" and "a human asserted this" deserve different
scrutiny in a security review. Keeping them separate also means application code
cannot claim the framework's marker: if it could, `{"sys": true}` would become a
blanket way to silence the invariant.

Where both could apply, control-plane wins — so the provenance an auditor sees
never depends on one service's configuration.

### Composites are never marked {#composites-excluded}

A composite (a re-delivery bundle, a coalesced batch) is control-plane traffic,
but it is deliberately **left unmarked**. Its hop scope becomes the scope of every
child when the bundle is fanned out at the consumer, and those children are
ordinary domain events. Marking the wrapper would stamp the framework's marker
onto real business data and exempt it from the missing-scope check — hiding the
class of bug the markers exist to expose.

### Upgrading an existing deployment {#scope-marker-backfill}

Markers apply to newly-published events. Control-plane events written by earlier
versions are stored as `null`, so until they are backfilled they are
indistinguishable from broken rows and will dominate any unscoped-event report. A
one-time `UPDATE` per service database sets `{"sys": true}` on the terminal
control-plane types — **excluding composites**, for the reason above.

---

## Immutable Context {#immutable-context}

The established security context is wrapped in `ImmutableScopeContext`, which provides:

- **Immutability**: Cannot be modified after establishment
- **Source tracking**: Which extractor created it
- **Timestamp**: When it was established
- **Propagation flag**: Whether to include in outgoing messages

```csharp{title="Immutable Context" description="- Immutability: Cannot be modified after establishment - Source tracking: Which extractor created it - Timestamp: When" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Immutable", "Context"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_ReturnsImmutableScopeContextAsync", "ImmutableScopeContextTests.Constructor_WithValidExtraction_CreatesContextAsync"]}
var context = await provider.EstablishContextAsync(envelope, scopedProvider, ct);

if (context is ImmutableScopeContext immutable) {
  Console.WriteLine($"Source: {immutable.Source}");
  Console.WriteLine($"Established: {immutable.EstablishedAt}");
  Console.WriteLine($"Propagate: {immutable.ShouldPropagate}");
}
```

See the [ImmutableScopeContext](#immutable-scope-context) section below for full details.

## Built-in Extractors {#extractors}

### MessageHopSecurityExtractor (Priority: 100)

Extracts security context from the message envelope's hop chain. This is the default extractor for distributed message security propagation.

```csharp{title="MessageHopSecurityExtractor (Priority: 100)" description="Extracts security context from the message envelope's hop chain." category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "MessageHopSecurityExtractor", "Priority:"] tests=["MessageHopSecurityExtractorTests.ExtractAsync_WithSecurityContextInHop_ReturnsExtractionAsync", "MessageHopSecurityExtractorTests.Priority_ReturnsDefaultPriority_100Async"]}
// Message hops carry scope as a ScopeDelta (MessageHop.Scope)
var hop = new MessageHop {
  ServiceInstance = serviceInstance,
  Scope = ScopeDelta.FromPerspectiveScope(new PerspectiveScope {
    TenantId = "tenant-123",
    UserId = "user-456"
  })
};

// MessageHopSecurityExtractor merges hop scope deltas automatically
```

**When to use**: Messages flowing between Whizbang services that already have security context attached to their hop chain.

### Message Hop Extractor {#message-hop-extractor}

The `MessageHopSecurityExtractor` is the default built-in extractor that reads security context from message hop chains. It runs with priority 100 (early in the extraction pipeline).

**How it works**:

1. Examines the message envelope's hop chain
2. Merges the `ScopeDelta` from every `Current` hop (via `ScopeDelta.ApplyTo`) to rebuild the full scope
3. Returns `null` when no scope is found, or when both `TenantId` and `UserId` are empty
4. Otherwise creates a `SecurityExtraction` carrying the full merged context (scope, roles, permissions, principals, claims, impersonation info)
5. Lists every restored claim in `SecurityExtraction.PropagatedClaimTypes`, so the claims the service was given travel on to the messages it dispatches (see [Hop Scope](#hop-scope))

**Example**:

```csharp{title="Message Hop Extractor" description="Message Hop Extractor" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Message", "Hop"] tests=["MessageHopSecurityExtractorTests.ExtractAsync_WithSecurityContextInHop_ReturnsExtractionAsync", "MessageHopSecurityExtractorTests.Priority_ReturnsDefaultPriority_100Async"]}
// Message hops carry scope as a ScopeDelta (MessageHop.Scope)
var hop = new MessageHop {
  ServiceInstance = serviceInstance,
  Scope = ScopeDelta.FromPerspectiveScope(new PerspectiveScope {
    TenantId = "tenant-123",
    UserId = "user-456"
  })
};

// MessageHopSecurityExtractor merges hop scope deltas automatically
```

## Custom Extractors {#custom-extractors}

Create custom extractors for different security sources:

```csharp{title="Custom Extractors" description="Create custom extractors for different security sources:" category="Best-Practices" difficulty="ADVANCED" tags=["Fundamentals", "Security", "Custom", "Extractors"] unverified="illustrative custom extractor — JwtPayloadExtractor is user code, not a shipped type"}
public class JwtPayloadExtractor : ISecurityContextExtractor {
  public int Priority => 50;  // Runs before MessageHopSecurityExtractor

  public ValueTask<SecurityExtraction?> ExtractAsync(
    IMessageEnvelope envelope,
    MessageSecurityOptions options,
    CancellationToken cancellationToken = default) {

    // Check if payload contains JWT token
    if (envelope.Payload is not IAppMessage appMessage ||
        string.IsNullOrEmpty(appMessage.Token)) {
      return ValueTask.FromResult<SecurityExtraction?>(null);
    }

    // This extractor owns its credential check; the framework validates nothing
    // here, and options.ValidateCredentials is reserved for signed scope.
    var claims = DecodeAndValidateJwt(appMessage.Token);

    return ValueTask.FromResult<SecurityExtraction?>(new SecurityExtraction {
      Scope = new PerspectiveScope {
        TenantId = claims["tenant_id"],
        UserId = claims["sub"]
      },
      Roles = claims["roles"]?.Split(',').ToHashSet() ?? new HashSet<string>(),
      Permissions = new HashSet<Permission>(),
      SecurityPrincipals = new HashSet<SecurityPrincipalId>(),
      Claims = claims,
      Source = "JwtPayload"
    });
  }
}
```

## Security Context Callbacks {#callbacks}

Callbacks run **after** security context is established but **before** business logic (receptors) execute. This enables custom service initialization at exactly the right time.

### ISecurityContextCallback Interface

```csharp{title="ISecurityContextCallback Interface" description="ISecurityContextCallback Interface" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "ISecurityContextCallback", "Interface"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_WithCallbacks_CallsAllCallbacksAfterContextEstablishedAsync"]}
public interface ISecurityContextCallback {
  ValueTask OnContextEstablishedAsync(
    IScopeContext context,
    IMessageEnvelope envelope,
    IServiceProvider scopedProvider,
    CancellationToken cancellationToken = default);
}
```

### Callback Execution Points

:::new
Callbacks are now invoked at ALL security establishment points (v1.0.0)
:::

Callbacks are invoked at **three key points** in the message processing pipeline:

| Execution Point | Component | When |
|----------------|-----------|------|
| **Message Arrival** | `ServiceBusConsumerWorker` | When message arrives from transport |
| **Lifecycle Processing** | `PerspectiveWorker` | Before each lifecycle stage receptor |
| **Receptor Execution** | `ReceptorInvoker` | Before each receptor invocation |

This ensures your custom services have security context available regardless of **where** the receptor executes.

### Execution Sequence Diagram

```mermaid{caption="Callback execution order — security context is established first, then every ISecurityContextCallback runs before any receptor / business logic." tests=["MessageSecurityContextProviderTests.EstablishContextAsync_WithCallbacks_CallsAllCallbacksAfterContextEstablishedAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_NoContextEstablished_DoesNotCallCallbacksAsync"]}
flowchart TD
    Arrival["HTTP Request or Message Arrival"]
    Establishment["Security Context Establishment<br/>(Extractors run in priority order)"]
    Callback["ISecurityContextCallback.OnContextEstablishedAsync()<br/>← YOUR CALLBACK RUNS HERE<br/><br/>• UserContextManager initialized<br/>• Tenant config loaded<br/>• Custom services populated"]
    Receptor["Receptor / Handler Executes<br/>← BUSINESS LOGIC RUNS HERE<br/><br/>• IMessageContext.TenantId available<br/>• IScopeContextAccessor.Current ready<br/>• UserContextManager ready (if used)"]

    Arrival --> Establishment
    Establishment --> Callback
    Callback --> Receptor
```

**Key insight**: Callbacks complete **before** any receptor code runs, so your services are fully initialized when business logic needs them.

### Example: UserContextManager Integration

```csharp{title="Example: UserContextManager Integration" description="Example: UserContextManager Integration" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Example:", "UserContextManager"] unverified="illustrative custom callback — UserContextManager is user code, not a shipped type"}
public class UserContextManagerCallback : ISecurityContextCallback {
  private readonly UserContextManager _userContextManager;

  public UserContextManagerCallback(UserContextManager userContextManager) {
    _userContextManager = userContextManager;
  }

  public ValueTask OnContextEstablishedAsync(
    IScopeContext context,
    IMessageEnvelope envelope,
    IServiceProvider scopedProvider,
    CancellationToken cancellationToken = default) {

    // Populate UserContextManager from Whizbang security context
    if (context?.Scope != null) {
      _userContextManager.SetFromScopeContext(
        tenantId: context.Scope.TenantId,
        userId: context.Scope.UserId
      );
    }

    return ValueTask.CompletedTask;
  }
}

// Register in DI
services.AddScoped<ISecurityContextCallback, UserContextManagerCallback>();
```

### When to Use Callbacks vs Direct Injection

| Scenario | Approach | Why |
|----------|----------|-----|
| Simple TenantId/UserId access | **IMessageContext** | Direct, no setup needed |
| Check roles or permissions | **IScopeContextAccessor** | Full scope access |
| Initialize custom service state | **ISecurityContextCallback** | Runs before receptors |
| Load tenant configuration | **ISecurityContextCallback** | Centralized initialization |
| Legacy service integration | **ISecurityContextCallback** | Bridge to existing patterns |
| Stateless receptor | **IMessageContext** | Simplest approach |

### Multiple Callbacks

You can register multiple callbacks. They execute in registration order:

```csharp{title="Multiple Callbacks" description="You can register multiple callbacks." category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Multiple", "Callbacks"] tests=["MessageSecurityServiceCollectionExtensionsTests.AddSecurityContextCallback_MultipleCallbacks_AllRegisteredAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_WithCallbacks_CallsAllCallbacksAfterContextEstablishedAsync"]}
// Multiple callbacks for different concerns
services.AddScoped<ISecurityContextCallback, UserContextManagerCallback>();
services.AddScoped<ISecurityContextCallback, TenantConfigurationCallback>();
services.AddScoped<ISecurityContextCallback, AuditLogCallback>();
```

### Callback Registration

```csharp{title="Callback Registration" description="Callback Registration" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Callback", "Registration"] tests=["MessageSecurityServiceCollectionExtensionsTests.AddSecurityContextCallback_RegistersCallbackAsync"]}
// Option 1: Extension method (recommended)
services.AddSecurityContextCallback<UserContextManagerCallback>();

// Option 2: Direct registration
services.AddScoped<ISecurityContextCallback, UserContextManagerCallback>();
```

## Security Context in Event Cascades {#security-context-in-event-cascades}

When events are cascaded from receptor return values (auto-cascade), security context automatically propagates from the source envelope to the new DI scope created for receptor execution. This ensures downstream receptors have access to the original user and tenant context.

### Cascade Flow Diagram

```mermaid{caption="Security context flow through an auto-cascade — a new DI scope re-establishes context from the source envelope so cascaded receptors see the original user and tenant." tests=["SecurityContextHelperTests.EstablishFullContextAsync_SetsBothContextsAsync", "SecurityContextHelperTests.EstablishMessageContextForCascade_WithScopeContext_PropagatesUserIdAsync", "SecurityContextHelperTests.EstablishMessageContextForCascade_WithScopeContext_PropagatesTenantIdAsync"]}
flowchart TD
    Request["HTTP Request<br/>(UserId: user@test.com, TenantId: tenant-123)"]
    Handler["Command Handler<br/>(security context established by message security system)<br/>(IMessageContext available: UserId, TenantId)"]
    Returns["Returns Event (OrderCreated)"]
    Cascade["Auto-Cascade via GetUntypedReceptorPublisher"]
    Scope["Creates new DI scope"]
    Establish["SecurityContextHelper.EstablishFullContextAsync(sourceEnvelope, scope.ServiceProvider)<br/>• Extracts security from envelope hops<br/>• Sets IScopeContextAccessor.Current<br/>• Invokes ISecurityContextCallback[] (UserContextManager, etc.)"]
    Resolve["Resolves receptors from new scope"]
    Execute["Event Receptors execute<br/>(IMessageContext available: UserId = user@test.com, TenantId = tenant-123)"]
    Populated["UserContextManager.TenantContext is populated"]

    Request --> Handler
    Handler --> Returns
    Returns --> Cascade
    Cascade --> Scope
    Scope --> Establish
    Establish --> Resolve
    Resolve --> Execute
    Execute --> Populated
```

### How It Works

The generated `GetUntypedReceptorPublisher` method (created by source generators) ensures security context flows through cascades:

```csharp{title="How It Works" description="The generated GetUntypedReceptorPublisher method (created by source generators) ensures security context flows through" category="Best-Practices" difficulty="ADVANCED" tags=["Fundamentals", "Security", "Works"] tests=["SecurityContextHelperTests.EstablishFullContextAsync_SetsBothContextsAsync", "SecurityContextHelperTests.EstablishFullContextAsync_TypedMessage_WithScopeDelta_EstablishesContextAsync"]}
// Generated by Whizbang.Generators
protected override Func<object, IMessageEnvelope?, CancellationToken, Task>?
    GetUntypedReceptorPublisher(Type eventType) {

    if (eventType == typeof(OrderCreated)) {
        async Task PublishToReceptorsUntyped(
            object evt,
            IMessageEnvelope? sourceEnvelope,
            CancellationToken cancellationToken) {

            // Step 1: Create isolated DI scope for cascade execution
            var scope = _scopeFactory.CreateScope();
            try {
                // Step 2: Establish security context from source envelope
                if (sourceEnvelope is not null) {
                    await SecurityContextHelper.EstablishFullContextAsync(
                        sourceEnvelope,
                        scope.ServiceProvider,
                        cancellationToken);
                }

                // Step 3: Resolve receptors with populated security context
                var receptors = scope.ServiceProvider
                    .GetServices<IReceptor<OrderCreated>>();

                // Step 4: Invoke receptors (IMessageContext.UserId/TenantId available)
                foreach (var receptor in receptors) {
                    await receptor.HandleAsync((OrderCreated)evt, cancellationToken);
                }
            } finally {
                await scope.DisposeAsync();
            }
        }

        return PublishToReceptorsUntyped;
    }
    // ... other event types
}
```

### Example: Context Flow Through Cascade

```csharp{title="Example: Context Flow Through Cascade" description="Example: Context Flow Through Cascade" category="Best-Practices" difficulty="ADVANCED" tags=["Fundamentals", "Security", "Example:", "Context"] tests=["SecurityContextHelperTests.EstablishMessageContextForCascade_WithScopeContext_PropagatesUserIdAsync", "SecurityContextHelperTests.EstablishMessageContextForCascade_WithScopeContext_PropagatesTenantIdAsync"]}
// 1. Command receptor returns event
public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    private readonly IMessageContext _context;

    public CreateOrderReceptor(IMessageContext context) {
        _context = context;
    }

    public ValueTask<OrderCreated> HandleAsync(CreateOrder cmd, CancellationToken ct = default) {
        // ✅ Context available: _context.UserId, _context.TenantId
        var userId = _context.UserId;
        var tenantId = _context.TenantId;

        return ValueTask.FromResult(new OrderCreated(cmd.OrderId));
    }
}

// 2. Event cascades to OrderCreatedReceptor
public class OrderCreatedReceptor : IReceptor<OrderCreated> {
    private readonly IMessageContext _context;
    private readonly UserContextManager _userContext;

    public OrderCreatedReceptor(
        IMessageContext context,
        UserContextManager userContext) {
        _context = context;
        _userContext = userContext;
    }

    public ValueTask HandleAsync(OrderCreated evt, CancellationToken ct = default) {
        // ✅ Security context AUTOMATICALLY propagated!
        //    _context.UserId = same as command handler
        //    _context.TenantId = same as command handler
        //    _userContext.TenantContext is populated

        var userId = _context.UserId;  // ✅ Available
        var tenantId = _context.TenantId;  // ✅ Available

        return ValueTask.CompletedTask;
    }
}
```

### Nested Dispatch Context Inheritance

Security context flows through nested dispatches from cascaded receptors:

```csharp{title="Nested Dispatch Context Inheritance" description="Security context flows through nested dispatches from cascaded receptors:" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Nested", "Dispatch"] unverified="consumer receptor illustration — OrderCreatedReceptor is user code, not a shipped Whizbang API"}
public class OrderCreatedReceptor : IReceptor<OrderCreated> {
    private readonly IDispatcher _dispatcher;
    private readonly IMessageContext _context;

    public OrderCreatedReceptor(
        IDispatcher dispatcher,
        IMessageContext context) {
        _dispatcher = dispatcher;
        _context = context;
    }

    public async ValueTask HandleAsync(OrderCreated evt, CancellationToken ct = default) {
        // ✅ This receptor has security context from cascade
        var userId = _context.UserId;
        var tenantId = _context.TenantId;

        // Dispatch nested command - inherits security context
        await _dispatcher.SendAsync(new SendOrderConfirmation(evt.OrderId));

        // ✅ SendOrderConfirmation receptor will ALSO have security context!
    }
}
```

### Null Envelope Scenarios

Some cascade paths don't have a source envelope:

| Scenario | Source Envelope | Context Available? |
|----------|----------------|-------------------|
| HTTP → Command → Event Cascade | ✅ Yes | ✅ Yes |
| Timer/Scheduler → Command | ❌ No | ❌ No (system context) |
| RPC `LocalInvokeAsync` cascade | ❌ No | ❌ No |
| Manual `CascadeMessageAsync(msg, sourceEnvelope: null)` | ❌ No | ❌ No |

**For system-initiated operations**, use explicit security context API:

```csharp{title="Null Envelope Scenarios" description="For system-initiated operations, use explicit security context API:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Null", "Envelope"] tests=["DispatcherSecurityBuilderTests.AsSystem_SendAsync_SetsContextTypeToSystemAsync", "SystemDispatcherBuilderTests.AsSystem_KeepTenant_PreservesAmbientTenantIdAsync"]}
// Timer/scheduler scenario - establish system context explicitly
// (a tenant strategy is required before dispatching)
await _dispatcher.AsSystem().KeepTenant().SendAsync(new ScheduledCleanupCommand());
```

### Key Points

- **Automatic propagation**: Security context flows through cascades without manual intervention
- **New scope per cascade**: Each cascade creates an isolated DI scope with fresh context establishment
- **Callback invocation**: `ISecurityContextCallback[]` (UserContextManager, audit, etc.) execute in new scope
- **AOT compatible**: Zero reflection, compile-time type-switch dispatch via source generators
- **Transitive flow**: Nested dispatches from cascaded receptors inherit security context

:::new
**New**: Security context now automatically propagates through all cascade paths, enabling cascaded receptors to access user and tenant context from the original request.
:::

## Message Context Accessor {#message-context-accessor}

The `IMessageContext` interface provides direct access to security information from the current message being processed. This is a simpler alternative to `IScopeContextAccessor` when you only need basic TenantId/UserId access.

```csharp{title="Message Context Accessor" description="The IMessageContext interface provides direct access to security information from the current message being processed." category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Message", "Context"] tests=["MessageSecurityServiceCollectionExtensionsTests.IMessageContext_ReadsUserIdFromScopeContextAccessorAsync", "MessageSecurityServiceCollectionExtensionsTests.IMessageContext_ReadsFromMessageContextAccessorAsync"]}
public interface IMessageContext {
  MessageId MessageId { get; }
  CorrelationId CorrelationId { get; }
  MessageId CausationId { get; }
  DateTimeOffset Timestamp { get; }
  string? UserId { get; }
  string? TenantId { get; }
  IReadOnlyDictionary<string, object> Metadata { get; }
  // Plus: IScopeContext? ScopeContext, ICallerInfo? CallerInfo
}

// Usage in a receptor
public class OrderReceptor : IReceptor<CreateOrder> {
  private readonly IMessageContext _messageContext;

  public OrderReceptor(IMessageContext messageContext) {
    _messageContext = messageContext;
  }

  public async ValueTask HandleAsync(CreateOrder message, CancellationToken ct = default) {
    var tenantId = _messageContext.TenantId;
    var userId = _messageContext.UserId;
    // Process message with security context
  }
}
```

## Default Provider {#default-provider}

The `DefaultMessageSecurityContextProvider` is the built-in implementation of `IMessageSecurityContextProvider`. It orchestrates the extraction process:

1. **Resolves extractors** from DI (all `ISecurityContextExtractor` registrations)
2. **Sorts by priority** (lower numbers first)
3. **Iterates extractors** until one returns a non-null `SecurityExtraction`
4. **Wraps result** in `ImmutableScopeContext`
5. **Sets accessor** (`IScopeContextAccessor.Current = context`)
6. **Invokes callbacks** (all `ISecurityContextCallback` registrations)

**Registration**:

```csharp{title="Default Provider" description="Registration:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Default", "Provider"] tests=["MessageSecurityServiceCollectionExtensionsTests.AddWhizbangMessageSecurity_RegistersProviderAsync"]}
// Automatically registered by AddWhizbangMessageSecurity
services.AddWhizbangMessageSecurity();

// Or manually
services.AddSingleton<IMessageSecurityContextProvider, DefaultMessageSecurityContextProvider>();
```

## Transport Metadata {#transport-metadata}

<a id="service-bus-metadata"></a>

For extracting security from transport-level headers (e.g., Azure Service Bus application properties), Whizbang ships the metadata types — `ITransportMetadata` and `ServiceBusTransportMetadata` (with `GetProperty<T>` / `TryGetProperty<T>`) in `Whizbang.Core.Transports`.

:::updated
Shipped behavior: `IMessageEnvelope` does **not** expose transport metadata (there is no `ITransportMetadataAware` interface or `TransportMetadata` envelope property at this release). A transport-metadata extractor is therefore a **custom pattern**: your transport adapter must hand the received metadata to the extractor itself — for example via a scoped accessor it populates when the message is received.
:::

```csharp{title="Transport Metadata" description="Custom extractor reading Service Bus application properties via a scoped accessor your transport adapter populates." category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Transport", "Metadata"] unverified="custom extractor pattern — the ServiceBusTransportMetadata.GetProperty it uses is verified in TransportMetadataTests"}
// Your transport adapter populates this scoped accessor when receiving the message.
public class TransportMetadataAccessor {
  public ITransportMetadata? Current { get; set; }
}

public class ServiceBusMetadataExtractor(TransportMetadataAccessor metadataAccessor)
    : ISecurityContextExtractor {
  public int Priority => 300;

  public ValueTask<SecurityExtraction?> ExtractAsync(
    IMessageEnvelope envelope,
    MessageSecurityOptions options,
    CancellationToken cancellationToken = default) {

    if (metadataAccessor.Current is not ServiceBusTransportMetadata metadata) {
      return ValueTask.FromResult<SecurityExtraction?>(null);
    }

    // Extract from Service Bus application properties
    var tenantId = metadata.GetProperty<string>("X-Tenant-Id");
    var userId = metadata.GetProperty<string>("X-User-Id");

    if (string.IsNullOrEmpty(tenantId) && string.IsNullOrEmpty(userId)) {
      return ValueTask.FromResult<SecurityExtraction?>(null);
    }

    return ValueTask.FromResult<SecurityExtraction?>(new SecurityExtraction {
      Scope = new PerspectiveScope {
        TenantId = tenantId,
        UserId = userId
      },
      Roles = new HashSet<string>(),
      Permissions = new HashSet<Permission>(),
      SecurityPrincipals = new HashSet<SecurityPrincipalId>(),
      Claims = new Dictionary<string, string>(),
      Source = "ServiceBusMetadata"
    });
  }
}
```

## Exceptions {#exceptions}

The message security system defines specific exceptions for security failures:

### SecurityContextRequiredException

Thrown when a message requires security context but none could be established:

```csharp{title="SecurityContextRequiredException" description="Thrown when a message requires security context but none could be established:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "SecurityContextRequiredException"] tests=["SecurityContextRequiredExceptionTests.TypeConstructor_SetsMessageWithTypeNameAsync", "SecurityContextRequiredExceptionTests.DefaultConstructor_SetsDefaultMessageAsync"]}
public sealed class SecurityContextRequiredException : Exception {
  public Type? MessageType { get; }

  // (Constructors set MessageType and build a descriptive message.)
}
```

It is thrown in three places, each with a different outcome:

| Where | When | What happens |
|---|---|---|
| A receiver establishing a message's context | The policy requires a context and no extractor finds one | The inbox row is dead-lettered at once as `SecurityContextRequired` (35) and held for review ([the receiver holds it](#missing-context-dead-letter)) |
| `SendAsync` / `SendManyAsync` | A send handled nowhere here, with no caller context, under a policy that requires one | Thrown to the caller before anything is written ([remote sends](#remote-sends)) |
| A local dispatch | `RequireContextForLocalDispatch` is true and the caller has no context | Thrown to the caller before any handler runs ([local dispatch](#local-dispatch)) |

See the [error reference](../../operations/diagnostics/error-reference#remote-send-without-context).

### Handling Security Exceptions

```csharp{title="Handling Security Exceptions" description="Handling Security Exceptions" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "C#", "Handling", "Exceptions"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_EventWithoutSecurityContext_ThrowsSecurityContextRequiredExceptionAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_NoExtractors_AllowAnonymousFalse_ThrowsSecurityContextRequiredExceptionAsync"]}
try {
  await provider.EstablishContextAsync(envelope, scopedProvider, ct);
} catch (SecurityContextRequiredException ex) {
  logger.LogWarning(
    "Security context required for {MessageType} but none established",
    ex.MessageType?.Name);
  // Message will be dead-lettered or rejected
  throw;
}
```

## Envelope Reconstruction {#envelope-reconstruction}

When messages are reconstructed from transport (deserialization), the security context must be re-established. The `IMessageEnvelope` provides access to:

- **Hops**: Message hop chain carrying scope deltas (`MessageHop.Scope`)
- **Payload**: The actual message (may contain security tokens)

**Example**:

```csharp{title="Envelope Reconstruction" description="Envelope Reconstruction" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Envelope", "Reconstruction"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_EventWithSystemSecurityContext_SucceedsAsync"]}
// Envelope reconstruction preserves security information
var envelope = new MessageEnvelope<MyMessage> {
  MessageId = messageId,
  Payload = deserializedMessage,
  Hops = deserializedHops  // Contains ScopeDelta on each hop
};

// Extractors can read from these sources
await provider.EstablishContextAsync(envelope, scopedProvider, ct);
```

## Cross-Tenant Operations {#cross-tenant-operations}

By default, security context is tenant-scoped. For cross-tenant operations (admin, reporting), use explicit security context:

```csharp{title="Cross-Tenant Operations" description="By default, security context is tenant-scoped." category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Cross-Tenant", "Operations"] tests=["DispatcherSecurityBuilderTests.WithTenant_SetsTenantIdOnContextAsync", "ImmutableScopeContextTests.Constructor_WithValidExtraction_CreatesContextAsync"]}
// Admin cross-tenant query — target the tenant explicitly
await dispatcher.AsSystem().ForTenant("other-tenant").SendAsync(new GenerateTenantReport());
// Or system-wide: dispatcher.AsSystem().ForAllTenants()...
// Audit: ContextType=System, EffectivePrincipal="SYSTEM"

// Or with specific tenant context
var extraction = new SecurityExtraction {
  Scope = new PerspectiveScope { TenantId = "other-tenant" },
  // ... permissions for cross-tenant access
};
var context = new ImmutableScopeContext(extraction, shouldPropagate: true);
scopeAccessor.Current = context;
```

## Security Failure Handling {#failure-handling}

When `AllowAnonymous` is `false` (default) and no extractor can establish context:

```csharp{title="Security Failure Handling" description="When AllowAnonymous is false (default) and no extractor can establish context:" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "C#", "Failure", "Handling"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_NoExtractors_AllowAnonymousFalse_ThrowsSecurityContextRequiredExceptionAsync", "MessageSecurityContextProviderTests.EstablishContextAsync_EventWithoutSecurityContext_ThrowsSecurityContextRequiredExceptionAsync"]}
// SecurityContextRequiredException is thrown
try {
  await provider.EstablishContextAsync(envelope, scopedProvider, ct);
} catch (SecurityContextRequiredException ex) {
  // ex.MessageType contains the message type that required security
  logger.LogWarning(
    "Security context required for {MessageType} but none established",
    ex.MessageType?.Name);

  // Message will be dead-lettered or rejected
  throw;
}
```

## Audit Events {#audit-events}

When `EnableAuditLogging` is `true`, a `ScopeContextEstablished` system event is emitted:

```csharp{title="Audit Events" description="When EnableAuditLogging is true, a ScopeContextEstablished system event is emitted:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Audit", "Events"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_EnableAuditLoggingTrue_EmitsAuditEventAsync"]}
public sealed record ScopeContextEstablished : ISystemEvent {
  public Guid Id { get; init; } = TrackedGuid.New();
  public required PerspectiveScope Scope { get; init; }
  public required IReadOnlySet<string> Roles { get; init; }
  public required IReadOnlySet<Permission> Permissions { get; init; }
  public required string Source { get; init; }  // "MessageHop", "JwtPayload", etc.
  public required DateTimeOffset Timestamp { get; init; }
}
```

## ImmutableScopeContext {#immutable-scope-context}

The established security context is wrapped in `ImmutableScopeContext`, which provides:

- **Immutability**: Cannot be modified after establishment
- **Source tracking**: Which extractor created it
- **Timestamp**: When it was established
- **Propagation flag**: Whether to include in outgoing messages
- **Propagated claim types**: Which claims may cross a hop on outgoing messages (`PropagatedClaimTypes`, see [Hop Scope](#hop-scope-claims))

```csharp{title="ImmutableScopeContext" description="- Immutability: Cannot be modified after establishment - Source tracking: Which extractor created it - Timestamp: When" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "ImmutableScopeContext", "Immutable-scope-context"] tests=["MessageSecurityContextProviderTests.EstablishContextAsync_ReturnsImmutableScopeContextAsync", "ImmutableScopeContextTests.Constructor_WithValidExtraction_CreatesContextAsync"]}
var context = await provider.EstablishContextAsync(envelope, scopedProvider, ct);

if (context is ImmutableScopeContext immutable) {
  Console.WriteLine($"Source: {immutable.Source}");
  Console.WriteLine($"Established: {immutable.EstablishedAt}");
  Console.WriteLine($"Propagate: {immutable.ShouldPropagate}");
}
```

## Automatic Security Propagation {#propagation}

When `MessageSecurityOptions.PropagateToOutgoingMessages` is `true` (the default), the Dispatcher automatically attaches security context from the ambient scope to all outgoing message hops:

1. **Dispatcher checks** `IScopeContextAccessor.Current` for an established security context
2. **If** `ImmutableScopeContext.ShouldPropagate` is `true`, builds the hop scope: the whole scope, its extensions included, and the claims the application listed for propagation
3. **Populates** `MessageHop.Scope` on all outgoing envelopes
4. **Downstream services** extract via `MessageHopSecurityExtractor` (which merges the hop deltas)

What the hop scope carries, and which claims may cross, is described in [Hop Scope](#hop-scope).

This enables seamless security context flow across service boundaries without manual propagation.

### Default Registration

`AddWhizbangDispatcher()` automatically registers `IScopeContextAccessor` by default, enabling security propagation without additional configuration:

```csharp{title="Default Registration" description="AddWhizbangDispatcher() automatically registers IScopeContextAccessor by default, enabling security propagation without" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Default", "Registration"] unverified="AddWhizbangDispatcher DI registration — dispatcher-package wiring, not covered by message-security tests"}
// IScopeContextAccessor is registered automatically
services.AddWhizbangDispatcher();

// You can override with your own implementation if needed
services.AddSingleton<IScopeContextAccessor, CustomScopeContextAccessor>();
services.AddWhizbangDispatcher(); // Uses your implementation (TryAddSingleton)
```

To disable security propagation, set `ShouldPropagate = false` when creating `ImmutableScopeContext`.

### How It Works

```csharp{title="How the dispatcher stamps the hop scope" description="Every dispatch path builds the outgoing hop scope through HopScope: the message context first, then the ambient scope context." category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Hop-scope", "Propagation"] tests=["DispatcherSecurityBuilderTests.AsSystem_PropagatesContextToOutgoingHopsAsync", "HopScopeDispatchParityTests.EveryPath_CarriesExtensionsAndOnlyListedClaimsAsync"]}
// When a message is sent, the Dispatcher:
// 1. Reads the explicit message context, then IScopeContextAccessor.Current
// 2. If the ImmutableScopeContext has ShouldPropagate=true, builds the hop scope
// 3. Attaches it to the outgoing MessageHop.Scope

var hop = new MessageHop {
  Type = HopType.Current,
  ServiceInstance = serviceInstance,
  // The whole scope (extensions included) and the listed claims, or null with no tenant and no user
  Scope = HopScope.FromMessageContext(context) ?? HopScope.FromAmbient()
};
```

### Controlling Propagation

Propagation can be controlled at multiple levels:

```csharp{title="Controlling Propagation" description="Propagation can be controlled at multiple levels:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Controlling", "Propagation"] tests=["MessageSecurityOptionsTests.PropagateToOutgoingMessages_Default_IsTrueAsync", "ImmutableScopeContextTests.Constructor_WithValidExtraction_CreatesContextAsync", "ImmutableScopeContextTests.Constructor_ShouldPropagateFalse_SetsPropertyAsync"]}
// 1. Globally via MessageSecurityOptions (default: true)
services.AddWhizbangMessageSecurity(options => {
  options.PropagateToOutgoingMessages = true;  // default
});

// 2. Per-context via ImmutableScopeContext
var extraction = new SecurityExtraction { /* ... */ };

// Propagation enabled - security flows to downstream services
var propagate = new ImmutableScopeContext(extraction, shouldPropagate: true);

// Propagation disabled - security stays local
var local = new ImmutableScopeContext(extraction, shouldPropagate: false);
```

### End-to-End Flow

```mermaid{caption="End-to-end propagation — Service A's dispatcher attaches security to the outgoing hop; Service B's consumer re-extracts it via MessageHopSecurityExtractor into IScopeContextAccessor." tests=["DispatcherSecurityBuilderTests.AsSystem_PropagatesContextToOutgoingHopsAsync", "MessageHopSecurityExtractorTests.ExtractAsync_WithSecurityContextInHop_ReturnsExtractionAsync"]}
flowchart LR
    subgraph ServiceA["Service A (HTTP Request)"]
        direction TB
        Middleware["WhizbangScopeMiddleware<br/>establishes IScopeContext"]
        Logic["Business logic calls<br/>dispatcher.SendAsync()"]
        Hop["MessageHop.Scope (ScopeDelta)<br/>carries the scope, its extensions<br/>and the listed claims"]
        Middleware --> Logic
        Logic -->|"Dispatcher attaches security"| Hop
    end

    subgraph ServiceB["Service B (Message Consumer)"]
        direction TB
        Consumer["ServiceBusConsumerWorker"]
        Extractor["MessageHopSecurityExtractor<br/>merges hop scope deltas"]
        Accessor["IScopeContextAccessor<br/>.Current = context"]
        Consumer --> Extractor
        Extractor --> Accessor
    end

    Hop -->|"Message"| Consumer
```

## Hop Scope {#hop-scope}

{verified: HopScopeTests.FromAmbient_CarriesTheWholeScopeNotJustTenantAndUserAsync, HopScopeDispatchParityTests.EveryPath_CarriesExtensionsAndOnlyListedClaimsAsync, HopScopeTwoHopWireTests.ExtensionAndListedClaim_ReachAReceptorTwoHopsAway_AndTheEventItEmitsAsync}

The hop scope is the security scope a message carries on its `MessageHop.Scope`. It is what a receiving service restores into its `IScopeContext`, so it decides what a receptor in another service, and every event that receptor emits, can see about the request that started the chain.

```mermaid{caption="Hop scope across three services: the edge maps a claim to an extension and lists one claim; the scope and the listed claim cross each hop, the unlisted claim never leaves the first service." tests=["ScopeHopPropagationTests.ExtensionMappedAtTheEdge_ReachesAReceptorTwoHopsAway_AndTheEventItEmitsAsync", "HopScopeTwoHopWireTests.ExtensionAndListedClaim_ReachAReceptorTwoHopsAway_AndTheEventItEmitsAsync"]}
flowchart LR
    subgraph A["Service A (HTTP edge)"]
        Claims["Claims: tenant, user,<br/>acting_admin, department, email"]
        Scope["IScopeContext<br/>extension acting-admin<br/>PropagatedClaimTypes: department"]
        Claims --> Scope
    end
    subgraph B["Service B"]
        RB["Receptor sees extension<br/>and the department claim"]
    end
    subgraph C["Service C"]
        RC["Receptor sees the same<br/>and its events carry them"]
    end
    Scope -->|"hop: scope + extensions + department"| RB
    RB -->|"event hop: same scope and claim"| RC
```

### What crosses a hop {#hop-scope-contents}

{verified: HopScopeDispatchParityTests.EveryPath_CarriesExtensionsAndOnlyListedClaimsAsync, HopScopeSourceGuardTests.HopScope_IsSerializedOnlyByTheHelperAsync}

**The whole scope crosses every hop.** The hop carries the complete `PerspectiveScope` of the context the message is dispatched under:

| Part of the scope | Crosses a hop | Read downstream from |
|-------------------|---------------|----------------------|
| Tenant and user ids | Always | `IScopeContext.Scope.TenantId`, `.UserId` |
| Customer and organization ids | Always | `IScopeContext.Scope.CustomerId`, `.OrganizationId` |
| Allowed principals | Always | `IScopeContext.Scope.AllowedPrincipals` |
| Scope extensions (including ones mapped from claims with `ExtensionClaimMappings`) | Always | `IScopeContext.Scope.Extensions`, `IScopeContext.Scope.GetValue(key)` |
| System and declared-unscoped [markers](#scope-markers) | Always | `IScopeContext.Scope` |
| Claims | **Only types listed in `PropagatedClaimTypes`** | `IScopeContext.Claims` |

This holds on every dispatch path: send (generic, untyped and with an explicit message context), send many, publish, publish many, scheduled and deferred messages, publishing from inside a receptor, local invokes and their cascades, the outbox, both transport bridges and the event-store decorator. Every one of them builds its hop scope through one helper, `HopScope`, and a source guard test fails when a new path builds one its own way. Roles, permissions, security principals and the actual and effective principals are not part of the hop scope.

### Claims cross only when listed {#hop-scope-claims}

A claim can be an access token, an email address or another personal value, so no claim crosses a hop by default. A claim crosses only when the application lists its claim type in `WhizbangScopeOptions.PropagatedClaimTypes` (configuration key `Whizbang:Scope:PropagatedClaimTypes:*`, matched by ordinal comparison, empty by default):

```csharp{title="List a claim type for propagation" description="Opts the department claim in, so its value crosses each hop on the scope of the messages a request dispatches; every other claim stays in the process." category="Configuration" difficulty="INTERMEDIATE" tags=["Security", "Scope", "Claims", "Propagation"] tests=["WhizbangScopeMiddlewareTests.InvokeAsync_PropagatedClaimTypes_AreListedOnTheScopeContextAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_NoPropagatedClaimTypes_ListsNoneAsync", "HopScopeTests.FromAmbient_AListedClaimCrossesAndAnUnlistedOneDoesNotAsync"]}
builder.Services.AddWhizbangScope(options => {
    // Only this claim's value leaves the process on outgoing messages
    options.PropagatedClaimTypes.Add("department");
});
```

:::warning
**Never list an access token, a refresh token or a claim that holds personal data.** The value of every listed claim is written into message metadata on each hop, and so into the stored outbox, inbox and event rows and onto the transport. List only the claims a downstream service needs to make a decision.
:::

The HTTP scope middleware copies the list onto the scope context it establishes (`SecurityExtraction.PropagatedClaimTypes`, exposed as `ImmutableScopeContext.PropagatedClaimTypes`). The request itself still sees every claim; the list governs only what outgoing messages carry. A scope context that is not an `ImmutableScopeContext` sends no claims.

### Receivers pass on what they received {#hop-scope-receivers}

{verified: HopScopeTests.MessageHopSecurityExtractor_ListsEveryClaimItRestoresAsync, HopScopeTests.PromoteToPropagating_HopScope_ListsEveryClaimItCarriesAsync, HopScopeTests.PromoteToPropagating_ImmutableSource_KeepsItsListAsync, HopScopeTwoHopWireTests.ExtensionAndListedClaim_ReachAReceptorTwoHopsAway_AndTheEventItEmitsAsync}

A receiving service restores the hop scope into its `IScopeContext`: the scope, with its extensions, into `IScopeContext.Scope`, and the claims into `IScopeContext.Claims`. Every claim restored from a hop was listed where the chain started, so the receiving service lists all of them for propagation in turn, and they keep travelling to the messages and events it dispatches. Promoting a context the edge established to a propagating one keeps the edge's list and never widens it.

### Extensions and claims stay with their identity {#hop-scope-same-identity}

{verified: HopScopeTests.FromMessageContext_OwnScopeContextOfTheSameIdentity_CarriesExtensionsAndListedClaimsAsync, HopScopeTests.FromMessageContext_AnotherIdentity_CarriesItsIdsWithoutTheAmbientExtensionsAsync, HopScopeTests.FromMessageContext_NonPropagatingScopeContext_CarriesItsIdsOnlyAsync}

When a message is dispatched with an explicit message context that names a tenant or a user, those ids are authoritative. The context borrows extensions and claims from a scope (its own scope context, or the ambient one when it has none) **only when that scope names the same tenant and the same user**. A message dispatched for another identity carries that identity's ids and nothing from the current request, so one user's extensions and claims are never stamped onto a message sent on behalf of someone else.

A scope context created with `ShouldPropagate = false` lends only the ids: the message carries the tenant and user of its message context, and no extensions or claims.

### No tenant and no user, no hop scope {#hop-scope-no-authority}

{verified: HopScopeTests.FromAmbient_ScopeWithNoTenantOrUser_ReturnsNullAsync, HopScopeTests.FromMessageContext_NoIds_ReturnsNullAsync}

A scope that names neither a tenant nor a user still produces no hop scope, exactly as before. Traffic that carries no authority stays indistinguishable from traffic with no scope, so the [system and declared-unscoped markers](#scope-markers) still decide for it.

### Stored events read back with their whole scope {#hop-scope-stored-read-back}

{verified: DapperStoredScopeReadBackTests.ReadAsync_HoplessRow_RestoresTheWholeStoredScopeAsync, DapperStoredScopeReadBackTests.ReadPolymorphicAsync_HoplessRow_RestoresTheWholeStoredScopeAsync, DapperStoredScopeReadBackTests.GetEventsBetweenPolymorphicAsync_HoplessRow_RestoresTheWholeStoredScopeAsync, EFCoreStoredScopeReadBackTests.GetOrphanedLifecycleEventsAsync_HoplessRow_RestoresTheWholeStoredScopeAsync, StoredScopeTests.RestoreInto_NoHops_SynthesizesOneCarryingTheWholeScopeAsync, StoredScopeTests.RestoreInto_AScopedFirstHop_IsLeftAsRecordedAsync, HopScopeSourceGuardTests.IdOnlyHopScopes_AreOnlyTheListedReadBacksAsync}

:::updated
A stored event read back without recorded hops now keeps its whole stored scope on every driver path. Before
this release, four read-back paths rebuilt only part of it: the Dapper typed read kept the tenant and user ids,
the Dapper polymorphic and checkpoint-range reads kept the four ids, and reconciliation on the EF Core driver kept
the tenant and user ids. Allowed principals, scope extensions and the system and declared-unscoped markers were
dropped, so a receptor or perspective that read them after a replay, rebuild, redelivery or reconciliation saw
less than the original dispatch did.
:::

An event row stores its scope in its own column. Most rows also keep the envelope's hops, and the first hop
carries the scope it was dispatched with. When a row kept no hops, or its first hop recorded no scope, the
driver rebuilds that hop from the stored scope column. Every path that does this reads the column through one
reader, `StoredScope`, so each restores the same fields:

| Read-back path | Driver |
|----------------|--------|
| Typed read of a stream (through the event envelope adapter) | Dapper |
| Polymorphic read of a stream | Dapper |
| Checkpoint-range read (also used by the SQLite store) | Dapper |
| Reconciliation, re-reading a stored row to re-run lifecycle stages | EF Core |
| Event store reads | EF Core (already restored the whole scope) |

What is restored, and what is not:

- **Restored:** the tenant, user, customer and organization ids, allowed principals, scope extensions, and the
  [system and declared-unscoped markers](#scope-markers). Both stored formats are read: the current short-key
  format and the older `tenant_id` / `user_id` format.
- **A first hop that recorded its own scope keeps it.** The stored column fills in a missing scope; it never
  replaces one the hop already carries.
- **A row stored without a scope stays unscoped.** No empty hop is added for it.
- **Claims are not restored**, on any path. Propagated claims cross on the hop, not in the stored scope
  column, so a row without hops has none to give back. This is unchanged.

The [source guard](#hop-scope-contents) that keeps every dispatch path on the one `HopScope` helper also
allows no read-back path to build a tenant-and-user-only hop scope.

## Explicit Security Context API {#explicit-context}

For system-triggered operations (timers, schedulers) or impersonation scenarios, use the explicit security context API. Both `AsSystem()` and `RunAs()` require an **explicit tenant strategy** — `ForTenant(id)`, `ForAllTenants()`, or `KeepTenant()` — before any dispatch method is available (see [Scope Propagation](scope-propagation.md)):

### AsSystem() - System Operations {#as-system}

Use `AsSystem()` when dispatching messages from system contexts where no user identity exists, or when a user-initiated action should run with system privileges:

```csharp{title="AsSystem() - System Operations" description="Use AsSystem() when dispatching messages from system contexts where no user identity exists, or when a user-initiated" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "AsSystem", "System"] tests=["DispatcherSecurityBuilderTests.AsSystem_SendAsync_SetsEffectivePrincipalToSystemAsync", "DispatcherSecurityBuilderTests.AsSystem_WithNoCurrentUser_ActualPrincipalIsNullAsync", "DispatcherSecurityBuilderTests.AsSystem_WithCurrentUser_PreservesActualPrincipalAsync", "DispatcherSecurityBuilderTests.AsSystem_SendAsync_SetsContextTypeToSystemAsync", "SystemDispatcherBuilderTests.AsSystem_KeepTenant_PreservesAmbientTenantIdAsync"]}
// Timer/scheduler with no user context
await dispatcher.AsSystem().KeepTenant().SendAsync(new ReseedSystemEvent());
// Audit: ContextType=System, ActualPrincipal=null, EffectivePrincipal="SYSTEM"

// Admin triggering system operation (preserves who triggered it)
await dispatcher.AsSystem().KeepTenant().SendAsync(new ReseedSystemEvent());
// Audit: ContextType=System, ActualPrincipal="admin@example.com", EffectivePrincipal="SYSTEM"
```

Key behaviors:
- `EffectivePrincipal` is always set to `"SYSTEM"`
- `ActualPrincipal` captures the current user if one exists (for audit trail)
- `ContextType` is set to `SecurityContextType.System`
- Previous security context is restored after dispatch completes

### RunAs() - Impersonation {#run-as}

Use `RunAs()` when a user needs to perform actions as another identity, with full audit trail:

```csharp{title="RunAs() - Impersonation" description="Use RunAs() when a user needs to perform actions as another identity, with full audit trail:" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "RunAs", "Impersonation"] tests=["DispatcherSecurityBuilderTests.RunAs_SendAsync_SetsEffectivePrincipalAsync", "DispatcherSecurityBuilderTests.RunAs_SendAsync_PreservesActualPrincipalAsync", "DispatcherSecurityBuilderTests.RunAs_SetsContextTypeToImpersonatedAsync", "ImpersonationDispatcherBuilderTests.RunAs_KeepTenant_PreservesAmbientTenantIdAsync"]}
// Support staff impersonating a user (full audit trail)
await dispatcher.RunAs("target-user@example.com").KeepTenant().SendAsync(command);
// Audit: ContextType=Impersonated, ActualPrincipal="support@example.com", EffectivePrincipal="target-user@example.com"
```

Key behaviors:
- `EffectivePrincipal` is set to the specified identity
- `ActualPrincipal` captures who initiated the impersonation
- `ContextType` is set to `SecurityContextType.Impersonated`
- Both identities are captured for security auditing

### Supported Methods

The security builder supports all dispatch methods:

```csharp{title="Supported Methods" description="The security builder supports all dispatch methods (after a tenant strategy is chosen):" category="Best-Practices" difficulty="INTERMEDIATE" tags=["Fundamentals", "Security", "Supported", "Methods"] tests=["DispatcherSecurityBuilderTests.AsSystem_SendAsync_SetsContextTypeToSystemAsync", "DispatcherSecurityBuilderTests.AsSystem_LocalInvokeAsync_SetsContextTypeToSystemAsync", "DispatcherSecurityBuilderTests.AsSystem_PublishAsync_WithNoInitiatingContext_HasSystemContextAsync", "SystemDispatcherBuilderTests.AsSystem_KeepTenant_PreservesAmbientTenantIdAsync"]}
// Send commands
await dispatcher.AsSystem().KeepTenant().SendAsync(command);
await dispatcher.AsSystem().KeepTenant().SendAsync(command, options);
await dispatcher.AsSystem().KeepTenant().SendAsync(command, messageContext);

// Local invoke (in-process)
await dispatcher.AsSystem().KeepTenant().LocalInvokeAsync<TMessage, TResult>(message);
await dispatcher.AsSystem().KeepTenant().LocalInvokeAsync(message);

// Publish events
await dispatcher.AsSystem().KeepTenant().PublishAsync(eventData);
```

### Audit Trail

The explicit security API provides complete audit trail information:

| Scenario | ContextType | ActualPrincipal | EffectivePrincipal |
|----------|-------------|-----------------|-------------------|
| Timer job (no user) | System | null | SYSTEM |
| Admin runs as system | System | admin@example.com | SYSTEM |
| Support impersonates | Impersonated | support@example.com | target-user |
| Normal user | User | user@example.com | user@example.com |

### SecurityContextType Enum

```csharp{title="SecurityContextType Enum" description="SecurityContextType Enum" category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "SecurityContextType", "Enum"] tests=["SecurityContextTypeTests.SecurityContextType_HasFourValuesAsync", "SecurityContextTypeTests.SecurityContextType_User_IsDefaultAsync", "SecurityContextTypeTests.SecurityContextType_System_HasCorrectIntValueAsync", "SecurityContextTypeTests.SecurityContextType_Impersonated_HasCorrectIntValueAsync", "SecurityContextTypeTests.SecurityContextType_ServiceAccount_HasCorrectIntValueAsync"]}
public enum SecurityContextType {
  User,           // Normal user context from HTTP/message
  System,         // System-initiated (no user involved)
  Impersonated,   // User running as different identity
  ServiceAccount  // Service-to-service with service identity
}
```

### Context Propagation

The explicit security context is propagated to outgoing message hops when `ImmutableScopeContext.ShouldPropagate` is `true` (the default for explicit contexts). This ensures downstream services receive the security context:

```csharp{title="Context Propagation" description="The explicit security context is propagated to outgoing message hops when `ImmutableScopeContext." category="Best-Practices" difficulty="BEGINNER" tags=["Fundamentals", "Security", "Context", "Propagation"] tests=["DispatcherSecurityBuilderTests.AsSystem_PropagatesContextToOutgoingHopsAsync", "SystemDispatcherBuilderTests.AsSystem_KeepTenant_PreservesAmbientTenantIdAsync"]}
// This message will carry SYSTEM context to downstream services
await dispatcher.AsSystem().KeepTenant().SendAsync(new MaintenanceCommand());
```

### Design Principles

1. **No implicit fallback to elevated** - Code must explicitly request system or elevated context
2. **Full audit trail** - Both actual and effective identities are always captured
3. **Context restoration** - Previous context is restored after dispatch completes (try/finally)
4. **Authorization not bypassed** - This only sets context, not permissions

## Integration with Existing Security {#integration}

This message security system complements existing security tools:

| Existing Tool | Relationship |
|--------------|--------------|
| **IScopeContext/Accessor** | Provider populates this - single source of truth |
| **WhizbangScopeMiddleware** | HTTP equivalent; this is the message equivalent |
| **MessageHop.Scope (ScopeDelta)** | Default extractor merges these |
| **PerspectiveScope** | Included in IScopeContext.Scope |
| **Scoped Lens Factory** | Reads from IScopeContextAccessor (works automatically) |
| **System Events** | Provider emits `ScopeContextEstablished` for audit |

## AOT Compatibility {#aot}

The message security system is fully AOT-compatible:

- No reflection for extractor/callback discovery
- Explicit generic registration: `AddSecurityExtractor<T>()`
- `[DynamicallyAccessedMembers]` attributes on generic constraints
- All type resolution at compile time

## Related Documentation

- [Security System](./security.md) - Permissions, roles, and scope context
- [Scoping](./scoping.md) - PerspectiveScope and multi-tenancy
- [Scope Propagation](./scope-propagation.md#extensions-and-claims) - Carrying scope extensions and claims to a receptor in another service
- [System Events](../events/system-events.md) - Audit events
- [Transport Consumer](../../messaging/transports/transport-consumer.md) - Message processing workers

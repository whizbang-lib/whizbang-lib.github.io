---
title: "Module 04: Async Messaging & REST API Semantics"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 5
description: >-
  Align HTTP APIs with asynchronous command execution using 202 Accepted status endpoints,
  idempotent writes, RFC 9457 ProblemDetails refusals, and MessageEnvelope tracing hops.
tags: 'course, rest, http, async, 202-accepted, problem-details, envelopes, command-endpoint'
tutorialTrack: Microservices Architecture Course
tutorialStep: 4
totalSteps: 18
prevTutorial: learn/course/module-03-communication-outbox-sagas
prevTitle: "Module 03: Communication Styles, Outbox, Inbox & Sagas"
nextTutorial: learn/course/module-05-service-composition-anti-patterns
nextTitle: "Module 05: Service Composition & Data Join Anti-Patterns"
codeReferences:
  - src/Whizbang.Transports.Mutations/Attributes/CommandEndpointAttribute.cs
  - src/Whizbang.Core/Observability/MessageEnvelope.cs
testReferences:
  - tests/Whizbang.Transports.Mutations.Tests/Unit/CommandEndpointAttributeTests.cs
  - tests/Whizbang.Transports.FastEndpoints.Integration.Tests/RestLens/GeneratedRestLensEndpointTests.cs
  - tests/Whizbang.Core.Tests/AutoPopulate/MessageEnvelopeAutoPopulateExtensionsTests.cs
---

# Module 04: Async Messaging & REST API Semantics

<wb-video id="planned:module-04" track="Microservices Course" duration="~15 min" title="Module 04: Async Messaging & REST API Semantics"></wb-video>

One of the subtlest mistakes when moving to microservices is forcing asynchronous workflows behind `200 OK` synchronous REST illusions or misusing HTTP status codes. HTTP remains the universal external boundary, while messaging drives asynchronous state transitions inside the platform.

> [!CAUTION]
> **Common REST Anti-Patterns Fixed Here**:
> - Returning `200 OK` while background work is still queued in `wh_outbox` hides failures from clients. Use `202 Accepted` with a status poll or push stream.
> - Mutating state inside `GET` endpoints breaks caching, retries, and browser prefetches. Keep `GET` strictly read-only over [`ILensQuery`](../../apis/rest/setup.md).

## Lesson 1: Long-Running Commands and `202 Accepted`

When a command initiates work spanning downstream services or outbox workers:

| HTTP Endpoint Role | Method & Status | Header / Payload Contract | Whizbang Surface |
|---|---|---|---|
| **Synchronous Validation / Fast Write** | `POST` -> `200 OK` or `201 Created` | Immediate typed result or resource URI | [`[CommandEndpoint]`](../../apis/mutations/command-endpoints.md) |
| **Asynchronous Command Intake** | `POST` -> **`202 Accepted`** | `Location: /api/orders/{id}/status` + accepted receipt | `SendAsync` + durable `wh_outbox` |
| **Client Status Read Model** | `GET` -> `200 OK` | Current perspective status (`Pending`, `Confirmed`, `Refused`) | [`RestLens`](../../apis/rest/filtering.md) {verified: GeneratedRestLensEndpointTests.NoParameters_ReturnsTheFirstPageInIdOrderAsync} |
| **Domain / Policy Refusal** | `409 Conflict` / `422 Unprocessable Content` | RFC 9457 `ProblemDetails` JSON | [Command Refusal](../../fundamentals/receptors/command-refusal.md) |

## Lesson 2: Idempotency and Safe Client Retries

Network timeouts leave clients unsure whether a `POST` succeeded:

- **Natural Stream Identity**: Sending `PlaceOrder(OrderId: clientGeneratedGuid)` from the edge lets idempotent inbox checks deduplicate retries safely.
- **Explicit Endpoint Attributes**: [`[CommandEndpoint]`](../../apis/mutations/command-endpoints.md) separates transport route declarations cleanly from internal message handling {verified: CommandEndpointAttributeTests.Constructor_ShouldSetDefaultsAsync}.

```csharp{title="Separating HTTP mutation contract from async handler" description="Declares a REST command route while keeping internal command handling transport-agnostic." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["rest", "command-endpoint", "async"] tests=["CommandEndpointAttributeTests.Constructor_ShouldSetDefaultsAsync"]}
[CommandEndpoint(RestRoute = "/api/orders")]
public sealed record PlaceOrder(
    [property: StreamId] Guid OrderId,
    string Sku,
    int Quantity) : ICommand;

// Returns typed acceptance metadata rather than waiting for downstream inventory and payment services.
public sealed record OrderSubmissionAccepted(Guid OrderId, string StatusUri);
```

## Lesson 3: Message Envelopes, CorrelationId, and CausationId

Every message crossing HTTP, `wh_outbox`, RabbitMQ/ASB, or `wh_inbox` travels inside a [`MessageEnvelope`](../../messaging/message-envelopes.md) recording structured hops, auto-populated correlation metadata, and security scope {verified: MessageEnvelopeAutoPopulateExtensionsTests.GetAutoPopulated_ReturnsValue_WhenPropertyExistsAsync}:

- **`CorrelationId`**: Identifies the original root user request across all downstream services.
- **`CausationId`**: Identifies the immediate parent message that triggered the current command or event.
- **`Hops`**: Records source service name, timestamps, and caller diagnostics cleanly without polluting domain payload properties.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why synchronous blocking HTTP hides failures and times out under downstream load.
2. **Slide 2 (04:30)**: Mapping `202 Accepted`, `Location` status endpoints, idempotent keys, and RFC 9457 `ProblemDetails`.
3. **Slide 3 (09:00)**: Tracing `CorrelationId`, `CausationId`, and hops across `MessageEnvelope` automatically.
4. **Slide 4 (12:30)**: Querying command status cleanly through RestLens read models.

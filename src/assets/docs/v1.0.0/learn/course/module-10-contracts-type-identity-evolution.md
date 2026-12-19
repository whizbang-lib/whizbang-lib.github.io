---
title: "Module 10: Contracts, Type Identity & Schema Evolution"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 11
description: >-
  Preserve backward and forward compatibility across distributed deployments using Tolerant Reader,
  PinnedId stability across assembly renames, IEventUpcaster pipelines, AsyncAPI, and contract testing.
tags: 'course, contracts, schema-evolution, pinned-id, upcasting, asyncapi, cdct, versioning'
tutorialTrack: Microservices Architecture Course
tutorialStep: 10
totalSteps: 18
prevTutorial: learn/course/module-09-fault-tolerance-backpressure
prevTitle: "Module 09: Fault Tolerance, Backpressure & Bulkheads"
nextTutorial: learn/course/module-11-testing-microservices-pyramid
nextTitle: "Module 11: Testing Microservices at Every Pyramid Layer"
codeReferences:
  - src/Whizbang.Core/Attributes/PinnedIdAttribute.cs
  - src/Whizbang.Core/Messaging/IEventUpcaster.cs
testReferences:
  - tests/Whizbang.Core.Tests/PinnedIdRegistryContributionTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventUpcasterRegistrationTests.cs
---

# Module 10: Contracts, Type Identity & Schema Evolution

<wb-video id="planned:module-10" track="Microservices Course" duration="~16 min" title="Module 10: Contracts, Type Identity & Schema Evolution"></wb-video>

Microservices cannot ship independently if renaming a C# namespace or adding an optional property breaks serialized events sitting inside `wh_outbox`, RabbitMQ queues, or years-old PostgreSQL streams.

## Lesson 1: Tolerant Reader and Non-Breaking Contract Rules

Follow strict **Expand-and-Contract** discipline across every HTTP, GraphQL, and message contract:

- **Safe (Backward & Forward Compatible)**: Adding new optional properties with sensible defaults, ignoring unknown JSON fields (**Tolerant Reader**), introducing a new event version alongside the old one.
- **Breaking (Avoid or Dual-Write)**: Renaming/deleting required properties, narrowing numeric/enum domains, changing type CLR identities without [`[PinnedId]`](../../extending/attributes/pinned-id.md).

## Lesson 2: `[PinnedId]`, `PinnedTypeLedger` & `IEventUpcaster`

When services refactor namespaces or move types across assemblies, CLR type names drift unless anchored by immutable identifiers:

1. **Stable Identity (`[PinnedId]`)**: Decorate contracts with a fixed GUID so multiple assemblies resolve the exact same type identity stably ([Pinned Identity](../../fundamentals/identity/pinned-identity.md)) {verified: PinnedIdRegistryContributionTests.TwoAssemblies_EachAssemblysPinnedTypeIsKnownAsync}.
2. **Upcasting Historical Payloads (`IEventUpcaster`)**: Transform legacy v1 persisted events cleanly into current v2 CLR records during replay without mutating immutable append-only history ([Event Upcasting](../../fundamentals/events/event-upcasting.md)) {verified: EventUpcasterRegistrationTests.AddEventUpcaster_RegistersUpcasterAndPipeline_InOrderAsync}.
3. **Fingerprints & Retired Events**: Catch subtle structural contract drift automatically with [`TypeDefinitionFingerprint`](../../fundamentals/events/type-definition-fingerprint.md) and decommission obsolete schemas explicitly ([Retired Event Types](../../fundamentals/events/retired-event-types.md)).

```csharp{title="Pinning event type identity across refactors" description="Guarantees serialization and registry lookups survive namespace or assembly moves." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["pinned-id", "contracts", "versioning"] tests=["PinnedIdRegistryContributionTests.TwoAssemblies_EachAssemblysPinnedTypeIsKnownAsync"]}
[PinnedId("9b6c1e74-2c18-4f6b-9a21-6e3f45c7d011")]
public sealed record OrderCreatedV2(
    [property: StreamId] Guid OrderId,
    string CustomerEmail,
    string Currency = "USD") : IEvent;
```

## Lesson 3: Documenting & Verifying Contracts (OpenAPI, GraphQL, AsyncAPI, CDCT)

OpenAPI covers REST and HotChocolate emits GraphQL SDL automatically; event-driven systems complete the triad with **AsyncAPI 3.0** and **Consumer-Driven Contract Testing (CDCT)**.

> [!NOTE]
> **Feature Placeholders on Release 1.0 Roadmap**:
> - **[`whizbang-lib/whizbang#3229`](https://github.com/whizbang-lib/whizbang/issues/3229)**: Source-generated **AsyncAPI 3.0 spec emitter** derived automatically from discovered `IMessageRegistry`, `[Topic]`, `[PinnedId]`, and transport bindings.
> - **[`whizbang-lib/whizbang#3230`](https://github.com/whizbang-lib/whizbang/issues/3230)**: **Consumer-Driven Contract Testing (CDCT)** verification harness validating cross-assembly compatibility and upcaster pipelines without heavy broker setup.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: How a simple C# namespace rename silently breaks in-flight outbox and queue payloads.
2. **Slide 2 (04:30)**: Tolerant Reader rules and why event schemas demand long-lived compatibility.
3. **Slide 3 (09:00)**: Securing CLR stability with `[PinnedId]` and replaying historical streams with `IEventUpcaster`.
4. **Slide 4 (13:00)**: Completing REST + GraphQL + AsyncAPI 3.0 contract visibility and CDCT CI verification.

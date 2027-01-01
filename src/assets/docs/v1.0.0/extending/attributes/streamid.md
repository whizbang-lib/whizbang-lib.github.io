---
title: StreamId Attribute
pageType: reference
verifiedAgainstCommit: '0a29f1a5'
verifiedDate: 2026-11-20
version: 1.0.0
category: Attributes
order: 2
description: >-
  Marks a property or parameter as the stream identifier for event sourcing,
  enabling zero-reflection stream ID extraction at compile time
tags: 'attributes, streamid, event-sourcing, source-generator, aggregates'
codeReferences:
  - src/Whizbang.Core/StreamIdAttribute.cs
  - src/Whizbang.Generators/StreamIdGenerator.cs
  - src/Whizbang.Generators/Utilities/StreamIdSelection.cs
  - src/Whizbang.Generators/Analyzers/StreamIdAttributeAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/StreamIdInheritFromAnalyzer.cs
  - src/Whizbang.Generators/Utilities/StrongIdStreamIds.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Registry/StreamIdExtractorRegistry.cs
  - src/Whizbang.Core/Registry/StreamIdTypeRegistry.cs
  - src/Whizbang.Core/Registry/StreamIdTypeEntry.cs
  - src/Whizbang.Core/StreamIdResolver.cs
  - src/Whizbang.Core/StreamIdExtractor.cs
  - src/Whizbang.Core/IStreamIdExtractor.cs
testReferences:
  - tests/Whizbang.Generators.Tests/StreamIdGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/StreamIdGeneratorCoverageTests.cs
  - tests/Whizbang.Generators.Tests/StreamIdOverrideGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/StreamIdDerivedFirstGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/StrongIdStreamIdGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/StreamIdAttributeAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/StrongIdStreamInheritanceGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/StreamIdInheritFromAnalyzerTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherStrongIdStreamInheritanceTests.cs
  - tests/Whizbang.Core.Tests/StreamKeyAttributeTests.cs
  - tests/Whizbang.Core.Tests/StreamIdExtractorTests.cs
  - tests/Whizbang.Core.Tests/Registry/StreamIdExtractorRegistryTests.cs
  - tests/Whizbang.Core.Tests/Registry/StreamIdExtractorRegistryTypeTableTests.cs
  - tests/Whizbang.Core.Tests/Registry/StreamIdTypeRegistryTests.cs
  - tests/Whizbang.Generators.Tests/StreamIdTypeTableGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/StreamIdAmbiguityAnalyzerTests.cs
lastMaintainedCommit: '0a29f1a5'
---

# StreamId Attribute

The `[StreamId]` attribute marks a property or parameter as the stream identifier for event sourcing. The stream ID identifies which stream (aggregate) a message belongs to, enabling the source generator to create zero-reflection extraction methods.

## Namespace

```csharp{title="Namespace" description="Namespace" category="Reference" difficulty="BEGINNER" tags=["Extending", "Attributes", "Namespace"] unverified="namespace import directive — nothing to verify"}
using Whizbang.Core;
```

## Syntax

```csharp{title="Syntax" description="Syntax" category="Reference" difficulty="BEGINNER" tags=["Extending", "Attributes", "Syntax"] tests=["StreamIdGeneratorTests.Generator_WithStreamIdAttribute_GeneratesExtractorAsync", "StreamIdExtractorTests.ExtractStreamId_EventWithStreamId_ReturnsStreamIdValueAsync"]}
// On a record parameter
public record OrderCreated([property: StreamId] Guid OrderId, string ProductName) : IEvent;

// On a property
public record CreateOrder : ICommand {
  [StreamId]
  public Guid OrderId { get; init; }
  public string ProductName { get; init; } = string.Empty;
}
```

## Applies To

- Properties on event types (implementing `IEvent`)
- Properties on command types (implementing `ICommand`)
- Properties on perspective model types (required for perspective runner generation), declared on the model or inherited
  from a base class
- Record/constructor parameters (directly, or via the `[property: StreamId]` target)

## Purpose

The `[StreamId]` attribute serves two critical purposes:

1. **Stream Association**: Identifies which aggregate/stream a message belongs to
2. **Compile-Time Extraction**: Source generator creates zero-reflection `ExtractStreamId()` methods for AOT compatibility

## Requirements

- **Property type**: Any type. The extractor keys the stream by the value's string form, so `Guid`, `Guid?`, `string`
  and strongly typed IDs all work
- **One per type**: Only one property per message type should have this attribute ([WHIZ006](../../operations/diagnostics/whiz006))
- **Inherited**: Attribute is inherited by derived message types; a derived type replaces an inherited one with
  `Override = true` (see [Overriding an Inherited Stream ID](#overriding-an-inherited-stream-id))
- **Accessible**: Property must have a `get` accessor

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `Override` | `bool` | `false` | Marks this stream ID as replacing the `[StreamId]` the type inherits, on purpose. It is used ahead of any inherited one, and hiding the inherited one is not reported as [WHIZ006](../../operations/diagnostics/whiz006). {verified: StreamKeyAttributeTests.StreamIdAttribute_Override_DefaultsToFalseAsync, StreamKeyAttributeTests.StreamIdAttribute_Override_CanBeSetAsync} |
| `InheritFrom` | `Type[]?` | `null` | The strong-id types, beyond the stream ID's own, whose stream a cascaded message may inherit from the message that caused it. See [Inheriting a stream of another id type](#inheriting-a-stream-of-another-id-type). {verified: StreamKeyAttributeTests.StreamIdAttribute_InheritFrom_DefaultsToNullAsync, StreamKeyAttributeTests.StreamIdAttribute_InheritFrom_CanBeSetAsync} |

## Basic Examples

### Event with StreamId

```csharp{title="Event StreamId" description="Mark stream identifier on an event" category="Usage" difficulty="BEGINNER" tags=["StreamId", "Events", "Attributes"] tests=["StreamIdGeneratorTests.Generator_WithStreamIdAttribute_GeneratesExtractorAsync", "StreamIdGeneratorTests.GeneratedExtractor_WithValidEvent_GeneratesResolveMethodAsync"]}
public record OrderCreated : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }
  public string ProductName { get; init; } = string.Empty;
  public decimal Price { get; init; }
}
```

### Command with StreamId

```csharp{title="Command StreamId" description="Mark stream identifier on a command" category="Usage" difficulty="BEGINNER" tags=["StreamId", "Commands", "Attributes"] tests=["StreamIdExtractorTests.ExtractStreamId_CommandWithStreamId_ReturnsStreamIdAsync"]}
public record UpdateOrder : ICommand {
  [StreamId]
  public Guid OrderId { get; init; }
  public string NewProductName { get; init; } = string.Empty;
}
```

### Record Parameter Syntax

```csharp{title="Record Parameter StreamId" description="Use StreamId on record parameters" category="Usage" difficulty="BEGINNER" tags=["StreamId", "Records", "Attributes"] tests=["StreamIdExtractorTests.ExtractStreamId_EventWithStreamId_ReturnsStreamIdValueAsync"]}
// Use [property:] target to apply attribute to the generated property
public record ProductCreated(
    [property: StreamId] Guid ProductId,
    string Name,
    decimal Price
) : IEvent;
```

## Overriding an Inherited Stream ID

A base command or event often declares a default stream ID that most derived types use, while some derived types
belong to a different stream and declare their own key. Mark the derived key `[StreamId(Override = true)]`:

```csharp{title="Override an inherited stream ID" description="The base declares a default stream ID; a derived command declares its own key with Override = true, and that key is the stream ID." framework="NET10" category="Attributes" difficulty="INTERMEDIATE" tags=["StreamId", "Attributes", "Inheritance", "Override"] tests=["StreamIdAttributeAnalyzerTests.ADerivedOverridePropertyOverAnInheritedOne_IsNotReportedAsync", "StreamIdOverrideGeneratorTests.AnEventOverrideProperty_IsTheStreamIdAheadOfTheInheritedOneAsync"]}
public abstract class CommandBase : ICommand {
  [StreamId]
  public virtual Guid StreamId { get; set; }
}

public class AcknowledgeAlert : CommandBase {
  [StreamId(Override = true)]
  public Guid AckId { get; set; }   // the stream ID for this command
}

// On a record's primary-constructor parameter
public record LineAdded([StreamId(Override = true)] Guid LineId) : OrderEventBase;
```

How the stream ID is chosen
{verified: StreamIdOverrideGeneratorTests.AnEventOverrideParameter_IsTheStreamIdAheadOfAnInheritedPropertyAsync, StreamIdOverrideGeneratorTests.AnOverrideOnAnIntermediateRecord_IsInheritedByTheLeafAsync, StreamIdOverrideGeneratorTests.ACommandOverrideParameter_IsTheStreamIdAheadOfAnInheritedPropertyAsync, StreamIdOverrideGeneratorTests.ACompositeOverrideParameter_IsTheStreamIdAheadOfTheCompositeBaseAsync}:

1. The generator searches the type and then each base type, nearest first.
2. At each level, a `[StreamId(Override = true)]` (on a property, or on a record's primary-constructor parameter) is
   used first, then a plain `[StreamId]` property.
3. Only when no level has either is the type's own plain `[StreamId]` constructor parameter used.

So an override is used ahead of any inherited `[StreamId]`, including the case where an inherited property would
otherwise beat a derived record's `[StreamId]` parameter, and an override on an intermediate base type is inherited by
the types below it. The analyzer makes the same choice, so:

- hiding an inherited `[StreamId]` with an override is not reported;
- two `[StreamId]` declared on one type, override or not, or a hide without the option, is still
  [WHIZ006](../../operations/diagnostics/whiz006);
- an override where no base type declares a `[StreamId]` is [WHIZ016](../../operations/diagnostics/whiz016);
- an event whose stream ID is an override is not [WHIZ031](../../operations/diagnostics/whiz031) in a perspective, and
  the perspective runner keys it by the override
  {verified: StreamIdOverrideGeneratorTests.APerspectiveEventWithAnOverride_IsNotReportedAsMultipleStreamIdsAsync, StreamIdOverrideGeneratorTests.APerspectiveRunner_ExtractsTheOverrideParameterAsync}.

A plain `[StreamId]` is unchanged: `Override` defaults to `false`.

### How a message type finds its stream ID {#how-a-message-type-finds-its-stream-id}

Every message resolves its stream ID through one per-type table. Each assembly's generator registers, from a
`[ModuleInitializer]`, one entry for every event, command and composite it compiles, including a type that only
inherits its `[StreamId]`
{verified: StreamIdTypeTableGeneratorTests.EveryMessageType_IncludingAnInheritingOne_GetsAnEntryAsync}. An entry
describes exactly one type: the `[StreamId]` property that type exposes, generated code that reads and writes it with
no reflection, the type of ID it holds (a strong ID, or `Guid`), and the `[GenerateStreamId]` policy that applies to
that type. The generated table is sorted by type name, so it does not depend on the order in which types are declared
{verified: StreamIdTypeTableGeneratorTests.TheTable_DoesNotDependOnDeclarationOrderAsync}.

**A message resolves by its exact runtime type.** The type's own entry is used, wherever its base types are compiled
and whatever order the assemblies registered in. A type with no entry of its own (a runtime subclass, or one compiled
without the generator) takes the entry of its nearest base type that has one
{verified: StreamIdTypeRegistryTests.Resolve_ATypeWithAnEntry_TakesItsOwnOverItsBasesAsync, StreamIdTypeRegistryTests.Resolve_ADerivedEntryRegisteredBeforeItsBase_StillWinsAsync, StreamIdTypeRegistryTests.Resolve_ATypeWithNoEntry_TakesItsNearestRegisteredBaseAsync, StreamIdTypeRegistryTests.Resolve_AfterANearerEntryRegisters_TakesItAsync}.
A lookup is one dictionary read, cached per type, whatever the number of message types.

So a derived type compiled in another assembly than its base is resolved and set by its own `[StreamId]`, and uses its
own `[GenerateStreamId]` policy. A derived type with no `[StreamId]` of its own inherits the base's stream ID and policy,
and in a chain across three assemblies each type uses its nearest level
{verified: StreamIdTypeTableGeneratorTests.ADerivedTypeInAnotherAssemblyWithItsOwnStreamId_UsesItsOwnPropertyAndPolicyAsync, StreamIdTypeTableGeneratorTests.ADerivedTypeInAnotherAssemblyWithNoStreamIdOfItsOwn_InheritsTheBasesAsync, StreamIdTypeTableGeneratorTests.AChainSpanningThreeAssemblies_ResolvesTheNearestLevelAsync}.

#### Which property is the stream ID

For each type, the generator takes:

1. **The type's own `[StreamId]`**, when it declares one: an `Override = true` first, then a plain `[StreamId]`
   property. It is the stream ID alone, whatever the type inherits.
2. Otherwise, **every source the type inherits**: the stream ID its base type resolves to, and a `[StreamId]` declared
   on each interface the type implements (and its base type does not), read through the property that implements it.
   Sources that name the same property are one source.
   - With one source, that property is the stream ID
     {verified: StreamIdTypeTableGeneratorTests.AStreamIdFromOneInterface_ResolvesAsync, StreamIdTypeTableGeneratorTests.TwoInterfacesNamingTheSameProperty_ResolveAsync}.
   - With two or more naming different properties (two interfaces, or an interface and a base class), the type has no
     stream ID and no entry, and [WHIZ036](../../operations/diagnostics/whiz036) is reported. Declare `[StreamId]` on
     the type itself to settle it
     {verified: StreamIdTypeTableGeneratorTests.TwoInterfacesNamingDifferentProperties_GetNoEntryAsync, StreamIdAmbiguityAnalyzerTests.TwoInterfacesNamingDifferentProperties_ReportWhiz036Async}.
3. With no source at all, the type's own plain `[StreamId]` constructor parameter, when it has a matching property.

An interface's `[StreamId]` that the type implements explicitly, or only through the interface's default body, has no
property the generated code can read on the type, so it is not a source
{verified: StreamIdAmbiguityAnalyzerTests.ExplicitAndDefaultImplementations_AreNotSourcesAsync}.

```csharp{title="A stream ID declared on an interface" description="OrderNoted declares no [StreamId] of its own; the one on IOrderKeyed is read through the OrderId property that implements it." framework="NET10" category="Attributes" difficulty="INTERMEDIATE" tags=["StreamId", "Attributes", "Interfaces"] tests=["StreamIdTypeTableGeneratorTests.AStreamIdFromOneInterface_ResolvesAsync"]}
public interface IOrderKeyed {
  [StreamId] Guid OrderId { get; }
}

public class OrderNoted : IEvent, IOrderKeyed {
  public Guid OrderId { get; set; }   // the stream ID
}
```

#### Which `[GenerateStreamId]` policy applies

The policy is that of the nearest level of the type's chain, the type itself first, that either declares
`[GenerateStreamId]` or declares its own `[StreamId]`. A derived type with its own `[StreamId]`, plain or
`Override = true`, and **no** `[GenerateStreamId]` does not inherit its base's policy and is not auto-generated; add
`[GenerateStreamId]` to it to auto-generate its own stream ID. A type with no `[StreamId]` of its own inherits the
policy of its nearest base that declares one. Every level is read at compile time, so this holds wherever the base is
compiled
{verified: StreamIdTypeTableGeneratorTests.ADerivedTypeInAnotherAssemblyWithItsOwnStreamId_UsesItsOwnPropertyAndPolicyAsync, StreamIdDerivedFirstGeneratorTests.ADerivedTypeWithItsOwnStreamIdAndNoGenerateStreamId_DoesNotInheritTheBasesGenerateStreamIdAsync, StreamIdDerivedFirstGeneratorTests.ATypeWithNoStreamIdOfItsOwn_InheritsTheGenerationPolicyOfItsNearestBaseAsync, StreamIdDerivedFirstGeneratorTests.ADerivedTypeWithItsOwnStreamIdAndGenerateStreamId_UsesItsOwnGenerationPolicyAsync}.

#### The lookup order

`StreamIdExtractorRegistry` answers every stream ID question (`ExtractStreamId`, `GetGenerationPolicy`,
`GetStreamIdType` and `SetStreamId`) in one order:

1. Hand-written `IStreamIdExtractor` registrations **below priority 100**, in priority order. These win whatever a
   type's entry says
   {verified: StreamIdExtractorRegistryTypeTableTests.AnExtractorAheadOfTheGeneratedTier_AnswersBeforeTheTableAsync, StreamIdExtractorRegistryTypeTableTests.AnExtractorAheadOfTheTierThatDoesNotAnswer_LeavesTheTypeToTheTableAsync}.
2. **The per-type table.** Its answer for a type it covers is final, even when the message has no value, so no later
   extractor can answer a derived type with its base type's view
   {verified: StreamIdExtractorRegistryTypeTableTests.ACoveredType_IsAnsweredByTheTableAheadOfTheGeneratedTierAsync, StreamIdExtractorRegistryTypeTableTests.ACoveredTypeWithNoValue_IsNotAnsweredByALaterExtractorAsync, StreamIdExtractorRegistryTypeTableTests.WithNoExtractorsAtAll_TheTableStillAnswersAsync}.
3. The remaining extractors, **at or above priority 100**, for a type the table does not cover
   {verified: StreamIdExtractorRegistryTypeTableTests.AnUncoveredType_ReachesTheExtractorsAfterTheTierAsync}.

`StreamIdExtractorRegistry.Register(extractor, priority)` defaults to priority 1000, so a hand-written extractor is
asked only for types no generated entry covers unless it is registered below 100.

Within one assembly, the generated `StreamIdExtractors` methods (`Resolve`, `TryResolveAsGuid`, `SetStreamId` and the
policy lookup) still check types most-derived first, then by type name, so they agree with the table for the types
they know
{verified: StreamIdDerivedFirstGeneratorTests.ADerivedCommandInANamespaceAfterTheBase_ResolvesAndSetsByItsOwnStreamIdAsync, StreamIdDerivedFirstGeneratorTests.ThreeLevelsOfEvents_EachResolvesByItsNearestStreamIdAsync, StreamIdDerivedFirstGeneratorTests.TypesAtTheSameDepth_AreDispatchedInNameOrderWhateverTheDeclarationOrderAsync}.

:::updated
**Upgrade note.** Stream ID resolution used to ask each assembly's generated extractor in turn, so a base type's
extractor in another assembly could answer for a derived type first: the derived type's own `[StreamId]` was not read
or written, and its `[GenerateStreamId]` opt-out did not hold (the case WHIZ017 warned about). A derived type in
another assembly now resolves, sets and generates by its own declarations, and
[WHIZ017](../../operations/diagnostics/whiz017) is retired. A `[StreamId]` declared on an interface used to be
ignored, leaving the message with no stream ID; it is now the stream ID of a type that declares none of its own. A type
that gets two different stream IDs that way is the new error [WHIZ036](../../operations/diagnostics/whiz036): declare
`[StreamId]` on the property of that type that is its stream ID. Hand-written extractors keep working as described in
the lookup order above. Rebuild to pick up the new registrations.
:::

## How It Works

### 1. Compile-Time Discovery

The source generator finds properties marked with `[StreamId]` and generates extraction methods:

```csharp{title="Generated Extraction" description="Generated zero-reflection stream ID extraction" category="Reference" difficulty="INTERMEDIATE" tags=["StreamId", "Source-Generators"] tests=["StreamIdGeneratorTests.GeneratedExtractor_WithValidEvent_GeneratesResolveMethodAsync", "StreamIdGeneratorTests.GeneratedExtractor_WithEvent_GeneratesTryResolveAsGuidAsync", "StreamIdExtractorTests.StreamIdExtractor_GetGenerationPolicy_WithUnknownType_ReturnsDefaultAsync", "StreamIdExtractorTests.StreamIdExtractor_SetStreamId_WithUnknownType_ReturnsFalseAsync"]}
// Generated by StreamIdGenerator into the {YourAssembly}.Generated namespace
public static partial class StreamIdExtractors {
  // Throwing resolution (string form) - used by StreamIdResolver
  public static string Resolve(IEvent @event);
  public static string Resolve(ICommand command);

  // Non-throwing resolution - returns null when no [StreamId] value is available
  public static Guid? TryResolveAsGuid(IEvent? @event);
  public static Guid? TryResolveAsGuid(ICommand? command);
  public static Guid? TryResolveAsGuid(object? message);

  // [GenerateStreamId] support - used by the Dispatcher
  public static (bool ShouldGenerate, bool OnlyIfEmpty) GetGenerationPolicy(object message);
  public static bool SetStreamId(object message, Guid streamId);
}
```

Each per-type extractor uses direct property access (`@event.OrderId`) - no reflection. A `[ModuleInitializer]` registers one entry per message type with `StreamIdTypeRegistry`, so a message resolves by its exact type across assemblies (see [How a message type finds its stream ID](#how-a-message-type-finds-its-stream-id)).

### 2. Runtime Resolution

Generated extractors are consumed through the static `StreamIdResolver` or the `IStreamIdExtractor` service:

```csharp{title="StreamIdResolver Usage" description="Resolve stream ID from any message" category="Reference" difficulty="INTERMEDIATE" tags=["StreamId", "Runtime"] tests=["StreamIdExtractorTests.ExtractStreamId_EventWithStreamId_ReturnsStreamIdValueAsync"]}
// Static resolution - throws InvalidOperationException when no [StreamId]
// is found or the value is null/empty
string streamKey = StreamIdResolver.Resolve(orderCreatedEvent);

// DI service - non-throwing, returns null when the stream ID cannot be resolved
var extractor = serviceProvider.GetRequiredService<IStreamIdExtractor>();
Guid? streamId = extractor.ExtractStreamId(orderCreatedEvent, orderCreatedEvent.GetType());
```

### 3. Event Store Integration

Stream IDs enable grouping events by aggregate:

```csharp{title="Event Store Usage" description="How stream IDs enable event grouping" category="Reference" difficulty="INTERMEDIATE" tags=["StreamId", "Event-Store"] unverified="event store ReadAsync/AppendAsync usage — event-store persistence API, outside the [StreamId] extractor/generator coverage map"}
// Events are stored per-stream
await foreach (var envelope in eventStore.ReadAsync<OrderShipped>(orderId, fromSequence: 0)) {
  // envelope.Payload is the stored event
}

// Append to a specific stream
await eventStore.AppendAsync(orderId, orderShipped);
```

## Multiple Events for Same Aggregate

All events for the same aggregate should use consistent property names:

```csharp{title="Consistent StreamId" description="Use same property name across aggregate events" category="Usage" difficulty="BEGINNER" tags=["StreamId", "Events", "Aggregates"] tests=["StreamIdGeneratorTests.Generator_WithMultipleMessageTypes_GeneratesAllExtractorsAsync"]}
public record OrderCreated : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }
  public DateTime CreatedAt { get; init; }
}

public record OrderShipped : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }  // Same property name
  public string TrackingNumber { get; init; } = string.Empty;
}

public record OrderCancelled : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }  // Same property name
  public string Reason { get; init; } = string.Empty;
}
```

## Property Types

### Guid (Most Common)

```csharp{title="Guid StreamId" description="Standard Guid stream identifier" category="Usage" difficulty="BEGINNER" tags=["Extending", "Attributes", "C#", "Guid", "StreamId"] tests=["StreamIdGeneratorTests.Generator_WithStreamIdAttribute_GeneratesExtractorAsync"]}
[StreamId]
public Guid ProductId { get; init; }
```

### Nullable Guid

```csharp{title="Nullable Guid StreamId" description="Nullable Guid for optional stream association" category="Usage" difficulty="INTERMEDIATE" tags=["Extending", "Attributes", "C#", "Nullable", "Guid"] tests=["StreamIdGeneratorTests.Generator_WithNullableGuid_HandlesCorrectlyAsync", "StreamIdGeneratorTests.StreamIdGenerator_ClassWithNullableGuid_GeneratesExtractorAsync"]}
[StreamId]
public Guid? ParentOrderId { get; init; }  // May be null for root orders
```

### WhizbangId Types {#strong-id-stream-ids}

A [`[WhizbangId]`](../../fundamentals/identity/whizbang-ids) strong id can be the stream ID. The message routes by
the Guid the id wraps:

```csharp{title="WhizbangId StreamId" description="Strongly-typed ID as stream identifier" category="Usage" difficulty="INTERMEDIATE" tags=["Extending", "Attributes", "C#", "WhizbangId", "StreamId"] unverified="no test covers a strong-id [StreamId] declared directly on a message; the generic-base form below is covered by StrongIdStreamIdGeneratorTests"}
[WhizbangId]
public readonly partial struct ProductId;

public class CreateProduct : ICommand {
  [StreamId]
  public ProductId ProductId { get; set; }
}
```

#### A generic base closed with a strong id

A base message can take its stream ID type as a type parameter. Each concrete message closes it with its own strong
id, and routes by that id:

```csharp{title="Generic base with a strong-id stream id" description="A base message whose stream id is a type parameter, closed by each concrete message" category="Usage" difficulty="ADVANCED" tags=["Extending", "Attributes", "C#", "WhizbangId", "StreamId", "Generics"] tests=["StrongIdStreamIdGeneratorTests.GenericBaseWithAStrongIdStreamId_TheGeneratedCodeCompilesAsync", "StrongIdStreamIdGeneratorTests.GenericBaseWithAStrongIdStreamId_TheClosedMessagesRouteByTheirStrongIdAsync"]}
[WhizbangId]
public readonly partial struct ThingId;

public abstract class BaseCommand<TStreamId> : ICommand where TStreamId : struct {
  [StreamId]
  public TStreamId StreamId { get; set; }
}

public class CreateThing : BaseCommand<ThingId> {
  public string Name { get; set; } = "";
}
```

The open base (`BaseCommand<TStreamId>`) gets no extractor of its own; `CreateThing` reads the inherited property with
`ThingId` in place of `TStreamId`. The strong ids can live in several namespaces of one assembly
{verified: WhizbangIdRegistrationGenerationTests.Generator_IdsInSeveralNamespaces_RegistrationCompilesAsync}.

#### Limitations

- **Nullable strong ids** (`ThingId?`) are not supported as stream IDs, and a generic *interface* is not supported as
  a polymorphic base.

#### Inheriting a stream of another id type {#inheriting-a-stream-of-another-id-type}

When a receptor returns a message that names no stream, the dispatcher gives it the stream of the message that caused
it: the source's `[StreamId]` is written onto the cascaded message. A strong id exists so that an `OrderId` and an
`InvoiceId` cannot be mixed by accident, so a strong-id stream id does not take just any source's stream. It takes
the stream of a source whose stream id is:

- a plain `Guid` (or any stream id that is not a strong id)
  {verified: StrongIdStreamInheritanceGeneratorTests.APlainGuidSource_IsWrittenAsync};
- the same strong id {verified: StrongIdStreamInheritanceGeneratorTests.ASourceOfTheSameStrongId_IsWrittenAsync};
- a strong id its `InheritFrom` lists
  {verified: StrongIdStreamInheritanceGeneratorTests.ASourceTheAttributeLists_IsWrittenAsync}.

Any other source is refused {verified: StrongIdStreamInheritanceGeneratorTests.ASourceOfAnotherStrongId_IsRefusedAsync}.
A listed type is matched as the exact type the attribute names, also when it is an id the strong-id generator emits
from a property's or record parameter's `[WhizbangId]`: `typeof(OrderKey)` resolves as C# resolves it there (a
qualified name, an alias, a `using`, or the id's own namespace), so an id of the same simple name in another namespace
is still refused {verified: StrongIdStreamInheritanceGeneratorTests.AListedDiscoveredId_IsAcceptedByItsFullNameNotItsSimpleNameAsync}.
A listed type that names no such id adds nothing to the accepted sources
{verified: StrongIdStreamInheritanceGeneratorTests.AListedTypeThatNoStrongIdDeclares_AddsNoAcceptClauseAsync}.
The value always goes through the id's `From`, so an id that takes only UUIDv7 refuses an inherited Guid of another
version the same way, without throwing during dispatch
{verified: StrongIdStreamInheritanceGeneratorTests.AGuidTheStrongIdsFromRefuses_IsRefusedAsync}. A `Guid` stream id
carries no id type to protect and inherits any source's stream, as it always has
{verified: StrongIdStreamInheritanceGeneratorTests.AGuidStreamId_AcceptsASourceOfAnyTypeAsync}.

```csharp{title="Accepting the stream of another id type" description="An invoice command cascaded from an order joins the order's stream, because InheritFrom names OrderId" category="Usage" difficulty="ADVANCED" tags=["Extending", "Attributes", "C#", "WhizbangId", "StreamId", "Cascade"] tests=["DispatcherStrongIdStreamInheritanceTests.ASourceTheStreamIdLists_IsInheritedAsync"]}
[WhizbangId] public readonly partial struct OrderId;
[WhizbangId] public readonly partial struct InvoiceId;

public record CreateInvoice : ICommand {
  [StreamId(InheritFrom = [typeof(OrderId)])]
  public InvoiceId InvoiceId { get; set; }
}
```

`InheritFrom` applies only to the stream inherited from the source message. A receptor that sets the stream ID itself
is not affected.

**When the stream is refused**, the cascaded message goes on as if its source named no stream: its own `[StreamId]`
stays empty and the dispatcher uses no inherited stream for its envelope either, so the two never disagree
{verified: DispatcherStrongIdStreamInheritanceTests.ASourceOfAnotherStrongId_LeavesTheEnvelopeAndTheMessageWithoutAStreamAsync, DispatcherStrongIdStreamInheritanceTests.AGuidSourceTheStrongIdsFromRefuses_LeavesTheEnvelopeAndTheMessageWithoutAStreamAsync}.
Then:

- a message with [`[GenerateStreamId]`](generatestreamid) mints its own id, exactly as it does when its source names
  no stream {verified: DispatcherStrongIdStreamInheritanceTests.AfterARefusal_AnEventWithGenerateStreamId_MintsItsOwnIdAsync};
- a message without it has no stream ID
  {verified: DispatcherStrongIdStreamInheritanceTests.AfterARefusal_AnEventWithoutGenerateStreamId_HasNoStreamIdAsync}.

The dispatcher logs a warning (`[STREAM_ID] The stream of ... was not inherited ...`) the first time each pair of
source and message types is refused, and not again for that pair
{verified: DispatcherStrongIdStreamInheritanceTests.EachRefusedPairOfTypes_IsLoggedOnceAsync}. A strong-id stream ID
must be settable (`get; set;`) to inherit a stream at all; an init-only one inherits none.

A strong id is recognized by `[WhizbangId]` on its type, by `[WhizbangId]` on the stream-id property (an id the
strong-id generator emits from that property), or by `IWhizbangId` (an id compiled into a referenced assembly)
{verified: StrongIdStreamInheritanceGeneratorTests.AStrongIdDiscoveredFromItsProperty_IsReportedAndWrittenAsync, StrongIdStreamInheritanceGeneratorTests.AStrongIdFromAReferencedAssembly_IsDetectedByItsInterfaceAsync}.

A message that implements [`IHasStreamId`](../../fundamentals/messages/delivery-receipts) is written through that
interface instead, so a strong-id `[StreamId]` beside it is never written by the dispatcher; that combination is
reported as [WHIZ035](../../operations/diagnostics/whiz035).

##### Custom stream ID extractors

`IStreamIdExtractor` has two default members for this:

```csharp{title="IStreamIdExtractor members for stream inheritance" description="The stream-id type of a message, and a setter told the source's stream-id type" category="Reference" difficulty="ADVANCED" tags=["Extending", "StreamId", "IStreamIdExtractor"] tests=["StreamIdExtractorRegistryTests.GetStreamIdType_ReturnsTheFirstTypeAnExtractorReportsAsync", "StreamIdExtractorRegistryTests.SetStreamId_WithASourceType_OnAnExtractorThatKnowsNoTypes_UsesItsPlainSetterAsync"]}
Type? GetStreamIdType(Type messageType) => null;
bool SetStreamId(object message, Guid streamId, Type? sourceStreamIdType) => SetStreamId(message, streamId);
```

The generated extractor implements both. Its `GetStreamIdType` reports the strong id of a message type's stream id,
`Guid` for a stream id that is not a strong id, and null for a type it does not know
{verified: StrongIdStreamInheritanceGeneratorTests.GetStreamIdType_ReportsTheStrongIdOfEachMessageTypeAsync}. The
registry reads a message's stream-id type from the same per-type entry as its value
([the lookup order](#how-a-message-type-finds-its-stream-id)): a message that names its own `Guid` stream id over a
strong-id base in another assembly is a plain `Guid` source, not the base's strong id
{verified: StrongIdStreamInheritanceGeneratorTests.ADerivedGuidStreamIdInAnotherAssembly_IsNotReportedAsItsBasesStrongIdAsync}.
A setter takes a source type of null or `Guid` as a plain `Guid` source. A custom extractor that implements neither
member reports no stream-id types and keeps its own `SetStreamId(object, Guid)`, so it behaves as before.
`SetStreamId(object, Guid)` treats the value as coming from a plain `Guid` source.

## Diagnostics

The source generators validate `[StreamId]` usage:

### WHIZ009: Missing StreamId Attribute

**Warning**: An `IEvent` implementation has no property or constructor parameter marked with `[StreamId]`. Stream ID resolution will fail at runtime.

```csharp{title="Missing StreamId Warning" description="Warning when an event has no StreamId attribute" category="Diagnostics" difficulty="BEGINNER" tags=["StreamId", "Diagnostics", "Warnings"] tests=["StreamIdGeneratorTests.Generator_WithNoStreamIds_OnEvent_ReportsWarningAsync"]}
// Causes WHIZ009
public record InvalidEvent : IEvent {
  public Guid OrderId { get; init; }  // No [StreamId]!
}

// Fixed
public record ValidEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }
}
```

### WHIZ030 / WHIZ031: Perspective Stream Validation

When an event feeds a perspective, `[StreamId]` becomes mandatory and is validated strictly:

- **WHIZ030 (Error)**: Event used in a perspective has no `[StreamId]` property
- **WHIZ031 (Error)**: Event has multiple properties marked with `[StreamId]` - only one is allowed. An event whose
  stream ID is a `[StreamId(Override = true)]` is not reported: the override replaces the inherited one

```csharp{title="Multiple StreamId Error" description="Error when multiple StreamId attributes are used" category="Diagnostics" difficulty="BEGINNER" tags=["StreamId", "Diagnostics", "Errors"] unverified="counter-example — WHIZ031 (multiple [StreamId]) is verified by PerspectiveDiscoveryGeneratorTests.PerspectiveDiscoveryGenerator_EventWithMultipleStreamIds_ReportsWHIZ031DiagnosticAsync, outside the current coverage map"}
// Causes WHIZ031
public record InvalidEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }

  [StreamId]  // Error: Only one [StreamId] allowed!
  public Guid CustomerId { get; init; }
}

// Fixed: Choose the primary aggregate
public record ValidEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }  // Primary aggregate

  public Guid CustomerId { get; init; }  // Related entity, not stream ID
}
```

### WHIZ006 and WHIZ016: Inherited Stream IDs

- **[WHIZ006](../../operations/diagnostics/whiz006) (Warning)**: A type has more than one `[StreamId]`, counting the
  inherited one, and only one is used. Mark a derived stream ID `Override = true` when it replaces the inherited one
  on purpose.
- **[WHIZ016](../../operations/diagnostics/whiz016) (Warning)**: `Override = true` where no base type declares a
  `[StreamId]`; there is nothing to override.

### WHIZ036: Ambiguous Stream ID

- **[WHIZ036](../../operations/diagnostics/whiz036) (Error)**: A type declares no `[StreamId]` of its own and gets one
  from two or more sources naming different properties (two interfaces, or an interface and a base class). It has no
  stream ID until it declares `[StreamId]` itself
  {verified: StreamIdAmbiguityAnalyzerTests.TwoInterfacesNamingDifferentProperties_ReportWhiz036Async, StreamIdAmbiguityAnalyzerTests.AnInterfaceAndABaseClassNamingDifferentProperties_ReportWhiz036Async}.

### WHIZ018, WHIZ019, WHIZ034 and WHIZ035: Inheriting a Strong-ID Stream

- **[WHIZ018](../../operations/diagnostics/whiz018) (Error)**: `InheritFrom` lists a type that is not a strong id.
- **[WHIZ019](../../operations/diagnostics/whiz019) (Error)**: `InheritFrom` on a stream ID that is not a strong id.
- **[WHIZ034](../../operations/diagnostics/whiz034) (Warning)**: `InheritFrom` lists the stream ID's own type, which
  is always accepted.
- **[WHIZ035](../../operations/diagnostics/whiz035) (Warning)**: A message implements `IHasStreamId` and its
  `[StreamId]` is a strong id, which the dispatcher then never writes.

### WHIZ033: Perspective Model Missing StreamId

**Warning**: A perspective's model type has no `[StreamId]` property; no runner is generated for that perspective. Perspective models need `[StreamId]` to identify which stream a row represents.

## One Attribute for Storage and Perspectives

`[StreamId]` is the **unified** stream attribute. The same marked property drives both:

| Concern | How `[StreamId]` is used |
|---------|--------------------------|
| Event store stream identification | Events append to and read from the stream identified by the `[StreamId]` value |
| Perspective event ordering | Perspectives group and order events per stream using the same `[StreamId]` property (on events **and** on perspective models) |

```csharp{title="Unified StreamId" description="One StreamId attribute serves storage and perspectives" category="Usage" difficulty="INTERMEDIATE" tags=["Extending", "Attributes", "C#", "StreamId"] tests=["StreamIdGeneratorTests.Generator_WithStreamIdAttribute_GeneratesExtractorAsync"]}
public record OrderCreated : IEvent {
  [StreamId]  // Event store stream identification AND perspective event ordering
  public Guid OrderId { get; init; }
}
```

An earlier design used a separate `[StreamKey]` attribute for perspective ordering; it has been unified into `[StreamId]` (see [StreamKey Attribute](./streamkey)).

## Best Practices

### Use on Aggregate Root ID

```csharp{title="Aggregate Root ID" description="StreamId should be the aggregate root identifier" category="Best-Practices" difficulty="BEGINNER" tags=["StreamId", "Best-Practices"] tests=["StreamIdGeneratorTests.Generator_WithStreamIdAttribute_GeneratesExtractorAsync"]}
// OrderId is the aggregate root - use StreamId here
public record OrderEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }

  public Guid CustomerId { get; init; }  // Related entity, not stream ID
}
```

### Consistent Property Names

```csharp{title="Consistent Names" description="Use same property name across aggregate events" category="Best-Practices" difficulty="BEGINNER" tags=["StreamId", "Best-Practices", "Naming"] tests=["StreamIdGeneratorTests.Generator_WithMultipleMessageTypes_GeneratesAllExtractorsAsync"]}
// All order events use "OrderId"
public record OrderCreated : IEvent {
  [StreamId] public Guid OrderId { get; init; }
}

public record OrderUpdated : IEvent {
  [StreamId] public Guid OrderId { get; init; }  // Same name
}
```

### UUID7 for Time-Ordering

```csharp{title="UUID7 Recommendation" description="Use UUID7 for time-ordered stream IDs" category="Best-Practices" difficulty="INTERMEDIATE" tags=["StreamId", "Best-Practices", "UUID7"] unverified="best-practice recommendation — UUID7 default via TrackedGuid.New(); the id-generation guidance is outside the [StreamId] extractor/generator coverage map"}
// UUID7 provides time-ordering which is useful for:
// - Sequential ID generation without coordination
// - Natural ordering by creation time
// - Efficient indexing in databases

[StreamId]
public Guid OrderId { get; init; } = TrackedGuid.New();
```

:::note
Use `TrackedGuid.New()` (UUIDv7 with sub-millisecond precision) rather than `Guid.NewGuid()` or `Guid.CreateVersion7()`. The bundled `GuidUsageAnalyzer` flags the latter two with WHIZ055/WHIZ056 warnings. Alternatively, apply [GenerateStreamId](./generatestreamid) and let the Dispatcher mint the ID.
:::

## Zero Reflection and AOT

The `[StreamId]` attribute enables zero-reflection stream ID extraction:

**Without [StreamId] (reflection)**:
```csharp{title="Zero Reflection and AOT" description="Without [StreamId] (reflection):" category="Reference" difficulty="BEGINNER" tags=["Extending", "Attributes", "Zero", "Reflection"] unverified="counter-example — runtime reflection anti-pattern the generator replaces; deliberately not test-backed"}
// Runtime reflection - not AOT-compatible
var streamId = @event.GetType()
    .GetProperty("OrderId")
    ?.GetValue(@event) as Guid?;
```

**With [StreamId] (generated)**:
```csharp{title="Zero Reflection and AOT (2)" description="With [StreamId] (generated):" category="Reference" difficulty="BEGINNER" tags=["Extending", "Attributes", "Zero", "Reflection"] tests=["StreamIdGeneratorTests.GeneratedExtractor_WithEvent_GeneratesTryResolveAsGuidAsync"]}
// Compile-time code generation - AOT-compatible
private static Guid? TryExtractAsGuid(OrderCreated @event) {
  return @event.OrderId;  // Direct property access
}
```

Benefits:
- Works with Native AOT
- Zero runtime overhead
- Type-safe at compile-time
- No reflection allocations

## See Also

- [GenerateStreamId Attribute](./generatestreamid) - Auto-generate StreamIds at dispatch time
- [StreamKey Attribute](./streamkey) - Historical `[StreamKey]` attribute, unified into `[StreamId]`
- Event Sourcing - Understanding aggregates and streams
- Source Generators - How generators create extraction methods
- AOT Compatibility - Native AOT requirements

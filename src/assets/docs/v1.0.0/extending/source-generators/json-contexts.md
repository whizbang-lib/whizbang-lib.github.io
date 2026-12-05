---
title: JSON Contexts
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Source Generators
order: 5
description: >-
  AOT-compatible JSON serialization with compile-time JsonSerializerContext
  generation - zero reflection for Native AOT
tags: >-
  source-generators, json, serialization, aot, native-aot, system-text-json,
  zero-reflection
codeReferences:
  - src/Whizbang.Generators/MessageJsonContextGenerator.cs
  - src/Whizbang.Generators/Templates/Snippets/JsonContextSnippets.cs
  - src/Whizbang.Generators/Templates/WhizbangJsonContextFacadeTemplate.cs
  - src/Whizbang.Generators/Templates/WhizbangJsonContextTemplate.cs
  - src/Whizbang.Generators/Templates/MessageJsonContextInitializerTemplate.cs
  - src/Whizbang.Core/Attributes/WhizbangSerializableAttribute.cs
  - src/Whizbang.Core/Serialization/JsonContextRegistry.cs
testReferences:
  - tests/Whizbang.Generators.Tests/MessageJsonContextGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/MessageJsonContextRenameAliasTests.cs
  - tests/Whizbang.Generators.Tests/MessageJsonContextPropertyNameTests.cs
  - tests/Whizbang.Generators.Component.Tests/MessageJsonContextMethodLimitTests.cs
  - tests/Whizbang.Core.Tests/Serialization/GeneratedContextJsonPropertyNameTests.cs
lastMaintainedCommit: '01f07906'
---

# JSON Contexts

The **MessageJsonContextGenerator** discovers all message types (`ICommand`, `IEvent`) at compile-time and generates a `JsonSerializerContext` with `JsonTypeInfo` for **AOT-compatible JSON serialization**. This enables Native AOT deployments with zero reflection overhead.

## Why JSON Source Generation?

**Problem**: Traditional `JsonSerializer` uses **reflection** at runtime:

```csharp{title="Why JSON Source Generation?" description="Problem: Traditional JsonSerializer uses reflection at runtime:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Why", "JSON"] unverified="counter-example — reflection-based serialization, intentionally not AOT-compatible"}
// ❌ Reflection-based (not AOT-compatible)
var json = JsonSerializer.Serialize(message);  // Scans type at runtime!
var deserialized = JsonSerializer.Deserialize<CreateOrder>(json);  // Reflection!
```

**Issues with Reflection**:
- ❌ **Not AOT Compatible**: Native AOT trims reflection metadata
- ❌ **Slow First Call**: ~50-100ms to scan type and build metadata
- ❌ **Runtime Overhead**: Type analysis on every new type
- ❌ **Large Binary Size**: Includes all reflection infrastructure

**Solution**: **Source-Generated JsonSerializerContext**:

```csharp{title="Why JSON Source Generation? (2)" description="Solution: Source-Generated JsonSerializerContext:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Why", "JSON"] unverified="consumer usage of the generated context, not generator output verified by a mapped test"}
// ✅ AOT-compatible (compile-time metadata)
var options = new JsonSerializerOptions {
    TypeInfoResolver = new WhizbangJsonContext()  // Generated at compile-time
};

var json = JsonSerializer.Serialize(message, options);  // Zero reflection!
var deserialized = JsonSerializer.Deserialize<CreateOrder>(json, options);
```

**Benefits**:
- ✅ **AOT Compatible**: No reflection, full Native AOT support
- ✅ **Fast**: Zero runtime type analysis (~100x faster first call)
- ✅ **Small Binary**: No reflection infrastructure needed
- ✅ **Explicit**: All serialized types visible at compile-time

---

## How It Works

### 1. Compile-Time Discovery

```mermaid{caption="Compile-time discovery pipeline — the generator scans messages, nested types, collections, and WhizbangId converter types, then emits the MessageJsonContext implementation, the WhizbangJsonContext facade, and the module-initializer registration." tests=["MessageJsonContextGeneratorTests.Generator_WithSingleCommand_GeneratesWhizbangJsonContextAsync", "MessageJsonContextGeneratorTests.Generator_Initializer_HasModuleInitializerAttributeAsync", "MessageJsonContextGeneratorTests.Generator_ReportsDiagnostic_ForDiscoveredMessageTypeAsync"]}
flowchart TD
    Generator["MessageJsonContextGenerator (Roslyn)<br/><br/>Discovers:<br/>1. Messages (ICommand, IEvent, [WhizbangSerializable])<br/>2. Nested types (OrderItem in List&lt;OrderItem&gt;)<br/>3. Collection/array/dictionary/enum types<br/>4. WhizbangId converter types (ProductIdJsonConverter)"]
    Generated["Generated Files<br/><br/>1. MessageJsonContext.g.cs<br/>— JsonTypeInfo for all discovered types<br/><br/>2. WhizbangJsonContext.g.cs (facade)<br/>— Chains contexts + CreateOptions()<br/><br/>3. MessageJsonContextInitializer.g.cs<br/>— [ModuleInitializer] JsonContextRegistry registration"]

    Generator --> Generated

    class Generator layer-infrastructure
    class Generated layer-core
```

---

### 2. Generated Code

**WhizbangJsonContext.g.cs** (facade) — note this is a hand-rolled resolver chain, **not** an STJ `[JsonSerializable]` attribute context:

```csharp{title="Generated Code" description="**WhizbangJsonContext." category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "Generated", "Code"] tests=["MessageJsonContextGeneratorTests.Generator_WithSingleCommand_GeneratesWhizbangJsonContextAsync"]}
namespace MyApp.Generated;

/// <summary>
/// Generated JSON type resolver for MyApp.
/// Chains four contexts:
/// 1. WhizbangIdJsonContext from Whizbang.Core (MessageId, CorrelationId)
/// 2. WhizbangIdJsonContext from this assembly (local WhizbangId types)
/// 3. MessageJsonContext (discovered messages in this assembly)
/// 4. InfrastructureJsonContext (MessageHop, SecurityContext, etc. from Whizbang.Core)
/// </summary>
public class WhizbangJsonContext : JsonSerializerContext, IJsonTypeInfoResolver {
    public static WhizbangJsonContext Default { get; } = new();

    public static JsonSerializerOptions CreateOptions() {
        var resolvers = new[] {
            (IJsonTypeInfoResolver)global::Whizbang.Core.Generated.WhizbangIdJsonContext.Default,
            (IJsonTypeInfoResolver)WhizbangIdJsonContext.Default,   // local WhizbangId types
            (IJsonTypeInfoResolver)MessageJsonContext.Default,
            (IJsonTypeInfoResolver)global::Whizbang.Core.Generated.InfrastructureJsonContext.Default
        };

        var options = new JsonSerializerOptions {
            TypeInfoResolver = JsonTypeInfoResolver.Combine(resolvers),
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
        };

        // Register WhizbangId converters (inferred by naming convention)
        options.Converters.Add(new ProductIdJsonConverter());
        options.Converters.Add(new OrderIdJsonConverter());

        return options;
    }

    // GetTypeInfo delegates to the combined resolver (both the
    // JsonSerializerContext override and the IJsonTypeInfoResolver implementation)
}
```

**MessageJsonContext.g.cs** (implementation). The shape below is abbreviated; see
[Staying Under the Per-Type Method Limit](#method-limit) for why it is laid out this way:

```csharp{title="Generated Code - MessageJsonContext" description="**MessageJsonContext." category="Internals" difficulty="ADVANCED" tags=["Extending", "Source-Generators", "Generated", "Code"] tests=["MessageJsonContextGeneratorTests.Generator_GeneratesGetTypeInfoSwitchAsync", "MessageJsonContextGeneratorTests.Generator_MessageWithMultipleProperties_GeneratesValidJsonObjectCreatorAsync", "MessageJsonContextGeneratorTests.Generator_WithGetOnlyProperty_UsesNullSetterAsync", "MessageJsonContextGeneratorTests.Generator_GeneratesMessageEnvelopeFactoryMethodAsync", "MessageJsonContextGeneratorTests.Generator_MultipleEventsWithSameNestedType_DeduplicatesCorrectlyAsync", "MessageJsonContextGeneratorTests.Generator_WithCompositeEvent_EnvelopeIsDispatchable_NotJustNameRegisteredAsync"]}
using System;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;

namespace MyApp.Generated;

public partial class MessageJsonContext : JsonSerializerContext, IJsonTypeInfoResolver {
    // Singleton used in resolver chains
    public static MessageJsonContext Default { get; } = new();

    // One generic factory builds MessageEnvelope<T> metadata for every message type
    private JsonTypeInfo<global::Whizbang.Core.Observability.MessageEnvelope<TMessage>> CreateMessageEnvelope<TMessage>(JsonSerializerOptions options) {
        // MessageId, Payload, Hops, Target, StateOnly, Priority, ... declared once here
    }

    // Per-type factories live in nested classes of bounded size
    private static class MessageTypeMetadata0 {
        internal static JsonTypeInfo<global::MyApp.Commands.CreateOrder> Create_MyApp_Commands_CreateOrder(MessageJsonContext context, JsonSerializerOptions options) {
            var objectInfo = new JsonObjectInfoValues<global::MyApp.Commands.CreateOrder> {
                ObjectWithParameterizedConstructorCreator = static args => new global::MyApp.Commands.CreateOrder(
                    (Guid)args[0],
                    (Guid)args[1],
                    (List<OrderItem>)args[2]
                ),
                PropertyMetadataInitializer = _ => CreatePropertiesFor_MyApp_Commands_CreateOrder(context, options),
                ConstructorParameterMetadataInitializer = () => CreateCtorParamsFor_MyApp_Commands_CreateOrder()
            };

            var jsonTypeInfo = JsonMetadataServices.CreateObjectInfo(options, objectInfo);
            jsonTypeInfo.OriginatingResolver = context;
            return jsonTypeInfo;
        }

        // CreatePropertiesFor_... and CreateCtorParamsFor_... follow
    }

    // Type resolver - matches type to JsonTypeInfo
    public override JsonTypeInfo? GetTypeInfo(Type type) {
        if (type == typeof(global::MyApp.Commands.CreateOrder)) {
            return MessageTypeMetadata0.Create_MyApp_Commands_CreateOrder(this, options);
        }

        if (type == typeof(MessageEnvelope<global::MyApp.Commands.CreateOrder>)) {
            return CreateMessageEnvelope<global::MyApp.Commands.CreateOrder>(options);
        }

        // ... more types

        return null;  // Not handled by this context
    }
}
```

---

## Serializing Additional Types {#serializing-additional-types}

By default, the `MessageJsonContextGenerator` automatically discovers types that implement `ICommand` or `IEvent`. However, many applications have additional types that need JSON serialization but don't fall into these categories.

### WhizbangSerializableAttribute

Use the `[WhizbangSerializable]` attribute to mark any type for automatic inclusion in the generated JSON context:

```csharp{title="WhizbangSerializableAttribute" description="Use the [WhizbangSerializable] attribute to mark any type for automatic inclusion in the generated JSON context:" category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "WhizbangSerializableAttribute"] unverified="attribute definition from Whizbang.Core, not generator output"}
namespace Whizbang;

/// <summary>
/// Marks a type for automatic inclusion in the generated JSON serialization context.
/// </summary>
/// <remarks>
/// Use this attribute on types that need JSON serialization but don't implement
/// ICommand or IEvent (e.g., DTOs, value objects, JSONB column types).
/// The MessageJsonContextGenerator will discover these types and include them
/// in the generated JsonSerializerContext for AOT-compatible serialization.
/// </remarks>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Struct, AllowMultiple = false, Inherited = false)]
public sealed class WhizbangSerializableAttribute : Attribute { }
```

**Usage Example**:

```csharp{title="WhizbangSerializableAttribute - ProductDto" description="Usage Example:" category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "WhizbangSerializableAttribute"] tests=["MessageJsonContextGeneratorTests.Generator_TypeWithWhizbangSerializableAttribute_IsDiscoveredAsync"]}
using Whizbang;

// Perspective lens DTOs (read models)
[WhizbangSerializable]
public record ProductDto {
  public required Guid ProductId { get; init; }
  public required string Name { get; init; }
  public required decimal Price { get; init; }
}

// API response models
[WhizbangSerializable]
public record OrderSummary {
  public required Guid OrderId { get; init; }
  public required string Status { get; init; }
  public required decimal Total { get; init; }
}

// JSONB column types
[WhizbangSerializable]
public record AddressDetails {
  public required string Street { get; init; }
  public required string City { get; init; }
  public required string PostalCode { get; init; }
}

// Value objects
[WhizbangSerializable]
public record MoneyValue {
  public required decimal Amount { get; init; }
  public required string Currency { get; init; }
}
```

### Common Use Cases

| Type | Description | Example |
|------|-------------|---------|
| **Perspective DTOs** | Read models returned by lens queries | `ProductDto`, `OrderSummary` |
| **API Responses** | Custom response types for REST/GraphQL | `PagedResult<T>`, `ApiError` |
| **JSONB Columns** | Complex types stored as JSON in PostgreSQL | `AddressDetails`, `Metadata` |
| **Value Objects** | Domain value types | `MoneyValue`, `GeoLocation` |
| **Nested Types** | Types used within commands/events | `OrderItem`, `LineItem` |

### How It Works

1. **Discovery**: Generator scans for `[WhizbangSerializable]` attribute at compile-time
2. **Registration**: Marked types are added to the generated `JsonSerializerContext`
3. **AOT Compatible**: Full Native AOT support with zero reflection

**Generated Code**: marked types get `JsonTypeInfo` factories in `MessageJsonContext.g.cs` alongside commands and events, and are registered by name with `JsonContextRegistry` in the module initializer so cross-assembly, by-name resolution works:

```csharp{title="How It Works" description="Generated Code:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Works"] tests=["MessageJsonContextGeneratorTests.Generator_Initializer_HasModuleInitializerAttributeAsync"]}
// MessageJsonContextInitializer.g.cs (module initializer, runs at assembly load)
public static class MessageJsonContextInitializer {
    [ModuleInitializer]
    public static void Initialize() {
        JsonContextRegistry.RegisterContext(MessageJsonContext.Default);
        // + RegisterTypeName / RegisterDerivedType calls for each discovered type:
        //   CreateOrder (ICommand), OrderCreated (IEvent),
        //   ProductDto, OrderSummary, AddressDetails ([WhizbangSerializable])
    }
}
```

### Best Practices

**DO**:
- Mark all DTOs returned from lens queries
- Mark complex types stored in JSONB columns
- Mark value objects used across API boundaries

**DON'T**:
- Mark types that implement `ICommand` or `IEvent` (already discovered)
- Mark internal implementation types (not needed)
- Mark types from external assemblies (use their own context)

---

## Property Names on the Wire {#property-names}

The generated context names each property the way System.Text.Json does:

- **`[JsonPropertyName("…")]`** on a property: that name is written and read.
- **No attribute:** the C# property name, exactly as declared. The context does not apply a
  `PropertyNamingPolicy`; a message without the attribute keeps its C# names on the wire and in stored
  events regardless of the serializer options.
- **`[JsonIgnore]`** (or `Condition = Always`): the property is left out of the contract, so it is
  neither written nor read.
- **Conditional `[JsonIgnore]`**: the property stays in the contract and is skipped only when writing,
  as System.Text.Json does. `WhenWritingNull` skips a null value, `WhenWritingDefault` skips the
  type's default value (`null`, `false`, `0`, …), and `WhenWriting` never writes it. `Never` always
  writes it. `WhenReading` is accepted but reads are not filtered: the property is written and read.

```csharp{title="Shortening wire names" description="[JsonPropertyName] on a positional record's properties" category="Serialization" difficulty="BEGINNER" tags=["Serialization","JSON","Messages"] tests=["GeneratedContextJsonPropertyNameTests.GeneratedContext_WritesAndReadsTheAttributeNamesAsync"]}
public sealed record ItemsCountedEvent(
    [property: StreamId] Guid BatchId,
    [property: JsonPropertyName("n")] int Count,
    [property: JsonPropertyName("src")] string Source,
    string Label) : IEvent {
  [JsonIgnore]
  public string Scratch { get; set; } = "";
}

// {"BatchId":"…","n":3,"src":"import","Label":"batch"}
```

On a positional record, target the property (`[property: JsonPropertyName("n")]`); the attribute is
not valid on the constructor parameter alone. Constructor parameters still bind by their C# name, so
the renamed property deserializes through the constructor as before. The attribute is read from the
property as declared on the type: an override without the attribute uses its C# name, as it does in
System.Text.Json.

Before this behavior, a conditional `[JsonIgnore]` removed the property outright, so a value that
should have been written whenever it was set was never written. A `PerspectiveScope` carried inside a
message lost its tenant, user and extension values this way; it now round-trips intact.

Typical reasons to use it: keeping a large payload under the transport's body-offload threshold by
shortening names, or matching an external schema so the generated context and a plain
`JsonSerializer` produce the same JSON.

:::warning
Renaming a property that is already on the wire or in stored events is a breaking change for that
data. Events written under the old name no longer populate the property when read back. Only types
that add the attribute are affected; add it when a message is introduced, or handle the old name
through an upcaster or migration.
:::

## Constructors and Positional Records {#constructors}

The generated context builds a message through a public constructor when one takes the type's leading
writable properties, in declaration order. Those properties are passed to the constructor; any
remaining writable properties are set in an object initializer after it. This lets a positional record
derive from a base record that contributes its own init members:

```csharp{title="Positional record over a base with members" description="The positional member goes to the constructor; the base record's init members are set after it." category="Serialization" difficulty="INTERMEDIATE" tags=["Serialization","JSON","Records"] tests=["PositionalOpeningBalanceRoundTripTests.GeneratedContext_RoundTripsThePositionalMemberAndTheBaseMembersAsync", "MessageJsonContextPositionalRecordTests.Generator_APositionalRecordDerivingFromOpeningBalance_PassesThePositionalMemberAndInitializesTheBaseAsync"]}
public sealed record AccountOpened(decimal Balance) : OpeningBalance;

// Generated creator (shape):
// static args => new AccountOpened((decimal)args[0]) {
//   PredecessorFinalVersion = ..., PredecessorStreamId = ..., SuccessorStreamId = ...
// }
```

| Behavior | Why | Verified by |
|---|---|---|
| A constructor is used only when its parameters are the type's leading writable properties, in order. Matching by name alone is not enough. | A constructor whose parameters were matched by name but not position could receive its arguments in the wrong slots; matching by position rules that out. | {verified: MessageJsonContextPositionalRecordTests.Generator_ConstructorsThatDoNotTakeTheLeadingProperties_AreNotUsedAsync} |
| Writable properties the constructor does not take are set in an object initializer after it. | A base record's init members are not constructor parameters of the derived positional record, and they still have to be read back. | {verified: MessageJsonContextPositionalRecordTests.Generator_APositionalRecordWithAMemberContributingBase_CarriedByAMessage_CompilesAsync, MessageJsonContextPositionalRecordTests.Generator_APositionalDerivedTypeOfAPolymorphicBase_CompilesAsync} |

Before this behavior, such a record failed to compile with CS7036, because the generator fell back to
a parameterless constructor the record does not have. The property form still works unchanged.

## Discovery Patterns

### Pattern 1: Command/Event Discovery

```csharp{title="Pattern 1: Command/Event Discovery" description="Pattern 1: Command/Event Discovery" category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "Pattern", "Command"] tests=["MessageJsonContextGeneratorTests.Generator_WithSingleCommand_GeneratesWhizbangJsonContextAsync", "MessageJsonContextGeneratorTests.Generator_WithMultipleMessages_GeneratesAllFactoriesAsync"]}
// Commands and events are auto-discovered
public record CreateOrder(
    Guid OrderId,
    Guid CustomerId,
    List<OrderItem> Items
) : ICommand;  // ← Discovered

public record OrderCreated(
    Guid OrderId,
    Guid CustomerId,
    decimal Total,
    DateTimeOffset CreatedAt
) : IEvent;  // ← Discovered
```

**Result**: `JsonTypeInfo<CreateOrder>` and `JsonTypeInfo<OrderCreated>` generated.

---

### Pattern 2: Nested Type Discovery

```csharp{title="Pattern 2: Nested Type Discovery" description="Pattern 2: Nested Type Discovery" category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "Pattern", "Nested"] tests=["MessageJsonContextGeneratorTests.Generator_MessageWithNestedCustomType_DiscoversAndGeneratesForBothAsync"]}
// Command uses OrderItem (nested type)
public record CreateOrder(
    Guid OrderId,
    Guid CustomerId,
    List<OrderItem> Items  // ← OrderItem discovered automatically
) : ICommand;

// Nested type (not ICommand or IEvent)
public record OrderItem(
    Guid ProductId,
    int Quantity,
    decimal UnitPrice
);
```

**Result**: `JsonTypeInfo<OrderItem>` also generated (needed for `List<OrderItem>`).

---

### Pattern 3: Collection Type Discovery

```csharp{title="Pattern 3: Collection Type Discovery" description="Pattern 3: Collection Type Discovery" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Pattern", "Collection"] tests=["MessageJsonContextGeneratorTests.Generator_MessageWithNestedCustomType_DiscoversAndGeneratesForBothAsync"]}
// List<T> types discovered from properties
public record CreateOrder(
    Guid OrderId,
    List<OrderItem> Items  // ← List<OrderItem> discovered
) : ICommand;
```

**Result**: `JsonTypeInfo<List<OrderItem>>` generated for AOT compatibility.

---

### Pattern 4: WhizbangId Converter Discovery

```csharp{title="Pattern 4: WhizbangId Converter Discovery" description="Pattern 4: WhizbangId Converter Discovery" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Pattern", "WhizbangId"] unverified="illustrates converter inference by naming convention; mapped WhizbangId tests cover skip-generation, not CreateOptions registration"}
// Generator infers converters for *Id types
public record CreateOrder(
    ProductId ProductId,  // ← Infers ProductIdJsonConverter
    CustomerId CustomerId  // ← Infers CustomerIdJsonConverter
) : ICommand;
```

**Result**: Converters automatically registered in `CreateOptions()`:
```csharp{title="Pattern 4: WhizbangId Converter Discovery (2)" description="Result: Converters automatically registered in CreateOptions():" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Pattern", "WhizbangId"] unverified="generated CreateOptions converter registration not asserted by any mapped test"}
options.Converters.Add(new ProductIdJsonConverter());
options.Converters.Add(new CustomerIdJsonConverter());
```

---

## Usage

### Basic Serialization

```csharp{title="Basic Serialization" description="Basic Serialization" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Basic", "Serialization"] unverified="consumer serialization usage illustration"}
using MyApp.Generated;

// Create options with generated context
var options = WhizbangJsonContext.CreateOptions();

// Serialize (AOT-compatible, zero reflection)
var command = new CreateOrder(orderId, customerId, items);
var json = JsonSerializer.Serialize(command, options);

// Deserialize (AOT-compatible)
var deserialized = JsonSerializer.Deserialize<CreateOrder>(json, options);
```

---

### Dependency Injection

```csharp{title="Dependency Injection" description="Dependency Injection" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Dependency", "Injection"] unverified="consumer DI wiring illustration"}
// Program.cs
using MyApp.Generated;

var builder = WebApplication.CreateBuilder(args);

// Register JsonSerializerOptions with generated context
builder.Services.AddSingleton(WhizbangJsonContext.CreateOptions());

// Or configure JsonOptions for ASP.NET Core
builder.Services.Configure<JsonOptions>(options => {
    options.JsonSerializerOptions.TypeInfoResolver = new WhizbangJsonContext();
    options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});
```

---

### Outbox/Inbox Serialization

```csharp{title="Outbox/Inbox Serialization" description="Outbox/Inbox Serialization" category="Internals" difficulty="INTERMEDIATE" tags=["Extending", "Source-Generators", "Outbox", "Inbox"] unverified="consumer OutboxPublisher domain illustration"}
public class OutboxPublisher {
    private readonly JsonSerializerOptions _jsonOptions;

    public OutboxPublisher() {
        _jsonOptions = WhizbangJsonContext.CreateOptions();
    }

    public async Task PublishAsync(object message, CancellationToken ct = default) {
        // Serialize with AOT-compatible context
        var json = JsonSerializer.Serialize(message, _jsonOptions);

        await _db.ExecuteAsync(
            "INSERT INTO wh_outbox (message_id, payload, ...) VALUES (@MessageId, @Payload::jsonb, ...)",
            new { MessageId = TrackedGuid.New(), Payload = json },  // UUIDv7, time-ordered
            cancellationToken: ct
        );
    }
}
```

---

## Staying Under the Per-Type Method Limit {#method-limit}

A .NET type holds at most **65,535 methods**: a type's method list is indexed by a 16-bit row number. An
assembly with a type past that limit still compiles, but it fails to load at runtime with
`TypeLoadException` ("contains more methods than the current implementation allows"), so every host that
loads it crashes at startup while the build stays green.

The generated `MessageJsonContext` therefore never lets members that are emitted per message type
accumulate in one type. The type to watch is often one the compiler creates: every non-capturing lambda in
a class lands in that class's single closure class (`<>c`), whichever partial file it was written in. The
context once wrote a getter lambda and a `ShouldSerialize` lambda for every envelope field of every
message type, all into one closure class, so a contracts assembly with about 1,375 message types crossed
the limit when two envelope fields were added.

The context is now laid out so that no type grows with the number of messages:

- **Envelope metadata is written once, for all messages.** One generic `CreateMessageEnvelope<TMessage>(options)`
  builds the `MessageEnvelope<T>` metadata for every message type. Its lambdas live in one generic closure
  class, so a new envelope field costs a constant number of methods whatever the message count.
- **`ShouldSerialize` predicates are shared.** Four static methods (`ShouldSerializeWhenNotNull`,
  `ShouldSerializeWhenNonZero`, `ShouldSerializeNever` and `ShouldSerializeWhenNotDefault<T>`) are written
  once per context, and a property assigns the method group instead of a lambda of its own.
- **Per-type factories are spread across nested classes.** Each type's metadata factories are static
  methods that take the context as a parameter. They are written into nested `MessageTypeMetadataN`
  classes, each filled to a budget of **2,048** methods (counting the lambdas the compiler moves into its
  closure class), so no class and no closure class approaches the limit however many types the assembly
  carries. A type heavier than the budget gets a class of its own.

What the generated code looks like, as the generator tests assert it:

```csharp{title="Shared envelope factory and per-type factories" description="The envelope factory is generic and called per message type; a type's own factory takes the context." category="Internals" difficulty="ADVANCED" tags=["Extending", "Source-Generators", "Generated", "Code", "AOT"] tests=["MessageJsonContextGeneratorTests.Generator_GeneratesMessageEnvelopeFactoryMethodAsync", "MessageJsonContextGeneratorTests.Generator_WithCompositeEvent_EnvelopeIsDispatchable_NotJustNameRegisteredAsync", "MessageJsonContextGeneratorTests.Generator_MultipleEventsWithSameNestedType_DeduplicatesCorrectlyAsync"]}
// Written once per context
CreateMessageEnvelope<TMessage>(JsonSerializerOptions options)

// Called from GetTypeInfo for each message type
return CreateMessageEnvelope<global::MyApp.Commands.CreateOrder>(options);

// A type's own factory is static and takes the context
JsonTypeInfo<global::TestApp.SharedItem> Create_TestApp_SharedItem(MessageJsonContext context, JsonSerializerOptions options)
```

```csharp{title="Shared ShouldSerialize predicates" description="A conditional [JsonIgnore] assigns a shared method group, not a lambda per property." category="Internals" difficulty="ADVANCED" tags=["Extending", "Source-Generators", "Generated", "Code", "Serialization"] tests=["MessageJsonContextPropertyNameTests.Generator_ConditionalJsonIgnore_KeepsThePropertyAndSkipsItOnlyWhenWritingAsync"]}
properties[n].ShouldSerialize = ShouldSerializeWhenNotNull;          // WhenWritingNull
properties[n].ShouldSerialize = ShouldSerializeWhenNotDefault<bool>; // WhenWritingDefault
properties[n].ShouldSerialize = ShouldSerializeNever;                // WhenWriting
```

Measured on a synthetic set of 5,000 message types:

| | Before | After |
|---|---|---|
| Largest generated type | 160,023 methods | 962 methods |
| Generated methods per message type | 37 | 8 |
| Assembly load | `TypeLoadException` | Loads |

The wire format is unchanged: every envelope round-trips byte-identical to the output of the earlier
layout. No action is needed beyond rebuilding against the new package.

### Design choices {#method-limit-design-choices}

| Behavior | Why | Verified by |
|---|---|---|
| No generated type reaches half the CLR limit (32,767 methods), measured on 5,000 message types. | A type past 65,535 methods fails to load at runtime while the build stays green; half the limit leaves headroom for growth. | {verified: MessageJsonContextMethodLimitTests.Generator_LargeMessageSet_EveryTypeStaysFarBelowTheClrMethodLimitAsync} |
| The assembly carrying 5,000 message types loads, compiler-generated closure classes included. | Loading every type is where the oversized closure class threw. | {verified: MessageJsonContextMethodLimitTests.Generator_LargeMessageSet_AssemblyLoadsAndEveryTypeResolvesAsync} |
| A message type costs at most 8 generated methods; envelope fields cost a constant, not a method per message type. | The envelope's fields are the same for every `MessageEnvelope<T>`, so their accessors are written once; a per-message envelope accessor would push a large set past the limit. | {verified: MessageJsonContextMethodLimitTests.Generator_EnvelopeFields_CostAConstantNotAPerMessageMethodAsync} |
| Each envelope field's wire name appears once in the generated source, however many message types the context carries. | The envelope metadata is declared once in the shared generic factory. | {verified: MessageJsonContextMethodLimitTests.Generator_EnvelopeFieldWireNames_AppearOnceWhateverTheMessageCountAsync} |
| Every envelope, stamped and unstamped, round-trips byte-identical to the earlier layout's output. | The layout change must not change the wire. | {verified: MessageJsonContextMethodLimitTests.Generator_LargeMessageSet_EveryEnvelopeRoundTripsThroughTheGeneratedContextAsync} |
| The generic envelope factory fully qualifies the envelope, hop and message-id types. | A namespace that declares its own `MessageEnvelope<T>`, `MessageHop` or `MessageId` would otherwise capture the reference and fail to compile. | {verified: MessageJsonContextMethodLimitTests.Generator_NamespaceDeclaringItsOwnEnvelopeTypes_StillCompilesTheGenericEnvelopeFactoryAsync} |

---

## Performance

### Benchmark: First Serialization

| Method | Overhead | Notes |
|--------|----------|-------|
| **Generated Context** | ~5ms | Compile-time metadata |
| **Reflection** | ~100ms | Runtime type analysis |

**20x faster** on first call!

### Subsequent Calls

| Method | Overhead | Notes |
|--------|----------|-------|
| **Generated Context** | ~100ns | Direct property access |
| **Reflection** | ~150ns | Cached reflection metadata |

**1.5x faster** on subsequent calls (minimal difference after warm-up).

---

## Native AOT Compatibility

### Publish Native AOT

```xml{title="Publish Native AOT" description="Publish Native AOT" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Publish", "Native"]}
<!-- MyApp.csproj -->
<PropertyGroup>
  <PublishAot>true</PublishAot>
</PropertyGroup>
```

**Build**:
```bash{title="Publish Native AOT (2)" description="Publish Native AOT" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Publish", "Native"]}
dotnet publish -c Release

# Output:
Generating native code...
  MyApp.dll -> MyApp.exe (Native AOT)
  Binary size: 12.5 MB (includes JSON context)
  Startup time: < 10ms
```

**Verification**:
```bash{title="Publish Native AOT (3)" description="Verification:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Publish", "Native"]}
# Check binary doesn't use reflection
nm MyApp.exe | grep -i "reflection"
# No results = success!
```

---

## Diagnostics

### WHIZ011: JSON Serializable Type Discovered

**Severity**: Info

**Message**: `Found {1} type '{0}' - adding to JsonSerializerContext for AOT-compatible serialization`

**Example**:
```
info WHIZ011: Found command type 'CreateOrder' - adding to JsonSerializerContext for AOT-compatible serialization
info WHIZ011: Found nested type 'OrderItem' - adding to JsonSerializerContext for AOT-compatible serialization
info WHIZ011: Found collection type 'List<OrderItem>' - adding to JsonSerializerContext for AOT-compatible serialization
info WHIZ011: Found enum type 'OrderStatus' - adding to JsonSerializerContext for AOT-compatible serialization
```

Reported for every discovered message, nested type, collection/array/dictionary type, and enum.

---

### WHIZ072: Polymorphic Base Type Discovered

**Severity**: Info

**Message**: `Discovered polymorphic base type '{0}' with {1} derived type(s) for automatic JSON serialization`

See [Polymorphic Serialization](polymorphic-serialization.md) for details.

---

## Best Practices

### DO ✅

- ✅ **Use WhizbangJsonContext.CreateOptions()** for all JSON serialization
- ✅ **Mark all messages as public** (generator only processes public types)
- ✅ **Use records with primary constructors** for best JSON support
- ✅ **Test Native AOT** deployment early (catches issues sooner)
- ✅ **Include nested types** in same assembly as messages

### DON'T ❌

- ❌ Use reflection-based JsonSerializer (defeats AOT)
- ❌ Mark messages as internal (won't be discovered)
- ❌ Use complex custom converters (may not be AOT-compatible)
- ❌ Serialize types from other assemblies without their context
- ❌ Skip testing with `PublishAot=true`

---

## Troubleshooting

### Problem: Type Not Serializable in Native AOT

**Symptoms**: Serialization throws `NotSupportedException` in AOT build.

**Cause**: Type not included in generated context.

**Solution**:
1. Verify type is public
2. Verify type implements `ICommand`/`IEvent`, or mark it with `[WhizbangSerializable]`
3. Rebuild project to regenerate context

```csharp{title="Problem: Type Not Serializable in Native AOT" description="Solution: 1." category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Problem:", "Type"] tests=["MessageJsonContextGeneratorTests.Generator_InternalCommand_SkipsNonPublicTypeAsync"]}
// ❌ Internal type (not discovered)
internal record CreateOrder(...) : ICommand;

// ✅ Public type (discovered)
public record CreateOrder(...) : ICommand;
```

### Problem: Nested Type Not Found

**Symptoms**: `List<OrderItem>` fails to serialize.

**Cause**: `OrderItem` not public or in different assembly.

**Solution**: Make nested types public in same assembly:
```csharp{title="Problem: Nested Type Not Found" description="Solution: Make nested types public in same assembly:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Problem:", "Nested"] tests=["MessageJsonContextGeneratorTests.Generator_MessageWithNestedCustomType_DiscoversAndGeneratesForBothAsync"]}
// ✅ Public nested type
public record OrderItem(Guid ProductId, int Quantity);
```

### Problem: WhizbangId Converter Not Registered

**Symptoms**: `ProductId` serializes as `{}` instead of GUID value.

**Cause**: Converter not auto-discovered (name doesn't match convention).

**Solution**: Ensure converter follows naming convention:
```csharp{title="Problem: WhizbangId Converter Not Registered" description="Solution: Ensure converter follows naming convention:" category="Internals" difficulty="BEGINNER" tags=["Extending", "Source-Generators", "Problem:", "WhizbangId"] unverified="hand-written converter illustration for troubleshooting"}
// Type: ProductId
// Converter: ProductIdJsonConverter (must match!)
public class ProductIdJsonConverter : JsonConverter<ProductId> {
    // Implementation...
}
```

---

## Further Reading

**Source Generators**:
- [Receptor Discovery](receptor-discovery.md) - Compile-time receptor discovery
- [Perspective Discovery](perspective-discovery.md) - Compile-time perspective discovery
- [Message Registry](message-registry.md) - VSCode extension integration
- [Aggregate IDs](aggregate-ids.md) - [StreamId] discovery and extraction

**Core Concepts**:
- [Message Context](../../fundamentals/messages/message-context.md) - MessageId, CorrelationId, CausationId

**Messaging**:
- [Outbox Pattern](../../messaging/outbox-pattern.md) - Reliable event publishing
- [Inbox Pattern](../../messaging/inbox-pattern.md) - Exactly-once processing

**Advanced**:
- [Native AOT Deployment](../../operations/deployment/native-aot.md) - Full AOT deployment guide

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

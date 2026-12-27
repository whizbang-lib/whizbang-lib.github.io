---
title: "WhizbangIds: Strongly-Typed Identity Values"
pageType: concept
verifiedAgainstCommit: 'ec5e0b069'
verifiedDate: 2026-12-13
version: 1.0.0
category: "Core Concepts"
order: 24
description: >-
  Whizbang uses strongly-typed identity values based on UUIDv7 for all identifiers.
  Provides compile-time type safety, prevents ID mixing, and enables AOT-compatible
  dependency injection with source-generated value types and TrackedGuid metadata.
tags: 'whizbang-ids, identity, uuidv7, tracked-guid, type-safety, value-objects, time-ordering, guid-interception, derived-ids, derive-from'
codeReferences:
  - src/Whizbang.Core/ValueObjects/NameBasedGuid.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperPostgresPerspectiveStore.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveStore.cs
  - src/Whizbang.Core/IWhizbangId.cs
  - src/Whizbang.Core/ValueObjects/WhizbangId.cs
  - src/Whizbang.Core/ValueObjects/TrackedGuid.cs
  - src/Whizbang.Core/ValueObjects/GuidMetadata.cs
  - src/Whizbang.Core/ValueObjects/TrackedGuidJsonConverter.cs
  - src/Whizbang.Core/WhizbangIdProviderRegistry.cs
  - src/Whizbang.Core/WhizbangIdProvider.cs
  - src/Whizbang.Core/IWhizbangIdProvider.cs
  - src/Whizbang.Core/IWhizbangIdProviderGeneric.cs
  - src/Whizbang.Core/Uuid7IdProvider.cs
  - src/Whizbang.Core/WhizbangIdServiceCollectionExtensions.cs
  - src/Whizbang.Core/WhizbangIdAttribute.cs
  - src/Whizbang.Core/UuidVersions.cs
  - src/Whizbang.Core/WhizbangIdForms.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/WhizbangIdTypeMapping.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/StrongIdScalarRewrite.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/StrongIdToleranceRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/StrongIdScalarRewriteStep.cs
  - src/Whizbang.Data.Postgres/BatchedRewriteRunner.cs
  - src/Whizbang.Data.Postgres/StrongIdDocumentGate.cs
  - src/Whizbang.Core/Perspectives/WhizbangIdDocumentForm.cs
  - src/Whizbang.Data.Postgres/StrongIdDocumentGateStep.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/StrongIdSetterFormRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/StrongIdDocumentTarget.cs
  - src/Whizbang.Data.Postgres/PostgresServerDatabase.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/ServerDatabaseNameInterceptor.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/WhizbangIdMigrationsModelDiffer.cs
  - src/Whizbang.Generators/Templates/Snippets/WhizbangIdJsonSnippets.cs
  - src/Whizbang.Generators/Templates/Snippets/WhizbangIdRuleSnippets.cs
  - src/Whizbang.Core/Messaging/StrongIdDerivation.cs
  - src/Whizbang.Core/Messaging/Handling.cs
  - src/Whizbang.Core/Messaging/LocalInvocationIdentity.cs
  - src/Whizbang.Core/Messaging/HandlingDerivationScheme.cs
  - src/Whizbang.Core/Messaging/LocalReceptorHandlingScope.cs
  - src/Whizbang.Data.Postgres/Migrations/740_ARetryKeepsTheIdsItsFirstRunDerived.sql
  - src/Whizbang.Generators/WhizbangIdDeclaration.cs
  - src/Whizbang.Generators/Analyzers/StrongIdDeriveFromAnalyzer.cs
  - src/Whizbang.Core/SuppressGuidInterceptionAttribute.cs
  - src/Whizbang.Core/SuppressGuidOrderingValidationAttribute.cs
  - src/Whizbang.Core/Validation/GuidOrderingSuppressions.cs
  - src/Whizbang.Generators/GuidOrderingSuppressionRegistryGenerator.cs
  - src/Whizbang.Core/Configuration/WhizbangOptions.cs
  - src/Whizbang.Core/Validation/GuidOrderingValidator.cs
  - src/Whizbang.Core/Validation/GuidOrderingException.cs
  - src/Whizbang.Core/Validation/FrameworkNonTimeOrderedIds.cs
  - src/Whizbang.Core/Observability/GuidOrderingMetrics.cs
  - src/Whizbang.Generators/NonTimeOrderedIdAnalyzer.cs
  - src/Whizbang.Generators/WhizbangIdGenerator.cs
  - src/Whizbang.Generators/GuidInterceptorGenerator.cs
  - src/Whizbang.Generators/GuidUsageAnalyzer.cs
  - tools/Whizbang.Migrate/Transformers/GuidToTrackedGuidTransformer.cs
testReferences:
  - tests/Whizbang.Core.Tests/ValueObjects/NameBasedGuidTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/TrackedGuidTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/TrackedGuidJsonConverterTests.cs
  - tests/Whizbang.Core.Component.Tests/ValueObjects/TrackedGuidMonotonicityTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/GuidMetadataTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdVersionAcceptanceTests.cs
  - tests/Whizbang.Generators.Tests/WhizbangIdAcceptAnyVersionTests.cs
  - tests/Whizbang.Generators.Tests/WhizbangIdVersionsTests.cs
  - tests/Whizbang.Generators.Tests/WhizbangIdGrandfatheredTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdGrandfatheredTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/WhizbangIdDocumentStorageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/StrongIdScalarRewriteIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/WhizbangIdModelTimingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/GraphQLWhizbangIdFilterIndexTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/StrongIdDocumentGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/WhizbangIdEntityColumnTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStrongIdDocumentGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveUpsertStrongIdFormTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/StrongIdPooledDatabaseNameTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/StrongIdTrackedSaveFormTests.cs
  - tests/Whizbang.Core.Tests/WhizbangIdJsonConverterReadTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingStreamIdByTypeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StrongIdDerivationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LocalInvokeDeriveFromTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LocalInvocationIdentityTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LocalReceptorHandlingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FetchInboxBatchDerivationSchemeSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimDerivationSchemeSqlTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdDeriveFromTests.cs
  - tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs
  - tests/Whizbang.Core.Tests/WhizbangIdAttributeTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdProviderTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdProviderRegistryTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/Uuid7IdProviderTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/IWhizbangIdProviderGenericTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingValidatorTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingEntryPointValidationTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingInMemoryAppendTests.cs
  - tests/Whizbang.Core.Tests/Validation/FrameworkNonTimeOrderedIdsTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingSuppressionTests.cs
  - tests/Whizbang.Core.Tests/Validation/GuidOrderingInboxStreamIdTests.cs
  - tests/Whizbang.Generators.Tests/GuidOrderingSuppressionRegistryGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/NonTimeOrderedIdAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/GuidOrderingRefusalMatrixTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/GuidOrderingEntryPointGuardTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperGuidOrderingRefusalMatrixTests.cs
  - tests/Whizbang.Generators.Tests/GuidInterceptorRuntimeTests.cs
  - tests/Whizbang.Generators.Tests/WhizbangIdGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/GuidInterceptorGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/ThirdPartyGuidInterceptionTests.cs
  - tests/Whizbang.Generators.Tests/GuidUsageAnalyzerTests.cs
  - tests/Whizbang.Migrate.Tests/Transformers/GuidToTrackedGuidTransformerTests.cs
lastMaintainedCommit: 'ec5e0b069'
---

# WhizbangIds: Strongly-Typed Identity Values

Whizbang uses strongly-typed identity values based on UUIDv7 for all identifiers. This provides type safety, prevents ID mixing mistakes, and enables AOT-compatible dependency injection.

## Overview

**WhizbangIds** are source-generated value types that:
- ✅ Wrap UUIDv7 GUIDs for time-ordered, database-friendly identities
- ✅ Provide compile-time type safety (can't mix OrderId with CustomerId)
- ✅ Support both static and DI-based ID generation
- ✅ Are fully AOT-compatible (zero reflection)
- ✅ Auto-register with DI via ModuleInitializer

## TrackedGuid: Metadata-Aware GUID Wrapper {#tracked-guid}

For scenarios where you need to work with raw GUIDs while preserving generation metadata, Whizbang provides `TrackedGuid`:

```csharp{title="TrackedGuid: Metadata-Aware GUID Wrapper" description="For scenarios where you need to work with raw GUIDs while preserving generation metadata, Whizbang provides TrackedGuid:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "TrackedGuid:", "Metadata-Aware"] tests=["TrackedGuidTests.TrackedGuid_New_IsTimeOrdered_ReturnsTrueAsync", "TrackedGuidTests.TrackedGuid_New_SubMillisecondPrecision_ReturnsTrueAsync", "TrackedGuidTests.TrackedGuid_New_Timestamp_ReturnsRecentTimeAsync", "TrackedGuidTests.TrackedGuid_New_HasSourceWhizbangMetadataAsync", "TrackedGuidTests.TrackedGuid_ImplicitToGuid_ReturnsUnderlyingValueAsync", "TrackedGuidTests.TrackedGuid_Parse_WithV7Guid_SetsVersion7MetadataAsync", "TrackedGuidTests.TrackedGuid_FromExternal_MarksAsSourceExternalAsync"]}
using Whizbang.Core.ValueObjects;

// Create with sub-millisecond precision (recommended)
var tracked = TrackedGuid.New();  // The framework's UUIDv7 generator

// Check metadata
bool isTimeOrdered = tracked.IsTimeOrdered;           // true
bool subMs = tracked.SubMillisecondPrecision;         // true
DateTimeOffset when = tracked.Timestamp;              // Extracted from UUIDv7
GuidMetadatas metadata = tracked.Metadata;            // Version7 | SourceWhizbang

// Implicit conversion to Guid
Guid guid = tracked;

// Parse from external sources (database, API)
var parsed = TrackedGuid.Parse("550e8400-e29b-41d4-a716-446655440000");
var external = TrackedGuid.FromExternal(someGuid);
```

### Why TrackedGuid?

| Feature | `Guid.NewGuid()` | `Guid.CreateVersion7()` | `TrackedGuid.New()` |
|---------|------------------|-------------------------|-------------------------|
| Time-ordered | ❌ No (v4) | ✅ Yes (v7) | ✅ Yes (v7) |
| Sub-millisecond precision | ❌ N/A | ❌ No (ms only) | ✅ Yes |
| Metadata preserved | ❌ No | ❌ No | ✅ Yes |
| Monotonic counter | ❌ No | ❌ No | ✅ Yes |
| Database index friendly | ❌ Poor | ✅ Good | ✅ Excellent |

**Recommendation**: Use `[WhizbangId]` types for domain identities, `TrackedGuid` for infrastructure code that needs GUID flexibility with metadata preservation.

### How `New()` orders ids {#uuid7-generator}
{verified: Uuid7GeneratorTests.Shared_OneMillionIdsInATightLoop_AreStrictlyIncreasingAsync, Uuid7GeneratorTests.Shared_ManyThreadsAtOnce_AreUniqueAndIncreasingPerThreadAsync, Uuid7GeneratorTests.Shared_IssueOrderIsSortOrder_AcrossThreadsAsync, Uuid7GeneratorTests.NewGuid_CounterExhausted_BorrowsTheNextMillisecondInsteadOfWrappingAsync, Uuid7GeneratorTests.NewGuid_ClockGoesBackwards_KeepsTheLastMillisecondAndKeepsCountingAsync}

`TrackedGuid.New()` is served by the framework's own UUIDv7 generator. Every id it issues sorts after every id issued before it in the process, compared as big-endian bytes, which is how the string form, the wire and PostgreSQL's `uuid` type order them. Events, cursors and claims are ordered by id across the framework, so that one property carries a lot.

| Bits | Content |
|---|---|
| 0 to 47 | Unix time in milliseconds |
| 48 to 51 | Version `0111` |
| 52 to 63 | Counter, high 12 bits |
| 64 to 65 | Variant `10` |
| 66 to 79 | Counter, low 14 bits |
| 80 to 127 | Random |

The 26-bit counter orders ids within one millisecond. The first id of a millisecond seeds it from 25 random bits, leaving at least 2^25 of room; each further id adds a random step of 1 to 16, so the next id is hard to guess without costing the order. Every id is issued under one lock, so the order ids leave the generator is their sort order even across threads.

Two edge cases are handled explicitly:

- **Counter exhausted.** The generator moves to the next millisecond and reseeds, rather than wrapping to a smaller counter inside the same millisecond.
- **Clock goes backwards.** The generator keeps issuing in the last millisecond it used and keeps counting, then resumes real time once the clock passes it again.

The layout is RFC 9562 version 7 with a fixed-length dedicated counter (section 6.2, method 1). Ids used to come from the Medo.Uuid7 package and now come from the framework's own generator, tagged `SourceWhizbang`. They have exactly the shape they had before, so ids already stored or in flight read as they always did.

### Tracking GUID Sources

`TrackedGuid` tracks where and how each GUID was created using the `GuidMetadatas` flags (note the plural — the enum type is `GuidMetadatas`, declared in `GuidMetadata.cs`):

```csharp{title="Tracking GUID Sources" description="TrackedGuid tracks where and how each GUID was created using the GuidMetadatas flags:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Tracking", "GUID"] tests=["TrackedGuidTests.TrackedGuid_IsTracking_OnlyAuthoritativeSourcesReturnTrueAsync", "TrackedGuidTests.TrackedGuid_New_HasSourceWhizbangMetadataAsync", "TrackedGuidTests.TrackedGuid_FromExternal_MarksAsSourceExternalAsync", "TrackedGuidTests.TrackedGuid_FromExternal_DetectsVersionAsync"]}
// Freshly created - full metadata available
var fresh = TrackedGuid.New();
Console.WriteLine(fresh.IsTracking);           // true (authoritative)
Console.WriteLine(fresh.SubMillisecondPrecision); // true (known)
Console.WriteLine(fresh.Metadata);             // Version7 | SourceWhizbang

// Loaded from database - metadata is inferred
var loaded = TrackedGuid.FromExternal(dbGuid);
Console.WriteLine(loaded.IsTracking);          // false (not authoritative)
Console.WriteLine(loaded.SubMillisecondPrecision); // false (unknown source)
Console.WriteLine(loaded.Metadata);            // Version7 | SourceExternal (inferred)
```

**Key Point**: Only GUIDs created through `New()`, `NewMicrosoftV7()`, or `NewRandom()` have **authoritative** metadata (`IsTracking = true`, defined as having a `SourceWhizbang`, `SourceMedo` or `SourceMicrosoft` flag). GUIDs loaded from external sources have **inferred** metadata based on version detection.

### Debugging with TrackedGuid

`TrackedGuid` helps you debug GUID-related issues by tracking creation sources and timestamps:

#### Problem 1: "Where did this GUID come from?"

```csharp{title="Problem 1: 'Where did this GUID come from?'" description="Problem 1: 'Where did this GUID come from?'" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Problem", "'Where"] tests=["TrackedGuidTests.TrackedGuid_IsTracking_OnlyAuthoritativeSourcesReturnTrueAsync", "TrackedGuidTests.TrackedGuid_FromExternal_MarksAsSourceExternalAsync", "TrackedGuidTests.TrackedGuid_New_HasSourceWhizbangMetadataAsync"]}
public class OrderService {
  private readonly ILogger<OrderService> _logger;

  public async Task ProcessOrderAsync(TrackedGuid orderId) {
    // Debug: Check if this ID was freshly created or loaded
    if (!orderId.IsTracking) {
      _logger.LogWarning(
          "OrderId {OrderId} has no tracking metadata - loaded from external source",
          orderId);
    }

    // Check source
    var source = orderId.Metadata switch {
      var m when (m & GuidMetadatas.SourceWhizbang) != 0 => "TrackedGuid.New()",
      var m when (m & GuidMetadatas.SourceMedo) != 0 => "Medo.Uuid7 (called directly)",
      var m when (m & GuidMetadatas.SourceMicrosoft) != 0 => "Microsoft GUID",
      var m when (m & GuidMetadatas.SourceExternal) != 0 => "Database/API",
      var m when (m & GuidMetadatas.SourceParsed) != 0 => "Parsed string",
      _ => "Unknown"
    };

    _logger.LogInformation(
        "Processing order {OrderId} from source: {Source}, IsV7: {IsV7}",
        orderId,
        source,
        orderId.IsTimeOrdered);
  }
}
```

**Output**:
```
Processing order 019c7df5-494b-77d6-b994-e7145b796ec0 from source: Database/API, IsV7: true
```

#### Problem 2: "Why are my IDs not sorting chronologically?"

```csharp{title="Problem 2: 'Why are my IDs not sorting chronologically?'" description="Problem 2: 'Why are my IDs not sorting chronologically?'" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Problem", "'Why"] tests=["TrackedGuidTests.TrackedGuid_NewRandom_IsTimeOrdered_ReturnsFalseAsync", "TrackedGuidTests.TrackedGuid_New_IsTimeOrdered_ReturnsTrueAsync", "TrackedGuidTests.TrackedGuid_New_SubMillisecondPrecision_ReturnsTrueAsync", "TrackedGuidTests.TrackedGuid_New_Timestamp_ReturnsRecentTimeAsync"]}
public void DebugIdOrdering(List<TrackedGuid> ids) {
  foreach (var id in ids) {
    var timestamp = id.Timestamp;
    var version = (id.Metadata & GuidMetadatas.Version7) != 0 ? "v7" : "v4";
    var precision = id.SubMillisecondPrecision ? "sub-ms" : "ms-only";

    Console.WriteLine(
        $"ID: {id}, Version: {version}, Timestamp: {timestamp:O}, Precision: {precision}");

    if (!id.IsTimeOrdered) {
      Console.WriteLine("  ⚠️  WARNING: This is a UUIDv4 - not time-ordered!");
    }

    if (!id.SubMillisecondPrecision && id.IsTimeOrdered) {
      Console.WriteLine(
          "  ⚠️  WARNING: Millisecond-only precision - IDs within same ms may not sort correctly");
    }
  }
}
```

**Output**:
```
ID: 019c7df5-494b-77d6-b994-e7145b796ec0, Version: v7, Timestamp: 2025-01-15T14:32:15.0000000Z, Precision: sub-ms
ID: 550e8400-e29b-41d4-a716-446655440000, Version: v4, Timestamp: 0001-01-01T00:00:00.0000000Z, Precision: ms-only
  ⚠️  WARNING: This is a UUIDv4 - not time-ordered!
```

#### Problem 3: "Did I use the right GUID generator?"

```csharp{title="Problem 3: 'Did I use the right GUID generator?'" description="Problem 3: 'Did I use the right GUID generator?'" category="Implementation" difficulty="ADVANCED" tags=["Fundamentals", "Identity", "Problem", "'Did"] tests=["TrackedGuidTests.TrackedGuid_New_HasSourceWhizbangMetadataAsync", "TrackedGuidTests.TrackedGuid_NewMicrosoftV7_HasSourceMicrosoftMetadataAsync", "TrackedGuidTests.TrackedGuid_NewRandom_HasVersion4MetadataAsync"]}
public class IdGenerationValidator {
  public void ValidateIdUsage(TrackedGuid id, string context) {
    // Check if using recommended generator
    if ((id.Metadata & GuidMetadatas.SourceWhizbang) != 0) {
      Console.WriteLine($"✅ {context}: Using the recommended TrackedGuid.New()");
      return;
    }

    // Check if using Microsoft v7 (acceptable but not optimal)
    if ((id.Metadata & GuidMetadatas.SourceMicrosoft) != 0 &&
        (id.Metadata & GuidMetadatas.Version7) != 0) {
      Console.WriteLine(
          $"⚠️  {context}: Using Guid.CreateVersion7() - consider TrackedGuid.New() for sub-ms precision");
      return;
    }

    // Check if using v4 (problematic)
    if ((id.Metadata & GuidMetadatas.Version4) != 0) {
      Console.WriteLine(
          $"❌ {context}: Using UUIDv4 (random) - not time-ordered, fragments indexes");
      return;
    }

    // External/Unknown source
    Console.WriteLine($"ℹ️  {context}: Source unknown - loaded from external system");
  }
}

// Usage
var validator = new IdGenerationValidator();
validator.ValidateIdUsage(TrackedGuid.New(), "OrderId");
validator.ValidateIdUsage(TrackedGuid.NewRandom(), "TestId");
```

**Output**:
```
✅ OrderId: Using the recommended TrackedGuid.New()
❌ TestId: Using UUIDv4 (random) - not time-ordered, fragments indexes
```

#### Problem 4: "When was this GUID created?"

```csharp{title="Problem 4: 'When was this GUID created?'" description="Problem 4: 'When was this GUID created?'" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Problem", "'When"] tests=["TrackedGuidTests.TrackedGuid_New_Timestamp_ReturnsRecentTimeAsync", "TrackedGuidTests.TrackedGuid_NewRandom_IsTimeOrdered_ReturnsFalseAsync"]}
public void InvestigateEventTiming(TrackedGuid eventId) {
  if (!eventId.IsTimeOrdered) {
    Console.WriteLine("Cannot extract timestamp - this is not a UUIDv7");
    return;
  }

  var timestamp = eventId.Timestamp;
  var now = DateTimeOffset.UtcNow;
  var age = now - timestamp;

  Console.WriteLine($"Event {eventId}:");
  Console.WriteLine($"  Created: {timestamp:O}");
  Console.WriteLine($"  Age: {age.TotalSeconds:F2} seconds");

  if (age.TotalMinutes > 5) {
    Console.WriteLine("  ⚠️  WARNING: Event is more than 5 minutes old - potential processing delay");
  }
}
```

**Output**:
```
Event 019c7df5-494b-77d6-b994-e7145b796ec0:
  Created: 2025-01-15T14:32:15.4940000Z
  Age: 127.53 seconds
  ⚠️  WARNING: Event is more than 5 minutes old - potential processing delay
```

### JSON Serialization with TrackedGuidJsonConverter {#json-serialization}

`TrackedGuid` serializes as a plain UUID string, not as an object with metadata:

```csharp{title="JSON Serialization with TrackedGuidJsonConverter" description="TrackedGuid serializes as a plain UUID string, not as an object with metadata:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "JSON", "Serialization"] tests=["TrackedGuidJsonConverterTests.Write_WithTrackedGuid_SerializesAsPlainUuidStringAsync", "TrackedGuidJsonConverterTests.Write_InObjectProperty_SerializesAsUuidStringNotObjectAsync", "TrackedGuidJsonConverterTests.RoundTrip_MetadataIsLost_AfterDeserializationAsync", "TrackedGuidJsonConverterTests.Read_WithValidGuidString_MarksAsExternalSourceAsync", "TrackedGuidJsonConverterTests.RoundTrip_ObjectWithTrackedGuid_PreservesGuidValueAsync"]}
using System.Text.Json;
using Whizbang.Core.ValueObjects;

public class Order {
  public TrackedGuid OrderId { get; set; }
  public string CustomerName { get; set; }
}

var order = new Order {
  OrderId = TrackedGuid.New(),
  CustomerName = "Alice"
};

// TrackedGuid has no [JsonConverter] attribute — register the converter in your
// options. (Whizbang registers it automatically in its JsonContextRegistry, so
// framework serialization paths already use it.)
var options = new JsonSerializerOptions {
  PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
  Converters = { new TrackedGuidJsonConverter() }
};

// Serialize to JSON
var json = JsonSerializer.Serialize(order, options);
// Result: {"orderId":"019c7df5-494b-77d6-b994-e7145b796ec0","customerName":"Alice"}
// NOT: {"orderId":{"value":"...","metadata":5}}

// Deserialize from JSON
var deserialized = JsonSerializer.Deserialize<Order>(json, options);
Console.WriteLine(deserialized.OrderId.IsTracking); // false (metadata lost)
Console.WriteLine(deserialized.OrderId.Metadata);   // Version7 | SourceExternal (inferred via FromExternal)
```

**Why serialize as string?**
- PostgreSQL UUID column compatibility
- Efficient JSONB queries in databases
- Interoperability with systems expecting standard UUID format
- Smaller JSON payload (no metadata object overhead)

**Important**: Metadata is **not preserved** across serialization boundaries. After deserialization, `IsTracking` will be `false` and metadata is inferred from the GUID version.

## Guid Interception (On by Default) {#guid-interception}

Whizbang ships a compile-time interceptor that replaces `Guid.NewGuid()` and `Guid.CreateVersion7()` with
`TrackedGuid.New()`, the framework's UUIDv7 generator. A `Guid.NewGuid()` written anywhere in your project therefore
returns a time-ordered UUIDv7 with counter precision, so an id minted that way can be used as an event or message id
without being refused by the [time-ordering checks](#time-ordering-checks).

Interception is on by default. A project that never sets `WhizbangGuidInterceptionEnabled` gets it
{verified: GuidInterceptorRuntimeTests.InterceptedNewGuid_WithTheDefaultConfiguration_ReturnsVersion7Async, GuidInterceptorGeneratorTests.Generator_NoOptionSet_InterceptsByDefaultAsync, GuidInterceptorGeneratorTests.Generator_DeclaredButUnsetInterceptionProperty_KeepsInterceptionOnAsync}.

### What is intercepted

| Call written | Returns with interception on |
|--------------|------------------------------|
| `Guid.NewGuid()` | `TrackedGuid.New()`: a UUIDv7, strictly increasing within the process |
| `Guid.CreateVersion7()` | `TrackedGuid.New()`: a UUIDv7 that also orders within a millisecond |

The intercepted method still returns a `Guid`, so no calling code changes
{verified: GuidInterceptorGeneratorTests.Generator_NewGuid_IsReplacedWithTrackedGuidNewAsync, GuidInterceptorGeneratorTests.Generator_CreateVersion7_IsReplacedWithTrackedGuidNewAsync, GuidInterceptorRuntimeTests.InterceptedCreateVersion7_ReturnsVersion7Async, GuidInterceptorRuntimeTests.InterceptedNewGuid_IsTheCounterPrecisionGenerator_StrictlyIncreasingAsync}.

```csharp{title="An intercepted Guid.NewGuid() is a UUIDv7" description="With interception on (the default), Guid.NewGuid() returns TrackedGuid.New()" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Interception", "UUIDv7"] tests=["GuidInterceptorRuntimeTests.InterceptedNewGuid_WithTheDefaultConfiguration_ReturnsVersion7Async", "GuidInterceptorRuntimeTests.InterceptedNewGuid_IsTheCounterPrecisionGenerator_StrictlyIncreasingAsync"]}
// Your code
var id = Guid.NewGuid();

// What runs (generated interceptor)
// internal static Guid Intercept_...() => TrackedGuid.New();

// id.Version == 7, and each call sorts after the one before it
```

Calls the interceptor does not touch:

- Calls inside `Whizbang.*` namespaces; the framework mints its own ids
  {verified: GuidInterceptorGeneratorTests.Generator_CallerInWhizbangNamespace_NotInterceptedAsync}.
- `Guid.Parse`, `Guid.Empty` and constructors such as `new Guid(bytes)`
  {verified: GuidInterceptorGeneratorTests.Generator_GuidParse_NotInterceptedAsync, GuidInterceptorGeneratorTests.Generator_GuidEmpty_NotInterceptedAsync}.
  An interceptor cannot reach these, or a value read from the wire, so [WHIZ037](../../operations/diagnostics/whiz037)
  warns when one of them flows into a message id, an event id or a `[StreamId]` member.
- Third-party generators such as Marten's `CombGuidIdGeneration`, UUIDNext and Medo.Uuid7. They already return
  time-ordered ids, and an interceptor cannot attach metadata to the `Guid` they return, so no interceptor is generated
  for them
  {verified: ThirdPartyGuidInterceptionTests.Generator_ThirdPartyCall_IsNotInterceptedAsync, ThirdPartyGuidInterceptionTests.Generator_ThirdPartyCall_CompilesWithInterceptionOnAsync, ThirdPartyGuidInterceptionTests.Generator_MixedWithSystemGuid_InterceptsOnlySystemGuidAsync}.

### The interceptors namespace

The generated interceptors live in the `Whizbang.Generators.Generated` namespace, which the C# compiler must be told to
allow. The generator package's props adds it to `InterceptorsNamespaces` for every project that references the
package, so a NuGet consumer has nothing to set. A project that references the generator as a project, rather than as a
package, adds it itself:

```xml{title="Allow the interceptors namespace" description="Only for a project that references the generator as a project; the NuGet package sets this for you" category="Configuration" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Interception", "MSBuild"] unverified="MSBuild property; the package's props sets it for consumers"}
<PropertyGroup>
  <InterceptorsNamespaces>$(InterceptorsNamespaces);Whizbang.Generators.Generated</InterceptorsNamespaces>
</PropertyGroup>
```

### Turning interception off {#turning-interception-off}

**Turning interception off is strongly advised against.** Without it, every `Guid.NewGuid()` in your code is a random
UUIDv4 again, and any of them that becomes an event or message id is refused by the
[time-ordering checks](#time-ordering-checks) at runtime instead of being fixed at compile time. Keep a deliberate v4
with `[SuppressGuidInterception]` at the one place that needs it instead.

If you must, only the value `false` turns it off (in any case, with surrounding whitespace ignored); an unset, blank or
unrecognized value leaves it on. With it off, no interceptor is generated and WHIZ058 is not reported
{verified: GuidInterceptorGeneratorTests.IsInterceptionEnabled_OnlyFalseTurnsItOffAsync, GuidInterceptorGeneratorTests.Generator_InterceptionSetToFalse_GeneratesAndReportsNothingAsync, GuidInterceptorGeneratorTests.Generator_BlankInterceptionProperty_KeepsInterceptionOnAsync, GuidInterceptorRuntimeTests.InterceptionTurnedOff_ReturnsVersion4Async}.

```xml{title="Turning interception off (strongly advised against)" description="Only false turns interception off; prefer [SuppressGuidInterception] where one v4 is needed" category="Configuration" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Interception", "MSBuild"] tests=["GuidInterceptorGeneratorTests.Generator_InterceptionSetToFalse_GeneratesAndReportsNothingAsync", "GuidInterceptorRuntimeTests.InterceptionTurnedOff_ReturnsVersion4Async"]}
<PropertyGroup>
  <!-- Strongly advised against: Guid.NewGuid() returns a random v4 again -->
  <WhizbangGuidInterceptionEnabled>false</WhizbangGuidInterceptionEnabled>
</PropertyGroup>
```

#### GuidMetadatas Flags {#guid-metadata}

The `GuidMetadatas` flags enum (declared in `GuidMetadata.cs`) tracks both the UUID version and creation source of a
`TrackedGuid`:

```csharp{title="GuidMetadatas Flags" description="The GuidMetadatas flags enum tracks both the UUID version and creation source:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "GuidMetadatas", "Flags"] tests=["GuidMetadataTests.GuidMetadata_Version4_IsBit0Async", "GuidMetadataTests.GuidMetadata_Version7_IsBit1Async", "GuidMetadataTests.GuidMetadata_SourceMedo_IsBit2Async", "GuidMetadataTests.GuidMetadata_SourceWhizbang_IsBit14Async", "GuidMetadataTests.GuidMetadata_SourceMicrosoft_IsBit3Async", "GuidMetadataTests.GuidMetadata_SourceExternal_IsBit5Async", "GuidMetadataTests.GuidMetadata_ThirdPartySources_HaveCorrectBitPositionsAsync", "GuidMetadataTests.GuidMetadata_UnderlyingType_IsUshortAsync", "GuidMetadataTests.GuidMetadata_HasFlagsAttribute_ReturnsTrueAsync"]}
namespace Whizbang.Core.ValueObjects;

[Flags]
public enum GuidMetadatas : ushort {
  None = 0,

  // UUID Version (bits 0-1)
  Version4 = 1 << 0,  // Random UUID - not time-ordered
  Version7 = 1 << 1,  // Time-ordered UUID - chronologically sortable

  // Creation Source (bits 2-6)
  SourceMedo = 1 << 2,       // Medo.Uuid7
  SourceMicrosoft = 1 << 3,  // Guid.NewGuid() / CreateVersion7()
  SourceParsed = 1 << 4,     // Parsed from string
  SourceExternal = 1 << 5,   // From database, API, deserialization
  SourceUnknown = 1 << 6,    // Implicit conversion from Guid
  Reserved = 1 << 7,         // Reserved for future use

  // Third-Party Libraries (bits 8-13)
  SourceMarten = 1 << 8,     // Marten CombGuidIdGeneration
  SourceUuidNext = 1 << 9,   // UUIDNext library
  SourceDaanV2 = 1 << 10,    // DaanV2.UUID library
  SourceUuids = 1 << 11,     // UUIDs library
  SourceGuidOne = 1 << 12,   // GuidOne library
  SourceTaiizor = 1 << 13,   // Taiizor UUID library

  // Framework (bit 14)
  SourceWhizbang = 1 << 14   // TrackedGuid.New() - the framework's own generator, sub-millisecond precision
}
```

**Why Track Sources?**

Different GUID generators have different characteristics:
- **`TrackedGuid.New()`** (the framework's generator): Sub-millisecond precision, monotonic counter
- **Microsoft v7**: Millisecond precision only
- **Microsoft v4**: Random, not time-ordered
- **External**: Unknown precision and ordering guarantees

An intercepted call returns a plain `Guid`, so it carries no metadata; hold a `TrackedGuid` from `TrackedGuid.New()`
where you want the source recorded.

### Suppressing Interception

Use `[SuppressGuidInterception]` to keep the original call where a random v4 is genuinely wanted. The suppressed call
returns a v4, and [WHIZ059](../../operations/diagnostics/whiz059) records it
{verified: GuidInterceptorRuntimeTests.SuppressedNewGuid_ReturnsVersion4Async}. Such an id must not become an event or
message id: the time-ordering checks refuse it.

```csharp{title="Suppressing Interception" description="Use [SuppressGuidInterception] to keep a deliberate v4" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Suppressing", "Interception"] tests=["GuidInterceptorGeneratorTests.Generator_SuppressOnMethod_NoInterceptionAsync", "GuidInterceptorGeneratorTests.Generator_SuppressOnClass_NoInterceptionAsync", "GuidInterceptorGeneratorTests.Generator_SuppressedCall_ReportsWHIZ059DiagnosticAsync", "GuidInterceptorRuntimeTests.SuppressedNewGuid_ReturnsVersion4Async"]}
using Whizbang.Core;

public class LegacyService {
  [SuppressGuidInterception]
  public Guid CreateLegacyId() {
    return Guid.NewGuid();  // Not intercepted: a random v4
  }
}

// Or suppress entire class
[SuppressGuidInterception]
public class TestFixtures {
  // All Guid calls in this class are not intercepted
}
```

A `#pragma warning disable WHIZ055` (or `WHIZ056`) region around a call also skips interception for that call, without
reporting WHIZ059 {verified: GuidInterceptorGeneratorTests.Generator_PragmaDisableWhiz055_SuppressesInterceptionAsync}.

### Checking a TrackedGuid yourself

`GuidOrderingValidator.ValidateForTimeOrdering` checks one `TrackedGuid` against the same severity the entry points use
(see [Time-ordering checks](#time-ordering-checks)). The framework already runs its checks at every entry point; call
this only for an id of your own that you need to be time-ordered.

```csharp{title="Checking a TrackedGuid" description="ValidateForTimeOrdering throws at Error and logs at Warning or Info" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Runtime", "Validation"] tests=["GuidOrderingValidatorTests.ValidateForTimeOrdering_WithV4Guid_LogsWarningAtWarningAsync", "GuidOrderingValidatorTests.ValidateForTimeOrdering_WithV7Guid_PassesValidationAsync", "GuidOrderingValidatorTests.ValidateForTimeOrdering_WithSeverityError_ThrowsExceptionAsync", "GuidOrderingValidatorTests.WhizbangOptions_HasCorrectDefaultsAsync"]}
using Whizbang.Core.Configuration;
using Whizbang.Core.Validation;

var options = new WhizbangOptions {
  GuidOrderingViolationSeverity = GuidOrderingSeverity.Warning
};
var validator = new GuidOrderingValidator(options, logger);

// Logs a warning if trackedGuid is not a UUIDv7; at Error (the default) it throws GuidOrderingException
validator.ValidateForTimeOrdering(trackedGuid, "EventId");
```

`DisableGuidTracking` bypasses `ValidateForTimeOrdering` only; it does not turn off the entry point checks.

### Diagnostics

- **[WHIZ058](../../operations/diagnostics/whiz058)** - Info: GUID call intercepted and replaced with `TrackedGuid.New()`
- **[WHIZ059](../../operations/diagnostics/whiz059)** - Info: Interception suppressed
- **[WHIZ037](../../operations/diagnostics/whiz037)** - Warning: a constructed or parsed Guid flows into an id

## GuidUsageAnalyzer: Roslyn Analyzer (WHIZ055-WHIZ056) {#analyzer}

Whizbang includes a Roslyn analyzer (`GuidUsageAnalyzer`) that detects problematic GUID generation patterns at compile-time:

```csharp{title="GuidUsageAnalyzer: Roslyn Analyzer (WHIZ055-WHIZ056)" description="Whizbang includes a Roslyn analyzer (GuidUsageAnalyzer) that detects problematic GUID generation patterns at" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "GuidUsageAnalyzer:", "Roslyn"] tests=["GuidUsageAnalyzerTests.Analyzer_GuidNewGuid_ReportsWHIZ055WarningAsync", "GuidUsageAnalyzerTests.Analyzer_GuidCreateVersion7_ReportsWHIZ056WarningAsync"]}
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public class GuidUsageAnalyzer : DiagnosticAnalyzer {
  // Detects: Guid.NewGuid() (WHIZ055) and Guid.CreateVersion7() (WHIZ056)
}
```

The analyzer runs during compilation and provides **instant feedback in your IDE** when you use GUID patterns that could cause problems.

### WHIZ055: Guid.NewGuid() Usage

**Severity**: Warning

```csharp{title="WHIZ055: Guid.NewGuid() Usage" description="Severity: Warning" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "WHIZ055:", "Guid.NewGuid"] tests=["GuidUsageAnalyzerTests.Analyzer_GuidNewGuid_ReportsWHIZ055WarningAsync", "GuidUsageAnalyzerTests.Analyzer_TrackedGuidNew_NoErrorAsync", "GuidUsageAnalyzerTests.Analyzer_WhizbangIdNew_NoErrorAsync"]}
// ⚠️ Warning: Use TrackedGuid.New() or a [WhizbangId] type instead
var id = Guid.NewGuid();  // WHIZ055: Detected at compile-time
                          // IDE shows squiggle and warning

// ✅ Fix 1: Use TrackedGuid
var id = TrackedGuid.New();

// ✅ Fix 2: Use strongly-typed ID
var orderId = OrderId.New();
```

**Why**: `Guid.NewGuid()` creates UUIDv4 (random) which:
- Is **not time-ordered** → breaks chronological assumptions
- **Fragments database indexes** → poor query performance
- Has **no timestamp** → can't extract creation time

**Impact**: B-tree indexes in PostgreSQL/SQL Server fragment over time, causing page splits and degraded performance.

With [Guid interception](#guid-interception) on, the default, the call is replaced with `TrackedGuid.New()` at
compile time, so the id is a UUIDv7 anyway. The warning stays so the code says what it gets: write `TrackedGuid.New()`
or a `[WhizbangId]` type.

### WHIZ056: Guid.CreateVersion7() Usage

**Severity**: Warning

```csharp{title="WHIZ056: Guid.CreateVersion7() Usage" description="Severity: Warning" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "WHIZ056:", "Guid.CreateVersion7"] tests=["GuidUsageAnalyzerTests.Analyzer_GuidCreateVersion7_ReportsWHIZ056WarningAsync", "GuidUsageAnalyzerTests.Analyzer_TrackedGuidNew_NoErrorAsync"]}
// ⚠️ Warning: Use TrackedGuid.New() for sub-millisecond precision
var id = Guid.CreateVersion7();  // WHIZ056: Detected at compile-time

// ✅ Fix: Use TrackedGuid for sub-millisecond precision
var id = TrackedGuid.New();
```

**Why**: `Guid.CreateVersion7()` only has **millisecond precision**:
- In high-throughput scenarios, multiple IDs within same millisecond may not sort correctly
- `TrackedGuid.New()` provides **sub-millisecond precision** + a monotonic counter
- Better ordering guarantees in distributed systems

**Real-World Example**:

```csharp{title="WHIZ056: Guid.CreateVersion7() Usage (2)" description="Real-World Example:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WHIZ056:", "Guid.CreateVersion7"] tests=["TrackedGuidTests.TrackedGuid_New_MultipleIds_AreTimeOrderedAsync"]}
// Problematic with Guid.CreateVersion7()
for (int i = 0; i < 100; i++) {
  var id = Guid.CreateVersion7();  // Multiple IDs in same millisecond
  await InsertEventAsync(id);      // May not sort correctly!
}

// Fixed with TrackedGuid.New()
for (int i = 0; i < 100; i++) {
  var id = TrackedGuid.New();  // Sub-millisecond + monotonic counter
  await InsertEventAsync(id);      // Guaranteed correct ordering
}
```

### Suppressing Analyzer Warnings

For **legitimate cases** where you need raw GUID operations. A `#pragma warning disable WHIZ055` (or `WHIZ056`)
region also skips interception for the calls inside it, so they return their original values; the `SuppressMessage`
attribute and `NoWarn` only hide the warning, and those calls are still intercepted:

```csharp{title="Suppressing Analyzer Warnings" description="For legitimate cases where you need raw GUID operations:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Suppressing", "Analyzer"] tests=["GuidUsageAnalyzerTests.Analyzer_WithPragmaSuppress_NoErrorAsync"]}
// Suppress for specific line
#pragma warning disable WHIZ055
var testId = Guid.NewGuid();  // Intentional for test fixture
#pragma warning restore WHIZ055

// Suppress for entire method
[System.Diagnostics.CodeAnalysis.SuppressMessage(
    "Whizbang.SourceGeneration",
    "WHIZ055:Guid.NewGuid() Usage")]
public Guid CreateTestGuid() {
  return Guid.NewGuid();  // Analyzer suppressed
}

// Suppress for entire class
[System.Diagnostics.CodeAnalysis.SuppressMessage(
    "Whizbang.SourceGeneration",
    "WHIZ055:Guid.NewGuid() Usage")]
public class LegacyGuidService {
  // All Guid.NewGuid() calls in this class are suppressed
}

// Or suppress in project file (for test projects)
<PropertyGroup>
  <NoWarn>$(NoWarn);WHIZ055;WHIZ056</NoWarn>
</PropertyGroup>
```

### How the Analyzer Works

The `GuidUsageAnalyzer` uses **syntax node analysis** to detect problematic patterns:

```csharp{title="How the Analyzer Works" description="The GuidUsageAnalyzer uses syntax node analysis to detect problematic patterns:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Analyzer", "Works"] tests=["GuidUsageAnalyzerTests.Analyzer_GuidNewGuid_ReportsWHIZ055WarningAsync", "GuidUsageAnalyzerTests.Analyzer_GuidCreateVersion7_ReportsWHIZ056WarningAsync"]}
public override void Initialize(AnalysisContext context) {
  context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
  context.EnableConcurrentExecution();

  // Register for method invocations
  context.RegisterSyntaxNodeAction(_analyzeInvocation, SyntaxKind.InvocationExpression);
}

private static void _analyzeInvocation(SyntaxNodeAnalysisContext context) {
  var invocation = (InvocationExpressionSyntax)context.Node;
  var methodSymbol = context.SemanticModel.GetSymbolInfo(invocation).Symbol as IMethodSymbol;

  if (methodSymbol?.ContainingType?.ToDisplayString() == "System.Guid") {
    if (methodSymbol.Name == "NewGuid") {
      context.ReportDiagnostic(Diagnostic.Create(
          DiagnosticDescriptors.GuidNewGuidUsage,
          invocation.GetLocation()));
    } else if (methodSymbol.Name == "CreateVersion7") {
      context.ReportDiagnostic(Diagnostic.Create(
          DiagnosticDescriptors.GuidCreateVersion7Usage,
          invocation.GetLocation()));
    }
  }
}
```

**Key Features**:
- **Runs during compilation** - No runtime overhead
- **IDE integration** - Squiggles appear immediately as you type
- **Configurable severity** - Can be error, warning, or info
- **Suppressible** - Use `#pragma warning` or attributes when needed

## Name-based ids {#name-based-ids}

{verified: NameBasedGuidTests.V5_RfcDnsNamespaceVector_MatchesTheReferenceImplementationAsync, NameBasedGuidTests.V5_SameInputs_ProduceTheSameIdAsync, NameBasedGuidTests.V5_DifferentNames_ProduceDifferentIdsAsync, NameBasedGuidTests.V5_DifferentNamespaces_ProduceDifferentIdsAsync, NameBasedGuidTests.V5_EmptyName_IsAValidNameWithItsOwnIdAsync, NameBasedGuidTests.V5_StampsVersionFiveAndTheRfcVariantAsync}

Most ids are minted: `TrackedGuid.New()` gives a fresh, time-ordered id. Some ids must instead be **derivable without
coordination**: every writer, on every instance, has to arrive at the same id from the same facts. A minted id cannot
serve there, because two writers minting independently land on two different ids. `NameBasedGuid.V5(namespace, name)`
derives an RFC 4122 version 5 id: SHA-1 over the namespace's big-endian bytes followed by the UTF-8 name, the first 16
bytes kept, version 5 and the RFC variant stamped. The same namespace and name always produce the same id, and Postgres
produces it too with `uuid_generate_v5(namespace, name)` from the `uuid-ossp` extension. It uses no reflection and
allocates nothing beyond its input buffer, so it is safe under AOT and on hot paths.

```csharp{title="Derive a name-based id" description="NameBasedGuid.V5 derives the same version 5 id from the same namespace and name on every writer" framework="NET10" category="Identity" difficulty="BEGINNER" tags=["identity", "NameBasedGuid", "uuid-v5", "deterministic-ids"] tests=["NameBasedGuidTests.V5_SameInputs_ProduceTheSameIdAsync", "NameBasedGuidTests.V5_DifferentNamespaces_ProduceDifferentIdsAsync"]}
using Whizbang.Core.ValueObjects;

var ns = NameBasedGuid.V5(Guid.Empty, "my-app.invoice-ledger.v1");
var ledgerStream = NameBasedGuid.V5(ns, tenantId);   // the same tenant always yields the same stream
```

The framework uses it wherever writers must agree:

| Id | Namespace and name | Why it is derived |
|---|---|---|
| A tenant's [audit ledger stream](../security/audit-logging#dedicated-system-stream) | `V5(nil, "sys-audit")`, then the tenant id | Every audit writer appends to one stream per tenant |
| An [audit record](../security/audit-logging#rebuilding-the-audit-ledger) | `V5(nil, "sys-audit-record")`, then the audited event's id | A record derived again from the same event is the same record, so a rebuild reproduces it |
| A chunk of a [split rebuild request](../perspectives/rebuild#large-stream-selections) | the request id, then the chunk index | The same request always splits into the same runs |
| A [repair answer's broker session](../../resilience/stream-integrity#answer-session-key) (`RedeliveryPump.AnswerSessionFor`) | `V5(nil, "whizbang.redelivery-answer-session.v1")`, then the origin, the reply topic, the requester and the scope | Every page of one selection and every instance of the origin derive the same session, so a stream split across bundles keeps its order |

**Never change a name** once ids derived from it are stored: a later derivation has to produce the ids already on
disk. Put a version in the namespace name (`.v1`) so a deliberate change gets a new namespace instead.

## Persisted ids derived from MD5 or SHA-1 {#hash-derived-ids}

{verified: FrameworkNonTimeOrderedIdsTests.PerspectiveRowIds_ArePersistedIdentity_DescribedOnceForBothStoresAsync}

A few ids and names are computed with MD5 or SHA-1 and then **stored**. Neither hash has a security role in any of
them: each value names a row, a stream or a database object, authenticates nothing, and protects no secret. What makes
the algorithm hard to change is the data already written: a release that derived these values differently would no
longer find what an earlier release stored. **Changing any of them is a versioned migration that re-keys the existing
rows or renames the existing objects**, planned as such, never a lint fix or a dependency bump. This is the list a
future change has to migrate.

| Value | Algorithm and input | Where it is stored | What a change would have to migrate |
|---|---|---|---|
| A perspective row's id (Dapper and EF Core stores alike) | The partition key itself when it is a `Guid`; otherwise MD5 of the key's text (`ToString()`, UTF-8), read as a `Guid` | The `id` of every perspective row keyed by a non-`Guid` partition key | Re-key every such row, in every perspective table, in one versioned step that both stores read |
| Name-based stream and record ids (`NameBasedGuid.V5`, `SagaItemStreams.Of`) | RFC 4122 version 5: SHA-1 over a namespace and a name ([above](#name-based-ids)) | Stream ids on events and streams (audit ledgers, operating-mode and lock events, saga items, repair sessions); audit record ids | Fixed by RFC 4122 itself; a change is a new namespace for new ids, never a re-derivation of old ones |
| Schedule occurrence ids | MD5 of `schedule_id:occurrence`, its bits placed into a UUIDv7 stamped with the fire time (migration 626; earlier releases stored the raw MD5) | The message id of each published schedule occurrence | Both forms exist in stored data; a change keeps reading both |
| A closed saga run's purge id | MD5 of the run's closing claim key, read as a `uuid` | `purge_id` in the stream purge markers and the purge audit, where a repeated reclaim of the same run finds its earlier batches | Keep reading the old ids; a new derivation would record a second purge of the same run |
| Generated object names for shared vector fields | `wh_share_vectors_` + MD5 of the table name; `fk_` + MD5 of the table and column | Table and constraint names in the schema | Rename the objects in a migration |
| A shared-vector view's tag | `whizbang:` + MD5 of the view's definition and the table's OID | The comment on the generated view, compared to decide whether to recreate it | None beyond one recreation of each view; a different tag only rebuilds it |

The perspective row id has one more property worth knowing: two partition keys whose text hashed alike would share a
row. An MD5 collision has to be crafted, and both colliding values would have to be accepted as keys of the same
perspective, so this is not a concern for keys the application generates; a perspective keyed by text taken verbatim
from untrusted input should key by a `Guid` instead.

## Derived ids {#derived-ids}

{verified: StrongIdDerivationTests.Derive_ARetryOfTheHandling_DerivesTheSameIdAsync, StrongIdDerivationTests.Derive_TheIdTypesName_TakesNoPart_SoARenameKeepsTheIdAsync, StrongIdDerivationTests.Derive_EachInput_SeparatesTheIdsAsync, StrongIdDerivationTests.Derive_SortsAtTheHandledMessage_AndIsAVersion7IdAsync, WhizbangIdDeriveFromTests.DeriveFrom_InAHandling_IsTheDerivationOfThePinnedIdAsync, WhizbangIdDeriveFromTests.EveryGeneratedStrongId_HasDeriveFromAsync}

A receptor that mints a strong id with `New()` gets a new value every time it runs. When its handling is retried (a
lease that lapsed, a completion that never committed), the retry mints a second id, and the first one, already sent or
stored by the attempt that failed, is referred to by nothing. Every generated `[WhizbangId]` type also has
`DeriveFrom(handling, purpose)` ([#2604](https://github.com/whizbang-lib/whizbang/issues/2604)): inside a receptor body
it returns an id derived from the handling, so a retry of the same handling gets the **same** id.

```csharp{title="Derive a strong id inside a receptor" description="OrderId.DeriveFrom returns the same id on every retry of this handling; New() would mint a new one each time" framework="NET10" category="Identity" difficulty="INTERMEDIATE" tags=["identity", "WhizbangId", "DeriveFrom", "retries", "idempotency"] tests=["WhizbangIdDeriveFromTests.DeriveFrom_InAHandling_IsTheDerivationOfThePinnedIdAsync", "WhizbangIdDeriveFromTests.DeriveFrom_ARetryOfTheHandling_DerivesTheSameIdAsync", "StrongIdDerivationTests.Derive_TheSamePurposeForTwoIdTypes_DerivesBothAsync"]}
using Whizbang.Core;
using Whizbang.Core.Attributes;
using Whizbang.Core.Messaging;

[WhizbangId]
[PinnedId("5d4c3b2a-1f0e-4d9c-8b7a-6f5e4d3c2b1a")]
public readonly partial struct OrderId;

public sealed class PlaceOrderReceptor : IReceptor<PlaceOrder, OrderPlaced> {
  public ValueTask<OrderPlaced> HandleAsync(PlaceOrder command, CancellationToken cancellationToken = default) {
    var orderId = OrderId.DeriveFrom(Handling.Current, "order");
    return ValueTask.FromResult(new OrderPlaced(orderId, command.CustomerId));
  }
}
```

The test it comes from, verbatim: two handlings of the same message by the same receptor derive one id.

```csharp{
title: "A retry of the handling derives the same id"
description: "Two handlings of one message by one receptor in one service derive the same strong id."
framework: "NET10"
category: "Identity"
difficulty: "INTERMEDIATE"
tags: ["identity", "WhizbangId", "DeriveFrom", "retries"]
testFile: "tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdDeriveFromTests.cs"
testMethod: "DeriveFrom_ARetryOfTheHandling_DerivesTheSameIdAsync"
githubUrl: "https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Core.Tests/ValueObjects/WhizbangIdDeriveFromTests.cs"
tests: ["WhizbangIdDeriveFromTests.DeriveFrom_ARetryOfTheHandling_DerivesTheSameIdAsync"]
}
using (ReceptorHandling.Enter(_envelope(), "orders-service", "App.OrderReceptor")) {
  first = DeriveFromProbeId.DeriveFrom(Handling.Current, "order");
}
using (ReceptorHandling.Enter(_envelope(), "orders-service", "App.OrderReceptor")) {
  retry = DeriveFromProbeId.DeriveFrom(Handling.Current, "order");
}

await Assert.That(retry).IsEqualTo(first);
```

**What the id is derived from.** The handled message (the same anchor [every dispatch path](../dispatcher/message-cascade#every-dispatch-path-derives)
derives from), the service, the handler, the receptor, the id type's [pinned id](pinned-identity#strong-ids) and the
purpose. Each input separates the ids: two services handling one message, or two receptors of one message, derive two
ids for one purpose. The type's **name takes no part**: the pinned id stands for the type, so renaming the type or moving
it to another namespace keeps every id it derives. {verified: StrongIdDerivationTests.Derive_EachInput_SeparatesTheIdsAsync, StrongIdDerivationTests.InvokeAsync_TwoReceptorsOfOneMessage_DeriveTwoIdsForOnePurposeAsync, WhizbangIdDeriveFromTests.TwoNamesWithOnePin_DeriveThroughTheSameInput_SoARenameKeepsTheIdsAsync}

:::updated
**A receptor rename changes derived ids.** The receptor's identity is still its name, so renaming a receptor class
changes the ids its handlings derive, and a retry that crosses a deploy with the rename derives new ones. That stays so
until the pinned handler identity of [#2274](https://github.com/whizbang-lib/whizbang/issues/2274) lands.
:::

**It sorts with its cause.** The id is a UUIDv7 that sorts at the handled message: its first 80 bits are the handled
message's, and the rest come from a SHA-256 of the inputs, so it is time-ordered and stays near what caused it. Nothing
orders a stream by id. {verified: StrongIdDerivationTests.Derive_SortsAtTheHandledMessage_AndIsAVersion7IdAsync, StrongIdDerivationTests.Derive_ANestedCascadeHandling_AnchorsOnTheCascadedMessageAsync}

**One call per purpose.** A second `DeriveFrom` for the same type and purpose in one handling throws, because deriving
one purpose in a loop would give every item the same id and silently merge them. Name the item in the purpose:
`LineId.DeriveFrom(Handling.Current, $"line:{sku}")`. Two different id types may use the same purpose. {verified: StrongIdDerivationTests.Derive_TheSamePurposeTwiceInOneHandling_ThrowsAsync, StrongIdDerivationTests.Derive_TheSamePurposeForTwoIdTypes_DerivesBothAsync}

**When it throws.** `DeriveFrom` throws `InvalidOperationException`, naming the type and why, when:

- it is called **outside a receptor body** (an API endpoint, a background service): there is no handled message to derive
  from, so a retry could not derive the same id. Mint with `New()` there.
- it is called in a receptor reached by **local dispatch outside any handling** (`LocalInvokeAsync`, `SendAsync` or a
  local publish from an API endpoint or a background service): the receptor handles a fresh in-process call, not a
  delivered message, so a retry is a new call with nothing to derive the same id from
  ([#2633](https://github.com/whizbang-lib/whizbang/issues/2633)). The exception names local dispatch. A receptor reached
  locally from **inside** a handling derives, in a handling of its own ([below](#a-receptor-invoked-locally)).
- the handling **has ended**: the receptor body returned, so a retry would not reach this call. Derive inside the body.
- the **handled message has no id** to derive from.
- the purpose was **already derived** for this type in this handling.

A unit test that calls a receptor's `HandleAsync` directly enters its handling first with `TestHandling.Enter`, which
derives the same ids a real handling does (see [Testing receptors: receptors that derive ids](../../operations/testing/testing-receptors#derived-ids)).

A purpose that is empty or white space is refused with `ArgumentException`. {verified: LocalInvokeDeriveFromTests.LocalInvokeAsync_AtTopLevel_DeriveFromThrows_NamingLocalDispatchAsync, LocalInvokeDeriveFromTests.SendAsync_AtTopLevel_DeriveFromThrows_NamingLocalDispatchAsync, LocalInvokeDeriveFromTests.PublishAsync_AtTopLevel_DeriveFromThrows_NamingLocalDispatchAsync, StrongIdDerivationTests.Derive_OutsideAHandling_ThrowsNamingWhyAsync, StrongIdDerivationTests.Derive_AfterTheHandlingEnded_ThrowsNamingWhyAsync, StrongIdDerivationTests.Derive_AHandledMessageWithNoId_ThrowsAsync, StrongIdDerivationTests.Derive_InvalidArguments_AreRefusedAsync, WhizbangIdDeriveFromTests.DeriveFrom_OutsideAHandling_ThrowsNamingTheTypeAsync}

**It needs a pinned id.** Pin the type with `[PinnedId("<guid>")]` on its struct, or `[WhizbangId(PinnedId = "<guid>")]`
where it is declared (see [Pinned identity: strong ids](pinned-identity#strong-ids)). A pin is required only where
`DeriveFrom` is called: a call on an unpinned id does not compile ([WHIZ118](../../operations/diagnostics/whiz118)), and
if that is suppressed it throws `NotSupportedException`. `New()` is unchanged and needs no pin. Every derived id is a
UUIDv7, so a pinned id must accept version 7: one whose `Versions` leave it out is
[WHIZ046](../../operations/diagnostics/whiz046). {verified: StrongIdDeriveFromAnalyzerTests.DeriveFromOnAnUnpinnedId_ReportsWhiz118Async, WhizbangIdDeriveFromTests.DeriveFrom_AnUnpinnedId_ThrowsNamingHowToPinItAsync}

| Choice | Reason | Verified |
|---|---|---|
| The derivation input is the type's pinned id, never its name. | A stored id is referenced by every record that names it; a rename or a namespace move must not change the ids a retry derives. | {verified: StrongIdDerivationTests.Derive_TheIdTypesName_TakesNoPart_SoARenameKeepsTheIdAsync, StrongIdDerivationTests.Derive_ThePinnedIdsSpelling_TakesNoPartAsync} |
| A second call with the same purpose in one handling throws. | Two items given one purpose would get one id and merge without a trace; a throw makes the author name the item. | {verified: StrongIdDerivationTests.Derive_TheSamePurposeTwiceInOneHandling_ThrowsAsync} |
| Outside a handling it throws instead of minting. | A silent mint would look derived and still change on a retry. | {verified: StrongIdDerivationTests.Derive_OutsideAHandling_ThrowsNamingWhyAsync} |
| Every generated strong id has `DeriveFrom`. | The derived path is the easy path on every id, not a helper to remember. | {verified: WhizbangIdDeriveFromTests.EveryGeneratedStrongId_HasDeriveFromAsync} |
| A receptor reached by local dispatch outside any handling throws, naming local dispatch. | It has no delivered message; a retry is a new call, so a derived id would not repeat. | {verified: LocalInvokeDeriveFromTests.LocalInvokeAsync_AtTopLevel_DeriveFromThrows_NamingLocalDispatchAsync} |
| The layout is fixed (`whizbang.strong-id.in-handling.v1`). | A changed layout would change the id a retry across the deploy derives. | {verified: StrongIdDerivationTests.Derive_FixedInputs_DeriveTheCompatibilityValueAsync} |

### A receptor invoked locally {#a-receptor-invoked-locally}

{verified: LocalInvokeDeriveFromTests.LocalDispatch_FromInsideAHandling_TheInnerReceptorDerivesInItsOwnHandlingAsync, LocalInvokeDeriveFromTests.LocalDispatch_ARetryOfTheOuterHandling_DerivesTheSameIdsAsync, LocalReceptorHandlingTests.EnterLocalInvocation_InsideAHandling_EntersItsOwnHandling_AnchoredOnTheNextLocalInvocationAsync, LocalReceptorHandlingTests.EnterLocalInvocation_NestedTwice_AnchorsOnTheInnerHandlingAsync}

A receptor body that reaches another receptor locally, inside its own handling, gives that receptor a **handling of its
own** ([#2633](https://github.com/whizbang-lib/whizbang/issues/2633)). This applies to `LocalInvokeAsync` (void, typed and
synchronous), `SendAsync` to a local receptor, a message two local receptors share, a local publish, the local
receptors of an event a locally invoked receptor returns, and a receptor registered at runtime. The inner
receptor's handling names the inner receptor (its registry id, the same id the receptor invoker names it by) and the
service. `DeriveFrom`, every message it sends and every event it publishes inside it use its own identity and its own
counters. Before, the inner receptor derived in its caller's handling, under the caller's identity: deriving the same
type and purpose as the caller threw "already called for purpose", and any other purpose was silently attributed to the
caller.

```csharp{title="A receptor invoked locally derives in its own handling" description="ReserveStock derives its own ReservationId; a retry of PlaceOrder's handling invokes it again and derives the same id" framework="NET10" category="Identity" difficulty="ADVANCED" tags=["identity", "WhizbangId", "DeriveFrom", "LocalInvokeAsync", "retries"] tests=["LocalInvokeDeriveFromTests.LocalDispatch_FromInsideAHandling_TheInnerReceptorDerivesInItsOwnHandlingAsync", "LocalInvokeDeriveFromTests.LocalDispatch_ARetryOfTheOuterHandling_DerivesTheSameIdsAsync"]}
[FireAt(LifecycleStage.PostInboxInline)]
public sealed class PlaceOrderReceptor(IDispatcher dispatcher) : IReceptor<PlaceOrder> {
  public async ValueTask HandleAsync(PlaceOrder command, CancellationToken cancellationToken = default) {
    var orderId = OrderId.DeriveFrom(Handling.Current, "order");
    // ReserveStockReceptor runs in a handling of its own: its "reservation" id is its own, and a retry of this
    // handling invokes it again in the same order, so it derives the same one
    await dispatcher.LocalInvokeAsync(new ReserveStock(orderId, command.Sku));
  }
}

public sealed class ReserveStockReceptor : IReceptor<ReserveStock> {
  public ValueTask HandleAsync(ReserveStock command, CancellationToken cancellationToken = default) {
    var reservationId = ReservationId.DeriveFrom(Handling.Current, "reservation");
    return ValueTask.CompletedTask;
  }
}
```

**The anchor.** The inner handling anchors on an id derived for that one call, `LocalInvocationIdentity`: the shared
derived layout at the outer anchor's position (its first 80 bits, then the call's ordinal, then the low 36 bits of
SHA-256 over the UTF-8 string `whizbang.local-invoke.in-handling.v1\n{outerAnchor:N}\n{service}\n{handler}\n{outerReceptor}\n{ordinal}`).
The ordinal is the call's position among the **local invocations** the outer handling makes, a sequence of its own, as
emissions and sends have theirs. A retry materializes a fresh envelope, invokes in the same order, and derives the same
anchors. A local invocation inside an inner handling anchors on the inner handling's anchor, so the rule is the same at
every depth, and it is the rule a nested local cascade already follows: a wrapper envelope that carries an anchor of its
own. The layout is a compatibility contract: every id the inner receptor derives starts from it. {verified: LocalInvocationIdentityTests.Derive_FixedInputs_DeriveTheCompatibilityValueAsync, LocalInvocationIdentityTests.Derive_TheLayout_IsTheDocumentedCanonicalStringAtTheOuterAnchorAsync, LocalInvocationIdentityTests.Derive_EachInput_SeparatesTheAnchorsAsync, LocalInvocationIdentityTests.NextOrdinal_CountsPerHandlingEnvelope_AndIsNotTheSendOrdinalsAsync}

**A result cascades after the body.** What the inner receptor returns cascades after its handling ends, as the receptor
invoker cascades a result after the body's handling ends, so it derives in the caller's handling as it did before.
{verified: LocalReceptorHandlingEmissionTests.AResult_CascadesAfterTheBodysHandlingEndsAsync}

**Only inside a handling.** At top level nothing is entered: entering reads one ambient value and allocates nothing,
so a top-level local invoke pays nothing for it. Nothing is entered either when the outer handling has
ended, or when its message has no id. {verified: LocalReceptorHandlingTests.EnterLocalInvocation_AtTopLevel_AllocatesNothingAsync, LocalReceptorHandlingTests.EnterLocalInvocation_AtTopLevel_EntersNothingAsync, LocalReceptorHandlingTests.EnterLocalInvocation_AnEndedOuterHandling_EntersNothingAsync, LocalReceptorHandlingTests.EnterLocalInvocation_AnOuterHandlingWithNoMessageId_EntersNothingAsync}

**Across a rolling deploy.** The change moves some ids once: the inner receptor's, and the ids of the caller's sends
after a local invoke (the inner receptor's sends no longer take the caller's send ordinals). So the scheme a handling
first ran under is recorded on its inbox row (`wh_inbox_state.derivation_scheme`, migration 740), and every retry runs
under the recorded scheme. The **claim** records it, in the update it already makes to lease the row, so it adds no write
to the claim: a row's first claim (no attempt before it, nothing recorded) stores the claiming build's scheme, and every
later claim keeps it. The inbox fetch returns it. A build before the change passes no scheme, so a row it claims first
records nothing and reads as `SharedWithCaller`, the old behavior: its retry on the new build derives its first run's ids.
A row the new build claims first records `OwnHandling`. A refund that hands a claim back unrun (attempts back to 0)
un-records the scheme, so the row's real first claim records its own. A lease an instance renews without a claim keeps
its record: the same build renews it. A build before the change that retries a row the new build claimed first derives
its own ids: a build cannot honor a scheme it does not know. A handling that is not an inbox row runs under the new
scheme. {verified: LocalInvokeDeriveFromTests.LocalDispatch_ARowThatFirstRanUnderTheSharedScheme_KeepsItsIds_TheInnerSharesTheOuterHandlingAsync, LocalInvokeDeriveFromTests.LocalDispatch_TheTwoSchemes_DeriveDifferentInnerIdsAsync, ClaimDerivationSchemeSqlTests.AFirstClaim_RecordsTheCallingBuildsSchemeAsync, ClaimDerivationSchemeSqlTests.AFirstClaimByAnEarlierBuild_RecordsNothing_AndNoLaterClaimRecordsOneAsync, ClaimDerivationSchemeSqlTests.ARecordedScheme_IsKept_ByEveryLaterClaimAsync, ClaimDerivationSchemeSqlTests.ARefundToNoClaim_UnrecordsTheScheme_SoTheRealFirstClaimRecordsItsOwnAsync, FetchInboxBatchDerivationSchemeSqlTests.ARowThatRecordsNothing_ReturnsTheSharedScheme_AndTheFetchWritesNothingAsync}

| Choice | Reason | Verified |
|---|---|---|
| A receptor reached locally inside a handling gets a handling of its own. | Its ids are its own: in the caller's, one purpose in both threw, and any other was attributed to the caller. | {verified: LocalInvokeDeriveFromTests.LocalDispatch_FromInsideAHandling_TheInnerReceptorDerivesInItsOwnHandlingAsync} |
| The anchor takes a local-invocation ordinal of its own, not a send ordinal. | A void local invoke mints no id; a send ordinal would shift every later send of the caller. | {verified: LocalInvocationIdentityTests.NextOrdinal_CountsPerHandlingEnvelope_AndIsNotTheSendOrdinalsAsync} |
| The generated local dispatch enters the handling for every path. | No author has to remember it; a generator change that drops it from a path fails by name. | {verified: LocalReceptorHandlingEmissionTests.EveryReceptorBodyTheDispatcherRuns_RunsInsideItsLocalHandlingAsync, LocalReceptorHandlingEmissionTests.EachKindOfReceptor_NamesItselfInItsLocalHandlingAsync} |
| A handling is entered only when one is active. | The top-level fast path stays one ambient read and allocates nothing. | {verified: LocalReceptorHandlingTests.EnterLocalInvocation_AtTopLevel_AllocatesNothingAsync} |
| A retry runs under the scheme its row recorded; none recorded is the old scheme. | A handling started on the old build keeps its first run's ids when the new build retries it. | {verified: LocalInvokeDeriveFromTests.LocalDispatch_ARowThatFirstRanUnderTheSharedScheme_KeepsItsIds_TheInnerSharesTheOuterHandlingAsync, ClaimDerivationSchemeSqlTests.AFirstClaimByAnEarlierBuild_RecordsNothing_AndNoLaterClaimRecordsOneAsync} |
| The claim records the scheme, in the update it already makes; the fetch only reads it. | The claim is a hot path that takes no extra write, and its attempt count says exactly which claim is a row's first. | {verified: ClaimDerivationSchemeSqlTests.AFirstClaim_RecordsTheCallingBuildsSchemeAsync, FetchInboxBatchDerivationSchemeSqlTests.ARowThatRecordsNothing_ReturnsTheSharedScheme_AndTheFetchWritesNothingAsync} |
| The layout is fixed (`whizbang.local-invoke.in-handling.v1`). | Every id the inner receptor derives starts from it; a change would move them on a retry across the deploy. | {verified: LocalInvocationIdentityTests.Derive_FixedInputs_DeriveTheCompatibilityValueAsync} |

## Quick Start

### Defining a WhizbangId

```csharp{title="Defining a WhizbangId" description="Defining a WhizbangId" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Defining", "WhizbangId"] tests=["WhizbangIdGeneratorTests.Generator_WithExplicitTypeDeclaration_GeneratesValueObjectAsync", "WhizbangIdGeneratorTests.Generator_WithMultipleIdTypes_GeneratesAllAsync"]}
using Whizbang.Core;

[WhizbangId]
public readonly partial struct OrderId;

[WhizbangId]
public readonly partial struct CustomerId;
```

The `[WhizbangId]` attribute triggers source generation that creates:
- Value object with `Value` property (Guid)
- `New()` static method for creating new IDs (uses `TrackedGuid.New()` internally)
- `From(Guid)` / `From(TrackedGuid)` static methods for wrapping existing GUIDs: **both validate UUIDv7** and throw `ArgumentException` for non-v7 values (unless the id lists other [`Versions`](#accepted-versions), is declared with [`AcceptAnyVersion`](#accept-any-version), or [grandfathers](#grandfathered-values) the value)
- `Parse(string)` method for deserialization (validates UUIDv7)
- Equality operators and `IComparable<T>`
- Implicit conversion to Guid (explicit conversion from Guid)
- JSON converter
- **Strongly-typed provider** (`IWhizbangIdProvider<TId>`) via `CreateProvider(...)`
- **Auto-registration** via ModuleInitializer
- `DeriveFrom(Handling, string)`: an id [derived from the handling](#derived-ids), the same on every retry of it; needs a pinned id

#### `[WhizbangId]` properties {#whizbang-id-attribute}

| Property | Default | What it does |
|---|---|---|
| `Namespace` | the declaring type's namespace | The namespace the id type is generated in, for example to keep every id in one namespace or to place an id declared by a property or a parameter |
| `SuppressDuplicateWarning` | `false` | Silences [WHIZ024](../../operations/diagnostics/whiz024) when id types with the same name exist in different namespaces on purpose |
| `AcceptAnyVersion` | `false` | Accepts any non-empty Guid instead of only UUIDv7 ([Ids that are not UUIDv7](#accept-any-version)) |
| `PinnedId` | none | The id type's [pinned id](pinned-identity#strong-ids), the input [`DeriveFrom`](#derived-ids) derives from. Use it where the id is declared by a property or a parameter, which has no struct to put `[PinnedId]` on. A value that is not a GUID is [WHIZ112](../../operations/diagnostics/whiz112); two declarations that pin it differently are [WHIZ123](../../operations/diagnostics/whiz123) |

{verified: WhizbangIdAttributeTests.WhizbangIdAttribute_PinnedIdProperty_CanBeSetAsync, WhizbangIdDeriveFromTests.PinnedOnAProperty_BakesThePinAsync, WhizbangIdDeriveFromTests.PinnedOnTheStruct_BakesThePinAndDerivesFromItAsync}

```csharp{title="Pinning an id declared by a parameter" description="An id declared on a record parameter has no struct of its own, so it is pinned with WhizbangId(PinnedId)" framework="NET10" category="Identity" difficulty="BEGINNER" tags=["identity", "WhizbangId", "PinnedId", "DeriveFrom"] tests=["WhizbangIdDeriveFromTests.PinnedOnAProperty_BakesThePinAsync", "StrongIdDeriveFromAnalyzerTests.DeriveFromOnAPinnedId_ReportsNothingAsync"]}
public record OrderPlaced([WhizbangId(PinnedId = "3f2c8a1e-5b7d-4c9e-a1f0-6d2b8e4c7a91")] OrderId Id) : IEvent;
```

### Using WhizbangIds

```csharp{title="Using WhizbangIds" description="Using WhizbangIds" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Using", "WhizbangIds"] tests=["WhizbangIdTests.WhizbangId_New_UsesTrackedGuidNewAsync", "WhizbangIdTests.WhizbangId_From_WithV7Guid_SucceedsAsync", "WhizbangIdTests.WhizbangId_From_WithNonV7Guid_ThrowsAsync", "WhizbangIdTests.IWhizbangId_ToGuid_ReturnsUnderlyingValueAsync"]}
// Static creation (uses global WhizbangIdProvider)
var orderId = OrderId.New();

// From existing GUID (must be UUIDv7 — throws ArgumentException otherwise)
var existingId = OrderId.From(guid);

// Parse from string (must parse to a UUIDv7)
var parsedId = OrderId.Parse("3c5e4...");

// Implicit conversion to Guid
Guid guid = orderId;

// Get underlying Guid
Guid underlyingGuid = orderId.Value;
```

### Ids that are not UUIDv7 {#accept-any-version}

Ids your application makes are UUIDv7: `New()` mints one, and the framework's derivations
(`GeneratedStreamIdentity.Derive`, `EmissionIdentity.Derive`, `CompositeChildIdentity.ForChild`) all produce v7. Some
values an id must hold are not: ids already in stored data from before the application used UUIDv7, and ids another
system issues. When you know which versions those are, list them with [`Versions`](#accepted-versions) and keep the
id strict. For ids issued outside your system, whose version you do not control, declare `AcceptAnyVersion = true`:

```csharp{title="Accepting any Guid version" description="An id that takes any non-empty Guid, such as one issued by an external identity provider" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "AcceptAnyVersion"] tests=["WhizbangIdVersionAcceptanceTests.AnyVersion_FromGuid_RoundTripsAsync", "WhizbangIdVersionAcceptanceTests.AnyVersion_New_StillProducesUuidV7Async", "WhizbangIdVersionAcceptanceTests.AnyVersion_EmptyGuid_IsRejectedByTheCheckedEntryPointsAsync", "WhizbangIdVersionAcceptanceTests.Strict_NonV7_IsRejectedByFromParseCastAndJsonAsync"]}
using Whizbang.Core;

[WhizbangId(AcceptAnyVersion = true)]
public readonly partial struct ExternalUserId;

// A v4 Guid from the identity provider: accepted
var userId = ExternalUserId.From(Guid.Parse("3f2504e0-4f89-41d3-9a0c-0305e82c3301"));

// New() still makes a UUIDv7
var fresh = ExternalUserId.New();

// Guid.Empty is never a valid id: throws ArgumentException
ExternalUserId.From(Guid.Empty);
```

With the option, the checked entry points take any Guid except `Guid.Empty`:

| Way in | Default (`AcceptAnyVersion = false`) | `AcceptAnyVersion = true` |
|--------|--------------------------------------|---------------------------|
| `From(Guid)`, `From(TrackedGuid)` | UUIDv7 only | any non-empty Guid |
| `Parse(string)` | UUIDv7 only | any non-empty Guid |
| Explicit cast from `Guid` | UUIDv7 only | any non-empty Guid |
| Transport JSON reader | UUIDv7 only | any non-empty Guid |
| Public constructor, `Value` initializer | not checked | not checked |
| `New()` | makes a UUIDv7 | makes a UUIDv7 |

Every rejection throws `ArgumentException` (the JSON reader fails the deserialization), and the message names the id
type, for example `ExternalUserId requires a non-empty Guid`.

The public constructor and the `Value` initializer are the load path: EF Core materialization and the persistence
converter go through them, and they store whatever was persisted, on every id. A read model row whose id field was
never set holds `Guid.Empty`, and it still loads. Values arriving from outside your system should come in through
`From`, `Parse`, the cast or the transport JSON reader, which are the checked entry points.

```csharp{title="The load path stays unchecked" description="The constructor and the Value initializer take an empty Guid on an opt-in id, so a stored row whose id was never set still loads" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "AcceptAnyVersion"] tests=["WhizbangIdVersionAcceptanceTests.AnyVersion_ConstructorAndValueInit_TakeAnEmptyGuidAsync"]}
var loaded = new ExternalUserId(Guid.Empty);         // does not throw: the load path
var initialized = new ExternalUserId { Value = Guid.Empty }; // does not throw either

ExternalUserId.From(Guid.Empty);                     // throws ArgumentException: a checked entry point
```

#### What the option costs

On an id declared with `AcceptAnyVersion = true`, values are no longer known to be UUIDv7, so:

- `CompareTo` and the `<`, `<=`, `>` and `>=` operators still compare the Guids, but the order no longer reflects
  creation time.
- For a value that is not UUIDv7, `IsTimeOrdered` (`GetIsTimeOrdered()` on the id) is `false`, and `GetTimestamp()`
  returns a time read from bits that do not hold one.
- Database indexes on that id lose the locality that time-ordered values give them.

The framework's own ordering guarantees are unaffected: they rely on event and message ids, which must be UUIDv7
(see [Time-ordering checks](#time-ordering-checks)). A stream id you supply is only hashed for partitioning and sorted
for lock ordering, and neither depends on its version; an `AcceptAnyVersion` stream id is never reported (see
[Stream id versions](#stream-id-versions)).

The default stays strict, so declare the option only on ids whose values come from outside. For ids your system
creates, keep the default, so they stay UUIDv7 and sort by creation time.

#### Declare the option the same way everywhere

An id can be declared through more than one `[WhizbangId]`: on the struct, on a property, or on a constructor
parameter. When some of those set `AcceptAnyVersion = true` and others do not, the id keeps the stricter rule of the
others (UUIDv7, or their `Versions` list), whatever order the attributes are found in, and
[WHIZ029](../../operations/diagnostics/whiz029) is reported at each `AcceptAnyVersion = true` that is ignored.

### A list of accepted versions {#accepted-versions}

`Versions` sits between the two rules, for an id that must also hold values the application did not make, from a
source whose versions are known. Customers imported from a previous CRM keep their v4 ids, for example, while new ones
are minted as v7. `AcceptAnyVersion` would let such an id take anything: a raw hash poured into a Guid, or a value
pasted from another kind of id. List the versions instead:

```csharp{title="Accepting a list of versions" description="An id that is minted (v7) or imported from another system (v4), and refuses every other version" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "Versions"] tests=["WhizbangIdVersionAcceptanceTests.AllowList_AcceptedVersion_RoundTripsThroughEveryCheckedEntryPointAsync", "WhizbangIdVersionAcceptanceTests.AllowList_VersionNotInTheList_IsRejectedByEveryCheckedEntryPointAsync", "WhizbangIdVersionAcceptanceTests.AllowList_Refusal_NamesTheAcceptedVersionsAndTheOneReceivedAsync", "WhizbangIdVersionAcceptanceTests.AllowList_New_StillProducesUuidV7Async"]}
using Whizbang.Core;

// New customers are minted here; customers imported from the previous CRM keep their v4 ids.
[WhizbangId(Versions = UuidVersions.V7 | UuidVersions.V4)]
public readonly partial struct CustomerId;

var minted = CustomerId.New();                                                      // v7: accepted
var imported = CustomerId.Parse("3f2504e0-4f89-41d3-9a0c-0305e82c3301");           // v4: accepted

// A v5 hash: throws ArgumentException
// "CustomerId requires UUIDv4 or UUIDv7 (RFC 9562 variant) but received version 5, variant 9"
CustomerId.Parse("886313e1-3b8a-5372-9b90-0c9aee199e5d");
```

A value must have a listed version and the RFC 9562 variant (the top two bits of octet 8 are `10`). Random or hashed
bytes carry a listed version nibble by chance far more often than they also carry the variant
{verified: WhizbangIdVersionAcceptanceTests.AllowList_ListedVersionWithAnotherVariant_IsRejectedByEveryCheckedEntryPointAsync}.

`UuidVersions` is a flags enum with one flag per RFC 9562 version, `V1` to `V8`. `Versions` defaults to `V7`, so an
id that does not write it, or writes `Versions = UuidVersions.V7`, generates the code it always has, plus `IsAccepted`.

Every generated id has `IsAccepted(Guid)`: its rule, including a [grandfathered value](#grandfathered-values), as a
yes or no that never throws. `From` checks through it, and the stream-id report asks it, so a stream id the id's own
rule accepts is never reported, and a grandfathered-values hook that throws makes the stream id reported rather than
failing the append, with a Warning, once per stream id, naming the id type, the stream id and what the hook threw
{verified: GuidOrderingStreamIdByTypeTests.AcceptsStreamId_AsksTheIdsOwnRule_WithoutAnExceptionAsync, GuidOrderingStreamIdByTypeTests.AcceptsStreamId_AHookThatThrows_ReportsTheStreamIdRatherThanFailingTheAppendAsync, GuidOrderingStreamIdByTypeTests.AcceptsStreamId_AHookThatThrows_IsLoggedAtWarningNamingTheIdTypeAndStreamIdAsync}.
An id type that declares its own member named `IsAccepted` is the error
[WHIZ045](../../operations/diagnostics/whiz045) {verified: WhizbangIdVersionsTests.AnIdThatDeclaresIsAccepted_ReportsWhiz045Async}.

```csharp{title="Asking an id's rule without an exception" description="IsAccepted answers what From would accept" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "WhizbangId", "Versions"] tests=["GuidOrderingStreamIdByTypeTests.AcceptsStreamId_AsksTheIdsOwnRule_WithoutAnExceptionAsync"]}
if (CustomerId.IsAccepted(value)) {
  var id = CustomerId.From(value);
}
```

| Way in | Default | `Versions = V7 \| V4` | `AcceptAnyVersion = true` |
|--------|---------|----------------------|---------------------------|
| `From(Guid)`, `From(TrackedGuid)`, `Parse`, explicit cast, transport JSON reader, GraphQL scalar | v7 only | v7 or v4, RFC variant | any non-empty |
| `Guid.Empty` | refused | refused | refused |
| Public constructor, `Value` initializer (load path) | not checked | not checked | not checked |
| `New()` | v7 | v7 | v7 |

Only v7 values are time-ordered, so a value of another version costs what time-ordering gave. It has
`IsTimeOrdered` `false`, `GetTimestamp()` returns no meaningful time, and `CompareTo` and the ordering operators no
longer follow creation order ([What the option costs](#what-the-option-costs) applies to the non-v7 values). Used as a
stream id, it also loses the index locality time-ordered values give a database: its rows land across the index
rather than at its end. The framework's own ordering is unaffected, since it relies on the message and event ids it
mints, and a stream id is only hashed for partitioning and sorted for lock ordering.

Do not stamp version 7 over hashed bits to make a value pass the default rule: the timestamp bits would be
meaningless, so `GetTimestamp()` would lie and ordering would be random. An honest version in the list is better.

The declarations of one id must agree:

- When they list different versions, the id accepts the versions they have in common, whatever order the attributes
  are found in, and [WHIZ048](../../operations/diagnostics/whiz048) is reported at each list that was narrowed. An
  omitted `Versions` counts as `V7`.
- Writing `Versions` together with `AcceptAnyVersion = true` is the error
  [WHIZ039](../../operations/diagnostics/whiz039).
- An empty list (`UuidVersions.None`), or declarations with no version in common, is the error
  [WHIZ043](../../operations/diagnostics/whiz043), reported at a declaration that wrote `Versions`. An ignored
  `AcceptAnyVersion` opt-in is still [WHIZ029](../../operations/diagnostics/whiz029) then, naming the UUIDv7 fallback.
- A bit that names no version, such as `(UuidVersions)1` or a bit above 8, is the error
  [WHIZ044](../../operations/diagnostics/whiz044).
- A call to `DeriveFrom` on a [pinned](#derived-ids) id whose list leaves out `V7` is the error
  [WHIZ046](../../operations/diagnostics/whiz046), reported at the call: `DeriveFrom` derives a UUIDv7 the id's own
  `From` would refuse. The pin alone is not an error, so a pinned id that is never derived reports nothing
  {verified: WhizbangIdDeriveFromTests.ADeriveFromCall_OnAPinnedIdThatRefusesUuidV7_ReportsWhiz046AtTheCallAsync, WhizbangIdDeriveFromTests.APinnedIdThatRefusesUuidV7_WithNoDeriveFromCall_StaysQuietAsync, WhizbangIdDeriveFromTests.ADeriveFromCall_OnAnIdThatAcceptsUuidV7_OrIsNotPinned_IsNotWhiz046Async}.

### Grandfathered values {#grandfathered-values}

Applications adopting strong ids on existing data often find a handful of stored values that will never fit the
rule: seed data with hand-typed constant ids, well-known system identities, a few records created before the
application minted UUIDv7. Re-keying them means an upcaster for the stream and for every event that mentions the old
id, and a rebuild of every affected perspective. Opening the type with `AcceptAnyVersion` drops the protection for
every future value just to admit a few old ones.

Instead, name them. A strict or allow-list id declares a partial method, `_isGrandfathered`, that the id type can
implement:

```csharp{title="Grandfathering a frozen set of values" description="A strict id that accepts a few seeded values that predate the UUIDv7 rule, and refuses every other non-v7 value" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "Grandfathered"] tests=["WhizbangIdGrandfatheredTests.Grandfathered_IsAcceptedByEveryCheckedEntryPointAsync", "WhizbangIdGrandfatheredTests.NotGrandfathered_IsStillRefusedByEveryCheckedEntryPointAsync", "WhizbangIdGrandfatheredTests.EmptyGuid_IsRefusedByEveryCheckedEntryPointWhateverTheHookSaysAsync"]}
using System.Collections.Frozen;
using Whizbang.Core;

[WhizbangId]
public readonly partial struct ProductCatalogId {
  // Seeded before ids were UUIDv7. Frozen: new values are always minted.
  private static readonly FrozenSet<Guid> _grandfatheredValues = new[] {
    new Guid("3f2504e0-4f89-41d3-9a0c-0305e82c3301"),
    new Guid("6ba7b810-9dad-41d1-80b4-00c04fd430c8"),
  }.ToFrozenSet();

  // As declared: no accessibility modifier.
  static partial void _isGrandfathered(Guid value, ref bool grandfathered) =>
    grandfathered = _grandfatheredValues.Contains(value);
}
```

- `From`, `Parse`, the explicit cast, the transport JSON reader and the GraphQL scalar ask the hook when a value
  breaks the id's rule (UUIDv7, or its `Versions` list), and accept the value when the hook sets `grandfathered`.
  Every other value is still refused.
- The hook is never asked about `Guid.Empty`, which every checked entry point refuses whatever the hook would say,
  and `New()` mints UUIDv7 as always {verified: WhizbangIdGrandfatheredTests.EmptyGuid_IsRefusedByEveryCheckedEntryPointWhateverTheHookSaysAsync}.
- An id that does not implement the hook behaves as before: the compiler removes the call
  {verified: WhizbangIdGrandfatheredTests.Unimplemented_TheCompilerRemovesTheHook_AndTheIdRefusesAsync}.
- The hook runs for every value that breaks the rule, so keep it a set lookup: no I/O, no large computation.
- Implement it as declared, without an accessibility modifier: C# lets a partial method go unimplemented only when it
  has none, and an implementation that adds one (`private`, which IDE0040 may suggest) is CS8799
  {verified: WhizbangIdGrandfatheredTests.HookImplementedWithAModifier_IsCs8799Async}. Without one the method is
  private, which is why its name is `_camelCase`. It is a `void` method with a `ref` result for the same reason.
- It composes with [`Versions`](#accepted-versions). An `AcceptAnyVersion` id refuses only `Guid.Empty`, so it has no
  hook: it declares none, and an implementation on one is a compile error (CS0759)
  {verified: WhizbangIdGrandfatheredTests.AnyVersionId_DeclaresNoHook_AndImplementingOneIsCs0759Async}.

Keep the list frozen, and track it down to zero as the old values are retired.

### Ids in a perspective document {#stored-form}

Inside a perspective document a strong id is stored as its UUID string, the same as a `Guid` and as the transport
writes it, once every live instance of the service reads that form ([the switch](#stored-form-switch), below):

```json{title="A strong id in a stored document" description="Every strong id in a perspective document is its UUID string" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "WhizbangId", "Perspectives"] tests=["WhizbangIdDocumentStorageTests.Whizbang_WritesEveryIdAsAUuidStringAsync"]}
{ "OrderId": "019e244a-6bda-78a9-a08f-a1011c9c31dd", "ParentId": null, "Lines": [{ "LineId": "019e244a-..." }] }
```

Both writers of the document agree: Entity Framework, through the `uuid` type mapping every generated perspective
context gives each `[WhizbangId]` type, and the atomic upsert's serializer. That holds at any depth: a member, a member
of a nested object, a member of a collection element, and a nullable id.

Because the stored form does not depend on the CLR type, a read-model property can change from `Guid` to a strong id
with no change to the stored data, so read models can adopt strong ids one property at a time.

Queries compare the id as a uuid, and read it in either stored form: a row may still hold the object `{"Value": "..."}`
a release before this one wrote, until the [rewrite](#stored-form-rewrite) reaches it. The SQL reads the text, and
takes the `Value` out of it when it is an object:

```sql{title="How a query reads a strong id in a document" description="An id comparison casts either stored form to uuid" category="Implementation" difficulty="ADVANCED" tags=["Fundamentals", "Identity", "WhizbangId", "Perspectives", "SQL"] tests=["WhizbangIdDocumentStorageTests.Whizbang_IdEqualityTranslatesAndMatchesAsync", "WhizbangIdDocumentStorageTests.Whizbang_ContainsOverIdsTranslatesAndMatchesAsync"]}
-- r.Data.OrderId == orderId
CAST(CASE
    WHEN w.data ->> 'OrderId' LIKE '{%' THEN jsonb_extract_path_text(CAST(w.data ->> 'OrderId' AS jsonb), 'Value')
    ELSE w.data ->> 'OrderId'
END AS uuid) = @orderId

-- ids.Contains(r.Data.OrderId): the same expression
... = ANY (@ids)
```

A model with a whole-document index answers an id equality through it instead, with one containment test per form, so
the index serves both:

```sql{title="An id equality through the document index" description="Two containment arms, one per stored form" category="Implementation" difficulty="ADVANCED" tags=["Fundamentals", "Identity", "WhizbangId", "Perspectives", "SQL", "Indexes"] tests=["GraphQLWhizbangIdFilterIndexTests.IdEquality_FindsBothFormsThroughTheDocumentIndex_InEitherContainmentModeAsync"]}
-- r.Data.OrderId == orderId
w.data @> '{"OrderId": "019e244a-..."}' OR w.data @> '{"OrderId": {"Value": "019e244a-..."}}'

-- ids.Contains(r.Data.OrderId)
w.data @> ANY (jsonb_containment_set('OrderId', @ids))
  OR w.data @> ANY (jsonb_strong_id_containment_set('OrderId', @ids))
```

In C#, compare the id itself:

```csharp{title="Querying a strong id in a document" description="Id equality and Contains over ids translate to SQL" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "Perspectives"] tests=["WhizbangIdDocumentStorageTests.Whizbang_IdEqualityTranslatesAndMatchesAsync", "WhizbangIdDocumentStorageTests.Whizbang_ContainsOverIdsTranslatesAndMatchesAsync"]}
var one = await query.Where(r => r.Data.OrderId == orderId).ToListAsync(ct);
var some = await query.Where(r => ids.Contains(r.Data.OrderId)).ToListAsync(ct);
```

Compare the id itself, not its `Value`: inside a document the id is a scalar, so a query on `r.Data.OrderId.Value`
does not translate {verified: WhizbangIdDocumentStorageTests.Whizbang_QueryOnTheIdsValueDoesNotTranslateAsync}. A
nullable id compares with `null` and with a nullable variable either way round {verified: WhizbangIdDocumentStorageTests.Whizbang_NullableIdComparedWithNullTranslatesAndMatchesAsync}.

A collection of ids (`List<OrderId>`) is stored as an array of UUID strings, and `Contains` over it translates
{verified: WhizbangIdDocumentStorageTests.Whizbang_ListOfIdsIsAnArrayOfUuidStringsAndContainsTranslatesAsync}. That
needs the Whizbang options extension, which every generated perspective context carries: a context registered by hand
without it cannot build a model that holds a collection of ids {verified: WhizbangIdDocumentStorageTests.Convention_ListOfIdsCannotBuildTheModelAsync}.

Every query that compares an id matches either form: equality, `Contains`, ordering, a collection element, a collection
of ids, document containment in either containment mode, and the predicates of `ExecuteUpdate` and `ExecuteDelete`
{verified: WhizbangIdDocumentStorageTests.Whizbang_EveryIdQueryFindsARowStillInTheObjectFormAsync, WhizbangIdDocumentStorageTests.Whizbang_OrderingByAnIdSortsRowsInEitherStoredFormAsync, WhizbangIdDocumentStorageTests.Whizbang_ExecuteUpdateSetsAnIdAsAUuidString_AndItsIdPredicateMatchesBothFormsAsync, StrongIdScalarRewriteIntegrationTests.AnIdPredicate_FindsObjectFormRows_BeforeTheRewriteAndFromAnOldWriterAfterItSettlesAsync, GraphQLWhizbangIdFilterIndexTests.IdEquality_FindsBothFormsThroughTheDocumentIndex_InEitherContainmentModeAsync}.
That includes an id read from another document and tested against a collection of ids, as in
`r.Data.RelatedIds.Contains(o.Data.OrderId)` across two rows: the id tested for is read in either form too
{verified: StreamIdPrimaryKeyIntegrationTests.StrongId_NonStreamIdInACorrelatedCollection_ReadsEitherStoredFormAsync}.
This also applies to polymorphic perspective models mapped as scalar `jsonb` columns (including `Ordering`,
nullable comparisons, indexed array elements, client `Contains`, and `ExecuteDelete`), as well as collective updates
and inherited properties on derived polymorphic types
{verified: WhizbangIdDocumentStorageTests.Polymorphic_OrderingByAnIdSortsRowsInEitherStoredFormAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_PolymorphicTableWithStrongIds_MatchesBothFormsAndWritesGateFormAsync}.
An `ExecuteUpdate` that sets an id writes it in the form the fleet reads, as SaveChanges does: the object form while the
[switch](#stored-form-switch) is off, the UUID string once it is on, decided each time the statement runs (a compiled
query is cached for the life of the process), and JSON `null` for no id
{verified: WhizbangIdDocumentStorageTests.Whizbang_ExecuteUpdateWhileTheGateIsClosed_SetsAnIdInTheObjectFormAsync, WhizbangIdDocumentStorageTests.Whizbang_OneCompiledExecuteUpdate_FollowsTheGateWhenItRunsAsync}.
That holds on a generated context built from options without the Whizbang extension too. Its `OnConfiguring` calls
the base context's, then `OnConfiguringExtended`, then gives the options the framework's query postprocessor when they
lack one, last, so it sees the provider wherever it was set
{verified: WhizbangIdDocumentStorageTests.Convention_ExecuteUpdateWhileTheGateIsClosed_SetsAnIdInTheObjectFormAsync, WhizbangIdDocumentStorageTests.Convention_AProviderSetBeforeConfigureInOnConfiguring_GetsThePostprocessorAsync, WhizbangIdDocumentStorageTests.Configure_LeavesOptionsWithAPostprocessorOrFrozen_AsTheyAreAsync, EFCoreServiceRegistrationGeneratorTests.Generator_WithDiscoveredDbContext_GeneratesOnConfiguringThatConfiguresAfterTheBaseAndTheHookAsync}.
A partial class of yours that overrode `OnConfiguring` moves its body to `OnConfiguringExtended`; an override of your
own is [WHIZ711](../../operations/diagnostics/whiz711)
{verified: EFCoreServiceRegistrationGeneratorTests.Generator_WithDbContextThatOverridesOnConfiguring_ReportsWhiz711Async}.
A hand-written context calls `WhizbangIdConvention.Apply(modelBuilder, this)` in `OnModelCreating` and
`WhizbangIdConvention.Configure(optionsBuilder)` at the end of `OnConfiguring`, unless its options call
`UseWhizbangFunctions()`. A context the postprocessor cannot reach fails when its model is built, naming the fix,
rather than write an id in a form the fleet cannot read yet: a hand-written context that never calls `Configure`, or a
pooled context without the extension, whose options are frozen before `OnConfiguring` runs (the generated registration
always adds the extension)
{verified: WhizbangIdDocumentStorageTests.Convention_OnOptionsWithoutThePostprocessor_FailsWhenTheModelIsBuiltAsync}.
A context with a query postprocessor of its own derives its factory from `ContainmentPostprocessorFactory`, overriding
`Create`, and its postprocessor from `ContainmentPostprocessor`, calling `base.Process` before or after its own step,
and registers the factory with `ReplaceService<IQueryTranslationPostprocessorFactory, TFactory>()` after
`UseWhizbangFunctions()`, so both run. Options that replace it with one not derived from Whizbang's fail when the model
is built, naming it
{verified: WhizbangIdDocumentStorageTests.Convention_AQueryPostprocessorDerivedFromWhizbangs_RunsBesideItAsync, WhizbangIdDocumentStorageTests.Convention_AnUnrelatedQueryPostprocessor_FailsNamingHowToDeriveFromWhizbangsAsync}.
`ContainmentPostprocessor` derives from Npgsql's own postprocessor, so every pass Npgsql runs (type mapping, unnest,
set-operation typing and tree pruning) runs first, and a query Npgsql answers is answered the same on a Whizbang context
{verified: NpgsqlPostprocessingParityTests.TheShapesThatLackedATypeMapping_AreAnsweredOnAWhizbangContextAsync, NpgsqlPostprocessingParityTests.EveryShape_IsAnsweredAsOnAPlainNpgsqlContextAsync}.
A collective setter does the same, and a collective comparison on an id matches a row in either form
{verified: CollectiveSettersRewriterTests.CollectAssignments_AStrongIdWhileTheGateIsClosed_IsSerializedInTheObjectFormAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_AComparisonOnAStrongId_MatchesItInEitherStoredFormAsync}.
Reads take either form and count the object form on `whizbang.perspective.identifier_form_fallbacks`. SQL of your own
that matched `{"Value": "..."}` (a view, a trigger, a report) has to match both forms, as above, until the rewrite has
settled, and then the UUID string.

#### The switch waits for the whole fleet {#stored-form-switch}

A release before this one maps a strong id in a document as an object, and its Entity Framework reader throws on a
UUID string {verified: WhizbangIdDocumentStorageTests.Structural_CannotReadARowInTheUuidStringFormAsync}. During a
rolling deploy both releases are live against the same tables, so nothing writes the UUID string until every live
instance can read it. It takes one package; there is no ordered pair of releases to deploy:

1. **Each instance announces what it reads.** Its heartbeat writes `strong_id_document_level` into its row of
   `wh_service_instances.metadata`: `1` for this release, which reads the UUID string; an earlier release writes
   nothing. The marker is the strong ids' own: the gate reads it alone, never `stored_form_level`, which belongs to
   other features and is frozen at `2`, so one feature's level never opens another's gate. What an instance announces
   decides, not its version, so two prereleases of one release are told apart
   {verified: StrongIdDocumentGateTests.AnInstanceWithoutTheStrongIdMarker_HoldsTheWriteFormAndTheRewrite_WhateverItsStoredFormLevelAsync, StrongIdDocumentGateTests.TheStrongIdMarker_OpensTheGate_WithoutAnyStoredFormLevelAsync, HeartbeatMarkerGateGuardTests.NoTwoFeatures_GateOnTheSameMarkerAsync}.
2. **The gate latches once every live instance reads it.** `wh_strong_id_document_gate()`, asked by both drivers (Entity
   Framework and Dapper) at every start and every maintenance cycle, latches the `wh_settings` row `strong_id_uuid_string_documents` once at least one instance is live
   and every live instance announces `strong_id_document_level` 1 or higher. Until then both writers write the object form every release reads
   {verified: StrongIdDocumentGateTests.AnInstanceThatDoesNotReadTheUuidString_HoldsTheWriteFormAndTheRewrite_WhateverItsVersionAsync, StrongIdDocumentGateTests.WhileAnEarlierInstanceIsLive_NeitherWriterWritesTheUuidStringAsync, WhizbangIdDocumentStorageTests.Whizbang_WhileTheGateIsClosed_WritesTheObjectForm_WhichTheEarlierReleaseReadsAsync}.
3. **Each instance switches its writes and says so, per schema.** The form is decided for each database schema a
   process writes documents to: the upsert, a collective setter and `ExecuteUpdate` write the UUID string into a schema
   once its own gate is open, whatever the process's other schemas say, and the heartbeat in that schema adds
   `strong_id_document_form: "uuid-string"`
   {verified: PerspectiveUpsertStrongIdFormTests.AnUpsert_WritesTheFormItsSchemasGateAllows_WhileAnotherSchemaIsHeldAsync, WhizbangIdDocumentStorageTests.Whizbang_ExecuteUpdate_FollowsTheGateOfTheSchemaItUpdates_NotTheProcessesAsync, WhizbangIdDocumentFormTests.AWriteToAnOpenSchema_WritesTheUuidString_WhileAnotherIsHeldAsync}.
   A schema with no gate at all (not yet migrated, or migrated by an earlier release) is held, so nothing writes the
   UUID string into it; the gate is asked again each maintenance cycle
   {verified: StrongIdDocumentGateTests.ASchemaWithoutTheGate_IsUnavailable_AndHeld_SoNothingWritesTheUuidStringIntoItAsync}.
   A save that writes rows into several schemas (a context that maps perspectives in two) writes the UUID string only
   while every one of their gates is open: the perspective store's `FlushAsync` and the upsert's Entity Framework path
   name the schema of every tracked row they save, without a change scan of their own
   {verified: StrongIdTrackedSaveFormTests.FlushAsync_IntoAnOpenAndAHeldSchema_WritesTheObjectFormIntoBoth_AndAloneTheOpenOneWritesTheUuidStringAsync, StrongIdTrackedSaveFormTests.TheUpsert_SavingAHeldSchemasTrackedRowToo_WritesTheObjectForm_AndAloneTheUuidStringAsync, StrongIdTrackedSaveFormTests.FlushAsync_ARowOfAHeldSchemaChangedButNotYetDetected_StillHoldsTheFormAsync, StrongIdTrackedSaveFormTests.FlushAsync_ScansForChangesOnceAsync}.
   A write of your own that names no schema (SaveChanges on a context of yours) writes the UUID string only once every
   schema the process knows is open. The [Dapper driver](#stored-form-drivers) says which form it writes from its
   first beat.

   A schema is known by the name the server gives its database (`current_database()`, asked once for each host and
   database name a connection string names), not by the connection string's name. Behind a pooler such as pgbouncer
   the writers' connection string names an alias, and a coordinator can have a connection string of its own; both still
   see the gate the check opened, and the heartbeat says the UUID string
   {verified: StrongIdPooledDatabaseNameTests.AWriterThroughAPoolerAlias_SeesTheGateOpenedOnADirectConnection_AndSaysSoInItsHeartbeatAsync, StrongIdDocumentGateTests.HoldUnasked_HoldsTheSchema_AndTheHoldFollowsTheServersNameAsync}.
   Until a process has asked, it writes the object form through that connection.
4. **The rewrite starts once every live instance writes it.** So no instance writes the object form behind the rewrite
   {verified: StrongIdDocumentGateTests.TheRewrite_WaitsUntilEveryLiveInstanceWritesTheUuidString_ThenRunsAsync}. It
   asks again before every batch, so an instance that cannot read the new form and joins during a run stops it before
   the next batch {verified: StrongIdScalarRewriteIntegrationTests.AnEarlierInstanceJoiningDuringARun_StopsItBeforeTheNextBatchAsync}.

##### Entity Framework and Dapper on one table {#stored-form-drivers}

Before this release, an Entity Framework instance and a Dapper instance could not share one perspective table: the
Entity Framework driver wrote and read only the object form, and the Dapper store, with Whizbang's serializer options,
wrote and read only the UUID string, so each failed on the other's rows. This release reads both forms everywhere: the
generated id's JSON converter, which the Dapper store reads with, takes `{"Value": "..."}` as well as the UUID string,
through the id's own rule {verified: WhizbangIdJsonConverterReadTests.Read_TakesTheUuidString_AndTheObjectForm_AndWritesTheUuidStringAsync, WhizbangIdJsonConverterReadTests.Read_TheObjectForm_IsCheckedByTheIdsRule_AsTheUuidStringIsAsync}.

The Dapper store keeps writing whatever its serializer options write: the UUID string with Whizbang's options. The gate
governs the Entity Framework writer only, since that is the only writer an earlier release's reader cannot follow, and
the Dapper heartbeat says which form the store writes from its first beat. A store built with an application's own
options, which lack Whizbang's id converters, writes the object form, and its heartbeat says so, which holds the rewrite
{verified: DapperStrongIdDocumentGateTests.TheDapperHeartbeat_SaysItWritesTheUuidString_FromItsFirstBeatAsync, DapperStrongIdDocumentGateTests.TheDapperHeartbeat_WithAnApplicationsOwnOptions_SaysWhatThoseOptionsWriteAsync, WhizbangIdJsonConverterReadTests.WritesUuidStringWith_TellsWhizbangsOptionsFromAnApplicationsOwnAsync}.
The Dapper driver also asks the gate, at host start and each maintenance cycle, so it latches the switch, opens the
form for any Entity Framework writer in the same process, and names instances that cannot read the new form; a schema
with Entity Framework and Dapper instances reaches the rewrite
{verified: DapperStrongIdDocumentGateTests.AMixedFleet_ReachesTheRewrite_ThroughTheDapperCoordinatorAndStepAsync}.
An earlier release's Entity Framework instance still cannot read what a Dapper instance writes, as before.

##### The switch is one-way {#stored-form-one-way}

The latch is one-way, like the [stored-metadata trim gate](../../data/event-store#trim-gate): once open it stays open,
because rows have been written, and rewritten, in a form an earlier release cannot read.

- **Rolling back below this release after the switch is not supported.** An instance of an earlier release fails on
  every row written or converted since.
- **An earlier instance that joins after the switch is reported, by name.** Every gate check counts the live instances
  without `strong_id_document_level` 1, including one that announces no marker at all: the gate's answer says how many (`; 1 live instances cannot read them`), a Warning names each one
  (instance, service, host and the level it announces) whenever that set changes, and the
  `whizbang.perspective.strong_id_unreadable_instances` gauge reports 1 per such instance, tagged by database, schema,
  instance, service and host, for as long as it is live. Upgrade or stop it
  {verified: StrongIdDocumentGateTests.OnceOpen_AnEarlierInstanceThatJoins_IsNamedByEveryCheck_AndTheGateStaysOpenAsync, StrongIdDocumentGateTests.OnceTheEarlierInstanceIsGone_TheGaugeNamesNoneAsync, StrongIdScalarRewriteIntegrationTests.TheMaintenanceStep_FinishesWhatStartupLeft_ThenDoesNothingAsync}.

| Gate answer | Meaning | Writes | Rewrite |
|---|---|---|---|
| `closed (n of m live instances read strong ids as UUID strings)` | A live instance cannot read the UUID string | Object form | Waits |
| `opened` | This call latched the gate | UUID string | Waits |
| `open (n of m live instances write strong ids as UUID strings)` | Every live instance reads it; some still write the object form | UUID string | Waits |
| `open (...); k live instances cannot read them` | The switch is on, and an instance of an earlier release joined after it ([one-way](#stored-form-one-way)) | UUID string | Waits |
| `ready` | Every live instance reads and writes it | UUID string | Runs |

To see where a schema stands, ask the read-only status function, which never latches anything, and list the instances
that cannot read the UUID string:

```sql{title="Where a schema's strong-id switch stands" description="Read-only: neither call flips the switch" category="Operations" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "Perspectives", "SQL", "Operations"] tests=["StrongIdDocumentGateTests.TheStatusFunction_NeverLatchesTheGateAsync"]}
SELECT wh_strong_id_document_status();
-- closed (2 of 3 live instances read strong ids as UUID strings)

SELECT * FROM wh_strong_id_document_unreadable_instances();
-- instance_id | service_name | host_name | strong_id_document_level
```

Do not call `wh_strong_id_document_gate()` to look: it is the one that flips the switch, and it does so whenever every
live instance reads the UUID string {verified: StrongIdDocumentGateTests.TheStatusFunction_NeverLatchesTheGateAsync}.

#### The rewrite {#stored-form-rewrite}

Rows a release before this one stored in the object form, including ids in dictionary keys and values and ids on derived
polymorphic model types (`PolymorphismOptions.DerivedTypes`), are rewritten a batch at a time
{verified: StrongIdScalarRewriteIntegrationTests.APolymorphicModelsIds_IncludingDerivedTypeIds_AreDiscoveredAndRewrittenAsync}. Each batch commits on its own under the rewrite's own advisory lock, not the schema lock, so a starting
instance's schema pass never waits on a running batch
{verified: StrongIdScalarRewriteIntegrationTests.AStartingInstance_DoesNotWaitOnARunningSliceAsync}. Each batch records
in `wh_stored_form_migrations` (as `strong-id-scalar:<table>:<shape>`) the last primary key it reached. Startup runs one
slice, and the maintenance cycle carries on from the recorded key until every table is settled, so a table of any size
finishes, a restart redoes nothing, and two instances never convert the same rows
{verified: StrongIdScalarRewriteIntegrationTests.ATableLargerThanOneRun_SettlesAcrossRuns_EachResumingWhereTheLastStoppedAsync, StrongIdScalarRewriteIntegrationTests.TwoInstances_NeverConvertTheSameRowsAsync, StrongIdScalarRewriteIntegrationTests.TheMaintenanceStep_FinishesWhatStartupLeft_ThenDoesNothingAsync}.
A table settles on a complete pass that converts nothing, so a row written in the object form behind the recorded key
is converted by the next pass {verified: StrongIdScalarRewriteIntegrationTests.ARowWrittenBehindTheKeyDuringTheRewrite_IsConvertedByTheNextPassAsync}.
A slice never runs past its budget by more than the time left in it: the last batch's statement is cut off at what is
left, and rolled back for the next run to redo {verified: StrongIdScalarRewriteIntegrationTests.ABatchThatOutrunsTheBudget_IsCutOffAtWhatIsLeftOfItAsync}.
The startup slice runs after the other stored-form steps and on its own, so a failure in it skips none of them. Each
journal row records the hash of the statement that converted it, so the
[rollback gate](../../operations/startup/rolling-upgrades#the-rollback-gate) judges it by its content, as every other
conversion {verified: StrongIdScalarRewriteIntegrationTests.TheMaintenanceStep_RecordsWhoAppliedIt_AndWhatAsync, StoredFormApplierTests.ARestoredDatabase_WhoseConversionsThisBuildDeclares_ServesWhateverApplicationAppliedThemAsync}.

#### Strong ids outside a document {#strong-id-columns}

A strong-id property of your own entity, outside a perspective document, is a `uuid` column named after the property:
`OrderId`, or `Depot_DepotId` inside a table-split complex type
{verified: WhizbangIdEntityColumnTests.AnIdOutsideADocument_IsAColumnNamedAfterItsProperty_OnEitherPathAsync}.
An id you configured keeps what you configured: a `ComplexProperty`, a `HasColumnName` or a converter of your own
(`HasConversion`).

An earlier release mapped an unconfigured id as a complex type of its own, inside a table-split complex type or on a
context without the Whizbang extension, so its column was the one its `Value` had: `Depot_DepotId_Value`, or
`OrderId_Value`. Run `migrations add`: it scaffolds the move as a rename, never a drop and an add, so the values stay
{verified: WhizbangIdEntityColumnTests.MigrationsAdd_FromAnEarlierModel_RenamesTheValueColumn_AndKeepsItsDataAsync, WhizbangIdEntityColumnTests.MigrationsAdd_OnAContextWithoutTheExtension_RenamesTooAsync}.
Whizbang's migrations model differ pairs an id's old column with its new one before anything else: by member
(`Route.Ta` before and after), whatever either column is named, and, where no member matches, `<column>_Value` with
`<column>`
{verified: WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_AnIdInAColumnTheApplicationNamed_GoesToItsOwnMembersColumnAsync}.
Entity Framework alone pairs them by shape, since the old column belongs to a property named `Value`, and pairs columns
of one shape in name order: two ids of one shape (`Route.From` and `Route.FromHub`) would swap their values, and a new id
beside an existing one of the same type (`Route.To` added beside `Route.Ta`) would take the existing id's values while
the existing id's column was added empty, with no error either way. A pair whose type or nullability changed is
renamed, then altered
{verified: WhizbangIdEntityColumnTests.MigrationsAdd_PairsEachValueColumnWithItsOwnId_NeverSwappingTwoOfOneShapeAsync, WhizbangIdEntityColumnTests.MigrationsAdd_ANewIdOfAnExistingIdsType_IsAdded_AndTheExistingIdKeepsItsValuesAsync, WhizbangIdEntityColumnTests.MigrationsAdd_PairsByNameAcrossANullabilityChange_AndAltersEachColumnAsync}.

An id's old column with no column of its own to go to, which Entity Framework would rename to another column, fails
`migrations add`, naming both. That holds for a column you named with `HasColumnName` too
{verified: WhizbangIdEntityColumnTests.MigrationsAdd_RefusesToMoveAnIdsValuesToAnotherIdAsync, WhizbangIdEntityColumnTests.MigrationsAdd_AnIdInAColumnTheApplicationNamed_IsRefused_NotMovedToAnotherIdAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_AnIdInAColumnTheApplicationNamed_IsRefused_NotMovedToAnotherIdAsync}.
To proceed:

- If the new column is the same member under a new name, keep the old column with `HasColumnName("<old column>")`, or
  rename it by hand in a migration of its own
  {verified: WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_ARenamedMemberKeptInItsOldColumn_IsNotRefused_AndMovesNothingAsync}.
- If the old member is gone, scaffold its removal first, and add the new member in a second migration.

Only a strong id's column counts: a value object of your own with a `Value` member, such as `Money { Value, Currency }`,
is renamed as Entity Framework pairs it. In the compiled model snapshot `dotnet ef` diffs against, a complex type is
known only by the name of a type that may since have been renamed or deleted, so there the differ knows an id by its
shape: `Value` alone, stored as `uuid`. An id whose type is gone is still paired, or refused, and a
`{ string Value }` that shares an id's name is renamed like any value object. A value object of your own that holds only
`{ Guid Value }` cannot be told from an id in a snapshot: changing its column's name is a rename, and renaming its member
is refused, as an id's is
{verified: WhizbangIdEntityColumnTests.MigrationsAdd_RenamingAValueObjectWithAValueMember_IsARenameOfItsColumnsAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_RenamingAValueObjectWithAValueMember_IsARenameOfItsColumnsAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_ANewIdOfAnExistingIdsType_IsAdded_AndTheExistingIdKeepsItsColumnAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_RefusesToMoveAnIdsValuesToAnotherIdAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_AnIdWhoseTypeWasDeleted_IsRefused_NotMovedToAnotherIdAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_IdsWhoseTypeWasRenamed_ArePairedByName_NeverSwappedAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_AValueObjectNamedLikeAnId_IsRenamed_NotRefusedAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_AValueObjectStoredAsAnId_WhoseColumnNameChanges_IsRenamedAsync, WhizbangIdEntityColumnTests.MigrationsAdd_FromASnapshot_RenamingAValueObjectStoredAsAnId_IsRefused_InWordsThatFitItAsync}.

`UseWhizbangFunctions()` and the generated `OnConfiguring` register the differ, unless your options replace it:

```csharp{title="The migration for an id's column" description="migrations add scaffolds the move from the complex id's Value column as a rename" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "WhizbangId", "EF Core", "Migrations"] tests=["WhizbangIdEntityColumnTests.MigrationsAdd_FromAnEarlierModel_RenamesTheValueColumn_AndKeepsItsDataAsync"]}
migrationBuilder.RenameColumn(
    name: "Depot_DepotId_Value",
    table: "shipments",
    newName: "Depot_DepotId");
```

The rename is a deploy step, not a rolling one: an instance of the earlier release reads the old column and an
instance of this release the new one. Deploy in this order:

1. Stop the earlier release's instances that use the table.
2. Apply the migration.
3. Start this release.

## Time-ordering checks {#time-ordering-checks}

Event and message ids must be UUIDv7. The framework checks each one where it enters, before any SQL runs, and refuses
an id that is not a UUIDv7 with a `GuidOrderingException`.

Ids the dispatcher derives inside a handling ([emission identity](../dispatcher/message-cascade.md#every-dispatch-path-derives)) are stamped as version 7 by construction, even when their cause is not, so they pass these checks without opting out.
{verified: DerivedIdentityTimeOrderingComponentTests.DerivedIds_QueuedThroughTheStrategyEntryCheck_AreNeitherLoggedNorCountedAsync, DerivedIdentityTimeOrderingComponentTests.EveryDerivedIdKind_FromANonV7Cause_PassesTheCheckSilentlyAsync}

### Why event and message ids must be time-ordered {#why-time-ordered}

The framework reads the time in these ids in several places, and a non-v7 id would put events in the wrong order:

- **Version assignment** orders the events of one stream in a batch by `message_id` before numbering them.
- **Apply order** breaks ties on `event_id` (`ORDER BY version, event_id`) when perspectives apply events.
- **Replay** falls back to `event_id` order when nothing else orders two events.
- **Deduplication** keys on `event_id`, so an id that is not unique in time collides with the wrong event.
- **Lifecycle completions** (`wh_lifecycle_completions`) are partitioned by day using the timestamp in `event_id`. A
  non-v7 id lands in the default partition, which is never dropped.

A random UUIDv4 carries no time, and a UUIDv5 or v8 carries a hash, so any of these orders becomes arbitrary.

### Where ids are checked {#time-ordering-entry-points}

Every path that brings a new event or message id into the framework runs the check
{verified: GuidOrderingEntryPointGuardTests.EveryEntryPointImplementation_RunsTheCheckOrForwardsToOneThatDoesAsync, GuidOrderingEntryPointGuardTests.TheValidator_HasCallersAtEveryNamedEntryPointAsync}:

| Entry point | What is checked |
|-------------|-----------------|
| Work coordinator strategies (Immediate, Interval, Batch, Scoped, StreamAffinity) | Each message passed to `QueueOutboxMessage` and `QueueInboxMessage` |
| EF Core and Dapper work coordinators | Every outbox and inbox write, including dead letters, handler commits and coalesce; an inbox write's stream id is reported (see [Stream id versions](#stream-id-versions)) |
| Event store appends (EF Core, Dapper PostgreSQL, SQLite, in memory) | The envelope's message id, which becomes the event id; the stream id is reported (see [Stream id versions](#stream-id-versions)) |
| Dispatcher | Ids a caller supplies: a cascade's source envelope, a composite's carried child ids, and an id a subclass passes to `CascadeToOutboxAsync` or `CascadeToEventStoreOnlyAsync` |
| Transport receive | The strong id's JSON converter refuses a non-v7 id when the envelope is deserialized |

A batch with one refused id writes none of its rows
{verified: GuidOrderingRefusalMatrixTests.StoreOutbox_NonV7_IsRefusedAndStoresNothingAsync, GuidOrderingRefusalMatrixTests.StoreInbox_NonV7_IsRefusedAndStoresNothingAsync, GuidOrderingRefusalMatrixTests.StoreDeadLetters_NonV7_IsRefusedAndStoresNothingAsync, GuidOrderingRefusalMatrixTests.EventStoreAppend_NonV7_IsRefusedAndStoresNothingAsync, GuidOrderingRefusalMatrixTests.ABatchWithOneRefusedId_StoresNoneOfItsRowsAsync, DapperGuidOrderingRefusalMatrixTests.ABatchWithOneRefusedId_StoresNoneOfItsRowsAsync, GuidOrderingInMemoryAppendTests.Append_NonV7EventId_IsRefusedAndTheStreamStaysEmptyAsync}.

Ids the framework mints itself (`MessageId.New()`, `TrackedGuid.New()`, and ids derived from a message id) are always
UUIDv7 and are never refused.

### GuidOrderingException {#guid-ordering-exception}

The exception names the refused id, the message type, the entry point and the version it received, and exposes them as
`Id`, `MessageType`, `EntryPoint` and `Version`
{verified: GuidOrderingEntryPointValidationTests.ValidateMessageId_NonV7AtError_ThrowsNamingIdTypeEntryPointAndVersionAsync}:

```text{title="GuidOrderingException message" description="The message for a v4 id refused at an outbox write" category="Diagnostics" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "GuidOrderingException"] unverified="message text read from GuidOrderingValidator"}
EFCoreWorkCoordinator.OutboxWrite refused message id 3f2504e0-4f89-41d3-9a0c-0305e82c3301 for OrderPlaced: version 4, but event and message ids must be UUIDv7 (time-ordered). Mint it with TrackedGuid.New() or a [WhizbangId] type; GuidOrderingViolationSeverity can lower this to a warning.
```

The fix is to mint the id with `TrackedGuid.New()`, `MessageId.New()` or a `[WhizbangId]` type's `New()`. With
[Guid interception](#guid-interception) on, the default, a `Guid.NewGuid()` already returns a UUIDv7.

### Severity {#time-ordering-severity}

`WhizbangOptions.GuidOrderingViolationSeverity` (configuration key `Whizbang:GuidOrderingViolationSeverity`) decides
what happens to a non-v7 event or message id. The default is `Error`
{verified: GuidOrderingEntryPointValidationTests.Default_SeverityIsError_AndTheStreamSeverityIsWarningAsync, GuidOrderingEntryPointValidationTests.ValidateMessageId_TheDefaultValidator_RefusesAV4Async}.

| Severity | A non-v7 event or message id |
|----------|------------------------------|
| `Error` (default) | Refused with `GuidOrderingException` |
| `Warning` | Accepted, logged once at Warning, and counted |
| `Info` | Accepted, logged once at Information, and counted |
| `None` | Accepted silently |

Some rules hold at every severity:

- **`Guid.Empty` is always refused**
  {verified: GuidOrderingEntryPointValidationTests.ValidateMessageId_EmptyIsRefusedAtEverySeverityAsync}.
- **One message type can opt out.** A type carrying `[SuppressGuidOrderingValidation]` has its non-v7 ids accepted
  at `Error` and still logged and counted (see
  [Suppressing the time-ordering check](#suppressing-the-time-ordering-check)).
- **A UUIDv7 is always accepted silently**
  {verified: GuidOrderingEntryPointValidationTests.ValidateMessageId_V7_IsAcceptedSilentlyAtEverySeverityAsync}.
- **Transport receive stays strict.** The generated JSON converter for a strong id calls its checked `From`, so a
  non-v7 id on the wire fails deserialization, and the broker dead-letters the message, whatever the severity.

At `Warning` or `Info`, each distinct id is logged once and counted once in the `Whizbang.GuidOrdering` meter (see
[Metrics: time-ordering checks](../../operations/observability/metrics#time-ordering-checks)), so the count is the
number of offending ids and can be driven to zero. The memory of ids already reported is bounded at 100,000
(`GuidOrderingValidator.MAX_REMEMBERED_IDS`); when it fills it is cleared, and an id may then be reported again
{verified: GuidOrderingEntryPointValidationTests.ValidateMessageId_AtWarning_LogsAndCountsEachIdOnceAsync, GuidOrderingEntryPointValidationTests.ValidateMessageId_AtInfo_LogsAtInformationAsync, GuidOrderingEntryPointValidationTests.ValidateMessageId_AtNone_AcceptsSilentlyAsync, GuidOrderingEntryPointValidationTests.ValidateMessageId_TheOncePerIdMemoryIsBounded_AndForgetsWhenFullAsync}.

To move an existing application onto the check, lower the severity to `Warning`, watch
`whizbang.guid_ordering.non_v7_message_ids` until it stays at zero, then return to `Error`:

```csharp{title="Finding non-v7 ids without refusing them" description="Lower the severity while you find and fix the code that mints non-v7 ids" category="Configuration" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "GuidOrdering", "Severity"] tests=["GuidOrderingEntryPointValidationTests.ValidateMessageId_AtWarning_LogsAndCountsEachIdOnceAsync", "GuidOrderingEntryPointValidationTests.Default_SeverityIsError_AndTheStreamSeverityIsWarningAsync"]}
// Temporary: accept, log and count non-v7 event and message ids instead of refusing them.
// The same as setting Whizbang:GuidOrderingViolationSeverity to Warning in configuration.
services.Configure<WhizbangOptions>(options => {
  options.GuidOrderingViolationSeverity = GuidOrderingSeverity.Warning;
});
```

## Suppressing the time-ordering check {#suppressing-the-time-ordering-check}

`[SuppressGuidOrderingValidation]` opts one message type out of the event and message id check. It is a deliberate,
visible opt-out for ids whose source you cannot change, such as a legacy system that issues UUIDv4. It is not a way to
hide mistakes: every id it lets through is still logged and counted, and the count names it.

```csharp{title="Opting one message type out" description="A message type whose ids come from a system that cannot mint UUIDv7, and a method that parses them" category="Configuration" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "GuidOrdering", "Suppression"] tests=["GuidOrderingSuppressionTests.ValidateMessageId_ASuppressedTypeAtError_IsAcceptedLoggedAsAWarningAndCountedOnceAsync", "NonTimeOrderedIdAnalyzerTests.AMethodCarryingTheSuppression_IsQuiet_AndItsNeighborStillReportsAsync"]}
// Ids come from a legacy system that issues UUIDv4 and cannot be changed
[SuppressGuidOrderingValidation]
public sealed record LegacyOrderImported(Guid OrderId) : IEvent;

public static class LegacyImport {
  [SuppressGuidOrderingValidation] // no WHIZ037 for the parse below
  public static MessageId IdFor(string legacyId) => new(Guid.Parse(legacyId));
}
```

### On a message type {#suppression-on-a-message-type}

On a class, record, struct or record struct, every entry point that checks an event or message id (see
[Where ids are checked](#time-ordering-entry-points)) treats a non-v7 id of exactly that type as if
`GuidOrderingViolationSeverity` were at most `Warning`:

| Configured severity | A non-v7 id of an attributed type |
|---------------------|-----------------------------------|
| `Error` (default) | Accepted, logged once as a warning that names the attribute, and counted with `suppressed=true` |
| `Warning` | The same |
| `Info` | Accepted, logged once at Information, and counted with `suppressed=true` |
| `None` | Accepted silently and not counted, as for any other type |

The attribute only lowers `Error`; it never raises a lower severity
{verified: GuidOrderingSuppressionTests.ValidateMessageId_ASuppressedTypeAtError_IsAcceptedLoggedAsAWarningAndCountedOnceAsync, GuidOrderingSuppressionTests.ValidateMessageId_ASuppressedTypeByNameAtError_IsAcceptedAndLoggedAsync, GuidOrderingSuppressionTests.ValidateMessageId_ASuppressedTypeAtInfo_StaysAtInformationAsync, GuidOrderingSuppressionTests.ValidateMessageId_ASuppressedTypeAtNone_IsSilentAsync, GuidOrderingSuppressionTests.ValidateMessageId_AtNone_IsSilentAndUncountedWhetherSuppressedOrNotAsync, GuidOrderingSuppressionTests.ValidateMessageId_AnUnattributedTypeAtError_IsStillRefusedAsync, GuidOrderingSuppressionTests.InMemoryAppend_ASuppressedPayloadWithAV4_IsStoredAsync, GuidOrderingSuppressionTests.InMemoryAppend_AnUnattributedPayloadWithAV4_IsRefusedAsync}.
The warning says why the id was accepted and what it costs:

```text{title="Accepted because of the attribute" description="The warning logged once for a non-v7 id of a type carrying [SuppressGuidOrderingValidation]" category="Diagnostics" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "GuidOrdering", "Suppression"] unverified="message text read from GuidOrderingValidator"}
EFCoreWorkCoordinator.OutboxWrite accepted message id 3f2504e0-4f89-41d3-9a0c-0305e82c3301 for LegacyOrderImported: version 4, not UUIDv7, because the type carries [SuppressGuidOrderingValidation]. Version assignment, apply order and replay read the time in event and message ids, so this type's ids are ordered by their bytes, not by when they were minted.
```

That cost is real: the type's ids are ordered by their bytes wherever version assignment, apply order and replay read
the time in an id (see [Why event and message ids must be time-ordered](#why-time-ordered)). Use the attribute only for
ids you cannot mint yourself.

What the attribute never does:

- **Let `Guid.Empty` through.** The empty id is refused at every severity, attribute or not
  {verified: GuidOrderingSuppressionTests.ValidateMessageId_TheEmptyIdOfASuppressedType_IsRefusedAtEverySeverityAsync, GuidOrderingSuppressionTests.InMemoryAppend_ASuppressedPayloadWithTheEmptyId_IsRefusedAsync}.
- **Apply to a derived type.** It is not inherited, so each type opts out on its own
  {verified: GuidOrderingSuppressionTests.ADerivedTypeOfAnAttributedType_IsNotSuppressedAsync}.
- **Change stream id reporting.** Stream ids follow `StreamIdOrderingViolationSeverity` (see
  [Stream id versions](#stream-id-versions)), and their counter carries no `suppressed` tag
  {verified: GuidOrderingSuppressionTests.ReportStreamId_TheStreamCount_CarriesNoSuppressedTagAsync}.
- **Accept a non-v7 id on the wire.** `MessageId.From` and the strong id's JSON converter stay strict, so a non-v7 id
  arriving at transport receive is still refused when the envelope is deserialized.

A generic type that carries the attribute covers every construction of it
{verified: GuidOrderingSuppressionTests.AnAttributedGenericType_IsSuppressedForEveryConstructionAsync}.

### On a method {#suppression-on-a-method}

On a method, or on a type for the code inside it, the attribute is a compile-time opt-out only:
[WHIZ037](../../operations/diagnostics/whiz037) is not reported inside it, including in its lambdas and local
functions. It changes nothing at run time; the ids that code produces are checked by their message type, as above
{verified: NonTimeOrderedIdAnalyzerTests.AMethodCarryingTheSuppression_IsQuiet_AndItsNeighborStillReportsAsync, NonTimeOrderedIdAnalyzerTests.ATypeCarryingTheSuppression_IsQuietInEveryMemberAsync}.

### How it is read {#suppression-registry}

The source generator registers each attributed message type by its stored name in a generated module initializer, and
the check looks the type up there (`GuidOrderingSuppressions`). No attribute is read by reflection, so the opt-out
works under AOT, and a private nested type is honored too. A UUIDv7 passes the check before the lookup runs
{verified: GuidOrderingSuppressionTests.AnAttributedType_IsRegisteredByTheGeneratedModuleInitializerAsync, GuidOrderingSuppressionTests.APrivateNestedAttributedType_IsRegisteredByNameAsync, GuidOrderingSuppressionRegistryGeneratorTests.Generator_RegistersEachAttributedTypeByItsStoredNameAsync, GuidOrderingSuppressionRegistryGeneratorTests.Generator_SkipsUnattributedDerivedAndMethodTargetsAsync}.

To see what the opt-outs let through, watch `whizbang.guid_ordering.non_v7_message_ids` with `suppressed=true` (see
[Metrics: time-ordering checks](../../operations/observability/metrics#time-ordering-checks)).

## Stream id versions {#stream-id-versions}

A stream id's version affects only index locality. The framework hashes a stream id for partitioning and lock order,
and sorts it to get a total order, but never reads it for time or for position in the stream; position comes from the
event version. A UUIDv7 stream id keeps related rows close together in the indexes, and another version spreads them
out, which costs some index efficiency and nothing else.

So a stream id that is not a UUIDv7 is **reported, not refused**. `WhizbangOptions.StreamIdOrderingViolationSeverity`
(configuration key `Whizbang:StreamIdOrderingViolationSeverity`) defaults to `Warning`: each such stream id is logged
once and counted in `whizbang.guid_ordering.non_v7_stream_ids`. Raise it to `Error` to refuse non-v7 stream ids, or set
`Info` or `None` to quiet the report
{verified: GuidOrderingEntryPointValidationTests.ReportStreamId_NonV7AtTheDefault_IsAcceptedLoggedOnceAndCountedAsync, GuidOrderingEntryPointValidationTests.ReportStreamId_RaisedToError_IsRefusedAsync, GuidOrderingEntryPointValidationTests.ReportStreamId_AtInfo_LogsAtInformationAsync, GuidOrderingEntryPointValidationTests.ReportStreamId_AtNone_IsSilentAsync, GuidOrderingRefusalMatrixTests.EventStoreAppend_NonV7StreamId_IsStoredByDefault_AndRefusedAtErrorAsync}.

```csharp{title="Strict stream ids" description="Refuse stream ids that are not UUIDv7" category="Configuration" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "StreamId", "Severity"] tests=["GuidOrderingEntryPointValidationTests.ReportStreamId_RaisedToError_IsRefusedAsync", "GuidOrderingInMemoryAppendTests.Append_NonV7StreamId_RaisedToError_IsRefusedAsync"]}
services.Configure<WhizbangOptions>(options => {
  options.StreamIdOrderingViolationSeverity = GuidOrderingSeverity.Error;
});
```

Stream ids that are never reported:

- A stream id whose strong id type's own rule accepts it: one declared with
  [`[WhizbangId(AcceptAnyVersion = true)]`](#accept-any-version), a version its [`Versions`](#accepted-versions) list
  holds (with the RFC 9562 variant), or one of its [grandfathered values](#grandfathered-values). You declared that
  those values are not UUIDv7, so the only cost is index locality; a version the list does not hold is still reported,
  and refused at `Error`
  {verified: GuidOrderingEntryPointValidationTests.ReportStreamId_AnIdTypeThatAcceptsAnyVersion_IsNeverReportedAsync, GuidOrderingEntryPointValidationTests.ReportStreamId_AStrictIdType_IsReportedAsync, GuidOrderingStreamIdByTypeTests.ReportStreamId_AVersionTheIdTypeLists_IsNeverReportedAsync, GuidOrderingStreamIdByTypeTests.ReportStreamId_AVersionTheIdTypeDoesNotList_IsRefusedAtErrorAsync, GuidOrderingStreamIdByTypeTests.ReportStreamId_AGrandfatheredValue_IsNeverReported_AndAnotherOfItsVersionIsAsync, GuidOrderingInMemoryAppendTests.Append_AStreamIdItsTypeLists_IsStoredAtError_AndOneItDoesNotIsRefusedAsync}.
- A UUIDv7, and `Guid.Empty`, which is refused separately as a missing stream id
  {verified: GuidOrderingEntryPointValidationTests.ReportStreamId_V7AndEmpty_AreNeverReportedAsync}.
- The inbox row of a composite, which is packaging and holds no events; each child's stream id is reported
  ([a composite's own stream id is not reported](#a-composites-own-stream-id-is-not-reported)).

Stream ids are reported at event store appends, on the dispatcher's outbox path, and at the inbox.

A stream id that reaches a service only through its inbox, from a remote producer, is reported too. The EF Core and
Dapper inbox writes (entry points `EFCoreWorkCoordinator.InboxWrite` and `DapperWorkCoordinator.InboxWrite`) carry the
message type only as its stored name, so they resolve that name to the type through the names the generated JSON
contexts register, the same lookup inbox deserialization makes, with no reflection. The type's stream id type then
comes from the generated stream id extractors, so the same rules apply as everywhere else:

- A non-v7 stream id is stored, logged once per stream with the stream id, the message type name and the entry point,
  and counted in `whizbang.guid_ordering.non_v7_stream_ids`.
- At `StreamIdOrderingViolationSeverity = Error` the inbox write is refused before any SQL runs, so nothing of the
  batch is stored.
- A stream id whose strong id type's own rule accepts it (any version, a listed version, a grandfathered value) is
  never reported.
- A stored name that does not resolve to a type is reported, not skipped.
- A UUIDv7 or an empty stream id returns before the name is looked up.

{verified: EFCoreInboxStreamIdReportTests.NonV7StreamId_ByDefault_IsStoredReportedOnceAndCountedAsync, EFCoreInboxStreamIdReportTests.NonV7StreamId_AtError_IsRefusedAndNothingOfTheBatchIsStoredAsync, EFCoreInboxStreamIdReportTests.AnyVersionStrongStreamId_IsStoredAndNeverReportedAsync, EFCoreInboxStreamIdReportTests.UnresolvableMessageType_IsReportedNotSkippedAsync, DapperInboxStreamIdReportTests.NonV7StreamId_ByDefault_IsStoredReportedOnceAndCountedAsync, DapperInboxStreamIdReportTests.NonV7StreamId_AtError_IsRefusedAndNothingOfTheBatchIsStoredAsync, DapperInboxStreamIdReportTests.AnyVersionStrongStreamId_IsStoredAndNeverReportedAsync, DapperInboxStreamIdReportTests.UnresolvableMessageType_IsReportedNotSkippedAsync, EFCoreInboxStreamIdReportTests.VersionsStrongStreamId_AListedVersionIsStored_AndAnUnlistedOneRefusedAtErrorAsync, GuidOrderingStreamIdByNameTests.V7AndEmpty_AreNeverReportedByNameAsync, GuidOrderingStreamIdByNameTests.UnresolvableName_IsRefusedAtErrorAsync}

A service that raised stream ids to `Error` therefore now also refuses such messages at the inbox.

### A composite's own stream id is not reported {#a-composites-own-stream-id-is-not-reported}
{verified: GuidOrderingInboxStreamIdTests.ARepairAnswersBundle_OnTheSessionItsOriginDerives_IsNeverReportedAsync, GuidOrderingInboxStreamIdTests.ARowThatIsNotAComposite_IsReportedAsAnyStreamIdIsAsync, GuidOrderingInboxStreamIdTests.ARowThatIsNotAComposite_IsRefusedAtErrorAsync, GuidOrderingInboxStreamIdTests.ARowWithoutAStream_IsNotReportedAsync, GuidOrderingInboxStreamIdTests.ANullRow_ThrowsAsync, GuidOrderingInboxStreamIdTests.ARepairAnswersBundle_IsFlaggedACompositeByTheCatalogAsItIsReceivedAsync, EFCoreInboxStreamIdReportTests.ARepairAnswersBundle_OnTheSessionItsOriginDerives_IsStoredAndNeverReportedAsync, DapperInboxStreamIdReportTests.ARepairAnswersBundle_OnTheSessionItsOriginDerives_IsStoredAndNeverReportedAsync}

A [composite](../messaging/composite-events.md) is transport packaging: the inbox expands it into its children before
anything is stored, and its own stream id is only the lane it rides, never a stream that holds events. A repair
answer's bundle (`RedeliveryComposite`), for example, rides the broker session its origin derives with
`RedeliveryPump.AnswerSessionFor`, a name-based UUIDv5 (see
[framework ids that are not time-ordered](#framework-ids-that-are-not-time-ordered)). Before
[#2898](https://github.com/whizbang-lib/whizbang/issues/2898), every receiving service logged
`InboxWrite saw stream id ... for ...RedeliveryComposite...: version 5, not UUIDv7` for it, a warning no consumer
could act on, and at `StreamIdOrderingViolationSeverity = Error` it refused the bundle.

So the inbox write of both drivers reports through one rule, `GuidOrderingValidator.ReportInboxStreamId`:

- A row flagged `EventFlags.Composite` is never reported or refused, whatever the severity. The generated message
  catalog sets that flag on every composite type as the row is received, so the rule needs no list of type names.
- A row without a stream id is not reported.
- Every other row is reported exactly as [above](#stream-id-versions).

Each child's stream id is still reported where the fan-out writes the child, through the same method, so a child on a
stream that is not UUIDv7 is logged, counted and, at `Error`, refused as before.

| Choice | Why |
| --- | --- |
| Skip by the composite flag, not by type name | A flag the generated catalog sets covers every composite, the framework's and a consumer's alike, and a new composite type needs no entry anywhere |
| The answer session stays UUIDv5 | It is derived so every page of one answer lands in one session; a UUIDv7 session would differ between an older and a newer release during a rolling deploy and split one answer across two sessions |
| One method for both drivers | The EF Core and Dapper inbox writes cannot drift apart on which rows they report |

## Framework ids that are not time-ordered {#framework-ids-that-are-not-time-ordered}

A few ids the framework mints are deliberately not UUIDv7: they are derived from a name or a hash so that the same input
always gives the same id. `FrameworkNonTimeOrderedIds.All` lists every such site, with its version, what the id is used
as, and why it is safe. None of them is ever used as an event or message id, so nothing that reads id time order sees
them. A test pins each entry's value, and a source guard test fails when a new non-v7 minting site appears
without an entry
{verified: FrameworkNonTimeOrderedIdsTests.NoEntry_IsAnEventOrMessageIdAsync, FrameworkNonTimeOrderedIdsTests.IntegrityDeliveryId_IsAVersion8IdOfTypeAndPayload_NotAMessageIdAsync, FrameworkNonTimeOrderedIdsTests.AuditRecordId_IsTheVersion5IdOfTheAuditedEvent_APayloadFieldAsync, FrameworkNonTimeOrderedIdsTests.ChunkRequestId_IsTheVersion5IdOfTheChunk_APayloadFieldAsync, FrameworkNonTimeOrderedIdsTests.DeadlineScheduleId_IsARawHashOfSagaAndDeadline_AScheduleIdAsync, GuidOrderingEntryPointGuardTests.EveryNonTimeOrderedMintingSite_IsOnTheListAsync}.

Each entry's use is one of `NotAMessageId` (a payload field, a key of another table, a storage key), `StreamId` (see
[Stream id versions](#stream-id-versions)) or `HashKey` (bytes computed for hashing or comparison, never stored as an
identity). A raw hash's version is arbitrary and is listed as 0.

| Site | Version | Use | Why it is safe |
|------|---------|-----|----------------|
| `IntegrityDeliveryId.For` | 8 | NotAMessageId | The id of a deferred integrity delivery, derived from its type and payload so one delivery is recorded once. It never reaches the inbox, outbox or event store; the drain orders by `queued_at` and uses the id only as a tie-break and the dedup key. |
| `PerspectiveRebuildRequestHandler._runIdFor` | 0 (hash) | NotAMessageId | A multi-stream rebuild run id inside the command payload, derived so a redelivered command finds its run. The command's own message id is minted. |
| `SagaDeadlineScheduler.DeadlineScheduleId` | 0 (hash) | NotAMessageId | A schedule id, derived from the saga stream and the deadline name so re-arming moves the deadline. Occurrences are published with minted message ids. |
| `AuditLedger.RecordIdFor` | 5 | NotAMessageId | The `EventAudited.Id` payload field, derived from the audited event so the same record derived again is the same record. The audit message's own message id is minted. |
| `AuditLedger.StreamFor` | 5 | StreamId | The tenant's audit ledger stream; one stream per tenant. |
| `SystemCommands.ChunkRequestId` | 5 | NotAMessageId | A payload request id of one chunk of a split rebuild request, derived so the same request splits the same way. |
| `RedeliveryPump.AnswerSessionFor` | 5 | StreamId | The broker session and bundle stream of a stream-spanning repair answer; derived so every page agrees. The bundle is a composite, so the inbox never reports this id ([a composite's own stream id is not reported](#a-composites-own-stream-id-is-not-reported)). |
| `CollectiveOrdering.StreamIdFor` | 8 | StreamId | The stream of a collective ordering key; one stream per key. |
| `SagaItemStreams.Of` | 5 | StreamId | A saga item's stream, derived from the saga and the item. |
| `NameBasedGuid.V5` | 5 | NotAMessageId | The name-based generator itself; every caller is listed by its own site. |
| `TrackedGuid.NewRandom` | 4 | NotAMessageId | An explicit request for a random v4. A v4 passed to an event or message id entry point is refused there. |
| `TrackedCompletion.TrackingId` | 4 | NotAMessageId | An in-memory handle of a completion being tracked; never stored. |
| `EFCoreWorkCoordinator._instanceId` | 4 | NotAMessageId | A service instance id, not a message id. |
| `EFCorePostgresPerspectiveStore._defaultMetadata` | 4 | NotAMessageId | The placeholder last-applied event id of a row written outside a perspective run. The idempotency filter compares it for equality only, never for order, and a random v4 equals no event. |
| `EFCorePostgresPerspectiveStore._convertPartitionKeyToGuid` | 0 (hash) | NotAMessageId | A perspective row's id: the partition key when it is a `Guid`, otherwise the MD5 of its text. Persisted row identity; see [Persisted ids derived from MD5 or SHA-1](#hash-derived-ids). |
| `DapperPostgresPerspectiveStore._convertPartitionKeyToGuid` | 0 (hash) | NotAMessageId | A perspective row's id: the partition key when it is a `Guid`, otherwise the MD5 of its text. Persisted row identity; see [Persisted ids derived from MD5 or SHA-1](#hash-derived-ids). |
| `RouteNormalizer.RouteId` | 0 (hash) | HashKey | A SHA-256 of a normalized route, used as its identity in trace storage. |
| `IntegrityDigestMath.SingleMissingEventId` | 0 (hash) | HashKey | The XOR of two digests' id lanes. When exactly one event is missing it is that event's id, looked up for presence; otherwise it is only compared. |
| `InMemoryMessageBodyStore.UploadAsync` | 4 | NotAMessageId | A storage key of an offloaded message body. |
| `AzureBlobMessageBodyStore.UploadAsync` | 4 | NotAMessageId | A blob name of an offloaded message body. |

Moving the framework's own stream ids (the four `StreamId` rows) to UUIDv7, for index locality, is an open item.

## Strongly-Typed ID Providers

### The Problem: Generic Code Needs Type-Safe IDs

When writing generic services or utilities, you need type-safe ID generation:

```csharp{title="The Problem: Generic Code Needs Type-Safe IDs" description="When writing generic services or utilities, you need type-safe ID generation:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Problem:", "Generic"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync"]}
// ❌ WRONG: Loses type safety
public class Repository<TEntity> {
    private readonly IWhizbangIdProvider _idProvider;

    public async Task<TEntity> CreateAsync(TEntity entity) {
        entity.Id = _idProvider.NewGuid(); // Returns TrackedGuid - not type-safe!
    }
}

// ✅ CORRECT: Type-safe with IWhizbangIdProvider<TId>
public class Repository<TEntity, TId>
    where TId : struct {

    private readonly IWhizbangIdProvider<TId> _idProvider;

    public async Task<TEntity> CreateAsync(TEntity entity) {
        entity.Id = _idProvider.NewId(); // Returns TId - type-safe!
    }
}
```

### Interface: `IWhizbangIdProvider<TId>` {#generic-whizbang-id}

The generic `IWhizbangIdProvider<TId>` interface enables **type-safe ID generation** in generic code:

```csharp{title="Interface: `IWhizbangIdProvider<TId>`" description="The generic IWhizbangIdProvider<TId> interface enables type-safe ID generation in generic code:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Interface:", "IWhizbangIdProvider<TId>"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync", "IWhizbangIdProviderGenericTests.NewId_GeneratesUniqueIdsAsync"]}
namespace Whizbang.Core;

/// <summary>
/// Strongly-typed provider for generating WhizbangId instances.
/// </summary>
public interface IWhizbangIdProvider<TId> where TId : struct {
  /// <summary>
  /// Generates a new strongly-typed ID instance.
  /// </summary>
  TId NewId();
}
```

**Why Generic Providers?**

Without generic providers, you lose type safety in generic code:

```csharp{title="Interface: `IWhizbangIdProvider<TId>` - Repository" description="Without generic providers, you lose type safety in generic code:" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Interface:", "IWhizbangIdProvider<TId>"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync"]}
// ❌ WITHOUT generic provider - loses type safety
public class Repository<TEntity> {
  private readonly IWhizbangIdProvider _provider;

  public TEntity Create() {
    var id = _provider.NewGuid();  // Returns TrackedGuid - not type-safe!
    // Need to manually wrap: var orderId = OrderId.From(id);
  }
}

// ✅ WITH generic provider - type-safe
public class Repository<TEntity, TId> where TId : struct {
  private readonly IWhizbangIdProvider<TId> _provider;

  public TEntity Create() {
    var id = _provider.NewId();  // Returns TId - type-safe!
    // No wrapping needed - already the correct type
  }
}
```

**Real-World Example**:

```csharp{title="Interface: `IWhizbangIdProvider<TId>` - Order" description="Real-World Example:" category="Implementation" difficulty="ADVANCED" tags=["Fundamentals", "Identity", "Interface:", "IWhizbangIdProvider<TId>"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync"]}
// Domain entities with different ID types
public class Order {
  public OrderId Id { get; set; }
  public string CustomerName { get; set; }
}

public class Customer {
  public CustomerId Id { get; set; }
  public string Name { get; set; }
}

// Generic repository using IWhizbangIdProvider<TId>
public class Repository<TEntity, TId> where TId : struct {
  private readonly IWhizbangIdProvider<TId> _idProvider;
  private readonly DbContext _db;

  public Repository(IWhizbangIdProvider<TId> idProvider, DbContext db) {
    _idProvider = idProvider;
    _db = db;
  }

  public async Task<TEntity> CreateAsync(TEntity entity) {
    // Type-safe ID generation
    var id = _idProvider.NewId();  // Returns TId (OrderId or CustomerId)

    // Assuming TEntity has an Id property of type TId
    var idProperty = typeof(TEntity).GetProperty("Id");
    idProperty?.SetValue(entity, id);

    _db.Add(entity);
    await _db.SaveChangesAsync();
    return entity;
  }
}

// Usage with dependency injection
public class OrderService {
  private readonly Repository<Order, OrderId> _orderRepo;
  private readonly Repository<Customer, CustomerId> _customerRepo;

  public OrderService(
      Repository<Order, OrderId> orderRepo,
      Repository<Customer, CustomerId> customerRepo) {
    _orderRepo = orderRepo;
    _customerRepo = customerRepo;
  }

  public async Task ProcessOrderAsync() {
    // Each repository uses the correct ID type automatically
    var order = await _orderRepo.CreateAsync(new Order {
      CustomerName = "Alice"
    });

    var customer = await _customerRepo.CreateAsync(new Customer {
      Name = "Alice"
    });
  }
}
```

### How It Works

1. **Source Generation**: For each `[WhizbangId]`, the generator creates:
   - `OrderIdProvider` class implementing `IWhizbangIdProvider<OrderId>`
   - Auto-registration in `WhizbangIdProviderRegistration.g.cs`

2. **ModuleInitializer**: Runs when assembly loads, registers all providers
   ```csharp
   [ModuleInitializer]
   public static void Initialize() {
       WhizbangIdProviderRegistry.RegisterFactory<OrderId>(
           baseProvider => new OrderIdProvider(baseProvider)
       );
   }
   ```

3. **DI Integration**: `AddWhizbangIdProviders()` registers all typed providers
   ```csharp
   services.AddSingleton<IWhizbangIdProvider<OrderId>>(
       sp => new OrderIdProvider(sp.GetRequiredService<IWhizbangIdProvider>())
   );
   ```

## 10+ Provider Registration Patterns

### 1. Auto-Register All Providers (Recommended)

**When**: Standard application setup

```csharp{title="Auto-Register All Providers (Recommended)" description="When: Standard application setup" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Auto-Register", "All"] tests=["WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_RegistersAllProvidersAsync", "WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_RegistersBaseProviderAsync"]}
var builder = WebApplication.CreateBuilder(args);

// Registers IWhizbangIdProvider (Uuid7IdProvider by default)
// AND all IWhizbangIdProvider<TId> for discovered WhizbangIds
builder.Services.AddWhizbangIdProviders();

var app = builder.Build();
```

**What gets registered**:
- `IWhizbangIdProvider` → `Uuid7IdProvider` (singleton)
- `IWhizbangIdProvider<OrderId>` → `OrderIdProvider` (singleton)
- `IWhizbangIdProvider<CustomerId>` → `CustomerIdProvider` (singleton)
- ... (all WhizbangIds in all loaded assemblies)

### 2. Custom Base Provider

**When**: Using database sequences, tenant-specific IDs, or custom ID generation

```csharp{title="Custom Base Provider" description="When: Using database sequences, tenant-specific IDs, or custom ID generation" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Custom", "Base"] unverified="DI-wiring illustration — user-domain SequenceBasedIdProvider registered after AddWhizbangIdProviders (last-registration-wins); no coverage-map test exercises this register-after pattern"}
// Custom ID generator — IWhizbangIdProvider.NewGuid() returns TrackedGuid, not Guid.
// NOTE: generated WhizbangId types validate UUIDv7, so a custom base provider
// must produce time-ordered (v7-form) GUIDs.
public class SequenceBasedIdProvider : IWhizbangIdProvider {
    private readonly IDbConnection _db;

    public TrackedGuid NewGuid() {
        var sequence = _db.GetNextSequence("id_sequence");
        return TrackedGuid.FromExternal(GuidV7FromSequence(sequence));
    }
}

// Register custom provider AFTER AddWhizbangIdProviders — typed providers resolve
// IWhizbangIdProvider from DI lazily, and the LAST registration wins.
builder.Services.AddWhizbangIdProviders();
builder.Services.AddSingleton<IWhizbangIdProvider, SequenceBasedIdProvider>();
// Now ALL typed providers use SequenceBasedIdProvider
// (For a dependency-free provider, pass an instance instead:
//  builder.Services.AddWhizbangIdProviders(new CustomIdProvider());)
```

### 3. Override Specific ID Types

**When**: Some IDs need special generation (e.g., CustomerIds from external system)

```csharp{title="Override Specific ID Types" description="When: Some IDs need special generation (e." category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Override", "Specific"] unverified="DI-wiring illustration — overriding a single typed provider with a user-domain ExternalCustomerIdProvider; no coverage-map test exercises this override"}
builder.Services.AddWhizbangIdProviders();

// Override CustomerIdProvider
builder.Services.AddSingleton<IWhizbangIdProvider<CustomerId>>(sp => {
    var externalSystem = sp.GetRequiredService<IExternalCustomerService>();
    return new ExternalCustomerIdProvider(externalSystem);
});
```

### 4. Test Project Overrides

**When**: Tests need deterministic or custom IDs

```csharp{title="Test Project Overrides" description="When: Tests need deterministic or custom IDs" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Test", "Project"] tests=["WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_WithCustomProvider_UsesCustomProviderAsync"]}
// Test setup
var services = new ServiceCollection();

// Use sequential IDs for tests — pass the instance as the base provider
services.AddWhizbangIdProviders(new SequentialTestIdProvider());

// All typed providers now use SequentialTestIdProvider
var provider = services.BuildServiceProvider();
var orderIdProvider = provider.GetRequiredService<IWhizbangIdProvider<TestOrderId>>();
var id1 = orderIdProvider.NewId(); // TestOrderId(00000000-0000-7000-8000-000000000001)
var id2 = orderIdProvider.NewId(); // TestOrderId(00000000-0000-7000-8000-000000000002)
// Note the v7 version/variant nibbles: generated WhizbangId types reject non-v7 GUIDs.
```

### 5. No DI - Direct Provider Creation

**When**: Console apps, scripts, or areas without DI

```csharp{title="No DI - Direct Provider Creation" description="When: Console apps, scripts, or areas without DI" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Direct", "Provider"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync", "WhizbangIdGeneratorTests.Generator_GeneratesCreateProviderMethodAsync"]}
// Create typed provider directly
var baseProvider = new Uuid7IdProvider();
var orderIdProvider = OrderId.CreateProvider(baseProvider);

var orderId = orderIdProvider.NewId();
```

### 6. Global Provider Configuration

**When**: Want to use the global static provider AND DI

:::updated
The static configuration method is **`WhizbangIdProvider.SetProvider(...)`** (there is no `Configure` method). Note the shipped behavior: the generated static `OrderId.New()` always calls `TrackedGuid.New()` directly — it does **not** consult the global provider. `SetProvider` affects only code that calls `WhizbangIdProvider.NewGuid()` itself. Use the DI-based typed providers (`IWhizbangIdProvider<TId>`) when you need to customize ID generation.
:::

```csharp{title="Global Provider Configuration" description="When: Want to use global static provider AND DI" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Global", "Provider"] tests=["WhizbangIdProviderTests.SetProvider_WithValidProvider_ShouldUseCustomProviderAsync", "WhizbangIdProviderTests.NewGuid_WithDefaultProvider_ShouldReturnUuidV7Async", "WhizbangIdTests.WhizbangId_New_UsesTrackedGuidNewAsync"]}
// Configure the global static provider
WhizbangIdProvider.SetProvider(new Uuid7IdProvider());

// ALSO register with DI (for injection)
builder.Services.AddWhizbangIdProviders();

// Static API — uses the provider set via SetProvider:
TrackedGuid raw = WhizbangIdProvider.NewGuid();

// Generated static factory — always TrackedGuid.New(), ignores SetProvider:
var id1 = OrderId.New();

// DI path — uses the base provider registered with AddWhizbangIdProviders:
var id2 = orderIdProvider.NewId();
```

### 7. Hybrid - Static + DI

**When**: Some code uses static `New()`, some uses DI

```csharp{title="Hybrid - Static + DI" description="When: Some code uses static New(), some uses DI" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Hybrid", "Static"] tests=["WhizbangIdTests.WhizbangId_New_UsesTrackedGuidNewAsync", "WhizbangIdServiceCollectionExtensionsTests.TypedProvider_InjectedInService_CreatesValidIdsAsync"]}
// Configure global static provider (used by WhizbangIdProvider.NewGuid() callers)
WhizbangIdProvider.SetProvider(new Uuid7IdProvider());

// Register for DI
builder.Services.AddWhizbangIdProviders();

public class OrderService {
    // Option 1: Use static New() — always TrackedGuid.New() (see callout above)
    public Order CreateOrder() {
        return new Order {
            Id = OrderId.New()
        };
    }

    // Option 2: Inject typed provider
    public class OrderRepository {
        private readonly IWhizbangIdProvider<OrderId> _idProvider;

        public OrderRepository(IWhizbangIdProvider<OrderId> idProvider) {
            _idProvider = idProvider;
        }

        public Order CreateOrder() {
            return new Order {
                Id = _idProvider.NewId() // Uses injected provider
            };
        }
    }
}
```

### 8. Multi-Tenant ID Generation

**When**: IDs need tenant prefix or tenant-specific sequences

```csharp{title="Multi-Tenant ID Generation" description="When: IDs need tenant prefix or tenant-specific sequences" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Multi-Tenant", "Generation"] unverified="custom-implementation illustration — user-domain TenantAwareIdProvider reading tenant context via IHttpContextAccessor; not covered by any coverage-map test"}
public class TenantAwareIdProvider : IWhizbangIdProvider {
    private readonly IHttpContextAccessor _contextAccessor; // singleton-safe accessor

    public TrackedGuid NewGuid() {
        var tenantId = _contextAccessor.HttpContext?.User.FindFirst("tenant_id")?.Value;
        return TrackedGuid.FromExternal(GenerateTenantPrefixedV7Guid(tenantId));
    }
}

// Register as singleton AFTER AddWhizbangIdProviders (last registration wins);
// typed providers are singletons, so use IHttpContextAccessor for per-request data.
builder.Services.AddWhizbangIdProviders();
builder.Services.AddSingleton<IWhizbangIdProvider, TenantAwareIdProvider>();
// All typed providers now include tenant context
```

### 9. Database Sequence IDs

**When**: Using database-generated sequences for distributed ID generation

```csharp{title="Database Sequence IDs" description="When: Using database-generated sequences for distributed ID generation" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Database", "Sequence"] unverified="custom-implementation illustration — user-domain PostgresSequenceIdProvider backed by a database sequence; not covered by any coverage-map test"}
public class PostgresSequenceIdProvider : IWhizbangIdProvider {
    private readonly NpgsqlConnection _connection;

    public TrackedGuid NewGuid() {
        var sequence = _connection.ExecuteScalar<long>(
            "SELECT nextval('global_id_sequence')"
        );
        return TrackedGuid.FromExternal(ConvertSequenceToV7Guid(sequence));
    }
}

// Register AFTER AddWhizbangIdProviders so this provider wins for typed providers
builder.Services.AddWhizbangIdProviders();
builder.Services.AddSingleton<IWhizbangIdProvider, PostgresSequenceIdProvider>();
```

### 10. Provider Lifetimes (Singleton Only)

**When**: Understanding provider lifetimes in DI

:::updated
Shipped behavior: `AddWhizbangIdProviders()` registers the base `IWhizbangIdProvider` **and every generated `IWhizbangIdProvider<TId>` as singletons**. Scoped base providers are not supported — a scoped `IWhizbangIdProvider` registration would be captured by the singleton typed providers. If a provider needs per-request data, inject a singleton-safe accessor (e.g. `IHttpContextAccessor`) into a singleton provider, as in the multi-tenant pattern above.
:::

```csharp{title="Provider Lifetimes" description="All providers registered by AddWhizbangIdProviders are singletons" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "10.", "Lifetimes"] unverified="conceptual — singleton-lifetime commentary; no coverage-map test asserts the DI ServiceLifetime of AddWhizbangIdProviders registrations (the singleton-lifetime test covers the separate IWhizbangIdFactory API)"}
builder.Services.AddWhizbangIdProviders();

// IWhizbangIdProvider        → singleton (the base provider instance)
// IWhizbangIdProvider<OrderId> → singleton (resolves the base provider from DI lazily)
```

## Advanced Scenarios

### Custom Provider Implementation

```csharp{title="Custom Provider Implementation" description="Custom Provider Implementation" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Custom", "Provider"] unverified="custom-implementation illustration — user-domain CustomOrderIdProvider with logging; not covered by any coverage-map test"}
public class CustomOrderIdProvider : IWhizbangIdProvider<OrderId> {
    private readonly ILogger<CustomOrderIdProvider> _logger;

    public CustomOrderIdProvider(ILogger<CustomOrderIdProvider> logger) {
        _logger = logger;
    }

    public OrderId NewId() {
        var id = OrderId.From(TrackedGuid.New());
        _logger.LogDebug("Generated OrderId: {OrderId}", id);
        return id;
    }
}

// Register custom implementation
builder.Services.AddSingleton<IWhizbangIdProvider<OrderId>, CustomOrderIdProvider>();
```

### Composite Provider (Multiple Strategies)

```csharp{title="Composite Provider (Multiple Strategies)" description="Composite Provider (Multiple Strategies)" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Composite", "Provider"] unverified="custom-implementation illustration — user-domain composite provider with primary/fallback strategy; not covered by any coverage-map test"}
public class CompositeIdProvider : IWhizbangIdProvider {
    private readonly IWhizbangIdProvider _primary;
    private readonly IWhizbangIdProvider _fallback;

    public TrackedGuid NewGuid() {
        try {
            return _primary.NewGuid();
        }
        catch {
            return _fallback.NewGuid();
        }
    }
}
```

### Logging Wrapper

```csharp{title="Logging Wrapper" description="Logging Wrapper" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Logging", "Wrapper"] unverified="custom-implementation illustration — user-domain logging decorator over a typed IWhizbangIdProvider; not covered by any coverage-map test"}
public class LoggingIdProviderWrapper<TId> : IWhizbangIdProvider<TId>
    where TId : struct {

    private readonly IWhizbangIdProvider<TId> _inner;
    private readonly ILogger _logger;

    public TId NewId() {
        var id = _inner.NewId();
        _logger.LogDebug("Generated {IdType}: {Id}", typeof(TId).Name, id);
        return id;
    }
}
```

## API Reference

### IWhizbangIdProvider&lt;TId&gt;

**Namespace**: `Whizbang.Core`

**Purpose**: Strongly-typed provider for generating WhizbangId instances.

**Methods**:
- `TId NewId()` - Generates a new ID instance

**Usage**:
```csharp{title="IWhizbangIdProvider&lt;TId&gt;" description="IWhizbangIdProvider&lt;TId&gt;" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "IWhizbangIdProvider&lt;TId&gt;"] tests=["WhizbangIdServiceCollectionExtensionsTests.TypedProvider_InjectedInService_CreatesValidIdsAsync"]}
public class OrderService {
    private readonly IWhizbangIdProvider<OrderId> _idProvider;

    public OrderService(IWhizbangIdProvider<OrderId> idProvider) {
        _idProvider = idProvider;
    }

    public Order CreateOrder() {
        return new Order {
            Id = _idProvider.NewId()
        };
    }
}
```

### WhizbangIdProviderRegistry

**Namespace**: `Whizbang.Core`

**Purpose**: Global registry for typed ID provider factories (used by generated code).

**Methods**:
- `RegisterFactory<TId>(Func<IWhizbangIdProvider, IWhizbangIdProvider<TId>>)` - Register factory (called by ModuleInitializer)
- `CreateProvider<TId>(IWhizbangIdProvider)` - Create typed provider from registry
- `RegisterDICallback(Action<IServiceCollection, IWhizbangIdProvider>)` - Register DI callback
- `RegisterAllWithDI(IServiceCollection, IWhizbangIdProvider)` - Call all DI callbacks
- `GetRegisteredIdTypes()` - Get all registered ID types

**Note**: Typically not used directly - ModuleInitializer handles registration automatically.

### AddWhizbangIdProviders Extension

**Namespace**: `Microsoft.Extensions.DependencyInjection`

**Purpose**: Registers all WhizbangId providers with DI.

**Signature**:
```csharp{title="AddWhizbangIdProviders Extension" description="AddWhizbangIdProviders Extension" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "AddWhizbangIdProviders", "Extension"] tests=["WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_RegistersBaseProviderAsync", "WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_WithCustomProvider_UsesCustomProviderAsync"]}
public static IServiceCollection AddWhizbangIdProviders(
    this IServiceCollection services,
    IWhizbangIdProvider? baseProvider = null
)
```

**Parameters**:
- `baseProvider` - Custom base provider (default: `new Uuid7IdProvider()`)

**Returns**: `IServiceCollection` for chaining

**Example**:
```csharp{title="AddWhizbangIdProviders Extension (2)" description="AddWhizbangIdProviders Extension" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "AddWhizbangIdProviders", "Extension"] tests=["WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_RegistersAllProvidersAsync", "WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_WithCustomProvider_UsesCustomProviderAsync"]}
builder.Services.AddWhizbangIdProviders(); // Uses Uuid7IdProvider
// OR
builder.Services.AddWhizbangIdProviders(new CustomIdProvider());
```

## Testing Patterns

### Test with Sequential IDs

```csharp{title="Test with Sequential IDs" description="Test with Sequential IDs" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Test", "Sequential"] tests=["WhizbangIdServiceCollectionExtensionsTests.AddWhizbangIdProviders_WithCustomProvider_UsesCustomProviderAsync"]}
public class SequentialTestIdProvider : IWhizbangIdProvider {
    private long _counter = 0;

    public TrackedGuid NewGuid() {
        var value = Interlocked.Increment(ref _counter);
        // v7 version/variant nibbles — generated WhizbangId types reject non-v7 GUIDs
        return TrackedGuid.FromExternal(new Guid($"00000000-0000-7000-8000-{value:D12}"));
    }
}

// In tests — pass the instance as the base provider
var services = new ServiceCollection();
services.AddWhizbangIdProviders(new SequentialTestIdProvider());
```

### Test with Known IDs

```csharp{title="Test with Known IDs" description="Test with Known IDs" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Test", "Known"] unverified="test-helper illustration — user-domain KnownIdProvider queue that dequeues preset IDs; not itself a coverage-map test"}
public class KnownIdProvider<TId> : IWhizbangIdProvider<TId>
    where TId : struct {

    private readonly Queue<TId> _ids;

    public KnownIdProvider(params TId[] ids) {
        _ids = new Queue<TId>(ids);
    }

    public TId NewId() => _ids.Dequeue();
}

// In tests — the known Guid must be v7-form (From validates UUIDv7)
var knownOrderId = OrderId.From(new Guid("00000000-0000-7000-8000-111111111111"));
var provider = new KnownIdProvider<OrderId>(knownOrderId);

var order = new Order { Id = provider.NewId() };
Assert.Equal(knownOrderId, order.Id);
```

### Test Direct Provider Creation

```csharp{title="Test Direct Provider Creation" description="Test Direct Provider Creation" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Test", "Direct"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync", "IWhizbangIdProviderGenericTests.NewId_GeneratesUniqueIdsAsync"]}
[Test]
public void OrderId_CreateProvider_GeneratesValidIds() {
    // Arrange
    var baseProvider = new Uuid7IdProvider();
    var orderIdProvider = OrderId.CreateProvider(baseProvider);

    // Act
    var id1 = orderIdProvider.NewId();
    var id2 = orderIdProvider.NewId();

    // Assert
    Assert.NotEqual(id1, id2);
    Assert.NotEqual(Guid.Empty, id1.Value);
}
```

## Migration Guide

### Automated Migration with `whizbang-migrate`

Whizbang provides automated code transformation for migrating from raw Guid usage:

```bash{title="Automated Migration with `whizbang-migrate`" description="Whizbang provides automated code transformation for migrating from raw Guid usage:" category="Implementation" difficulty="BEGINNER" tags=["Fundamentals", "Identity", "Automated", "Migration"]}
# Analyze a project for migration scope (Marten/Wolverine → Whizbang)
whizbang-migrate analyze --project ./src/MyApp.csproj

# Preview transformations without modifying files
whizbang-migrate apply --project ./src/MyApp.csproj --dry-run

# Apply the transformations (Guid → TrackedGuid included)
whizbang-migrate apply --project ./src/MyApp.csproj
```

The CLI exposes `analyze`, `plan`, `apply`, `rollback`, and `status` commands (transformers are not selected individually via flags — they run as part of the `apply` pipeline). The `GuidToTrackedGuidTransformer` automatically:
- Converts `Guid.NewGuid()` → `TrackedGuid.New()`
- Converts `Guid.CreateVersion7()` → `TrackedGuid.New()`
- Converts Marten's `CombGuidIdGeneration.NewGuid()` → `TrackedGuid.New()`
- Adds `using Whizbang.Core.ValueObjects;` directive
- Emits warnings for default-StreamId check patterns and collision-retry patterns that need manual review

A companion `GuidToIdProviderTransformer` rewrites raw Guid generation to the `IWhizbangIdProvider` pattern for DI scenarios.

### Migrating from Guid to WhizbangId

**Before**:
```csharp{title="Migrating from Guid to WhizbangId" description="Migrating from Guid to WhizbangId" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Migrating", "Guid"] unverified="before/counter-example — raw Guid.NewGuid(), the anti-pattern being migrated away from"}
public class Order {
    public Guid OrderId { get; init; }
}

public class OrderService {
    public Order CreateOrder() {
        return new Order {
            OrderId = Guid.NewGuid() // ❌ Not time-ordered, not type-safe
        };
    }
}
```

**After**:
```csharp{title="Migrating from Guid to WhizbangId - OrderId" description="Migrating from Guid to WhizbangId - OrderId" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Migrating", "Guid"] tests=["WhizbangIdGeneratorTests.Generator_WithExplicitTypeDeclaration_GeneratesValueObjectAsync", "WhizbangIdServiceCollectionExtensionsTests.TypedProvider_InjectedInService_CreatesValidIdsAsync"]}
[WhizbangId]
public readonly partial struct OrderId;

public class Order {
    public OrderId OrderId { get; init; } // ✅ Type-safe
}

public class OrderService {
    private readonly IWhizbangIdProvider<OrderId> _idProvider;

    public OrderService(IWhizbangIdProvider<OrderId> idProvider) {
        _idProvider = idProvider;
    }

    public Order CreateOrder() {
        return new Order {
            OrderId = _idProvider.NewId() // ✅ Time-ordered UUIDv7, type-safe
        };
    }
}
```

### Migrating from IWhizbangIdProvider to IWhizbangIdProvider&lt;TId&gt;

**Before**:
```csharp{title="Migrating from IWhizbangIdProvider to" description="Migrating from IWhizbangIdProvider to" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Migrating", "IWhizbangIdProvider"] unverified="before — non-generic IWhizbangIdProvider.NewGuid() pattern being migrated away from"}
public class Repository<TEntity> {
    private readonly IWhizbangIdProvider _idProvider;

    public Repository(IWhizbangIdProvider idProvider) {
        _idProvider = idProvider;
    }

    public TEntity Create(TEntity entity) {
        entity.Id = _idProvider.NewGuid(); // ❌ Returns TrackedGuid, needs manual wrapping
        return entity;
    }
}
```

**After**:
```csharp{title="Migrating from IWhizbangIdProvider to" description="Migrating from IWhizbangIdProvider to" category="Implementation" difficulty="INTERMEDIATE" tags=["Fundamentals", "Identity", "Migrating", "IWhizbangIdProvider"] tests=["IWhizbangIdProviderGenericTests.NewId_WithUuid7Provider_ReturnsValidIdAsync"]}
public class Repository<TEntity, TId>
    where TId : struct {

    private readonly IWhizbangIdProvider<TId> _idProvider;

    public Repository(IWhizbangIdProvider<TId> idProvider) {
        _idProvider = idProvider;
    }

    public TEntity Create(TEntity entity) {
        entity.Id = _idProvider.NewId(); // ✅ Returns TId
        return entity;
    }
}

// Usage
var orderRepo = new Repository<Order, OrderId>(orderIdProvider);
```

## Best Practices

1. **Use typed providers in generic code** - Enables type safety in repositories, services, utilities
2. **Prefer DI over static New()** - Makes testing easier, allows custom providers
3. **Configure providers early** - Call `AddWhizbangIdProviders()` (and `WhizbangIdProvider.SetProvider()` if you use the static API) in `Program.cs` before any IDs are created
4. **Use auto-registration** - Let ModuleInitializer handle registration automatically
5. **Override specific types when needed** - Register custom implementations after `AddWhizbangIdProviders()`
6. **Test with sequential IDs** - Makes tests predictable and debuggable
7. **Document custom providers** - Explain why/when custom generation is needed

## See Also

- [Message Context](../messages/message-context.md) - How IDs flow through message processing
- [Observability](../persistence/observability.md) - Correlation and causation tracking
- [Testing Strategy](../../learn/tutorial/testing-strategy.md) - Testing with WhizbangIds

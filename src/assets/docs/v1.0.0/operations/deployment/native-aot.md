---
title: Native AOT
pageType: guide
verifiedAgainstCommit: 5a68ade5c
verifiedDate: 2026-12-17
version: 1.0.0
category: Advanced Topics
order: 3
description: >-
  Deploy with Native AOT - current support, build prerequisites for Linux,
  Windows and macOS, containers, and AOT-safe patterns
tags: 'native-aot, aot, reflection, trim-safe, deployment, clang, prerequisites, docker, dapper, dapper-aot, graphql, hotchocolate, upstream-workarounds'
codeReferences:
  - src/Whizbang.Generators/MessageJsonContextGenerator.cs
  - src/Whizbang.Generators/ReceptorDiscoveryGenerator.cs
  - src/Whizbang.Core/Serialization/JsonContextRegistry.cs
  - Directory.Build.props
  - tests/Whizbang.NativeAot.Integration.Tests/Whizbang.NativeAot.Integration.Tests.csproj
  - .github/workflows/samples-aot.yml
  - src/Whizbang.Data.Dapper.Postgres/DapperAotModule.cs
  - src/Whizbang.Data.Dapper.Postgres/PostgresStatement.cs
  - src/Whizbang.Data.Dapper.Custom/TrackedGuidHandler.cs
  - src/Whizbang.Data.Dapper.Custom/DbStatement.cs
  - src/Whizbang.Data.Dapper.Sqlite/DapperSqliteEventStore.cs
  - src/Whizbang.Data.Dapper.Sqlite/SqliteSchemaInitializer.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/Whizbang.NativeAot.GraphQL.Tests.csproj
  - tests/Whizbang.NativeAot.GraphQL.Tests/native-aot-warnings.txt
  - .github/upstream-workarounds.txt
  - .github/workflows/upstream-workarounds.yml
  - src/Whizbang.Generators.Shared/Models/CollectionMemberDiscovery.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectivePropertyAccess.cs
  - src/Whizbang.Generators/PerspectiveModelCollectionSetterAnalyzer.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveScopeMapping.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveScopeStorage.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveScopeTables.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/ConvertedScopeQueryRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/ConvertedScopeMembers.cs
  - src/Whizbang.Data.Postgres/Migrations/1660_AConvertedPerspectiveScopeIsQueriedThroughItsTableFunctions.sql
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/CanonicalTemporalJsonReaderWriters.cs
  - src/Whizbang.Data.EFCore.Postgres/Configuration/WhizbangModelBuilderExtensions.cs
testReferences:
  - tests/Whizbang.Core.Tests/JsonContextRegistryTests.cs
  - tests/Whizbang.Generators.Tests/MessageJsonContextGeneratorTests.cs
  - tests/Whizbang.NativeAot.Integration.Tests/Messaging/RuntimeTypedReceiveTests.cs
  - tests/Whizbang.NativeAot.Integration.Tests/Dapper/DapperPerspectiveTests.cs
  - tests/Whizbang.NativeAot.Integration.Tests/Dapper/DapperInboxTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresStatementTests.cs
  - tests/Whizbang.NativeAot.Integration.Tests/Sqlite/SqliteStoreTests.cs
  - tests/Whizbang.Data.Tests/DbStatementTests.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/ValueTypeFilterKnownFailureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.CompiledModel.Tests/PerspectivePropertyAccessTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveScopeStorageRoundTripTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/ConvertedScopeQueryParityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/ConvertedScopeIndexUseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/ScopeTableFunctionsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.CompiledModel.Tests/CompiledModelCompilationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.CompiledModel.Tests/CompiledModelLoadTests.cs
lastMaintainedCommit: 'a6a498c01'
---

# Native AOT

Native AOT (ahead-of-time compilation) publishes a .NET app as a single native executable: no JIT at runtime, a faster
start, a smaller memory footprint and a smaller deployment. In exchange, code that needs reflection or generates code at
runtime is restricted, and the build machine needs a native toolchain. This page covers where Whizbang stands, how to set
up each OS to build with it, and how to check your own app.

Microsoft's guide is the reference for the feature itself: [Native AOT deployment overview](https://learn.microsoft.com/dotnet/core/deploying/native-aot/).

---

## Current status {#status}

| Area | Trimmed publish (`PublishTrimmed`) | Native AOT (`PublishAot`) |
|---|---|---|
| Messaging, dispatch, JSON | Supported | Supported: generated dispatch and JSON contexts, no reflection (below). A received message is read and stored without building code at run time, and registering a tag hook draws no trim warning |
| EF Core stores | Supported | **Not yet.** The compiled model generates, compiles and loads (`dotnet ef dbcontext optimize`; [below](#compiled-model)), a perspective row's scope is stored in a form a native executable can read ([below](#converted-scope)), the generated registration no longer needs dynamic JSON, and perspective rows and models are shaped for EF Core's query precompiler ([models and queries](native-aot-models-and-queries)), but queries can't run natively yet: EF Core precompiles only the queries written in your own project. Whizbang will generate its queries into your project ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), in design). See [EF Core integration](../../data/efcore-integration#trimming-and-aot) |
| Dapper PostgreSQL driver (`Whizbang.Data.Dapper.Postgres`) | Supported | Supported: its Dapper calls are generated at build time by Dapper.AOT, and the few Dapper.AOT cannot generate run as plain Npgsql commands. Nothing to configure (below) |
| Dapper SQLite driver (`Whizbang.Data.Dapper.Sqlite`) and the custom Dapper base stores (`Whizbang.Data.Dapper.Custom`) | Supported | Supported: every statement runs as a plain ADO.NET command, with no runtime mapper. Nothing to configure; a custom driver built on the base stores runs natively too (below) |
| GraphQL (`Whizbang.Transports.HotChocolate`, HotChocolate 16) | Supported, with the trimming roots the package ships | **Partly.** The schema, Whizbang's generated fields and mutations, string filters and sorts, `[WhizbangId]` equality and DataLoaders run natively; HotChocolate's filters and sorts over value types do not yet, and a lens over the EF Core stores waits on [whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105). See [GraphQL and Native AOT](../../apis/graphql/native-aot.md) |

Every shipped library, `Whizbang.Core` included, builds with the trim and AOT analyzers on and treats `IL2026`, `IL2046`,
`IL2075` and `IL3050` (code that needs runtime code generation) as errors, so a change that would break native AOT fails
Whizbang's own build ([whizbang#3137](https://github.com/whizbang-lib/whizbang/issues/3137)).

Three CI checks run Whizbang the way a native AOT service runs it:

- **The native AOT test host** is published with `PublishAot` and run as a native executable against PostgreSQL on every
  pull request whose change reaches it, as a required check. It covers Whizbang's main paths: dispatch and receptors,
  message and tag payload JSON, envelope serialization, binding a wire type name, storing a received message, and the
  Dapper PostgreSQL driver end to end (schema initialization, the event store and outbox through the work coordinator,
  the perspective worker, and the inbox), and the Dapper SQLite driver's event store, sequence provider and
  request/response store. The EF Core stores join it when they become native AOT capable.
- **The native AOT GraphQL test host** ([below](#graphql-host)) does the same for `Whizbang.Transports.HotChocolate`,
  with its own warning baseline, because HotChocolate is not yet clean under native AOT.
- **The samples** are published with native AOT every night. The ones on the EF Core stores are listed as known
  failures until [whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105) lands, and the GraphQL services
  also until HotChocolate publishes cleanly ([GraphQL and Native AOT](../../apis/graphql/native-aot.md)); a
  known failure that starts passing also fails the run, so the list only shrinks. The sample API services already use
  the native AOT setups of FastEndpoints, FastEndpoints.OpenApi and HotChocolate 16
  ([the API stack's native AOT setup](../../learn/tutorial/order-management#api-stack-native-aot)).

### The native AOT GraphQL host {#graphql-host}

`Whizbang.Transports.HotChocolate` runs on HotChocolate 16, which still needs reflection and run-time code in places,
so a separate test host proves what a GraphQL service's native binary gets. It is published with `PublishAot` and run as
a native executable (`Test · Native AOT GraphQL`) on every pull request whose change reaches it, as a required check. No
database is involved; everything runs in memory.

- **What it runs:** schema creation with the transport's own fields, a query, a Whizbang-generated mutation dispatched
  to its receptor, string filters and sorts, a `[WhizbangId]` equality filter and a DataLoader.
- **The package's trimming roots, as a consumer gets them.** The host imports the package's `buildTransitive` targets
  exactly as NuGet imports them, so a change that leaves the roots short fails here
  ([the trimming roots](../../apis/graphql/native-aot.md#trimming-roots)).
- **Expected failures.** The paths HotChocolate cannot run natively yet (an `int` filter, a `Guid` equality, a
  `[WhizbangId]` `in` list, a `decimal` sort, an enum filter;
  [ChilliCream/graphql-platform#11410](https://github.com/ChilliCream/graphql-platform/issues/11410)) are tests that
  assert today's error. When a HotChocolate release fixes one, its test fails, and it becomes an ordinary test that
  asserts the result. They are never skipped.
- **A warning baseline.** HotChocolate's assemblies produce trim and AOT warnings, so the publish cannot fail on them.
  The host's baseline (`native-aot-warnings.txt`) lists every warning, one per HotChocolate assembly, and the job fails
  on a warning it does not list and on an entry the publish no longer reports, so the list only shrinks. Whizbang's
  assemblies and the host's own code report each warning at its call site and must have none.

{verified: SchemaAndQueryTests.Schema_BuildsWithTheTransportFieldsTheApplicationTypesAndTheGeneratedMutationAsync, FilterSortAndDataLoaderTests.WhizbangIdEqualityFilter_KeepsTheRowWithThatIdAsync, ValueTypeFilterKnownFailureTests.DecimalSort_FailsNatively_UntilHotChocolateStopsBuildingTheOrderingMethodAtRunTimeAsync}

### Upstream workarounds {#upstream-workarounds}

Some of Whizbang's native AOT support works around a defect in a dependency: the HotChocolate trimming roots
(ChilliCream/graphql-platform#10566), the plain Npgsql commands where Dapper.AOT cannot generate a call
(DapperLib/DapperAOT#251), and the rules Whizbang's generated EF Core queries follow to avoid precompiler defects, among
others. Each one is listed in the Whizbang repository's `.github/upstream-workarounds.txt` with its upstream issue or pull
request, the files that carry it and what to remove when it is fixed, and each of those files carries an
`upstream-workaround:` marker naming the reference. A check on every change keeps the list and the markers in step.

Every Monday a scheduled workflow asks GitHub about each reference. When an upstream issue is closed as completed or a
pull request is merged, it opens one issue in the Whizbang repository, labeled `upstream-fixed`, naming the files and
what to remove. A fix upstream is not yet a fix here: the workaround goes once a release Whizbang can take carries it.

---

## Build prerequisites by OS {#prerequisites}

Native AOT links a native executable, so the machine that runs `dotnet publish` needs a platform C toolchain in addition
to the .NET SDK. The app that runs in production does not; only the build machine does. Trimmed and JIT publishes need
none of this.

Native AOT does not cross-compile between operating systems: build a Linux binary on Linux (or in a Linux container), a
Windows binary on Windows and a macOS binary on macOS. Building for another CPU architecture on the same OS is possible
with extra setup; see Microsoft's [cross-compilation guide](https://learn.microsoft.com/dotnet/core/deploying/native-aot/cross-compile).

### Linux {#prerequisites-linux}

Install `clang`:

```bash{title="Linux prerequisites" description="Install the native AOT toolchain on Linux" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "AOT", "Linux"]}
# Ubuntu / Debian
sudo apt-get install -y clang

# Fedora / RHEL
sudo dnf install -y clang

# Alpine
sudo apk add clang build-base
```

### Windows {#prerequisites-windows}

Install Visual Studio 2022 or later (Build Tools are enough) with the **Desktop development with C++** workload. The
publish finds the MSVC linker and Windows SDK through it.

### macOS {#prerequisites-macos}

Install the Xcode command line tools:

```bash{title="macOS prerequisites" description="Install the native AOT toolchain on macOS" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "AOT", "macOS"]}
xcode-select --install
```

Microsoft keeps the current list for every platform in [Native AOT prerequisites](https://learn.microsoft.com/dotnet/core/deploying/native-aot/#prerequisites).

---

## Enabling Native AOT {#enabling}

**Project file (.csproj)**:

```xml{title="Enabling Native AOT" description="Enable native AOT in the project file" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Deployment", "Enabling", "Native"]}
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <PublishAot>true</PublishAot>
    <InvariantGlobalization>true</InvariantGlobalization>
  </PropertyGroup>
</Project>
```

Set `PublishAot` in the app's project file, not on the command line: a `-p:PublishAot=true` applies to every project in
the build, including analyzer and source generator projects that target `netstandard2.0`, and the publish fails with
`NETSDK1207`.

**Publish** for a runtime identifier, and name the framework if the project targets more than one:

```bash{title="Enabling Native AOT (2)" description="Publish a native executable" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Enabling", "Native"]}
dotnet publish -c Release -r linux-x64 -f net10.0
```

The executable lands in `bin/Release/net10.0/linux-x64/publish/`.

---

## Building in containers {#containers}

Build in the .NET SDK image with the Linux toolchain added, and ship on `runtime-deps`, which carries only the native
libraries the executable needs (no .NET runtime):

```dockerfile{title="Native AOT Dockerfile" description="Multi-stage build: SDK plus clang, then runtime-deps" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Deployment", "AOT", "Docker"]}
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
RUN apt-get update && apt-get install -y --no-install-recommends clang
WORKDIR /src
COPY . .
RUN dotnet publish src/MyService/MyService.csproj -c Release -r linux-x64 -f net10.0 -o /app

FROM mcr.microsoft.com/dotnet/runtime-deps:10.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["./MyService"]
```

A build image for one architecture produces a binary for that architecture: use `-r linux-arm64` on an arm64 builder.
See Microsoft's [container images for native AOT](https://learn.microsoft.com/dotnet/core/docker/container-images#native-aot-container-images).

---

## How Whizbang avoids reflection {#generated-code}

Whizbang uses **source generators** instead of reflection. At build time, `Whizbang.Generators` scans your assembly and emits:

- **`GeneratedDispatcher`** - a zero-reflection `IDispatcher` implementation (registered by the generated `AddWhizbangDispatcher()` extension)
- **`GeneratedReceptorRegistry`** - pre-compiled lookup tables mapping every message type and lifecycle stage to receptor delegates (no `MakeGenericType`, no runtime scanning)
- **`AddReceptors()`** - explicit DI registrations for every discovered receptor
- **`MessageJsonContext`** - a `JsonSerializerContext` covering every discovered `ICommand` / `IEvent`

```csharp{title="Whizbang is AOT-Ready" description="Reflection-based dispatch vs Whizbang's source-generated registry" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Deployment", "Whizbang", "AOT-Ready"] unverified="reflection-vs-generated contrast — counter-example plus generated-registry wiring; registry lookup not covered by this page's mapped tests"}
// ❌ Reflection-based dispatch (NOT AOT-compatible) - what Whizbang avoids
var receptorType = typeof(IReceptor<,>).MakeGenericType(messageType, responseType);
var receptor = services.GetService(receptorType);            // runtime type construction
var result = receptorType.GetMethod("HandleAsync")!
  .Invoke(receptor, [message, cancellationToken]);           // reflection invoke

// ✅ Whizbang's generated code (AOT-compatible) - all types known at compile time
services.AddWhizbangDispatcher();  // registers GeneratedDispatcher + GeneratedReceptorRegistry
services.AddReceptors();           // explicit registration of every discovered receptor

// Receptor lookup is a pre-compiled table, not reflection:
var receptors = receptorRegistry.GetReceptorsFor(typeof(OrderCreatedEvent),
  LifecycleStage.PostInboxInline);
```

**Key differences**:
- ✅ **No reflection** - Pre-compiled delegates and direct method calls
- ✅ **No `MakeGenericType`** - All types known at compile-time
- ✅ **Analyzer-enforced** - Every shipped library, `Whizbang.Core` included, builds with `IsAotCompatible`, `EnableAotAnalyzer`, and `EnableTrimAnalyzer`, and treats IL2026/IL2046/IL2075/IL3050 as **errors**
- ✅ **Trim-safe** - No dynamic type loading: a wire type name binds only to a type a generated JSON context registered (see [Type binding](../../fundamentals/serialization/type-binding))

:::updated
`Whizbang.Core` is now analyzed for native AOT like every other library, and `IL3050` is an error library-wide (whizbang#3137). Source generator packages target `netstandard2.0` and run at compile time only, so AOT properties don't apply to them.
:::

---

## JSON Serialization (AOT-Compatible)

Whizbang is built on `System.Text.Json` **source generation** - no reflection-based serialization anywhere in the message pipeline.

**Automatic generation**: `MessageJsonContextGenerator` (in `Whizbang.Generators`) discovers every `ICommand` / `IEvent` in your assembly and emits a `MessageJsonContext : JsonSerializerContext` with `JsonTypeInfo` for each message type, plus `MessageEnvelope<T>` wrapper registrations for transport deserialization. A `[ModuleInitializer]` registers the context into the cross-assembly **`JsonContextRegistry`** (`Whizbang.Core.Serialization`) at startup - you don't write any of this by hand.

```csharp{title="JSON Serialization (AOT-Compatible)" description="Whizbang's cross-assembly JsonContextRegistry" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Deployment", "JSON", "Serialization"] tests=["JsonContextRegistryTests.CreateCombinedOptions_IsAOTCompatible_NoReflectionAsync", "JsonContextRegistryTests.RoundTrip_IEvent_DeserializesToConcreteTypeAsync"]}
using Whizbang.Core.Serialization;

// Generated module initializers have already called
// JsonContextRegistry.RegisterContext(MessageJsonContext.Default) for every
// assembly in the app - yours and Whizbang's own framework packages.

// Combine all registered contexts into one AOT-safe options instance:
var options = JsonContextRegistry.CreateCombinedOptions();

var json = JsonSerializer.Serialize(orderCreated, options);
var deserialized = JsonSerializer.Deserialize<OrderCreatedEvent>(json, options);

// ❌ BAD - NOT AOT-compatible (reflection-based resolver)
var badJson = JsonSerializer.Serialize(orderCreated);
```

**Rules to keep it AOT-safe**:

- Never add Whizbang framework types to your own `JsonSerializerContext` - each framework package ships and registers its own context.
- If you need extra hand-written contexts or converters, register them via `JsonContextRegistry.RegisterContext(...)` / `RegisterConverter(...)` instead of building ad-hoc `JsonSerializerOptions`.

---

## Trim Warnings

Enable trim analysis to detect non-AOT-safe code:

**Project file**:

```xml{title="Trim Warnings" description="Project file:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Trim", "Warnings"]}
<PropertyGroup>
  <PublishAot>true</PublishAot>
  <EnableTrimAnalyzer>true</EnableTrimAnalyzer>
  <SuppressTrimAnalysisWarnings>false</SuppressTrimAnalysisWarnings>
</PropertyGroup>
```

**Common warnings**:

```
IL2026: Using member 'System.Type.GetType(string)' which has 'RequiresUnreferencedCodeAttribute' can break functionality when trimming application code.
```

**Fix**:

```csharp{title="Trim Warnings (2)" description="Trim Warnings" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Trim", "Warnings"] unverified="counter-example — Type.GetType vs typeof, illustrative do/don't"}
// ❌ BAD
var type = Type.GetType("MyNamespace.MyClass");

// ✅ GOOD
var type = typeof(MyClass);  // Compile-time reference
```

---

## Dependency Injection (AOT-Compatible)

Use constructor injection with explicit registrations:

**Program.cs**:

```csharp{title="Dependency Injection (AOT-Compatible)" description="Dependency Injection (AOT-Compatible)" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Dependency", "Injection"] unverified="counter-example — explicit registration vs runtime assembly scanning"}
// ✅ GOOD - Explicit registration (AOT-compatible)
builder.Services.AddScoped<IReceptor<CreateOrderCommand, OrderCreatedEvent>, CreateOrderReceptor>();

// ❌ BAD - Runtime assembly scanning (NOT AOT-compatible)
builder.Services.Scan(scan => scan
  .FromAssemblyOf<CreateOrderReceptor>()
  .AddClasses(classes => classes.AssignableTo(typeof(IReceptor<,>)))
  .AsImplementedInterfaces()
  .WithSingletonLifetime()
);
```

**Whizbang ReceptorDiscoveryGenerator**:

You don't write these registrations by hand. `ReceptorDiscoveryGenerator` discovers receptors at **compile time** and emits the `DispatcherRegistrations` class with explicit registrations - assembly "scanning" happens in the compiler, not at runtime:

```csharp{title="Dependency Injection (AOT-Compatible) - Generated Registrations" description="Source-generated DI wiring emitted into your assembly" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Dependency", "Injection"] unverified="generated DI extension-method wiring — registration config, not covered by this page's mapped tests"}
// Program.cs - call the generated extensions
builder.Services.AddWhizbangDispatcher();  // GeneratedDispatcher + IReceptorRegistry + IReceptorInvoker
builder.Services.AddReceptors();           // every discovered receptor, registered explicitly
```

---

## Entity Framework Core {#efcore}

The EF Core stores do not run under native AOT yet. EF Core's own native AOT support needs two things: a compiled model
(`dotnet ef dbcontext optimize`) and queries precompiled at build time (`--precompile-queries`).

- **Compiled model: works.** A generated Whizbang context can be optimized into a compiled model that compiles and
  loads ([below](#compiled-model)), and the generated registration no longer calls
  `NpgsqlDataSourceBuilder.EnableDynamicJson()`.
- **Models and rows: ready for the precompiler.** `PerspectiveRow<TModel>` members are settable, and the generated
  configuration has EF Core reach each row member, the soft-delete key included, and each collection with a setter in a
  perspective document, through its property, which works around two precompiler defects (dotnet/efcore#40022 and
  #40023). In a native AOT build,
  [WHIZ206](../diagnostics/whiz206) reports a get-only or init-only collection in a perspective model. A polymorphic
  model is stored as one document and needs nothing. See [Native AOT: models and queries](native-aot-models-and-queries).
- **Precompiled queries: not yet.** EF Core precompiles only the queries written in the project it optimizes, so the
  queries inside Whizbang's own assemblies are never precompiled, and lens and GraphQL queries are composed at run time.
  Whizbang will generate its queries into your project instead
  ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), in design).
- **The scope: one converted value.** A perspective row's scope is mapped so a native executable can read it,
  working around dotnet/efcore#40026 ([below](#converted-scope)).
- **Upstream defects that remain.** Other EF Core and Npgsql precompiler and compiled-model defects limit what your own
  queries can do. Each is listed, with its workaround where there is one, under
  [limitations](native-aot-models-and-queries#limitations).

The `net10.0` build uses EF Core 10 and the `net11.0` build EF Core 11 ([EF Core version](../../data/efcore-integration#efcore-version)).
EF Core 11.0.1 carries none of the precompiler fixes, so the status is the same on both.

Until then, a service using the EF Core stores can publish trimmed; see
[EF Core integration](../../data/efcore-integration#trimming-and-aot). EF Core's own guide is
[Native AOT support and precompiled queries](https://learn.microsoft.com/ef/core/performance/nativeaot-and-precompiled-queries).

### A perspective row's scope is one converted value {#converted-scope}

{verified: PerspectiveScopeStorageRoundTripTests.BothMappings_StoreTheSameDocumentAsync, PerspectiveScopeStorageRoundTripTests.ARowTheComplexMappingWrote_ReadsThroughTheConverterAsync, PerspectiveScopeStorageRoundTripTests.ARowTheConverterWrote_ReadsThroughTheComplexMappingAsync, ConvertedScopeQueryParityTests.ScalarMembers_SelectTheSameRowsAsync, ConvertedScopeQueryParityTests.PrincipalFilters_SelectTheSameRowsAsync, ConvertedScopeQueryParityTests.ExtensionMatches_SelectTheSameRowsAsync, ConvertedScopeQueryParityTests.AnyExtensionPredicate_SelectsTheSameRowsAsync, ConvertedScopeQueryParityTests.ProjectionsOfTheCollections_ReturnTheSameValuesAsync, ConvertedScopeIndexUseTests.ATenantFilter_StillReachesTheScopeIndexesAsync, ConvertedScopeIndexUseTests.TheConvertedScopesCollectionOperators_ReachTheIndexAsync, ScopeTableFunctionsSqlTests.TheExtensionsFunction_OfAScopeWithoutAnArray_ReturnsNoRowsAsync}

EF Core before 12 cannot read an entity that holds a JSON complex collection in a native AOT executable: the read
throws `Model building is not supported when publishing with NativeAOT`
([dotnet/efcore#40026](https://github.com/dotnet/efcore/issues/40026), measured on EF Core 10 and 11). A perspective
row's scope holds one, its extensions, so with the scope mapped as a complex property no perspective row could be read
natively. The EF Core driver therefore maps the scope column as one converted `jsonb` value, the way a
row stored as one opaque document always mapped it.

- **One shape for native and JIT, on every EF Core line.** There is no switch by publish mode or by EF Core line. The
  stored scope, the column and its indexes are the same whether a service runs native or just-in-time, so a service can
  move between the two without touching its data, and the JIT tests exercise the same model a native executable runs (a
  compiled model is generated from the JIT model).
- **The stored document is unchanged.** The converted value writes every key the complex mapping wrote, nulls and
  `false` included, so no data changes, raw SQL over the column reads the same document, and instances of the previous
  release and this one read each other's rows during a rolling deploy.
- **Writes are unchanged.** A change made in place to a tracked row's scope is still saved, and an update that does not
  change the scope still leaves the scope column out of its `SET` list.
- **Every query over the scope translates, with the same rows.**
  - A filter, ordering or projection on a scalar member (`TenantId`, `UserId`, `OrganizationId`, `CustomerId`,
    `IsSystem`) reads it out of the document, as before. A tenant filter is still the containment test
    `scope @> jsonb_build_object('t', ...)` that the scope's GIN index answers.
  - An allowed-principal test (`AllowedPrincipals.Contains(x)`) and an extension matched by key, value or both
    (`Extensions.Any(e => e.Key == k && e.Value == v)`) compile to containment of the scope, which its GIN index
    answers. A test for any of several principals (`FilterByPrincipals`, `FilterByUserOrPrincipals`,
    `EF.Functions.AllowedPrincipalsContainsAny`) compiles to `?|` over the principals. `Count`, `Count()` and
    `Any()` on either collection compile to `jsonb_array_length`.
  - Anything else over either collection (another operator, an inequality, alternatives, `All`, `Where`, `Select`, a
    projection of the collection) reads the collection's rows through one of two table functions,
    `wh_scope_extensions(scope)` and `wh_scope_allowed_principals(scope)`, in the array's order. Migration 1660 adds
    them. They are SQL functions of one `SELECT` that the planner inlines into the calling query, and a scope with no
    such array yields no rows, as the complex mapping read it.
  - The rewrite runs as a query expression interceptor that every generated context carries, so it also runs for a query
    precompiled for a native build.

**Limitations.**

- **This is a workaround, not EF Core's own translation.** Whizbang rewrites the collection queries it knows and routes
  the rest through the table functions. When every EF Core line Whizbang supports reads complex collections natively
  (EF Core 12), mapping the scope as a complex property again is re-evaluated. The stored document is identical either
  way, so that would be a mapping change, not a data change.
- **The table functions are new database objects.** Migration 1660 adds them and changes nothing else, so a service on
  the previous release never calls them and is unaffected during a rolling deploy.
- **The EF Core stores still do not run natively.** A native read, filter and insert of a perspective row with the
  converted scope was proven with a published native executable on EF Core 10 and 11, but no CI check runs the EF Core
  stores natively until Whizbang's own queries can be precompiled
  ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105)).

### Compiled models compile and load {#compiled-model}

{verified: CompiledModelCompilationTests.GeneratedContext_CompiledModel_CompilesAsync, CompiledModelCompilationTests.GeneratedContext_CompiledModel_NamesTheReaderWriterByItsInstanceAsync, CompiledModelCompilationTests.RunTimeModel_RequiredJsonElement_HasASentinelTheProviderRendersAsJsonAsync, CompiledModelLoadTests.GeneratedContext_CompiledModel_LoadsInAProcessOfItsOwnAsync}

The compiled model `dotnet ef dbcontext optimize` generates for a Whizbang context compiles and loads, on EF Core 10 and
11 alike ([generating a compiled model](../../data/efcore-integration#compiled-model)). Two defects stood in the way:

- **The generated code did not compile (CS1729)** for any perspective row. EF Core writes a JSON reader/writer it
  cannot name as a public top-level type as `new Type()`, and Whizbang's canonical temporal reader/writers were nested
  types with private constructors. They are now top-level types, which the compiled model reuses through their
  `Instance`. Reported upstream as [dotnet/efcore#40188](https://github.com/dotnet/efcore/issues/40188). The stored form
  of every date, time and duration is unchanged.
- **The compiled model threw `JsonReaderException` while it initialized**, on a thread of its own, which ended the
  process. The Npgsql provider writes the sentinel of a required `JsonElement` property as
  `JsonDocument.Parse(element.ToString())`, which for the default element is `JsonDocument.Parse("")`. The event body's
  `EventData` now has a sentinel the provider renders as valid JSON. What is stored and read is unchanged. Reported
  upstream as [npgsql/efcore.pg#4213](https://github.com/npgsql/efcore.pg/issues/4213).

Whizbang's tests compile the generated compiled model and load it in a child process, so a model that generates but
does not compile, or that crashes while it initializes, fails a test.

:::warning
**Regenerate a compiled model made before this release.** A model generated by an earlier release still names the old
reader/writer types and the old sentinel, so it does not compile or crashes on load.
:::

Code that named a canonical temporal reader/writer directly changes; see the
[upgrade guide](../../upgrading/upgrade-guide#canonical-temporal-reader-writers).

---

## Dapper {#dapper}

:::updated
The Dapper PostgreSQL driver now runs as a native executable ([whizbang#3136](https://github.com/whizbang-lib/whizbang/issues/3136)). Before, a native AOT service using it aborted before `Main`.
The Dapper SQLite driver and a custom driver built on the `Whizbang.Data.Dapper.Custom` base stores run natively too ([whizbang#3150](https://github.com/whizbang-lib/whizbang/issues/3150)).
:::

Classic Dapper materializes rows by emitting IL at run time, which native AOT cannot run, and Dapper carries no trim or
AOT annotations, so the analyzers never warn about it: the failure appears only in the native executable.
Whizbang's Dapper drivers avoid it this way:

- **Dapper.AOT generates its calls at build time.** Every Dapper call in the driver is replaced, when the package is
  built, by code generated by [Dapper.AOT](https://github.com/DapperLib/DapperAOT) (Apache-2.0). Dapper.AOT's runtime
  library is a dependency of the package and flows to your service; its analyzer does not, so your own Dapper calls are
  not checked by it unless you add it yourself.
- **Plain ADO.NET commands where Dapper.AOT cannot generate the call.** A cancellable call whose SQL is chosen at run
  time is one Dapper.AOT 1.1.0 cannot generate ([DapperLib/DapperAOT#251](https://github.com/DapperLib/DapperAOT/issues/251)).
  The event store, sequence provider and request/response store of every Dapper driver are such calls: the
  `Whizbang.Data.Dapper.Custom` base stores run them as a
  [`DbStatement`](../../extending/extensibility/custom-storage.md#dbstatement), a plain ADO.NET command that binds and
  reads values the way Dapper did. The PostgreSQL driver runs them on the framework's attributed Npgsql command; the
  SQLite driver on Microsoft.Data.Sqlite's own, and its rows are stored in exactly the form they were before.
- **No runtime registration under native AOT.** The `TrackedGuid` type handler is registered with Dapper's runtime
  mapper only where the process can run that mapper (`RuntimeFeature.IsDynamicCodeSupported`), so the native compiler
  removes it from the executable. Under the JIT it is registered as before.
- **No `IDbExecutor`.** `IDbExecutor` and `DapperDbExecutor`, whose generic, reflection-mapped calls native AOT cannot
  run, are removed ([upgrade note](../../upgrading/upgrade-guide.md#dapper-executor-removed)).

**What you need to do: nothing.** Reference `Whizbang.Data.Dapper.Postgres` or `Whizbang.Data.Dapper.Sqlite`, set
`PublishAot` in your project, and publish. The drivers' calls are already generated inside the packages, so your project
needs no `InterceptorsNamespaces` entry and no Dapper.AOT setup for Whizbang's sake. The native AOT test host runs both
drivers on every pull request that reaches it. A SQLite host applies the driver's schema itself with
[`SqliteSchemaInitializer`](../../data/drivers.md#sqlite-driver).

**A custom driver** built on the `Whizbang.Data.Dapper.Custom` base stores runs natively with no change: it supplies its
SQL, and the base stores run it as plain ADO.NET commands on its provider's own command. A driver that needs its own
command overrides `CreateStatement`, which stays native as long as the override does not call Dapper's runtime mapper.
See [Dapper base stores](../../extending/extensibility/custom-storage.md#dapper-base-stores).

### Your own Dapper queries {#dapper-own-queries}

Dapper calls in your own project still use Dapper's runtime mapper unless you enable Dapper.AOT for that project. Under
`PublishAot`, either enable it (reference `Dapper.AOT`, add `[module: Dapper.DapperAot]`, and add `Dapper.AOT` to
`InterceptorsNamespaces`) or read rows with plain `NpgsqlCommand` readers. Whichever you choose, write calls Dapper.AOT
can generate:

**✅ GOOD** - a concrete result type, the SQL and arguments passed directly:

```csharp{title="Dapper (AOT-Compatible)" description="Typed Dapper query with explicit columns" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Dapper", "AOT-Compatible"] unverified="user Dapper query pattern — third-party data access, not a Whizbang behavior"}
var orders = await connection.QueryAsync<OrderRow>(
  """
  SELECT order_id, customer_id, total_amount
  FROM orders
  WHERE customer_id = @CustomerId
  """,
  new { CustomerId = customerId }
);
```

**❌ BAD** - `dynamic` results (no compile-time type information at all):

```csharp{title="Dapper (AOT-Compatible) (2)" description="Dynamic Dapper query - avoid under AOT" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Dapper", "AOT-Compatible"] unverified="counter-example — dynamic Dapper query to avoid under AOT"}
var orders = await connection.QueryAsync(  // Dynamic type
  "SELECT * FROM orders WHERE customer_id = @CustomerId",
  new { CustomerId = customerId }
);
```

Dapper.AOT also cannot generate a call whose SQL is wrapped in a `CommandDefinition`, whose row or argument type is a
generic `T`, an `object` built elsewhere or a value tuple, or whose row type is `private`. Its documentation lists the
rest.

---

## Azure Service Bus (AOT-Compatible)

Azure Service Bus SDK is AOT-compatible in .NET 10:

**Program.cs**:

```csharp{title="Azure Service Bus (AOT-Compatible)" description="Azure Service Bus (AOT-Compatible)" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Azure", "Service"] unverified="Azure Service Bus SDK client registration — third-party config, not a Whizbang behavior"}
builder.Services.AddSingleton<ServiceBusClient>(sp => {
  var connectionString = builder.Configuration["AzureServiceBus:ConnectionString"];
  return new ServiceBusClient(connectionString);
});

builder.Services.AddSingleton<ServiceBusSender>(sp => {
  var client = sp.GetRequiredService<ServiceBusClient>();
  return client.CreateSender("orders");
});
```

---

## Testing AOT Compatibility {#testing}

### 1. Publish with no AOT or trim warnings

```bash{title="Compile with AOT" description="Publish and read the warnings" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Compile", "AOT"]}
dotnet publish -c Release -r linux-x64 -f net10.0
```

A publish that succeeds is not proof: AOT and trim problems are reported as warnings (`IL2xxx`, `IL3xxx`), and the
executable is still produced. Treat a clean publish, with no such warnings and none suppressed by a broad `NoWarn`, as
the bar. To make them fail the build:

```xml{title="AOT warnings as errors" description="Fail the build on AOT and trim warnings" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "AOT", "Warnings"]}
<PropertyGroup>
  <WarningsAsErrors>$(WarningsAsErrors);IL2026;IL2046;IL2075;IL3050</WarningsAsErrors>
</PropertyGroup>
```

### 2. Run it

```bash{title="Validate at Runtime" description="Run the native executable" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Validate", "Runtime"]}
./bin/Release/net10.0/linux-x64/publish/MyService
```

Exercise startup and the paths that serialize, query and dispatch. Some failures appear only at runtime, such as EF
Core's model building under native AOT.

---

## Troubleshooting AOT Issues

### Issue 1: Reflection Warnings

**Error**:

```
IL2026: Using member 'Type.GetType(string)' which has 'RequiresUnreferencedCodeAttribute'
```

**Fix**: Replace reflection with compile-time types:

```csharp{title="Issue 1: Reflection Warnings" description="Fix: Replace reflection with compile-time types:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Deployment", "Issue", "Reflection"] unverified="counter-example — reflection Type.GetType replaced with a compile-time switch"}
// ❌ BAD
var type = Type.GetType(typeName);

// ✅ GOOD
var type = typeName switch {
  "CreateOrder" => typeof(CreateOrder),
  "UpdateOrder" => typeof(UpdateOrder),
  _ => throw new InvalidOperationException($"Unknown type: {typeName}")
};
```

### Issue 2: JSON Deserialization Fails

**Error**:

```
System.InvalidOperationException: Serialization and deserialization of 'CreateOrderCommand' is not supported.
```

**Fix**: Message types (`ICommand` / `IEvent`) are covered automatically by the generated `MessageJsonContext` - if a *message* hits this, verify the type actually implements `ICommand`/`IEvent` and the `Whizbang.Generators` package is referenced. For non-message types you serialize yourself, add them to your own `JsonSerializerContext` and register it with `JsonContextRegistry.RegisterContext(...)`.

### Issue 3: Missing native libraries at runtime

**Error**:

```
Unhandled exception. System.DllNotFoundException: Unable to load shared library 'libssl.so.3'
```

**Fix**: the executable still loads the OS's native libraries, such as OpenSSL and ICU. Install them on the host, or ship
on the `runtime-deps` image, which includes them (see [Building in containers](#containers)). Setting
`InvariantGlobalization` removes the need for ICU.

### Issue 4: The publish fails to link

**Error** (Linux): `clang: not found`. On Windows: a message that the platform linker
or Visual Studio could not be found.

**Fix**: install the [toolchain for your OS](#prerequisites).

---

## Key Takeaways

- Whizbang's messaging, dispatch and JSON are source-generated, with no reflection, and CI runs them as a native executable.
- The EF Core stores build a compiled model and their perspective rows are shaped for EF Core's query precompiler, but they can't run their queries natively yet ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), [models and queries](native-aot-models-and-queries)).
- The Dapper PostgreSQL and SQLite drivers, and a custom driver on the Dapper base stores, run as native executables, with nothing to configure.
- GraphQL runs on HotChocolate 16 with the trimming roots the package ships; HotChocolate's value-type filters and sorts do not run natively yet ([GraphQL and Native AOT](../../apis/graphql/native-aot.md)).
- The build machine needs a native toolchain: `clang` on Linux, Visual Studio C++ tools on Windows, Xcode tools on macOS.
- Build on the OS you target; use a container to build Linux binaries elsewhere.
- A successful publish with AOT warnings is not a pass: aim for zero `IL2xxx` and `IL3xxx` warnings.

---

## Microsoft documentation {#microsoft-docs}

- [Native AOT deployment overview](https://learn.microsoft.com/dotnet/core/deploying/native-aot/)
- [Cross-compilation](https://learn.microsoft.com/dotnet/core/deploying/native-aot/cross-compile)
- [Introduction to AOT warnings](https://learn.microsoft.com/dotnet/core/deploying/native-aot/fixing-warnings)
- [Prepare .NET libraries for trimming](https://learn.microsoft.com/dotnet/core/deploying/trimming/prepare-libraries-for-trimming)
- [Trimming options](https://learn.microsoft.com/dotnet/core/deploying/trimming/trimming-options)
- [System.Text.Json source generation](https://learn.microsoft.com/dotnet/standard/serialization/system-text-json/source-generation)
- [EF Core: native AOT and precompiled queries](https://learn.microsoft.com/ef/core/performance/nativeaot-and-precompiled-queries)

---

## When to Use Native AOT

| Scenario | Use AOT? |
|----------|----------|
| **Serverless (Azure Functions, AWS Lambda)** | ✅ Yes (fast cold starts) |
| **Containers (Kubernetes)** | ✅ Yes (smaller images) |
| **Edge Computing** | ✅ Yes (resource-constrained) |
| **Long-Running Services** | ⚠️ Maybe (JIT eventually optimizes better) |
| **Services on the EF Core stores** | ❌ Not yet ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105)) |
| **Services on the Dapper PostgreSQL or SQLite driver, or a custom Dapper driver** | ✅ Yes |
| **GraphQL services** | ⚠️ Partly: string filters and sorts, not value types yet ([GraphQL and Native AOT](../../apis/graphql/native-aot.md)) |
| **Developer Workstations** | ❌ No (longer build times) |

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-12-22*

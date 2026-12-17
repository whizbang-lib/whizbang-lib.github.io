---
title: GraphQL and Native AOT
pageType: guide
verifiedAgainstCommit: 5a68ade5c
verifiedDate: 2026-12-17
version: 1.0.0
category: GraphQL
order: 9
description: >-
  What a trimmed or native AOT publish of a GraphQL service gets: the HotChocolate trimming roots
  Whizbang.Transports.HotChocolate ships, and, library by library, what runs on a native binary today, what does not,
  why, and the upstream issue that tracks it.
tags: >-
  graphql, hotchocolate, native-aot, aot, trimming, illink, trimmer roots, filtering, sorting, paging, projections,
  dataloader, greendonut, fastendpoints
codeReferences:
  - src/Whizbang.Transports.HotChocolate/buildTransitive/SoftwareExtravaganza.Whizbang.Transports.HotChocolate.targets
  - src/Whizbang.Transports.HotChocolate/buildTransitive/Whizbang.Transports.HotChocolate.ILLink.xml
  - src/Whizbang.Transports.HotChocolate/buildTransitive/Whizbang.Transports.HotChocolate.AspNetCore.ILLink.xml
  - src/Whizbang.Transports.HotChocolate/Extensions/HotChocolateWhizbangExtensions.cs
  - src/Whizbang.Transports.HotChocolate/Types/WhizbangIdFilterHandler.cs
  - src/Whizbang.Transports.HotChocolate/Types/DeclaredEnumType.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/Whizbang.NativeAot.GraphQL.Tests.csproj
  - tests/Whizbang.NativeAot.GraphQL.Tests/native-aot-warnings.txt
testReferences:
  - tests/Whizbang.NativeAot.GraphQL.Tests/SchemaAndQueryTests.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/MutationTests.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/FilterSortAndDataLoaderTests.cs
  - tests/Whizbang.NativeAot.GraphQL.Tests/ValueTypeFilterKnownFailureTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/TrimmedOutputTypesTests.cs
lastMaintainedCommit: '5a68ade5c'
---

# GraphQL and Native AOT

`Whizbang.Transports.HotChocolate` runs on HotChocolate 16, and everything Whizbang adds to a schema is written at
compile time: the transport's own fields by HotChocolate's source generator, and the lens and mutation fields by
Whizbang's generator, declared through the descriptor with resolver delegates. HotChocolate 16 itself is not yet clean
under native AOT: schema creation needs trimming roots, and some of its `IQueryable` paths build generic code at run
time that a native binary does not have. This page says what a native binary gets today, library by library.

The general native AOT guide, and where the rest of Whizbang stands, is [Native AOT](../../operations/deployment/native-aot.md).

:::warning
A GraphQL lens over the **EF Core stores** does not run natively whatever HotChocolate does: a GraphQL `where`, `order`
or page is a query composed at run time, and EF Core runs only precompiled queries under native AOT
([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105)). What this page reports as working was run over
in-memory data. It applies to a trimmed publish, and to native GraphQL over sources that do not need EF Core's query
compiler.
:::

## At a glance {#status}

| Library | Works on a native binary | Does not work yet | Upstream |
|---|---|---|---|
| [HotChocolate core and types](#hotchocolate-core) | Schema creation (with the [trimming roots](#trimming-roots)), source-generated query and mutation fields, Whizbang's generated fields, object and input types, the `[WhizbangId]` scalar | An enum output type HotChocolate infers, a list of a value type as an argument | [#10566](https://github.com/ChilliCream/graphql-platform/issues/10566) |
| [Filtering](#filtering) | `string` operations, `and`/`or`, nested objects, `[WhizbangId]` `eq` | Any value-type operand (`int`, `decimal`, `Guid`, dates), `in` over a value type, an enum field | [#11410](https://github.com/ChilliCream/graphql-platform/issues/11410) |
| [Sorting](#sorting) | `string` and `int` keys | Other value-type keys, such as `decimal` | [#11410](https://github.com/ChilliCream/graphql-platform/issues/11410) |
| [Projections](#projections) | Objects and nested objects | Collections of value types (not verified) | None filed |
| [Paging](#paging) | Cursor paging (with the trimming roots) | Nothing found | [#10566](https://github.com/ChilliCream/graphql-platform/issues/10566) |
| [DataLoader](#dataloader) | Source-generated `[DataLoader]`, batching (with the trimming roots) | GreenDonut.Data's query helpers (not verified) | [#10566](https://github.com/ChilliCream/graphql-platform/issues/10566) |
| [FastEndpoints](#fastendpoints) | Endpoints, binding and validation in AOT mode; OpenAPI exported at publish | Binding without the generated reflection cache | None open |

Results are for HotChocolate and GreenDonut 16.8.2 and FastEndpoints 9.0.0 on linux-x64, December 2026. Rows marked
"not verified" were inferred from the native compiler's warnings, not seen failing.

## The trimming roots the package ships {#trimming-roots}

HotChocolate 16 creates its schema type interceptors from `Type` values it keeps without trimming annotations, and reads
the members of its own GraphQL types (filtering, sorting and cursor paging included) by reflection. A trimmed or native
publish removes what it reads, and the schema fails to build:

```text
A suitable constructor for type 'HotChocolate.Fetching.DataLoaderRootFieldTypeInterceptor' could not be located.
```

So `Whizbang.Transports.HotChocolate` ships MSBuild targets in `buildTransitive`, which NuGet imports into every
project that references the package. When the project sets `PublishAot` or `PublishTrimmed`, they add:

- **A trimming descriptor rooting these assemblies whole:** `HotChocolate.Types`, `HotChocolate.Types.CursorPagination`,
  `HotChocolate.Types.Errors`, `HotChocolate.Types.Mutations`, `HotChocolate.Types.Queries`, `HotChocolate.Data`,
  `HotChocolate.CostAnalysis`, `HotChocolate.Authorization`, `GreenDonut` and `GreenDonut.Data`.
- **`HotChocolate.AspNetCore.Pipeline`, rooted whole,** when the publish resolves it, that is, when the application serves
  GraphQL over HTTP with `HotChocolate.AspNetCore` (the transport does not reference it).
- **The application's own assembly, rooted whole,** because HotChocolate reads the members of the application's GraphQL
  types by reflection: a sort or filter input type over a trimmed class loses its fields.

Nothing else is needed. The transport also declares what HotChocolate reads from its own types, so the report types of
`whizbangStartup`, `whizbangApplyStacks` and `whizbangApplyStackStreams` keep their fields, and the filter and sort
conventions `AddWhizbangLenses()` registers keep their constructors, in a trimmed binary.
{verified: SchemaAndQueryTests.Schema_BuildsWithTheTransportFieldsTheApplicationTypesAndTheGeneratedMutationAsync, SchemaAndQueryTests.Query_ReadsTheTransportFieldAndAnApplicationFieldAsync}

:::warning
**The binary is bigger.** The roots keep **whole** assemblies: nothing in them is trimmed, so a native GraphQL service is
noticeably larger than it would be if HotChocolate were annotated.
:::

**It is a workaround** for [ChilliCream/graphql-platform#10566](https://github.com/ChilliCream/graphql-platform/issues/10566),
and it is removed once that issue is fixed in a release Whizbang can take. Whizbang's weekly
[upstream workaround check](../../operations/deployment/native-aot.md#upstream-workarounds) opens an issue when it is.

**Opting out.** Two MSBuild properties, set in the application's project file:

```xml{title="Opting out of the HotChocolate trimming roots" description="Leave out the application root, or every root the package adds" category="Configuration" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "AOT", "Trimming"]}
<PropertyGroup>
  <!-- Keep the HotChocolate roots; root the application's GraphQL types another way
       (a TrimmerRootDescriptor of its own, or the types in a separate assembly it roots). -->
  <WhizbangRootApplicationAssembly>false</WhizbangRootApplicationAssembly>

  <!-- Or leave out every root the package adds, for an application that roots what it needs itself. -->
  <WhizbangRootHotChocolateAssemblies>false</WhizbangRootHotChocolateAssemblies>
</PropertyGroup>
```

Both default to `true`. A publish that sets neither `PublishAot` nor `PublishTrimmed` gets no roots at all.

### HotChocolate without the transport {#without-the-transport}

The roots come with `Whizbang.Transports.HotChocolate`. A project that uses HotChocolate directly, without referencing
the transport (a service of its own, or a project that defines GraphQL types in another assembly), gets none of them and
needs its own, for the same reason. The same descriptor works:

```xml{title="A trimming descriptor for HotChocolate" description="Root the HotChocolate assemblies a schema needs in a project without the Whizbang transport" category="Configuration" difficulty="ADVANCED" tags=["Apis", "Graphql", "AOT", "ILLink"]}
<!-- HotChocolate.ILLink.xml, added with <TrimmerRootDescriptor Include="HotChocolate.ILLink.xml" /> -->
<linker>
  <assembly fullname="HotChocolate.Types" preserve="all" />
  <assembly fullname="HotChocolate.Types.CursorPagination" preserve="all" />
  <assembly fullname="HotChocolate.Types.Errors" preserve="all" />
  <assembly fullname="HotChocolate.Types.Mutations" preserve="all" />
  <assembly fullname="HotChocolate.Types.Queries" preserve="all" />
  <assembly fullname="HotChocolate.Data" preserve="all" />
  <assembly fullname="HotChocolate.CostAnalysis" preserve="all" />
  <assembly fullname="HotChocolate.Authorization" preserve="all" />
  <assembly fullname="GreenDonut" preserve="all" />
  <assembly fullname="GreenDonut.Data" preserve="all" />
  <assembly fullname="HotChocolate.AspNetCore.Pipeline" preserve="all" />
</linker>
```

Root the assembly that declares the GraphQL types too (`<TrimmerRootAssembly Include="MyService" />`), or root those
types individually.

## HotChocolate core and types {#hotchocolate-core}

**Works:**

- **Schema creation**, once the [trimming roots](#trimming-roots) are in place.
- **Source-generated fields.** `[QueryType]` and `[MutationType]` classes written by `HotChocolate.Types.Analyzers`
  register their fields with delegates. Whizbang's own fields, its generated lens fields and its generated mutations
  (parsed into the command and dispatched to its receptor) run natively.
- **Object and input types HotChocolate infers from a class**, once the class is kept (the application root does that).
  HotChocolate reads their properties by reflection, and the native binary runs their resolvers through the expression
  interpreter, so they are slower than generated code.
- **The `[WhizbangId]` scalar**, as output and as a literal or variable input.
- **The transport's report enums.** Whizbang registers them as declared instances, so HotChocolate never builds their
  enum types at run time.

{verified: SchemaAndQueryTests.Schema_BuildsWithTheTransportFieldsTheApplicationTypesAndTheGeneratedMutationAsync, MutationTests.GeneratedMutation_DispatchesTheCommandToItsReceptorAndAnswersItsResultAsync}

**Does not work yet:**

- **An enum output type HotChocolate infers** (`EnumType<TEnum>` found by type discovery) stops schema creation:
  HotChocolate builds the generic type at run time, and an enum is a value type, so no shared native code exists for it.
  Register `new EnumType<TEnum>()` explicitly, so the native compiler sees the instantiation.
- **A list of a value type as an argument** (`[Decimal!]`) fails when the field runs: HotChocolate's input parser
  creates the `List<T>` by reflection. Making the instantiation reachable from your own code (a `List<decimal?>` used
  somewhere) works around it.
- **`AddPolymorphicType<TBase>()`** registers types through HotChocolate's reflection path. Not verified natively.

Whizbang tracks these two in [whizbang#3142](https://github.com/whizbang-lib/whizbang/issues/3142); no upstream issue is
filed for them yet.

**Warnings every application sees.** HotChocolate's XML documentation lookup reads `Assembly.Location`, which a native
binary does not have (IL3000, IL3002); it finds no documentation file and goes on. HotChocolate's source generator writes
an `Initialize` for a `[QueryType]` method with `[UseFiltering]` or `[UseSorting]` that calls `Type.GetMethod` without
annotations, so the application's own assembly reports IL2080 for it. Its output also writes `HotChocolate.X` without
`global::`, which fails to compile in a namespace with a `HotChocolate` segment
([ChilliCream/graphql-platform#10375](https://github.com/ChilliCream/graphql-platform/issues/10375)).

## Filtering {#filtering}

HotChocolate.Data turns a `where` argument into a LINQ expression. To make each operand a query parameter, it closes a
generic helper over the field's type at run time (`MethodInfo.MakeGenericMethod`). For a reference type the native
compiler can fall back to shared code; for a value type it has none, and the request fails.

**Works:**

- `string` operations (`eq`, `contains`, `startsWith`, `in`), `and` and `or`, nested object fields, and list `some`
  over strings.
- **`[WhizbangId]` equality** (`eq`, `neq`). Whizbang's id filter handler builds the parameter without the generic
  helper, and it is still a parameter for EF Core.

{verified: FilterSortAndDataLoaderTests.StringFilter_KeepsTheMatchingRowsAsync, FilterSortAndDataLoaderTests.WhizbangIdEqualityFilter_KeepsTheRowWithThatIdAsync}

**Does not work yet**, tracked upstream as
[ChilliCream/graphql-platform#11410](https://github.com/ChilliCream/graphql-platform/issues/11410):

- **Any value-type operand**: `int`, `decimal`, `Guid`, dates. The request fails with
  `'HotChocolate.Data.Filters.Expressions.FilterExpressionBuilder.CreateAndConvertParameter[System.Int32](System.Object)' is missing native code`.
- **`in` and `nin` over a value type**, a `[WhizbangId]` included: the input parser creates the operand's `List<T>` by
  reflection before Whizbang's handler is reached.
- **An enum field** in a filterable type: HotChocolate builds `EnumOperationFilterInputType<TEnum>` at run time, which
  stops schema creation.

{verified: ValueTypeFilterKnownFailureTests.IntFilter_FailsNatively_UntilHotChocolateStopsBuildingTheOperandParameterAtRunTimeAsync, ValueTypeFilterKnownFailureTests.GuidEqualityFilter_FailsNatively_UntilHotChocolateStopsBuildingTheOperandParameterAtRunTimeAsync, ValueTypeFilterKnownFailureTests.WhizbangIdInFilter_FailsNatively_UntilHotChocolateStopsCreatingTheOperandListAtRunTimeAsync, ValueTypeFilterKnownFailureTests.EnumFilter_FailsSchemaCreationNatively_UntilHotChocolateStopsMakingItsFilterTypeAtRunTimeAsync}

### The path to full native filtering {#sql-engine}

Fixing HotChocolate.Data would not be enough for a lens over the EF Core stores: the filtered `IQueryable` is still a
query EF Core must compile at run time ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105)). The path
to fully native GraphQL filtering is Whizbang's own SQL engine for GraphQL
([whizbang#3166](https://github.com/whizbang-lib/whizbang/issues/3166)), which would translate a `where` straight to
parameterized SQL over perspective rows, skipping LINQ expressions and EF Core's query
compiler, with nothing built at run time. It is planned and not part of any release yet; until it ships, GraphQL lens
filtering over the EF Core stores runs on the JIT or in a trimmed publish.

## Sorting {#sorting}

HotChocolate builds the `OrderBy` call for the sort key's type, and LINQ resolves it with `MakeGenericMethod` over that
type.

- **Works:** sorting by a `string`, and by an `int` (the runtime ships native code for that instantiation).
- **Does not work yet:** other value-type keys, such as `decimal`: the request fails with
  `'System.Linq.Enumerable.OrderByDescending[...,System.Decimal](...)' is missing native code`. Tracked upstream as
  [ChilliCream/graphql-platform#11410](https://github.com/ChilliCream/graphql-platform/issues/11410).

{verified: FilterSortAndDataLoaderTests.StringSort_OrdersTheRowsAsync, ValueTypeFilterKnownFailureTests.DecimalSort_FailsNatively_UntilHotChocolateStopsBuildingTheOrderingMethodAtRunTimeAsync}

## Projections {#projections}

- **Works:** `UseProjection` over objects and nested objects, measured in memory.
- **Not verified:** a collection of a value type. The native compiler warns that projections build collection
  expressions with `MakeGenericMethod`, the pattern that fails for value types in filtering and sorting. No upstream
  issue is filed for it.

## Paging {#paging}

- **Works:** cursor paging (`UsePaging`), once `HotChocolate.Types.CursorPagination` is rooted, which the package's
  [trimming roots](#trimming-roots) do. Without it the schema fails to build (`Unable to create instance of type
  'HotChocolate.Types.Pagination.PageInfoType'`), the same root cause as
  [ChilliCream/graphql-platform#10566](https://github.com/ChilliCream/graphql-platform/issues/10566).
- **Not measured:** offset paging, which the HotChocolate 16 packages Whizbang uses do not include.

## DataLoader (GreenDonut) {#dataloader}

- **Works:** a `[DataLoader]` written by HotChocolate's source generator, batching the keys of one request into one
  load, once the assembly that declares it is rooted (the application root does that). Without it, registration fails:
  GreenDonut creates the DataLoader from an unannotated `Type`
  ([ChilliCream/graphql-platform#10566](https://github.com/ChilliCream/graphql-platform/issues/10566)).
- **Not verified:** GreenDonut.Data's query helpers (`Select`, cursor keys), which the native compiler warns about.
  Whizbang does not use them.

{verified: FilterSortAndDataLoaderTests.DataLoader_LoadsTwoKeysOfOneRequestInOneBatchAsync}

## FastEndpoints and FastEndpoints.OpenApi {#fastendpoints}

The REST side of the API stack, measured the same way:

- **Works:** FastEndpoints 9 publishes with no trim or AOT warnings when `FastEndpoints.Generator` discovers the
  endpoints. Route, query and JSON body binding and FluentValidation run natively, given the generated binding cache
  (`config.Binding.ReflectionCache.AddFrom{Assembly}()`) and a `JsonSerializerContext` for the request and response
  types.
- **Does not work:** binding without the generated cache. FastEndpoints compiles its value parsers as expressions over
  conversion operators the trimmer removed, and the request fails. Use the generated cache.
- **FastEndpoints.OpenApi:** export the document at publish (`ExportOpenApiDocsOnPublish`) and serve it as a static file.
  Generating it at run time in the native binary is not verified.

FastEndpoints' own native AOT issues are closed (support landed in versions 8 and 9). The sample services show the
setup: [the API stack's native AOT setup](../../learn/tutorial/order-management.md#api-stack-native-aot).

## How Whizbang checks this {#ci}

The native AOT GraphQL test host publishes a schema built the way a service builds it (Whizbang's dispatcher, the lens
conventions, the transport's fields, a generated mutation and HotChocolate's source-generated types) with `PublishAot`,
imports the package's trimming roots exactly as NuGet imports them, and runs it as a native executable on every pull
request it reaches. The paths that do not work yet are expected-failure tests that assert today's error, so a
HotChocolate release that fixes one fails the run until the test is turned into an ordinary one. See
[Native AOT](../../operations/deployment/native-aot.md#graphql-host).

## See also

- [Setup](setup.md) and [Moving to HotChocolate 16](setup.md#hotchocolate-16)
- [Native AOT](../../operations/deployment/native-aot.md)
- [HotChocolate](https://chillicream.com/docs/hotchocolate)

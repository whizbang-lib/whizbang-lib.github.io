---
title: 'Native AOT: models and queries'
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Advanced Topics
order: 4
verifiedAgainstCommit: a6a498c01
verifiedDate: 2026-12-22
description: >-
  How to shape perspective models and write EF Core queries that EF Core's query precompiler can compile for a native
  AOT build: the settable perspective row, collections that need a public setter (WHIZ206), polymorphic models stored
  as one document, and the EF Core and Npgsql defects that still limit native AOT, each linked to its upstream issue.
tags: 'native-aot, aot, ef-core, precompiled-queries, perspectives, perspective-row, collections, whiz206, upstream-workarounds'
codeReferences:
  - src/Whizbang.Core/Lenses/PerspectiveRow.cs
  - src/Whizbang.Generators/PerspectiveModelCollectionSetterAnalyzer.cs
  - src/Whizbang.Generators.Shared/Models/CollectionMemberDiscovery.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectivePropertyAccess.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCorePerspectiveConfigurationGenerator.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/Snippets/EFCoreSnippets.cs
  - .github/upstream-workarounds.txt
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowSettableMembersTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveModelCollectionSetterAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/PerspectivePropertyAccessGenerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.CompiledModel.Tests/PerspectivePropertyAccessTests.cs
lastMaintainedCommit: 'a6a498c01'
---

# Native AOT: models and queries

Under native AOT, EF Core cannot build a model or compile a query at run time. It needs a compiled model
(`dotnet ef dbcontext optimize`) and every LINQ query precompiled at build time (`--precompile-queries`). The query
precompiler writes C# for each query in your project, and that C# reads and writes your entities directly. This page
covers what that means for the shape of a perspective model, what Whizbang does so the generated code compiles and
runs, and the EF Core and Npgsql defects that still stand in the way, each linked to its upstream issue.

:::warning
The EF Core stores do not run as a native AOT executable yet. The queries inside Whizbang's own assemblies, lens queries
and GraphQL filters are not precompiled
([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), in design). The rules on this page keep your
models ready for it, and they apply today to the queries EF Core precompiles in your own project. See
[Native AOT](native-aot#efcore) for the overall status.
:::

---

## The perspective row is settable {#perspective-row}

{verified: PerspectiveRowSettableMembersTests.EveryMember_HasAPublicSetter_ThatIsNotInitOnlyAsync, PerspectiveRowSettableMembersTests.NoMember_IsRequiredAsync, PerspectiveRowSettableMembersTests.EveryMember_CanBeAssigned_AfterTheRowIsBuiltAsync}

Every member of `PerspectiveRow<TModel>` is `{ get; set; }` and none is `required`: `Id`, `Data`, `Metadata`, `Scope`,
`CreatedAt`, `UpdatedAt`, `Version`, `DeletedId` and `DeletedAt`. Precompiled code builds a row first and assigns each
member after, which an `init` or `required` member refuses, and the generated configuration has EF Core reach each
member through its property rather than its backing field ([below](#how-whizbang-does-it)).

An object initializer still compiles. What changed is that the compiler no longer insists on a member in it:

```csharp{title="Building a perspective row" description="PerspectiveRow members are settable and none is required: an object initializer compiles as before, and a member left out keeps its default." framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "perspective-row", "native-aot", "ef-core"] tests=["PerspectiveRowSettableMembersTests.EveryMember_CanBeAssigned_AfterTheRowIsBuiltAsync", "PerspectiveRowSettableMembersTests.NoMember_IsRequiredAsync"]}
var row = new PerspectiveRow<OrderReadModel> {
  Id = orderId,
  Data = model,
  Metadata = metadata,
  Scope = scope,
  CreatedAt = createdAt,
  UpdatedAt = updatedAt,
  Version = 1
};

// Also valid now: assign a member after the row is built.
row.Version = 2;
```

Code that relied on the compiler to require a member in an initializer, a test fixture that builds rows by hand for
example, must now set that member itself. A member left out keeps its default (`Guid.Empty`, `null`, `0`).

## Collections in a perspective document need a setter {#collections-need-a-setter}

{verified: PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync, PerspectiveModelCollectionSetterAnalyzerTests.AGetOnlyList_IsReportedAsGetOnlyAsync, PerspectiveModelCollectionSetterAnalyzerTests.ACollectionUnderANestedObjectOrInACollectionElement_IsNamedByItsPathAsync}

On the EF Core driver, a perspective model's document is mapped member by member into the `data` column. A collection
in it that EF Core reaches through its backing field gets an accessor from the query precompiler that throws
`BadImageFormatException` on the first native read ([dotnet/efcore#40023](https://github.com/dotnet/efcore/issues/40023)).
Reached through its property, no such accessor is declared, so the generated configuration does that for every
collection that has a setter. A collection that is get-only or init-only cannot be assigned that way, so give it a
public setter:

```csharp{title="A collection in a perspective model" description="Each List in a mapped perspective document has a public setter, so a native AOT build reads it through its property; an init-only or get-only collection is reported by WHIZ206." framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "native-aot", "collections", "whiz206"] tests=["PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync", "PerspectiveModelCollectionSetterAnalyzerTests.ACollectionWithASetterOfAnyVisibility_ArraysAndDictionaries_AreNotReportedAsync", "PerspectivePropertyAccessGenerationTests.EachCollectionWithASetter_UsesItsProperty_AtAnyDepth_AndNoOtherMemberDoesAsync"]}
public sealed record OrderReadModel {
  [StreamId] public Guid OrderId { get; init; }
  public string Status { get; init; } = "";

  // A setter: EF Core fills the list through its property.
  public List<LineItemReadModel> LineItems { get; set; } = [];

  // WHIZ206 in a native AOT build: init-only.
  // public List<string> Tags { get; init; } = [];
}

public sealed record LineItemReadModel {
  public Guid ProductId { get; init; }
  public int Quantity { get; init; }

  // Nested collections count too: reported as 'LineItems.Notes' if it had no setter.
  public List<string> Notes { get; set; } = [];
}
```

Models keep `List<T>`; there is no rule to switch to arrays. The other members of a model, scalars and nested objects,
may stay `init`: EF Core keeps its default access for everything that is not a collection.

What counts as a collection here:

| Member | Needs a setter |
|---|---|
| A generic collection from `System.Collections.Generic` or `System.Collections.Immutable` (`List<T>`, `IList<T>`, `ImmutableList<T>` and so on), at any depth, including inside a collection's elements | Yes |
| An array (`string[]`, `Guid[]`) | No: filled as one value |
| A dictionary | No: stored as one value |
| A top-level member promoted to a `jsonb` column with `[PhysicalField]` | No: read from its own column, not the document |
| Anything in a model stored as one opaque document ([below](#polymorphic-models)) | No: EF Core never looks inside |

[WHIZ206](../diagnostics/whiz206) reports each collection that needs a setter and has none. It is raised only where it
matters: in a native AOT build (`EnableAotAnalyzer`, which `PublishAot` and `IsAotCompatible` turn on) of a project that
references the EF Core driver. A JIT build reads such a collection without precompiled code, and the Dapper driver
serializes every model whole.
{verified: PerspectiveModelCollectionSetterAnalyzerTests.AJitBuild_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AProjectWithoutTheEntityFrameworkDriver_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AFieldPromotedToAJsonbColumn_IsNotReportedAsync}

**Why a public setter, not a private one.** EF Core could use a private setter, but the JSON context Whizbang generates
for the model assigns every writable member and does not compile against a private setter (CS0272), so the advice is a
public one.

## Polymorphic models are stored as one document {#polymorphic-models}

{verified: PerspectiveModelCollectionSetterAnalyzerTests.AnOpaqueModel_IsNotReportedAsync, PerspectivePropertyAccessGenerationTests.APolymorphicRow_UsesItsProperties_ForEveryRowMemberAsync}

A model that holds an abstract member or one marked `[JsonPolymorphic]` cannot be mapped member by member, so the EF
Core driver stores it as one opaque document, as it does a recursive model or an array of records
([collections in read models](../../fundamentals/perspectives/perspectives#model-collections)). EF Core never looks
inside an opaque document: it is one converted value, so its collections need no setter, and WHIZ206 never reports them.
The row around it still uses the settable members above, so a polymorphic model's row precompiles the same way.

Every row, opaque or mapped, stores its scope as one converted value, so the JSON complex collection defect below
([dotnet/efcore#40026](#limitations)) does not affect reading it ([the converted scope](native-aot#converted-scope)).

## How Whizbang does it {#how-whizbang-does-it}

{verified: PerspectivePropertyAccessGenerationTests.TheRowsScalarMembers_UseTheirPropertiesAsync, PerspectivePropertyAccessGenerationTests.TheRowsDocuments_UseTheirPropertiesAsync, PerspectivePropertyAccessGenerationTests.TheRowsScope_IsMappedByTheLibraryAsOneConvertedValueAsync, PerspectivePropertyAccessGenerationTests.NothingIsSetModelWideAsync, PerspectivePropertyAccessTests.EveryMemberOfTheRow_UsesItsPropertyAsync, PerspectivePropertyAccessTests.EveryCollectionWithASetter_UsesItsProperty_AtAnyDepthAsync, PerspectivePropertyAccessTests.EverythingElse_KeepsEntityFrameworksDefaultAsync}

The generated EF Core configuration sets `PropertyAccessMode.Property` on each member that needs it, and on nothing else:

- every member of the perspective row (`Id`, `Data`, `Metadata`, `Scope`, `CreatedAt`, `UpdatedAt`, `Version`, the
  soft-delete time and the soft-delete key), so the precompiler declares no accessor named after the generic row type, which would not compile
  ([dotnet/efcore#40022](https://github.com/dotnet/efcore/issues/40022));
- every collection with a setter in the document, at any depth, found by the same discovery WHIZ206
  uses, so a collection the configuration covers is never reported and one it cannot cover always is
  ([dotnet/efcore#40023](https://github.com/dotnet/efcore/issues/40023)).

It is set member by member, never model-wide. Model-wide property access would reach every `init` member of your model,
which precompiled code cannot assign (CS8852). A JIT build behaves as before; the access mode changes only which path
EF Core uses to read and write the same values.

Each workaround carries an `upstream-workaround:` marker and is listed in the Whizbang repository's
`.github/upstream-workarounds.txt`, so the weekly upstream check opens an issue when a fix ships
([upstream workarounds](native-aot#upstream-workarounds)). When EF Core fixes #40023, WHIZ206 is retired.

## Limitations {#limitations}

These are defects in EF Core and in the Npgsql EF Core provider that Whizbang cannot work around today, or works around
only in part. EF Core 11.0.1, which the `net11.0` build uses ([EF Core version](../../data/efcore-integration#efcore-version)),
carries none of the precompiler fixes, so the same limits apply on both target frameworks.

| Upstream issue | What fails | Where it stands |
|---|---|---|
| [dotnet/efcore#40022](https://github.com/dotnet/efcore/issues/40022) | An entity type that is generic, or derives from a generic class, gets accessor names with a backtick, and the precompiled code does not compile (CS1056) | Worked around for every member of the row ([above](#how-whizbang-does-it)). The soft-delete key, once a private field that property access could not reach, is now a hidden, storage-only property, `PerspectiveRow.StorageOnlyLifeKey`, mapped as the same `deleted_id` column ([soft delete](../../fundamentals/perspectives/perspectives-with-actions#soft-delete)) |
| [dotnet/efcore#40023](https://github.com/dotnet/efcore/issues/40023) | A `List<T>` reached through its backing field gets an accessor that throws `BadImageFormatException` on the first read | Worked around: each collection with a setter is reached through its property, and [WHIZ206](../diagnostics/whiz206) asks for a setter where there is none |
| [dotnet/efcore#40026](https://github.com/dotnet/efcore/issues/40026) | Reading an entity with a JSON complex collection natively throws `Model building is not supported when publishing with NativeAOT` | Worked around. The perspective row always had one, the scope's extensions (stored as `ex`), so the scope is now mapped as one converted value on every build and EF Core line, with the same stored document and the same query results ([the converted scope](native-aot#converted-scope)) |
| [dotnet/efcore#33541](https://github.com/dotnet/efcore/issues/33541) | `Contains` (or `Any` with an equality) on a primitive collection whose element has a value converter, such as an enum or a strongly typed id, does not precompile | Not worked around. Keep such a query out of a precompiled chain, or compare a column whose element needs no converter |
| [dotnet/efcore#39271](https://github.com/dotnet/efcore/issues/39271) | A precompiled `ExecuteUpdate` whose setter takes a captured value-type variable fails in the precompiler | Use the value-lambda form of the setter ([example](#execute-update-value-lambda)). A fix is in review upstream ([dotnet/efcore#39307](https://github.com/dotnet/efcore/pull/39307)) |
| [npgsql/efcore.pg#3104](https://github.com/npgsql/efcore.pg/issues/3104) | Compiled-model generation fails (CS0832, CS0834) for an array column whose elements need a value converter, and for a column declared as `IList<T>` or `IReadOnlyList<T>` | Not worked around. Declare such a column of your own as an array or `List<T>` of an element that needs no converter |
| [dotnet/efcore#39428](https://github.com/dotnet/efcore/issues/39428) | The precompiler folds a conditional on a captured variable with a stand-in value and drops a SQL branch, so a native query can return other rows than the JIT | Do not branch on a captured variable inside a precompiled chain; choose the chain outside it |

### `ExecuteUpdate` with a captured value {#execute-update-value-lambda}

Pass a captured value through a lambda rather than as the value itself. Both forms produce the same SQL; only the
value-lambda form precompiles.

```csharp{title="A precompilable ExecuteUpdate setter" description="Pass a captured value-type variable to SetProperty through a lambda, which EF Core's query precompiler accepts (dotnet/efcore#39271)." framework="NET10" category="Data Access" difficulty="INTERMEDIATE" tags=["ef-core", "native-aot", "precompiled-queries", "execute-update"] unverified="EF Core precompiler behavior in a consumer's own query (dotnet/efcore#39271); not a Whizbang API under test"}
var shippedAt = DateTimeOffset.UtcNow;

await context.Orders
  .Where(o => o.Id == orderId)
  .ExecuteUpdateAsync(s => s
    // Fails to precompile: s.SetProperty(o => o.ShippedAt, shippedAt)
    .SetProperty(o => o.ShippedAt, o => shippedAt), cancellationToken);
```

## Related

- [Native AOT](native-aot) - overall status, prerequisites and how to test a native build
- [WHIZ206](../diagnostics/whiz206) - a collection in a perspective model has no setter a native AOT build can use
- [EF Core integration: trimming and native AOT](../../data/efcore-integration#trimming-and-aot) - the compiled model
- [Collections in read models](../../fundamentals/perspectives/perspectives#model-collections) - mapped and opaque models
- [EF Core: native AOT and precompiled queries](https://learn.microsoft.com/ef/core/performance/nativeaot-and-precompiled-queries)

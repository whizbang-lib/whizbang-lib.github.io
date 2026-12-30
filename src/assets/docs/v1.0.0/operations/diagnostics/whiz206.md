---
title: 'WHIZ206: A collection in a perspective model has no setter a native AOT build can use'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Warning
description: >-
  Warning diagnostic in a native AOT build of a project on the EF Core driver when a collection in a perspective
  model's mapped document is get-only or init-only: EF Core's precompiled queries cannot read it through its backing
  field, so it needs a public setter.
tags:
  - diagnostics
  - perspectives
  - native-aot
  - ef-core
  - collections
  - analyzer
codeReferences:
  - src/Whizbang.Generators/PerspectiveModelCollectionSetterAnalyzer.cs
  - src/Whizbang.Generators.Shared/Models/CollectionMemberDiscovery.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectivePropertyAccess.cs
testReferences:
  - tests/Whizbang.Generators.Tests/PerspectiveModelCollectionSetterAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/CollectionMemberDiscoveryTests.cs
---

# WHIZ206: A collection in a perspective model has no setter a native AOT build can use

**Severity**: Warning
**Category**: Model validation (`Whizbang.ModelValidation`)

## Description

{verified: PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync, PerspectiveModelCollectionSetterAnalyzerTests.AGetOnlyList_IsReportedAsGetOnlyAsync, PerspectiveModelCollectionSetterAnalyzerTests.ACollectionUnderANestedObjectOrInACollectionElement_IsNamedByItsPathAsync}

In a native AOT build, EF Core runs precompiled queries. A `List<T>` that a precompiled query reaches through its
backing field gets an accessor that throws `BadImageFormatException` on the first read
([dotnet/efcore#40023](https://github.com/dotnet/efcore/issues/40023)). Whizbang's generated EF Core configuration has
EF Core use the property of every collection in a perspective document that has a setter, which declares no such
accessor. A collection that is get-only, or has only an `init` setter, cannot be assigned that way (an `init` setter
assigned outside an object initializer does not compile), so it is reported.

The diagnostic names the collection by its path in the model, such as `LineItems.Notes` for a list inside the elements
of another list, and says whether it is get-only or init-only. It is reported at the property, so a `#pragma` or a
`[SuppressMessage]` on it applies; a model declared in another project has no source here, so it is reported at the
perspective that projects it.

## When it is raised

{verified: PerspectiveModelCollectionSetterAnalyzerTests.AJitBuild_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AProjectWithoutTheEntityFrameworkDriver_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AnOpaqueModel_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AFieldPromotedToAJsonbColumn_IsNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.ACollectionWithASetterOfAnyVisibility_ArraysAndDictionaries_AreNotReportedAsync, PerspectiveModelCollectionSetterAnalyzerTests.AModelTwoPerspectivesProject_IsReportedOnceAsync}

Only where it matters, and once per property however many perspectives project the model:

- **A native AOT build**: `EnableAotAnalyzer` is true, which `PublishAot` and `IsAotCompatible` turn on. A JIT build
  reads such a collection without precompiled code.
- **On the EF Core driver**: the project references `Whizbang.Data.EFCore.Postgres`. The Dapper driver serializes
  every model whole.
- **A collection in the mapped document**: a generic collection from `System.Collections.Generic` or
  `System.Collections.Immutable`, at any depth. Arrays, dictionaries and strings are filled as one value and are not
  reported, nor is a top-level member promoted to a `jsonb` column, nor anything in a model stored as one opaque
  document (a polymorphic or recursive model, or one holding an array of records).

## Diagnostic Message

```text
Collection '{Path}' of perspective model '{Model}' is {get-only|init-only}, so a native AOT build reads it through its backing field, which EF Core's precompiled queries cannot do (dotnet/efcore#40023). Give it a setter, as in '{ get; set; }'.
```

## How to Fix

Give the collection a public setter:

```csharp{title="Fixing WHIZ206" description="An init-only list in a perspective model is reported in a native AOT build; a public setter fixes it." framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "native-aot", "perspectives", "collections"] tests=["PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync", "PerspectiveModelCollectionSetterAnalyzerTests.ACollectionWithASetterOfAnyVisibility_ArraysAndDictionaries_AreNotReportedAsync"]}
public sealed record OrderReadModel {
  [StreamId] public Guid OrderId { get; init; }

  // WHIZ206: init-only
  // public List<LineItemReadModel> LineItems { get; init; } = [];

  // Fixed
  public List<LineItemReadModel> LineItems { get; set; } = [];
}
```

A public setter, not a private one: EF Core could use a private setter, but the JSON context Whizbang generates for the
model assigns every writable member and does not compile against a private setter (CS0272). The model's other members
may stay `init`.

If the service will not be published as native AOT on the EF Core driver, the warning can be suppressed per property.

## Related

- [Native AOT: models and queries](../deployment/native-aot-models-and-queries#collections-need-a-setter) - why
  collections need a setter, and what else a native AOT build asks of a model
- [Collections in read models](../../fundamentals/perspectives/perspectives#model-collections) - mapped and opaque models

When EF Core ships the fix for dotnet/efcore#40023, this diagnostic is retired.

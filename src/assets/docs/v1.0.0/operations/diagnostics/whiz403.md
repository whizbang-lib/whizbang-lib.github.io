---
title: 'WHIZ403: ILensQuery Requested for a Model No Perspective Produces'
pageType: troubleshooting
verifiedAgainstCommit: d645121ef
verifiedDate: 2026-12-16
description: >-
  Error reported when a constructor asks for ILensQuery<T> and no perspective of the project's DbContexts
  produces T, so nothing registers the lens query and the class cannot be built at startup.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - lenses
  - perspectives
  - ef-core
  - registration
  - source-generator
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
testReferences:
  - tests/Whizbang.Generators.Tests/LensQueryWithoutPerspectiveTests.cs
lastMaintainedCommit: 'd645121ef'
---

# WHIZ403: ILensQuery Requested for a Model No Perspective Produces

**Severity**: Error
**Category**: EF Core / Lens Registration

## Description

The EF Core service registration generator registers `ILensQuery<T>` for the model of each perspective that belongs to
one of the project's `[WhizbangDbContext]` classes, and for nothing else. A class whose constructor asks for
`ILensQuery<T>` for any other `T` used to compile cleanly and then fail at startup, when the container could not build
it: in Development when the container validates on build, otherwise the first time the class is resolved (for an
endpoint, when the endpoints are mapped).

WHIZ403 moves that failure to the build. It is reported on the constructor parameter, naming the class that asks and
the model nobody produces.

## Diagnostic Message

```
'{Class}' asks for ILensQuery<{Model}>, but no perspective of a DbContext in this project produces '{Model}', so nothing registers it and '{Class}' cannot be resolved at startup. Add a perspective (IPerspectiveFor<{Model}, ...>), or register ILensQuery<{Model}> where it is produced.
```

## What Triggers It

A lens whose primary constructor takes `ILensQuery<OrderReadModel>`, in a project whose only perspective produces a
different model:

```csharp{
title: "A lens over a model no perspective produces"
description: "The DbContext's only perspective produces ProductDto, so ILensQuery<OrderReadModel> is never registered and WHIZ403 is reported on the parameter."
framework: "NET10"
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["whiz403", "lenses", "perspectives", "registration"]
tests: ["LensQueryWithoutPerspectiveTests.PrimaryConstructor_LensQueryForAModelNoPerspectiveProduces_ReportsWHIZ403Async", "LensQueryWithoutPerspectiveTests.ExplicitConstructor_LensQueryForAModelNoPerspectiveProduces_ReportsWHIZ403Async"]
}
public class ProductCatalogPerspective : IPerspectiveFor<ProductDto, ProductCreatedEvent> {
  public ProductDto Apply(ProductDto currentData, ProductCreatedEvent @event) =>
    new() { ProductId = @event.ProductId, Name = @event.Name };
}

[WhizbangDbContext(Schema = "bff")]
public class ShopDbContext : DbContext {
  public ShopDbContext(DbContextOptions<ShopDbContext> options) : base(options) { }
}

public class OrderLens(ILensQuery<OrderReadModel> query) {
//                    ^ WHIZ403: no perspective produces OrderReadModel
  public ILensQuery<OrderReadModel> Query => query;
}
```

An explicit constructor is reported the same way. A perspective whose `[WhizbangPerspective]` keys match none of the
project's DbContexts registers nothing either, so a lens over its model is still reported
{verified: LensQueryWithoutPerspectiveTests.LensQueryForAModelOnlyAnUnmatchedPerspectiveProduces_ReportsWHIZ403Async}.

## Why It Is an Error

The class cannot work: the container has nothing to give it. As a warning, a project that does not treat warnings as
errors would still ship the startup failure, so the generator stops the build instead.

## How to Fix It

### Add the perspective that produces the model

Usually the lens is right and the read model was never projected. Add a perspective for it to a DbContext in the
project; the generator then registers `ILensQuery<OrderReadModel>` and the error goes away:

```csharp{
title: "Clearing WHIZ403 by adding the perspective"
description: "A perspective that produces OrderReadModel makes the generator register ILensQuery<OrderReadModel>, and nothing is reported."
framework: "NET10"
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["whiz403", "lenses", "perspectives", "fix"]
tests: ["LensQueryWithoutPerspectiveTests.LensQueryForAModelAPerspectiveProduces_ReportsNothingAsync"]
}
public record OrderCreatedEvent : IEvent {
  [StreamId] public Guid OrderId { get; init; }
}

public class OrderPerspective : IPerspectiveFor<OrderReadModel, OrderCreatedEvent> {
  public OrderReadModel Apply(OrderReadModel currentData, OrderCreatedEvent @event) =>
    new() { OrderId = @event.OrderId, Status = "Created" };
}

public class OrderLens(ILensQuery<OrderReadModel> query) {
  public ILensQuery<OrderReadModel> Query => query;
}
```

The ECommerce sample's BFF met exactly this: its order lens read orders no perspective wrote. The fix was an order
perspective over the order, payment and shipping events.

### Or suppress it where another project registers the lens query

When a referenced project registers `ILensQuery<T>` itself, the generator in this project cannot see that registration.
Suppress WHIZ403 at that parameter, and only there:

```csharp{
title: "Suppressing WHIZ403 at one parameter"
description: "A lens query registered by a referenced project is invisible to this project's generator, so the one parameter is suppressed."
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["whiz403", "suppression", "pragma"]
unverified: "suppression syntax, not exercised by a test"
}
public class OrderLens(
#pragma warning disable WHIZ403 // ILensQuery<OrderReadModel> is registered by Orders.ReadModels
    ILensQuery<OrderReadModel> query
#pragma warning restore WHIZ403
) {
  public ILensQuery<OrderReadModel> Query => query;
}
```

## What It Does Not Report

- **A project with no DbContext.** Its lens queries are registered elsewhere, so it is not checked
  {verified: LensQueryWithoutPerspectiveTests.ProjectWithNoDbContext_ReportsNothingAsync}.
- **A lens query over a type parameter** (`GenericLens<TModel>(ILensQuery<TModel> query)`): the closing type decides.
  **An ordinary method's parameter**: the caller supplies it, not the container
  {verified: LensQueryWithoutPerspectiveTests.GenericModelOrMethodParameter_ReportsNothingAsync}.
- **A model that does not compile**, which is the compiler's to report, and **a look-alike `ILensQuery`** from another
  namespace {verified: LensQueryWithoutPerspectiveTests.UndefinedModelOrALookAlikeILensQuery_ReportsNothingAsync}.
- **A multi-model lens query** (`ILensQuery<T1, T2>`): an unknown model there is [WHIZ401](whiz401)
  {verified: LensQueryWithoutPerspectiveTests.MultiModelLensQuery_IsLeftToWHIZ401Async}.

## Related

- [WHIZ400: Invalid type argument for ILensQuery](whiz400)
- [WHIZ401: Multi-model ILensQuery references unknown perspective model](whiz401)
- [WHIZ402: Multi-model ILensQuery auto-detected](whiz402)
- [Lenses](../../fundamentals/lenses/lenses)
- [Perspectives](../../fundamentals/perspectives/perspectives)

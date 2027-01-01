---
title: Custom Query Translation
pageType: guide
version: 1.0.0
category: Perspectives
order: 34
description: >-
  Register custom EF Core IMethodCallTranslatorPlugin implementations alongside
  Whizbang's built-in PostgreSQL query translators in deterministic composition order.
tags: 'perspectives, efcore, postgresql, linq, query-translation, extensions'
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres/Functions/WhizbangDbContextOptionsExtensions.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/ConsumerTranslatorSeamTests.cs
---

# Custom Query Translation

`AddWhizbangQueryTranslator<TPlugin>` extends `NpgsqlDbContextOptionsBuilder` so applications can plug custom EF Core `IMethodCallTranslatorPlugin` translations into `DbContext` queries alongside Whizbang's own PostgreSQL translators.

## Composition Order

When both the framework and a consumer plugin offer a translation for a LINQ method call, EF Core selects the first translator that matches. Whizbang intentionally evaluates framework translators first so perspective queries cannot have their semantics altered by a consumer plugin, then evaluates consumer plugins in registration order {verified: ConsumerTranslatorSeamTests.TheFrameworksOwnTranslators_SurviveTheConsumerRegistration_EitherCallOrderAsync}.

```mermaid{caption="EF Core resolves Whizbang's built-in translators before consumer plugins added with AddWhizbangQueryTranslator<TPlugin>." tests=["ConsumerTranslatorSeamTests.AConsumersTranslator_ReachesTheGeneratedSqlAsync", "ConsumerTranslatorSeamTests.TheFrameworksOwnTranslators_SurviveTheConsumerRegistration_EitherCallOrderAsync"]}
flowchart LR
    LINQ["LINQ Method Call"] --> WB["Whizbang Translators"]
    WB -->|Matched| SQL["PostgreSQL SQL"]
    WB -->|Unmatched| Consumer["Consumer Plugins (Registration Order)"]
    Consumer -->|Matched| SQL
    Consumer -->|Unmatched| Default["Default EF Core / Client Eval Error"]
```

## Registration

Call `AddWhizbangQueryTranslator<TPlugin>` inside `UseNpgsql` (with or without an explicit `UseWhizbangFunctions()` call). Registering the same plugin type more than once deduplicates it, and separate contexts with distinct plugins remain isolated {verified: ConsumerTranslatorSeamTests.RegisteringTheSamePluginTwice_RegistersItOnceAsync, ConsumerTranslatorSeamTests.TwoContextsWithDifferentPlugins_DoNotShareOneServiceProviderAsync}.

```csharp{title="Register a custom EF Core query translator plugin" description="Registers a consumer IMethodCallTranslatorPlugin alongside Whizbang's built-in PostgreSQL query functions." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "efcore", "query-translation"] tests=["ConsumerTranslatorSeamTests.AConsumersTranslator_ReachesTheGeneratedSqlAsync"]}
using Microsoft.EntityFrameworkCore;
using Whizbang.Data.EFCore.Postgres.Functions;

builder.Services.AddDbContext<AppDbContext>(options => {
  options.UseNpgsql(connectionString, npgsql => {
    npgsql.UseWhizbangFunctions();
    npgsql.AddWhizbangQueryTranslator<CustomStringTranslatorPlugin>();
  });
});
```

## Related

- [EF Core Integration](../../data/efcore-integration.md)
- [JSONB Containment Queries](jsonb-containment.md)

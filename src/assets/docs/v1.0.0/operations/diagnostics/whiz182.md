---
title: 'WHIZ182: An External-Effect Decorator Cannot Be Generated'
pageType: troubleshooting
verifiedAgainstCommit: cfa56208
verifiedDate: 2026-12-01
description: >-
  Error when AddExternalEffect<T> names a type the generator cannot decorate: not an interface, an interface generated
  code cannot name, or an interface with a method that has type parameters or passes by reference.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - operating-mode
  - aot
  - source-generators
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/ExternalEffectDecoratorGenerator.cs
  - src/Whizbang.Core/OperatingMode/ExternalEffectServiceCollectionExtensions.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ExternalEffectDecoratorGeneratorTests.cs
  - tests/Whizbang.Core.Tests/OperatingMode/ExternalEffectDecoratorTests.cs
lastMaintainedCommit: 'cfa56208'
---

# WHIZ182: An External-Effect Decorator Cannot Be Generated

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: ExternalEffectDecoratorGeneratorTests.Generator_AnUndecoratableType_IsReportedAsync}

`services.AddExternalEffect<T>(capability)` routes every call on `T` through the external-effect gate with a decorator
the generator writes at compile time, because Whizbang builds no proxy at runtime. The generator reports the call,
naming `T` and the reason, when it cannot write that decorator:

- `T` is not an interface;
- generated code cannot name `T` (a private or protected nested interface);
- a method of `T` has type parameters;
- a method of `T` passes by reference: a `ref`, `out` or `in` parameter, or a `ref` or `ref readonly` return.

Properties and events are fine: the decorator passes them straight through. Leaving such a call ungated would let
the client's effects through in every mode, so it is an error rather than a silent gap.

## Example

```csharp{title="Interfaces AddExternalEffect cannot decorate" category="Diagnostics" difficulty="BEGINNER"}
public interface IMailClient {
  Task SendAsync<TTemplate>(string to, TTemplate template);   // type parameters
}

public interface IQuotaClient {
  bool TryReserve(string tenant, out int remaining);          // passes by reference
}

services.AddExternalEffect<IMailClient>("billing.email");    // WHIZ182
services.AddExternalEffect<IQuotaClient>("partners.quota");  // WHIZ182
```

## How to fix

Pick one:

- **Gate a narrower interface.** Put the effect behind an interface of your own whose methods take no type parameters
  and pass nothing by reference, implement it over the SDK client, and call `AddExternalEffect` for that interface.
- **Wrap the call yourself** with [`IExternalEffectGate.RunAsync`](../operating-mode/app-hooks#external-effect-gate)
  where the client is used.

## Related

- [Application hooks: `AddExternalEffect<T>`](../operating-mode/app-hooks#add-external-effect)
- [WHIZ181: A `[RequiresCapability]` receptor cannot be registered](whiz181)

---
title: "WHIZ904: A receptor's long-running declaration is invalid"
pageType: troubleshooting
description: >-
  Error when a receptor's [LongRunning] declaration cannot be used: MaxDuration is missing, is not TimeSpan text, is
  zero or negative, or the execution mode is not one this version knows. A maximum is always required.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - receptors
  - long-running
  - lease
  - source-generator
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/ReceptorDiscoveryGenerator.cs
  - src/Whizbang.Core/Messaging/LongRunningAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ReceptorDiscoveryGeneratorLongRunningTests.cs
---

# WHIZ904: A receptor's long-running declaration is invalid

**Severity**: Error
**Category**: Receptor Safety (`Whizbang.ReceptorSafety`)

## Description

A receptor declared `[LongRunning(LongRunningExecution.Inline, MaxDuration = "...")]` states the longest it may run
while its message's inbox row stays leased. See
[Long-Running Receptors](../../fundamentals/receptors/long-running-receptors).

The receptor discovery generator checks the declaration when the project is built, so a declaration that cannot be
used never fails at its first use. It reports WHIZ904 at the attribute for any of these:

| The declaration | The problem the message names |
|---|---|
| Has no `MaxDuration` | `LongRunningExecution.Inline requires MaxDuration, for example MaxDuration = "02:00:00"` |
| Has a `MaxDuration` that is not `TimeSpan` text, such as `"soon"` | `MaxDuration 'soon' is not a positive TimeSpan (for example "02:00:00"); a maximum cannot be zero, negative or left out` |
| Has a `MaxDuration` of zero or less, such as `"00:00:00"` or `"-00:05:00"` | The same message, quoting the value |
| Names an execution mode other than `LongRunningExecution.Inline` (a cast number, or a mode from a newer package than the generator) | `its execution mode is not one this version of the generator knows; use LongRunningExecution.Inline` |

There is no way to declare "no maximum". The renewal cap on a row's lease is what stops a handler that never returns;
a declaration raises that limit to a stated time and never removes it.

A receptor that reports WHIZ904 is still registered, without a declaration, so the build's other errors are about what
is written and not about a receptor that went missing. The build fails on the error either way.

## Diagnostic Message

```text
Receptor '{Receptor}' has an invalid [LongRunning] declaration: {Problem}
```

## Example

```csharp{title="A declaration with no maximum (causes WHIZ904)" description="LongRunningExecution.Inline requires MaxDuration, so a declaration without it is a build error." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Receptors", "LongRunning", "WHIZ904"] testFile="ReceptorDiscoveryGeneratorLongRunningTests.cs" testMethod="Generator_AnInvalidDeclaration_IsReportedAtTheAttribute_WithItsProblemAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/ReceptorDiscoveryGeneratorLongRunningTests.cs" tests=["ReceptorDiscoveryGeneratorLongRunningTests.Generator_AnInvalidDeclaration_IsReportedAtTheAttribute_WithItsProblemAsync"]}
[LongRunning(LongRunningExecution.Inline)] // WHIZ904: LongRunningExecution.Inline requires MaxDuration
public class CatalogWorker : IReceptor<RebuildCatalog> {
  public ValueTask HandleAsync(RebuildCatalog message, CancellationToken ct = default) => ValueTask.CompletedTask;
}
```

## How to Fix

State a positive maximum as `TimeSpan` text: the longest the work can legitimately take, with room to spare. The
handler's token is canceled when it is reached, and the message is retried.

```csharp{title="A valid long-running declaration" description="A positive MaxDuration, written as TimeSpan text, satisfies WHIZ904." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Receptors", "LongRunning", "WHIZ904"] testFile="ReceptorDiscoveryGeneratorLongRunningTests.cs" testMethod="Generator_WithLongRunning_CarriesTheDeclaration_OnEveryReceptorShapeAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/ReceptorDiscoveryGeneratorLongRunningTests.cs" tests=["ReceptorDiscoveryGeneratorLongRunningTests.Generator_WithLongRunning_CarriesTheDeclaration_OnEveryReceptorShapeAsync"]}
[LongRunning(LongRunningExecution.Inline, MaxDuration = "02:00:00")]
public class CatalogWorker : IReceptor<RebuildCatalog> {
  public ValueTask HandleAsync(RebuildCatalog message, CancellationToken ct = default) => ValueTask.CompletedTask;
}
```

If the receptor does not need longer than the default renewal cap, remove the attribute.

## Related

- [Long-Running Receptors](../../fundamentals/receptors/long-running-receptors)
- [WHIZ900](whiz900), [WHIZ903](whiz903)

---
title: The .NET 11 Quick JIT Fault
pageType: guide
audience: [consumer]
version: 1.0.0
category: Advanced Topics
order: 10
description: >-
  On .NET 11.0.0 and 11.0.1 the JIT's quick first compile can lose a local variable across an await. Whizbang turns
  the quick compile off for a net11.0 application built with an affected SDK, and warns at startup (WHIZ713) when a
  process runs exposed. What the setting costs, how to opt out, and how the runtime decides which value applies.
tags: >-
  net11.0, runtime async, jit, tiered compilation, TieredCompilationQuickJit, DOTNET_TC_QuickJit, WHIZ713, startup
  warning, deployment, upstream-workarounds
codeReferences:
  - src/Whizbang.Core/buildTransitive/SoftwareExtravaganza.Whizbang.Core.targets
  - src/Whizbang.Core/Diagnostics/RuntimeAsyncJitFault.cs
  - src/Whizbang.Core/Diagnostics/JitRuntime.cs
  - src/Whizbang.Core/Observability/WhizbangStartupLog.cs
  - .github/upstream-workarounds.txt
testReferences:
  - tests/Whizbang.Core.Tests/Diagnostics/RuntimeAsyncJitFaultTests.cs
  - tests/Whizbang.Core.Component.Tests/Observability/WhizbangStartupLoggerTests.cs
  - .github/scripts/tests/QuickJitRuntimeGuard.Tests.ps1
  - .github/scripts/tests/Test-BuildTransitivePackageLayout.Tests.ps1
---

# The .NET 11 Quick JIT Fault

.NET 11.0.0 and 11.0.1 can lose the value of a local variable across an `await`. Whizbang protects the applications that
use it in two ways: a build setting that turns off the part of the JIT with the fault, and a warning at startup when a
process runs without that protection. An application on .NET 10 is not affected, and neither is a native AOT
application, which has no JIT.

## What goes wrong {#fault}

The JIT compiles a method twice: quickly on its first call, and again, optimized, when it turns out to be busy. On .NET
11.0.0 and 11.0.1 the quick compile can leave a local variable out of what a
[runtime-async](../performance/profiling.md#runtime-async) method saves when it suspends
([dotnet/runtime#137356](https://github.com/dotnet/runtime/issues/137356)). After the `await` the variable is null or
zero. Nothing throws at that point, and the method goes on with the wrong value.

Runtime async is opt-in for your code, but .NET's own shared frameworks use it, so the fault does not depend on how
Whizbang or your application was compiled. The framework's methods are normally precompiled (ReadyToRun) and skip the
quick compile. Two kinds of host send them through it:

- **a host that sets `DOTNET_ReadyToRun=0`**;
- **a host whose CPU is older than the precompiled code expects.** .NET 11 raised that target: on Linux and Windows x64
  it is `x86-64-v3`, which needs AVX2, BMI1, BMI2 and FMA, among others, and on Linux Arm64 it needs LSE. .NET still runs
  on an older CPU, but compiles the affected framework code at run time
  ([minimum hardware requirements](https://learn.microsoft.com/dotnet/core/compatibility/jit/11/minimum-hardware-requirements)).
  A virtual machine that hides those instructions from its guest counts as such a CPU.

The fix ([dotnet/runtime#138991](https://github.com/dotnet/runtime/pull/138991)) was merged into .NET 11's servicing
branch on December 10, 2026, after 11.0.1, and is expected in 11.0.2. **Running on a fixed runtime is the real cure**;
everything below is for the time until then.

## The build setting {#build-setting}

An application that targets `net11.0` and references a Whizbang package, directly or through another package, is built
with `TieredCompilationQuickJit` set to `false` when the .NET runtime its SDK bundles is older than 11.0.2. The SDK
writes it into the application's `runtimeconfig.json` as `System.Runtime.TieredCompilation.QuickJit`, and every method
compiled at run time is then compiled optimized on its first call. There is nothing to configure.

It is left alone when:

- **you set `TieredCompilationQuickJit` yourself**, to `true` or `false`: your value always wins;
- the application targets anything other than `net11.0`;
- the SDK bundles 11.0.2 or later, so the setting goes away by itself when you update the SDK and build again;
- the application sets `PublishAot`;
- you opt out.

Use the MSBuild property to choose a value. The same setting written in `runtimeconfig.template.json` does not count as
yours: the property wins over the template, so a value there needs the property too, or the opt-out.

In a reproduction on the 11.0.1 container image, three runs each, the default lost five values per run and
`System.Runtime.TieredCompilation.QuickJit: false` lost none.

### What it costs {#cost}

- **A slower start**, because each method the JIT compiles gets the full compile on its first call. How much depends on
  whether the host can use the framework's precompiled code.
- **No profile-guided optimization** of the methods compiled this way, because the quick compile is what collects the
  profile.

Measured on a small CPU-bound ASP.NET Core application, on the 11.0.1 container image with two Arm64 CPUs, average of
three runs:

| Host | First response, default | First response, quick compile off | CPU per request, default | CPU per request, quick compile off |
|---|---:|---:|---:|---:|
| Uses the precompiled framework code (the .NET default) | 0.44 s | 0.51 s | 302 μs | 307 μs |
| `DOTNET_ReadyToRun=0` | 1.09 s | 2.07 s | 271 μs | 328 μs (+21%) |

So the setting is cheap on a default host, and costs more where the precompiled code is off, which is also where the
framework's own code is exposed. A larger application compiles more methods at startup; measure your own.

Both costs end when the application is built with a fixed SDK.

### Opting out {#opt-out}

```xml{title="Leaving the quick JIT setting alone" description="Set in the project file or Directory.Build.props, this keeps Whizbang from turning the quick compile off." category="Configuration" difficulty="INTERMEDIATE" tags=["net11.0", "msbuild", "tiered compilation", "jit"] unverified="build configuration; covered by QuickJitRuntimeGuard.Tests.ps1 in the library"}
<PropertyGroup>
  <WhizbangDisableQuickJitOnAffectedRuntimes>false</WhizbangDisableQuickJitOnAffectedRuntimes>
</PropertyGroup>
```

Set it in the project file or in `Directory.Build.props`; `Directory.Build.targets` is read too late. Opting out changes
the build setting only. A process that then runs exposed still logs the warning below.

## The startup warning (WHIZ713) {#startup-warning}

The build knows only the runtime its own SDK bundles, and the process may run on another one, or with an environment
variable that turns the quick compile back on. The runtime reads its setting before any managed code runs, so Whizbang
cannot change it at startup. It logs one warning instead, in the `Whizbang.Startup` category, when all of these are true:

- the process runs on .NET 11.0.0 or 11.0.1, whatever framework the application targets;
- it has a JIT, that is, it is not a native AOT binary;
- the quick compile is on.

{verified: RuntimeAsyncJitFaultTests.EveryCombinationOfTheFourConditions_IsExposedOnlyWhenAllHoldAsync, WhizbangStartupLoggerTests.HostStart_OnAnAffectedRuntime_WarnsOnceNamingTheCauseAndTheFixAsync}

**What to do**, in order of preference:

1. Run on .NET 11.0.2 or later. For a container, that is the base image.
2. Build with this version of Whizbang and a current SDK, without the opt-out, or set
   `<TieredCompilationQuickJit>false</TieredCompilationQuickJit>` in the project file.
3. Set `DOTNET_TC_QuickJit=0` in the environment of the process. It needs no rebuild and wins over the project's value.

### Which value applies {#precedence}

The runtime takes the first of these that is set, and Whizbang's check reads them the same way:

1. the environment variable `DOTNET_TC_QuickJit`;
2. `COMPlus_TC_QuickJit`, the older prefix, read only when the first is missing or empty;
3. `System.Runtime.TieredCompilation.QuickJit` in `runtimeconfig.json`, which is on only when it is exactly `true`;
4. on, the default.

Tiered compilation itself, `DOTNET_TieredCompilation` or `System.Runtime.TieredCompilation`, follows the same order, and
turning it off turns the quick compile off too.

:::warning[Use 0, not false, in the environment]
The runtime reads these environment variables as hexadecimal numbers. `DOTNET_TC_QuickJit=false` is read as `fa`, which
is not zero, so it leaves the quick compile **on**. A value that is not a number at all, such as `off`, is ignored and
the next source applies.
:::

{verified: RuntimeAsyncJitFaultTests.AnEnvironmentValue_IsReadAsHexadecimal_AndWinsOverTheRuntimeConfigAsync, RuntimeAsyncJitFaultTests.TheComPlusPrefix_IsReadOnlyWhenTheDotnetOneIsNotSetAsync, RuntimeAsyncJitFaultTests.AnEnvironmentValueTheRuntimeCannotRead_LeavesTheRuntimeConfigInChargeAsync}

## When it goes away {#removal}

This is a workaround for a fault in .NET. It is listed with Whizbang's other
[upstream workarounds](native-aot.md#upstream-workarounds) and is removed once every .NET 11 runtime Whizbang supports
has the fix.

## Related

- [Runtime async on .NET 11](../performance/profiling.md#runtime-async)
- [Moving from .NET 10 to .NET 11](../../upgrading/dotnet-10-to-11.md)
- [Supported frameworks](../../getting-started/supported-frameworks.md)

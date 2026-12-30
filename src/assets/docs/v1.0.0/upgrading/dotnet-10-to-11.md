---
title: Moving from .NET 10 to .NET 11
pageType: guide
audience: [consumer]
version: 1.0.0
category: Upgrading
order: 2
verifiedAgainstCommit: 078dc17d1
verifiedDate: 2026-11-20
description: >-
  What changes for an application that runs Whizbang when it moves its target framework from net10.0
  to net11.0: which package build it gets, why to avoid the versions that used runtime async, dependencies, generators,
  wire and storage formats, and a staged move of a fleet. Every package has carried both builds since
  0.4457.0.
tags: >-
  upgrading, net11.0, net10.0, target framework, runtime async, migration, nuget, dependencies,
  rolling upgrade
codeReferences:
  - src/Directory.Build.props
  - Directory.Build.targets
  - Directory.Build.props
  - Directory.Packages.props
  - global.json
  - docs/RELEASING.md
testReferences:
  - .github/scripts/tests/TestSuiteFrameworkLegs.Tests.ps1
  - .github/scripts/tests/Install-DotnetSdk.Tests.ps1
lastMaintainedCommit: '078dc17d1'
---

# Moving from .NET 10 to .NET 11

Every Whizbang runtime package carries two builds, `lib/net10.0` and `lib/net11.0`, starting with
0.4457.0. Both are built from the same source and both run the full test suite before a release is
published, each framework in its own test job. An application can stay on .NET 10 or move to .NET 11
without waiting for Whizbang, and it does not change Whizbang versions to do so.

This page is for an application that changes its own `TargetFramework` from `net10.0` to `net11.0`.
An application that stays on .NET 10 has nothing to do.

## Before you start

- **Use 0.4457.0 or later.** Releases up to 0.2626.0 carry `lib/net10.0` only. A .NET 11 application
  can still reference them, and NuGet then uses the `net10.0` build, but neither those builds nor
  that combination were tested on .NET 11.
- **Avoid the versions that used runtime async.** From 0.4521.0 until
  [#3384](https://github.com/whizbang-lib/whizbang/issues/3384) the `net11.0` build was compiled with
  .NET 11's runtime async, and .NET 11.0.0 and 11.0.1 can lose a local variable across an `await` in such
  code: the variable is null or zero afterward and nothing throws
  ([dotnet/runtime#137356](https://github.com/dotnet/runtime/issues/137356)). Move to a release that
  carries #3384 first. If you must run an earlier one on .NET 11, set `DOTNET_TC_QuickJit=0` for the
  process, at the cost of a slower start. The fix in .NET is expected in 11.0.2.
- **Install the .NET 11 SDK** where the application builds. Building the application needs it;
  Whizbang itself has no further requirement.
- **Upgrade Whizbang and .NET in separate deployments** when you can. Each is easier to roll back on
  its own, and the [upgrade guide](upgrade-guide.md) lists what changes between Whizbang releases.

## What changes

| Area | On net10.0 | On net11.0 |
|---|---|---|
| The Whizbang build NuGet picks | `lib/net10.0` | `lib/net11.0` |
| EF Core and the Npgsql EF Core provider (the EF Core driver) | EF Core 10 and the provider 10 | EF Core 11 and the provider 11 ([EF Core version](../data/efcore-integration.md#efcore-version)) |
| Dependency floors | `Microsoft.Extensions.*` and EF Core 10.0.16, `Npgsql` 10.0.1, `Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.0 | `Microsoft.Extensions.*` 11.0.1, EF Core 11.0.1, `Npgsql` 11.0.0, `Npgsql.EntityFrameworkCore.PostgreSQL` 11.0.0 |

Whizbang's async methods run on compiler-generated state machines on both. From 0.4521.0 until
[#3384](https://github.com/whizbang-lib/whizbang/issues/3384) the `net11.0` build used
[runtime async](../operations/performance/profiling.md#runtime-async) instead; see
[before you start](#before-you-start).

Each framework's build carries its own dependency floors, so moving to `net11.0` moves the
application to EF Core 11 and the matching Npgsql packages. An application that references any of
them directly must reference a version of the same major as its target framework. A dependency
version in a package is a minimum, so an application that references a newer patch gets the newer
one, as NuGet always resolves it.

Change the target framework, restore, build and run the application's tests:

```xml{title="Moving an application to net11.0" description="The application's own project file. NuGet then selects the net11.0 build of every Whizbang package." category="Configuration" difficulty="BEGINNER" tags=["upgrading", "net11.0", "target framework", "csproj"] unverified="project configuration; NuGet's framework selection"}
<PropertyGroup>
  <TargetFramework>net11.0</TargetFramework>
</PropertyGroup>
```

## What does not change

- **The API.** Both builds are compiled from the same source, so every public type and member is the
  same on both. The EF Core driver compiles a small internal part once per EF Core line, where EF
  Core 11 changed an API it uses; nothing public differs.
- **Wire and storage formats.** Messages, envelopes, stored events and perspective rows are
  serialized by the same code on both builds. No migration runs because a service changed its target
  framework.
- **Exception stack traces, logs and traces.** An exception's stack trace looks the same as before,
  and caller information on message hops is captured at compile time, not by walking the stack.
- **How async methods run, and live stack traces.** Both builds use compiler-generated state machines, so
  a profiler or a debugger shows the same `MoveNext` frames on both.
- **The schema on the EF Core driver.** Both EF Core lines run against the same schema, and Whizbang's
  EF Core suites run on both frameworks, so services on either line can share a database. A few
  things a service can observe do differ, some generated SQL and two exception types; [what differs
  between the lines](../data/efcore-integration.md#efcore-version) lists them.
- **Source generators and analyzers.** They are the same `netstandard2.0` assemblies for both
  frameworks, built against the .NET 10 SDK's compiler (Roslyn 5.0), so they run under either SDK.
- **Configuration.** No setting is read differently on .NET 11.

## Your own code and runtime async

Your projects are compiled with your own settings, whatever Whizbang's are, and runtime-async and
state-machine methods await each other freely. Runtime async is off unless you turn it on. Leave it off
for code that can run on .NET 11.0.0 or 11.0.1: the runtime fault described above can happen in any
method compiled with it, yours included. [Your own
code](../operations/performance/profiling.md#runtime-async-your-code) says when it is safe and how to turn
it on for a project.

## A fleet that moves one service at a time

Services on .NET 10 and services on .NET 11 can share a database and a broker while a fleet moves,
because the formats do not depend on the framework. Keep every service on the same Whizbang release
during that move, so the only difference between them is the framework. A Whizbang upgrade during
a mixed deployment follows the [rolling upgrade](../operations/startup/rolling-upgrades.md) rules as
it always does.

## Rolling back

Changing the target framework back to `net10.0` is a build change only. When the Whizbang release
stayed the same, nothing was migrated by the move, so a rolled-back service starts against the same
schema it left.

## Related

- [The .NET 11 quick JIT fault](../operations/deployment/dotnet-11-quick-jit.md): why an application built with an early .NET 11 SDK starts a little slower, and what WHIZ713 means
- [Runtime async on .NET 11](../operations/performance/profiling.md#runtime-async)
- [Upgrade guide](upgrade-guide.md): behavior changes between Whizbang releases
- [Installation](../getting-started/installation.md)
- [Supported frameworks](../getting-started/supported-frameworks.md): the support policy and how a target framework is added or dropped
- [Rolling upgrades](../operations/startup/rolling-upgrades.md)

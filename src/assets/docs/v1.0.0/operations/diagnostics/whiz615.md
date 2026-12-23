---
title: 'WHIZ615: Testcontainers Resource Built Outside ReaperFreeContainers'
pageType: troubleshooting
version: 1.0.0
description: >-
  A repository check: test code in the Whizbang repository builds a
  Testcontainers container or network itself, with Testcontainers' defaults,
  instead of starting it through ReaperFreeContainers
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - repository-check
  - testing
  - testcontainers
  - analyzer
codeReferences:
  - src/Whizbang.TestAnalyzers/ReaperFreeContainerAnalyzer.cs
  - src/Whizbang.Testing/Containers/ReaperFreeContainers.cs
testReferences:
  - tests/Whizbang.TestAnalyzers.Tests/ReaperFreeContainerAnalyzerTests.cs
  - tests/Whizbang.Testing.Integration.Tests/Containers/ReaperFreeContainersTests.cs
---

# WHIZ615: Testcontainers Resource Built Outside ReaperFreeContainers

**Severity**: Error
**Raised by**: `Whizbang.TestAnalyzers` (Roslyn analyzer)

This is a check on the Whizbang repository's own code and tests. It runs only in this repository's test and sample projects and never ships in a package, so an application that uses Whizbang never sees it. See [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md) for the whole block.

## What it means

Test code calls `Build()` on a Testcontainers builder: `ContainerBuilder`, a module builder such as `AzuriteBuilder`, or `NetworkBuilder`. Any type that implements Testcontainers' `IAbstractBuilder` counts, through a variable or the interface as well.

```csharp{title="The fixture WHIZ615 reports" description="An Azurite container built and started directly." category="Diagnostics" difficulty="INTERMEDIATE" tags=["whiz615", "repository-check", "testcontainers", "analyzer"] tests=["ReaperFreeContainerAnalyzerTests.AModuleBuilderBuiltDirectly_IsReportedAsync"]}
var azurite = new AzuriteBuilder(image).Build();
await azurite.StartAsync();
```

The report sits on the `Build()` call and names the builder.

## Why it matters

A resource built with Testcontainers' defaults wants the resource reaper, which Testcontainers starts once per test process under a name fixed for the process. On a loaded Docker host a reaper whose start fails stays created under that name, and every later container of the process that wants a reaper fails at once with a name conflict, so one slow start fails a whole suite. A fixture that keeps a container whose start failed then fails every later test on "Could not find resource".

## The fix

Hand the builder to `ReaperFreeContainers` unbuilt, with a readiness round trip:

```csharp{title="Starting a container through ReaperFreeContainers" description="No reaper, removed when its start fails, ready once the blob service answers." category="Diagnostics" difficulty="INTERMEDIATE" tags=["whiz615", "testcontainers"] tests=["ReaperFreeContainerAnalyzerTests.ABuilderHandedToTheHelperUnbuilt_IsNotReportedAsync"]}
await using var azurite = await ReaperFreeContainers.StartAsync(
  new AzuriteBuilder(image),
  "Azurite",
  static (started, ready) => new BlobServiceClient(started.GetConnectionString()).GetPropertiesAsync(ready),
  cancellationToken);
```

The helper starts it with no reaper, lets Docker requests run as long as the start's deadline, removes everything a failed start left behind, and returns it only once the readiness check has answered. A container shared by a whole run goes in a `SharedTestResource<T>`, which starts it once, surfaces a failed start once with its cause, and disposes it when the process exits. A network comes from `ReaperFreeContainers.CreateNetworkAsync` and is deleted when disposed.

The policy and its reasons are in the repository's `ai-docs/test-containers.md`.

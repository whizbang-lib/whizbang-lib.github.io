---
title: 'WHIZ616: Test That Waits On a Container Start Has No ContainerStartTimeout'
pageType: troubleshooting
version: 1.0.0
description: >-
  A repository check: a test in the Whizbang repository can wait on a container
  start in its own body, under a timeout that may pass before the start does
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - repository-check
  - testing
  - testcontainers
  - analyzer
codeReferences:
  - src/Whizbang.TestAnalyzers/ContainerStartTimeoutAnalyzer.cs
  - src/Whizbang.Testing/Containers/ReaperFreeContainers.cs
  - src/Whizbang.Testing/Containers/ContainerStartTimeoutAttribute.cs
  - src/Whizbang.Testing/Containers/WaitsOnContainerStartAttribute.cs
testReferences:
  - tests/Whizbang.TestAnalyzers.Tests/ContainerStartTimeoutAnalyzerTests.cs
---

# WHIZ616: Test That Waits On a Container Start Has No ContainerStartTimeout

**Severity**: Error
**Raised by**: `Whizbang.TestAnalyzers` (Roslyn analyzer)

This is a check on the Whizbang repository's own code and tests. It runs only in this repository's test and sample projects and never ships in a package, so an application that uses Whizbang never sees it. See [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md) for the whole block.

## What it means

A test's body can reach a container start, directly or through the project's own helpers, and the closest `[Timeout]` to the test (on the method, its class or the assembly) is not `[ContainerStartTimeout]`. The report sits on the test and names the start it reaches.

A start is any method marked `[WaitsOnContainerStart]`, such as `ReaperFreeContainers.StartAsync` or `ServiceBusEmulatorHost.StartAsync`. A `SharedTestResource<T>` is followed through the start function it is given. Hooks, test class constructors and data sources are not followed, because the test framework runs them outside the test's timeout.

## Why it matters

A container start may take fifteen minutes, its image pull included, and fails by itself naming what it waited for. A test with no timeout of its own has five. A shared resource starts on first use, so any test that uses it may be the one that waits; under load that test failed only as "timed out", while the start carried on for the tests after it.

## The fix

Give the test the start's deadline plus its own work, in milliseconds:

```csharp{title="A test that waits on a shared start" description="The timeout is the start's deadline plus one minute for the test itself." category="Diagnostics" difficulty="INTERMEDIATE" tags=["whiz616", "repository-check", "testcontainers", "analyzer"] tests=["ContainerStartTimeoutAnalyzerTests.ATestUnderContainerStartTimeout_OnItsMethodClassBaseClassOrAssembly_IsNotReportedAsync"]}
[Test]
[ContainerStartTimeout(60_000)]
public async Task Upload_StoresTheBodyAsync() {
  var connectionString = await AzuriteFixture.EnsureStartedAsync();
  // ...
}
```

On a class, the attribute covers every test in it, and it goes there when the tests are inherited from a contract test class (`[InheritsTests]`) and an override of theirs waits. A helper that waits on a start in a way of its own, or that lives in an assembly other than the test project, carries `[WaitsOnContainerStart]`.

The policy and its reasons are in the repository's `ai-docs/test-containers.md`.

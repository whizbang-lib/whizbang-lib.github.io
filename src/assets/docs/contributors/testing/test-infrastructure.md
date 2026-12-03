---
title: Container Test Infrastructure
pageType: reference
audience: [contributor]
status: current
order: 2
description: The helpers in Whizbang.Testing that integration fixtures use to drive Docker - a process runner that cannot deadlock on a full pipe, and a setup report that makes a fixture failing before any test runs readable from CI.
tags: contributing, testing, docker, containers, ci, diagnostics
codeReferences:
  - src/Whizbang.Testing/Containers/ProcessRunner.cs
  - src/Whizbang.Testing/Containers/ContainerSetupReport.cs
testReferences:
  - tests/Whizbang.Core.Integration.Tests/Testing/ProcessRunnerTests.cs
  - tests/Whizbang.Testing.Tests/Containers/ContainerSetupReportTests.cs
---

# Container Test Infrastructure

Integration fixtures that start containers themselves (the Azure Service Bus emulator and its SQL sidecar, through
`docker compose`) use two helpers from `Whizbang.Testing.Containers`.

## Process runner {#process-runner}

`ProcessRunner.RunAsync(fileName, arguments, cancellationToken)` runs a child process to completion and returns its exit
code and both output streams. It reads both streams while the process runs: a child whose redirected output is not read
blocks once it has written a pipe buffer's worth (64 KB on Linux), so a caller that waits for exit before reading waits
forever. `docker logs` of a starting emulator passes that size. A canceled wait kills the whole process tree.

## Container setup report {#container-setup-report}

A fixture whose setup fails before any test runs ends the test session with no test output: the test platform reports
"test session failure" with 0 tests and keeps the fixture's console output to itself. Without more, the cause cannot be
read from CI, and the fixture's own cleanup removes the containers whose logs would explain it.

`ContainerSetupReport` closes that gap:

1. The fixture calls `Step("...")` as it goes. Each step becomes `CurrentStep` (which a setup deadline names when it
   fires), is stamped with the time, and is echoed to the console for local runs.
2. When setup throws, the fixture captures each container's `docker logs` **before** its cleanup, then calls
   `WriteAsync(directory, fileName, failure, logs)`. The report holds the step it stopped on, every step before it, the
   exception, and each log (a container with no output says so).
3. The fixture writes it to `TestResults/<name>-setup-<port>.log` beside the test assembly. The Service Bus workflow
   prints every `*-setup-*.log` under `TestResults` into the job log when the job fails, raises an error annotation
   with its first line, and uploads it with the TRX files.

The capture runs on its own short deadline, because the setup's token may be the deadline that just failed it. A
report that cannot be written is logged as such and never replaces the setup's own exception.

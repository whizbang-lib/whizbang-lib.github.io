---
title: Container Test Infrastructure
pageType: reference
audience: [contributor]
status: current
order: 2
description: The helpers in Whizbang.Testing that integration fixtures use - a process runner that cannot deadlock on a full pipe, a setup report that makes a fixture failing before any test runs readable from CI, waits that end before their test's timeout, and the Service Bus suite's failure diagnostics.
tags: contributing, testing, docker, containers, ci, diagnostics
codeReferences:
  - src/Whizbang.Testing/Containers/ProcessRunner.cs
  - src/Whizbang.Testing/Containers/ContainerSetupReport.cs
  - src/Whizbang.Testing/Containers/ServiceBusEmulatorHost.cs
  - src/Whizbang.Testing/Containers/HostSlot.cs
  - scripts/lib/TestFixtureImages.psm1
  - src/Whizbang.Testing/TestTimeouts.cs
  - samples/ECommerce/tests/ECommerce.AzureServiceBus.Integration.Tests/FailureDiagnostics.cs
testReferences:
  - tests/Whizbang.Core.Integration.Tests/Testing/ProcessRunnerTests.cs
  - tests/Whizbang.Testing.Tests/Containers/ContainerSetupReportTests.cs
  - tests/Whizbang.Testing.Integration.Tests/Containers/ServiceBusEmulatorHostTests.cs
  - tests/Whizbang.Testing.Integration.Tests/Containers/HostSlotTests.cs
  - tests/Whizbang.Testing.Tests/TestTimeoutsTests.cs
  - samples/ECommerce/tests/ECommerce.AzureServiceBus.Integration.Tests/Infrastructure/EmulatorConfigurationTests.cs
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
3. The fixture writes it to `TestResults/<fixture>-setup-<name>.log` (such as
   `servicebus-emulator-setup-transport-0.log`) beside the test assembly. The Service Bus workflow
   prints every `*-setup-*.log` under `TestResults` into the job log when the job fails, raises an error annotation
   with its first line, and uploads it with the TRX files.

The capture runs on its own short deadline, because the setup's token may be the deadline that just failed it. A
report that cannot be written is logged as such and never replaces the setup's own exception.

## Service Bus emulator host {#service-bus-emulator-host}

`ServiceBusEmulatorHost` starts the Azure Service Bus emulator and its SQL Server for one test run at a time. A run holds one of sixteen slots per suite for as long as it uses the emulator, and the containers, compose project and network are named after the suite and the slot (`whizbang-test-servicebus-transport-0`), so two runs on one machine never share an emulator or remove each other's.

The hold is a listening loopback port (21700 to 21715 for the e-commerce sample, 21720 to 21735 for the transport tests). The operating system releases it when the process ends, so a killed run holds nothing.

A run takes the lowest free slot. The emulator in slot 0 stays running after its run, once a message has gone through it, and the next run reuses it when the configuration and the SQL Server image are the same. An emulator in any other slot existed only because runs overlapped, and is removed when its run ends. A killed run leaves its emulator running; the next run to take that slot reuses or replaces it. An emulator can also be up and no longer work, so a suite can pass `StartAsync` a health check: it is asked before an emulator is reused, and one that fails it is replaced. The transport tests ask for a topic that does not exist and expect a prompt "not found". Docker picks the emulator's host port, so read `ConnectionString` after `StartAsync`.

{verified: ServiceBusEmulatorHostTests.TwoRunsAtOnce_EachHaveAnEmulatorOfTheirOwn_AndTheOneThatEndsLeavesTheOtherAloneAsync, ServiceBusEmulatorHostTests.ARunThatFollowsAnother_ReusesItsEmulator_AlsoFromAnotherCheckoutAsync, ServiceBusEmulatorHostTests.ARunThatFollowsOneWithAnotherConfiguration_ReplacesItsEmulatorAsync, ServiceBusEmulatorHostTests.AnEmulatorToReuse_IsAskedWhetherItWorks_AndReplacedWhenItDoesNotAsync, ServiceBusEmulatorHostTests.AnEmulatorItsRunNeverSaidWorks_IsRemovedAsync, HostSlotTests.TwoRunsAtOnce_HoldDifferentSlotsAsync, HostSlotTests.ARunThatFollowsAnother_TakesTheSameSlot_WhileALaterOneIsStillHeldAsync}

An emulator that has run longer than `MaxReuseAge` (12 hours by default) is replaced instead of reused, because one kept for
long can reach a state where it refuses every request as throttled. When that happens in the middle of a run,
`ServiceBusThrottleGuard` makes the next test, and each one after it, fail at once and name the cause, and the emulator is
removed when the run ends. What makes the emulator start refusing is not known.

## A virtual host per RabbitMQ fixture {#rabbitmq-virtual-hosts}

{verified: RabbitMqTestVirtualHostIntegrationTests.Dispose_DeletesTheHostWithEverythingInItAsync, RabbitMqTestVirtualHostTests.RemoveAbandoned_DeletesOnlyOldIdleHostsOfItsOwnAsync, RabbitMqTestVirtualHostTests.Dispose_ABrokerThatDoesNotAnswerInTime_IsLoggedNotThrownAsync}

The shared test broker outlives a run, so a fixture does not use its default virtual host. It creates one of its own with
`SharedRabbitMqContainer.CreateVirtualHostAsync("orders")` and connects with that host's `ConnectionString`. Disposing it deletes
the virtual host with every queue and exchange in it, so suites never read each other's messages.

- **After a killed run:** the first virtual host a process creates removes the leftovers of earlier runs. It takes only hosts
  this feature named, older than `StaleAfter` (6 hours by default), with no connection open.
- **Opting out:** a suite that needs the default virtual host sets `UseDefaultVirtualHost`.
- **A broker of your own:** call `RabbitMqTestVirtualHost.CreateAsync`.

## Fixture images {#fixture-images}

`Run-Tests.ps1` pulls the images the selected projects' fixtures start before any test runs, so no test's timeout has to cover a download. A pull that fails is a warning: the start that needs the image pulls it again. A run that includes no integration tests pulls nothing. `scripts/lib/TestFixtureImages.psm1` reads the list from the source: write an image as a constant of an `*Images` class in `src/Whizbang.Testing/Containers`, or as a digest-pinned constant in the project.

## Waits end before their test's timeout {#bounded-waits}

CI runners are slower than a local machine, so `TestTimeouts.Scale` multiplies a wait by
`WHIZBANG_TEST_TIMEOUT_MULTIPLIER` (5 in CI). Multiplied, a wait could outlast the test's own `[Timeout]`. The test then
failed with the test platform's timeout, whose message names nothing, and the wait never got to say what it was still
waiting for.

Inside a test body, `Scale` now also bounds the wait by that test's timeout. The wait ends while a reserve is still left:
a tenth of the timeout, and at least 5 seconds. A wait that is never satisfied therefore throws its own exception, naming
what it waited for, and the test reports it. A wait in a hook, or with no running test, is scaled only. Every fixture
wait goes through `Scale`, so no test carries a number of its own.

The e-commerce suites' counted perspective wait names the streams, how many of their events were applied ("N of M"),
and what each perspective applied.

## The last tests of a long run {#the-last-tests-of-a-long-run}

A class that passes alone but times out on ordinary statements in a full run, or ends the test process with exit code
137, and is always the class that runs last, is usually paying for what the earlier tests left in memory. Look for what
the process still holds rather than raising the timeout. Pattern 13 of `ai-docs/flaky-tests.md` in the library repository,
"The Last Tests of a Long Run Pay for What the First Ones Left in Memory", shows how to find the holder: a live heap
reading taken twice during the run, then `gcroot` on a type whose count tracks the finished tests.

## Service Bus failure diagnostics {#servicebus-failure-diagnostics}

The test report keeps only the last megabyte of a test's output, and a broker error storm can fill that on its own. So a
failed, timed-out or canceled Service Bus sample test writes `TestResults/<test>-diagnostics-<time>.log` beside its
module, with:

- the hosts' last 20,000 log lines, kept in memory;
- any Service Bus entity a host was told is missing;
- a dump of the coordination tables in both schemas.

The Service Bus workflow uploads these files as an artifact when the job fails or is canceled, and keeps them for 7 days.

The emulator's `Config-Named.json` must declare every subscription the hosts open, including the control topics
(`whizbang.operating-mode`, `whizbang.addressed-delivery`). `EmulatorConfigurationTests` fails when one is missing. The
fixture's topics check also fails when any host was told an entity is missing. In both Service Bus
suites the emulator container is labeled with a hash of its config (`whizbang.config-sha256`) and recreated when the
config changes.

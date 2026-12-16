---
title: 'WHIZ502: Transport Consumer Worker Hosted Outside AddTransportConsumer'
pageType: troubleshooting
verifiedAgainstCommit: d645121ef
verifiedDate: 2026-12-16
description: >-
  Error reported when a registration hosts TransportConsumerWorker by hand instead of through
  AddTransportConsumer, which skips the services the worker depends on.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - transport-consumer
  - dependency-injection
  - analyzer
  - messaging
codeReferences:
  - src/Whizbang.Generators/Analyzers/TransportConsumerHostingAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Core/Workers/TransportConsumerBuilderExtensions.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/TransportConsumerHostingAnalyzerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerExplicitDestinationsTests.cs
lastMaintainedCommit: 'd645121ef'
---

# WHIZ502: Transport Consumer Worker Hosted Outside AddTransportConsumer

**Severity**: Error
**Category**: Dependency Injection

## Description

`AddTransportConsumer` is the one registration that brings everything `TransportConsumerWorker` depends on: its
resilience options, the cascader and receptor invoker, the processing and batch options bound from configuration, the
inbox channel, broker filtering and its health check, the subscription health check, and the worker's place in startup
readiness. A host that registers the worker itself skips all of that. It fails container validation on the first
dependency it lacks, or, once it has registered just enough by hand to get past validation, it runs without health
checks, readiness or broker filtering.

WHIZ502 reports every registration that names the worker, so the mistake is a build error rather than a startup failure
or a quietly degraded consumer.

## Diagnostic Message

```
'TransportConsumerWorker' is registered by '{Registration}', which skips what it depends on (its resilience and processing options, receptor invoker, inbox channel, broker filtering, health checks and readiness). Call AddTransportConsumer() to consume the destinations routing derives, or AddTransportConsumer([destinations]) to consume the ones this host names.
```

## What Triggers It

Any registration that names `TransportConsumerWorker` by type argument, by a `new` in a factory, or by `typeof`:

```csharp{
title: "Registrations WHIZ502 reports"
description: "Hosting TransportConsumerWorker by type argument, by a factory that builds it, or by a ServiceDescriptor is reported at the innermost registration call."
framework: "NET10"
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["whiz502", "analyzer", "transport-consumer", "dependency-injection"]
tests: ["TransportConsumerHostingAnalyzerTests.AddWhizbangWorker_OfTheConsumer_IsReportedAsync", "TransportConsumerHostingAnalyzerTests.AddWhizbangWorker_WithAFactoryThatBuildsTheConsumer_IsReportedOnceAsync", "TransportConsumerHostingAnalyzerTests.AddHostedService_OfTheConsumer_IsReportedAsync", "TransportConsumerHostingAnalyzerTests.AddSingleton_OfIHostedService_BuildingTheConsumer_IsReportedAsync", "TransportConsumerHostingAnalyzerTests.ServiceDescriptor_NamingTheConsumer_IsReportedOnceAsync"]
}
// A hand-hosted consumer: AddSingleton(new TransportConsumerOptions { ... }) plus any of these

services.AddWhizbangWorker<TransportConsumerWorker>();                     // WHIZ502
services.AddHostedService<TransportConsumerWorker>();                      // WHIZ502
services.AddWhizbangWorker(StartupStage.AcceptingCommands,
    sp => new TransportConsumerWorker(/* ... */));                          // WHIZ502, once
services.AddSingleton<IHostedService>(sp => new TransportConsumerWorker(/* ... */)); // WHIZ502
services.Add(ServiceDescriptor.Singleton<IHostedService, TransportConsumerWorker>()); // WHIZ502, once
```

A registration that wraps another (`services.Add(ServiceDescriptor.Singleton<...>())`) is one finding, reported at the
innermost call that names the worker. A factory passed as a method group whose return type is the worker is reported too
{verified: TransportConsumerHostingAnalyzerTests.AddWhizbangWorker_WithAFactoryMethodGroupReturningTheConsumer_IsReportedAsync}.

## Why It Is an Error

No correct host needs the other path. Before `AddTransportConsumer(destinations)` existed, a host that named its own
topics and subscriptions had to host the worker by hand; that form now covers it, so every hand registration is a
mistake. A warning would let it ship.

## How to Fix It

Replace the hand-hosted worker, and the hand registrations of its dependencies, with `AddTransportConsumer`.

To consume the destinations routing derives (the usual case):

```csharp{
title: "Clearing WHIZ502 with routing-derived destinations"
description: "AddTransportConsumer() after WithRouting derives the inbox and event subscriptions and hosts the worker with everything it needs."
framework: "NET10"
category: "Diagnostics"
difficulty: "BEGINNER"
tags: ["whiz502", "transport-consumer", "routing", "fix"]
tests: ["TransportConsumerBuilderExtensionsTests.AddTransportConsumer_AutoPopulatesInboxDestination_FromOwnDomainsAsync"]
}
services.AddWhizbang()
    .WithRouting(routing => {
        routing
            .OwnDomains("myapp.orders.commands")
            .SubscribeTo("myapp.payments.events");
    })
    .WithEFCore<OrderDbContext>()
    .WithDriver.Postgres
    .AddTransportConsumer();
```

To consume exactly the destinations this host names, with nothing derived from routing:

```csharp{
title: "Clearing WHIZ502 with named destinations"
description: "AddTransportConsumer(destinations) subscribes to exactly the named destinations and wires everything the routed form does."
framework: "NET10"
category: "Diagnostics"
difficulty: "BEGINNER"
tags: ["whiz502", "transport-consumer", "explicit-destinations", "fix"]
tests: ["TransportConsumerExplicitDestinationsTests.ExplicitDestinations_WiresEverythingTheWorkerNeeds_UnderContainerValidationAsync", "TransportConsumerExplicitDestinationsTests.ExplicitDestinations_WithoutRouting_ResolvesAsync"]
}
services.AddWhizbang()
    .AddTransportConsumer([
        new TransportDestination("orders", "sub-reporting-orders"),
        new TransportDestination("payments", "sub-reporting-payments"),
    ]);
```

See [Explicit destinations](../../messaging/transports/transport-consumer#explicit-destinations) for what that form
registers and how it differs from the routed one.

## What It Does Not Report

- **Constructing the worker outside a registration**, as a test that drives it directly does: that hosts nothing
  {verified: TransportConsumerHostingAnalyzerTests.ConstructingTheConsumerOutsideARegistration_IsNotReportedAsync}.
- **A factory that calls a method returning the worker** as `IHostedService` (`AddSingleton<IHostedService>(sp =>
  Build(sp))`): the registration does not name the worker, so the analyzer cannot see it
  {verified: TransportConsumerHostingAnalyzerTests.AddSingleton_OfIHostedService_BuildingTheConsumer_IsReportedAsync}.
- **Whizbang's own assembly**, whose `AddTransportConsumer` is the registration
  {verified: TransportConsumerHostingAnalyzerTests.TheAssemblyThatDefinesTheWorker_IsNotAnalyzedAsync}.

## Suppressing

A test fixture that deliberately substitutes the worker's collaborators can suppress it around that one registration:

```csharp{
title: "Suppressing WHIZ502 in a test fixture"
description: "A pragma around one registration suppresses WHIZ502 for a fixture that substitutes the worker's collaborators."
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["whiz502", "suppression", "pragma", "testing"]
tests: ["TransportConsumerHostingAnalyzerTests.APragmaSuppressesIt_ForAFixtureThatSubstitutesTheWorkersCollaboratorsAsync"]
}
#pragma warning disable WHIZ502 // the fixture registers substitutes for every collaborator
services.AddHostedService<TransportConsumerWorker>();
#pragma warning restore WHIZ502
```

Never suppress it in a production host.

## Related

- [Transport Consumer](../../messaging/transports/transport-consumer)
- [WHIZ500: Hand-constructed service omits a dependency](whiz500)
- [Extending the container](../dependency-injection/extending)

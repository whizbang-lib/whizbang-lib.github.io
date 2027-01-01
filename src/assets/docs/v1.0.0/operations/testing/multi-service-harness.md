---
title: Multi-Service Harness
pageType: guide
version: 1.0.0
category: Testing
order: 7
description: >-
  Run multiple independent Whizbang service containers joined by a real JSON
  wire transport in-process with MultiServiceHarness and InMemoryWireTransport.
tags: 'testing, multi-service, integration, wire, serialization, fault-injection'
codeReferences:
  - src/Whizbang.Testing/MultiService/MultiServiceHarness.cs
  - src/Whizbang.Testing/MultiService/InMemoryWireTransport.cs
  - src/Whizbang.Testing/MultiService/CapturingWorkCoordinator.cs
  - src/Whizbang.Testing/MultiService/WireFaultInjector.cs
testReferences:
  - tests/Whizbang.Testing.Component.Tests/MultiService/MultiServiceHarnessTests.cs
  - tests/Whizbang.Core.Component.Tests/MultiService/MultiServiceHarnessIdentityTests.cs
---

# Multi-Service Harness

Single-service tests cannot catch bugs that only occur when a message leaves its producer process (wire envelope resolution, catalog-union coverage, echo suppression, or consumer-specific delivery drops). `MultiServiceHarness` builds N isolated service containers through the public `AddWhizbang` registration path and connects them over `InMemoryWireTransport` using real JSON serialization.

## Key Capabilities

- **Isolated per-service containers**: Snapshots and restores process-global `ServiceRegistrationCallbacks` around each service build so services remain isolated from one another and from the test process.
- **Real JSON wire boundary**: `PublishAsync` serializes envelopes to JSON bytes at the boundary using `JsonContextRegistry`, catching missing AOT/JSON context registrations immediately {verified: MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync}.
- **Per-consumer fault injection**: Call `SuppressDeliveries(serviceName)` to drop inbound deliveries to one service while other services still receive them {verified: MultiServiceHarnessTests.SuppressDeliveries_DropsTheNamedServicesDeliveries_ButNotItsPublishesAsync}.

```csharp{title="Inject per-service delivery faults in MultiServiceHarness" description="Drops deliveries to a single service on the shared wire without affecting its own outbound publishes or peer services." framework="NET10" category="Testing" difficulty="ADVANCED" tags=["testing", "multi-service", "fault-injection"] tests=["MultiServiceHarnessTests.SuppressDeliveries_DropsTheNamedServicesDeliveries_ButNotItsPublishesAsync", "MultiServiceHarnessTests.StartAsync_WithNoServices_RefusesToBuildAnEmptyHarnessAsync"]}
using Whizbang.Testing.MultiService;

await using var harness = await MultiServiceHarness.Create()
  .AddService("orders", service => service.Configure(services => { /* register the orders receptors */ }))
  .AddService("inventory", service => service.Configure(services => { /* register the inventory receptors */ }))
  .StartAsync();

using (harness.SuppressDeliveries("inventory")) {
  // Reaches orders and is dropped for inventory
  await harness.PublishAsync(new OrderCreated(orderId));
}
```

## See Also

- [Chaos Injection](./chaos-injection.md)
- [Testing SQL Against Read Models](./read-model-sql.md)
- [Query Plans](./query-plans.md)

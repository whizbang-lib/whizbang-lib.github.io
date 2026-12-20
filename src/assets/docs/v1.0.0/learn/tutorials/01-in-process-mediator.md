---
title: "Tutorial 1: The In-Process Mediator"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 1
description: >-
  Start using Whizbang inside a single process with no database outbox or message broker.
  Decouple controllers and services using IDispatcher and IReceptor.
tags: 'tutorial, mediator, in-process, dispatcher, receptors, monolith, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 1
totalSteps: 8
nextTutorial: learn/tutorials/02-validation-and-pipeline
nextTitle: "Tutorial 2: Validation & Receptor Pipelines"
codeReferences:
  - src/Whizbang.Core/IDispatcher.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/IReceptor.cs
  - samples/GettingStarted/Tutorial01.InProcessMediator/Storefront.Api/Program.cs
  - samples/GettingStarted/Tutorial01.InProcessMediator/Storefront.Api/Contracts/DiscountMessages.cs
  - samples/GettingStarted/Tutorial01.InProcessMediator/Storefront.Api/Discounts/ApplyDiscountReceptor.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
  - samples/GettingStarted/Tutorial01.InProcessMediator/Storefront.Api.Tests/DiscountTests.cs
---

# Tutorial 1: The In-Process Mediator

<wb-video id="planned:tutorial-01" track="Getting Started" duration="~8 min" title="Clean Handlers Without Microservices: The Mediator Pattern in .NET"></wb-video>

You do not need microservices, Docker containers, PostgreSQL, or a message broker to start using Whizbang. Every multi-service system begins cleanly inside **one process** with well-separated requests and handlers.

In this first tutorial, you will decouple an e-commerce storefront promo endpoint (`Storefront.Api`) from discount business logic using the **Mediator pattern** via `IDispatcher` and `IReceptor<TMessage, TResult>`.

> [!NOTE]
> You can run the complete working E-Commerce sample solution (`Storefront.Api` + TUnit suite `Storefront.Api.Tests`) from `samples/GettingStarted/Tutorial01.InProcessMediator/` in the Whizbang repository. Roadmap item `whizbang-lib/whizbang#3232` also tracks an even slimmer `AddWhizbangMediator()` preset. Today's DI setup already runs in memory with just `AddReceptors()` and `AddWhizbangDispatcher()`.

## How the Request Flows

<wb-animated-diagram preset="mediator-in-process"></wb-animated-diagram>

```mermaid{caption="In-process Mediator path: caller invokes IDispatcher.LocalInvokeAsync, which dispatches directly to the source-generated ApplyDiscountReceptor without serialization or transport hops." tests=["GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync"]}
flowchart LR
    Endpoint["Controller / Service"] --> Dispatcher["IDispatcher.LocalInvokeAsync"]
    Dispatcher --> Receptor["ApplyDiscountReceptor"]
    Receptor --> Receipt["DiscountApplied"]
```

## Step 1: Define the Message and Response

Model the request (`ApplyDiscount`) and its response (`DiscountApplied`) as immutable C# records. No marker interface is required just to invoke an in-process receptor.

```csharp{title="Define request and response records" description="Plain immutable C# records represent the incoming promo discount request and returned result." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["mediator", "commands", "records"] tests=["GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync"]}
public sealed record ApplyDiscount(Guid CartId, decimal Subtotal, string PromoCode);

public sealed record DiscountApplied(
  Guid CartId,
  decimal Subtotal,
  decimal Discount,
  decimal Total);
```

## Step 2: Implement a Single-Responsibility Receptor

Create one class implementing `IReceptor<ApplyDiscount, DiscountApplied>`. Whizbang's source generator discovers it at compile time with zero runtime reflection.

```csharp{title="Implement an in-process receptor" description="Handles ApplyDiscount synchronously in memory and returns a typed DiscountApplied result." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["mediator", "receptor", "in-process"] tests=["GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync"]}
public sealed class ApplyDiscountReceptor : IReceptor<ApplyDiscount, DiscountApplied> {
  public ValueTask<DiscountApplied> HandleAsync(
      ApplyDiscount message,
      CancellationToken cancellationToken = default) {
    var discount = string.Equals(message.PromoCode, "WELCOME10", StringComparison.OrdinalIgnoreCase)
      ? message.Subtotal * 0.10m
      : 0m;

    return ValueTask.FromResult(new DiscountApplied(
      message.CartId,
      message.Subtotal,
      discount,
      message.Subtotal - discount));
  }
}
```

## Step 3: Register and Invoke Through `IDispatcher`

Wire the generated receptor catalog and dispatcher in DI, then call `LocalInvokeAsync<ApplyDiscount, DiscountApplied>` wherever an endpoint or service needs an immediate in-process response {verified: GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync}.

```csharp{title="Wire DI and call LocalInvokeAsync" description="Registers generated receptors and invokes ApplyDiscountReceptor through IDispatcher with zero broker infrastructure." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["mediator", "dependency-injection", "dispatcher"] tests=["GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync"]}
services.AddSingleton<IServiceInstanceProvider>(
  new ServiceInstanceProvider(configuration: new ConfigurationBuilder().Build()));
services.AddReceptors();
services.AddWhizbangDispatcher();

var dispatcher = provider.GetRequiredService<IDispatcher>();
var result = await dispatcher.LocalInvokeAsync<ApplyDiscount, DiscountApplied>(
  new ApplyDiscount(cartId, Subtotal: 100m, PromoCode: "WELCOME10"));
// result.Discount == 10m, result.Total == 90m
```

## What You Learned

- Endpoints no longer inject business services directly; every use case has one focused `IReceptor`.
- `LocalInvokeAsync<TResult>` runs in memory with zero reflection, zero JSON serialization, and no external dependencies.
- Next, you will add business invariant validation and let valid commands automatically cascade local events to downstream listeners.

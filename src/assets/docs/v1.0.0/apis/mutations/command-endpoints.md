---
title: Command Endpoints
pageType: guide
version: 1.0.0
category: Mutations
order: 1
description: >-
  Decorate commands with [CommandEndpoint<TCommand, TResult>] to generate
  FastEndpoints REST routes and HotChocolate GraphQL mutations at compile time.
tags: 'mutations, command-endpoint, rest, graphql, source-generator, fastendpoints, hotchocolate'
codeReferences:
  - src/Whizbang.Transports.Mutations/Attributes/CommandEndpointAttribute.cs
  - src/Whizbang.Transports.Mutations/Base/MutationEndpointBase.cs
  - src/Whizbang.Transports.Mutations/Base/IMutationContext.cs
  - src/Whizbang.Transports.FastEndpoints.Generators/RestMutationEndpointGenerator.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLMutationTypeGenerator.cs
testReferences:
  - tests/Whizbang.Transports.Mutations.Tests/Unit/CommandEndpointAttributeTests.cs
  - tests/Whizbang.Transports.Mutations.Tests/Unit/MutationEndpointBaseTests.cs
  - tests/Whizbang.Transports.FastEndpoints.Tests/Unit/RestMutationEndpointBaseTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/GraphQLMutationBaseTests.cs
---

# Command Endpoints

`[CommandEndpoint<TCommand, TResult>]` marks an `ICommand` class for compile-time endpoint generation across HTTP transports. Depending on which properties you set and which transport generator packages are referenced, Whizbang generates a FastEndpoints REST endpoint, a HotChocolate GraphQL mutation, or both from a single declaration {verified: CommandEndpointAttributeTests.Attribute_WithBothRoutes_ShouldWorkAsync}.

## Defining a Command Endpoint

```csharp{title="Declare REST and GraphQL mutation endpoints on a command" description="Annotates CreateOrderCommand with [CommandEndpoint] to generate both a REST route and a GraphQL mutation field." framework="NET10" category="API" difficulty="BEGINNER" tags=["command-endpoint", "mutations", "rest", "graphql"] tests=["CommandEndpointAttributeTests.AllPropertiesSet_ShouldRetainValuesAsync", "CommandEndpointAttributeTests.TCommand_ShouldBeConstrainedToICommandAsync"]}
using Whizbang.Core;
using Whizbang.Transports.Mutations;

[CommandEndpoint<CreateOrderCommand, OrderResult>(
  RestRoute = "/api/orders",
  GraphQLMutation = "createOrder")]
public class CreateOrderCommand : ICommand {
  public required string CustomerId { get; init; }
}

public sealed record OrderResult(string OrderId);
```

## REST Route {#rest-route}

Set `RestRoute` to generate a FastEndpoints endpoint inheriting from `RestMutationEndpointBase<TCommand, TResult>` {verified: CommandEndpointAttributeTests.Attribute_WithOnlyRestRoute_ShouldWorkAsync, CommandEndpointAttributeTests.RestRoute_ShouldBeSettableAsync}. Leave `RestRoute` null when a command should only be exposed through GraphQL or internal dispatch.

See [REST Mutations](../rest/mutations.md) for route setup and customization.

## GraphQL Mutation {#graphql-mutation}

Set `GraphQLMutation` to generate a HotChocolate mutation field inheriting from `GraphQLMutationBase<TCommand, TResult>` {verified: CommandEndpointAttributeTests.Attribute_WithOnlyGraphQLMutation_ShouldWorkAsync, CommandEndpointAttributeTests.GraphQLMutation_WithCamelCase_ShouldRetainCasingAsync}. Leave `GraphQLMutation` null when only a REST endpoint is needed.

## Dispatch and Lifecycle {#dispatch}

Generated endpoints inherit from `MutationEndpointBase<TCommand, TResult>`, which runs your optional hooks around command dispatch in a fixed order:

```mermaid{caption="Mutation execution pipeline: optional DTO mapping runs before OnBeforeExecuteAsync, command dispatch, and OnAfterExecuteAsync, with OnErrorAsync handling exceptions." tests=["MutationEndpointBaseTests.ExecuteAsync_Order_ShouldBe_Before_Dispatch_AfterAsync", "MutationEndpointBaseTests.ExecuteAsync_ShouldCallOnErrorAsync_WhenDispatchThrowsAsync", "MutationEndpointBaseTests.ExecuteWithRequestAsync_ShouldCallMapRequestToCommandAsync"]}
flowchart LR
    Request["Incoming Request"] --> Map["MapRequestToCommandAsync (when RequestType set)"]
    Map --> Before["OnBeforeExecuteAsync"]
    Before --> Dispatch["DispatchCommandAsync (IDispatcher)"]
    Dispatch -->|Success| After["OnAfterExecuteAsync"]
    Dispatch -->|Exception| Error["OnErrorAsync"]
```

- When `RequestType` is specified, the endpoint accepts the custom DTO and calls `MapRequestToCommandAsync` before `OnBeforeExecuteAsync` {verified: CommandEndpointAttributeTests.RequestType_ShouldBeSettableAsync, MutationEndpointBaseTests.ExecuteWithRequestAsync_ShouldCallMapRequestToCommandAsync}.
- If `DispatchCommandAsync` throws, `OnErrorAsync` runs and `OnAfterExecuteAsync` is skipped; returning a non-null `TResult` from `OnErrorAsync` suppresses the exception and returns that result instead {verified: MutationEndpointBaseTests.ExecuteAsync_ShouldReturnErrorResult_WhenOnErrorAsyncReturnsValueAsync}.

## See Also

- [Mutation Hooks](./hooks.md)
- [Custom Request DTOs](./custom-request-dto.md)
- [REST API Setup](../rest/setup.md)
- [GraphQL Integration](../graphql/index.md)

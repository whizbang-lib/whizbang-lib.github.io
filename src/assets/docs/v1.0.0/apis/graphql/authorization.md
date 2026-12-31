---
title: GraphQL Authorization
pageType: guide
version: 1.0.0
category: GraphQL
order: 8
description: >-
  Enforce Whizbang [RequirePermission] attributes on HotChocolate GraphQL
  queries, fields, and mutations using [UseRequirePermission].
tags: 'graphql, hotchocolate, authorization, permissions, require-permission, security'
codeReferences:
  - src/Whizbang.Transports.HotChocolate/Middleware/UseRequirePermissionAttribute.cs
  - src/Whizbang.Transports.HotChocolate/Middleware/RequirePermissionMiddleware.cs
  - src/Whizbang.Core/Security/Attributes/RequirePermissionAttribute.cs
testReferences:
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/RequirePermissionMiddlewareTests.cs
---

# GraphQL Authorization

Whizbang integrates permission-based authorization with HotChocolate through `[UseRequirePermission]` and `RequirePermissionMiddleware`. Together they enforce `[RequirePermission]` declarations from both the resolver method and its declaring class against the caller's resolved `IScopeContext`.

## Requiring Permissions on Resolvers {#require-permission}

Place `[UseRequirePermission]` alongside one or more `[RequirePermission]` attributes on a GraphQL query or mutation resolver method (or put `[RequirePermission]` on the resolver class to apply across its fields) {verified: RequirePermissionMiddlewareTests.FieldMiddleware_ClassLevelRequirement_MissingPermission_IsEnforcedAsync}:

```csharp{title="Protect GraphQL query and mutation resolvers" description="Installs RequirePermissionMiddleware on HotChocolate resolvers to enforce Read and Write permissions." framework="NET10" category="API" difficulty="INTERMEDIATE" tags=["graphql", "authorization", "permissions", "hotchocolate"] tests=["RequirePermissionMiddlewareTests.FieldMiddleware_Query_PermissionPresent_ResolvesFieldAsync", "RequirePermissionMiddlewareTests.FieldMiddleware_Query_MissingPermission_ReturnsAuthNotAuthorizedAsync", "RequirePermissionMiddlewareTests.FieldMiddleware_Mutation_WriteRequirement_MissingPermission_IsEnforcedAsync"]}
using Whizbang.Core.Security.Attributes;
using Whizbang.Transports.HotChocolate.Middleware;

[RequirePermission("job", Operation = ScopeOperation.Read)]
public class JobQueries {
  [UseRequirePermission]
  public Task<JobDto?> GetJobAsync(Guid id) => /* ... */;
}

public class JobMutations {
  [UseRequirePermission]
  [RequirePermission("job", Operation = ScopeOperation.Write)]
  public Task<bool> UpdateJobAsync(Guid id) => /* ... */;
}
```

### How Evaluation Works

```mermaid{caption="RequirePermissionMiddleware reads IScopeContext, matches [RequirePermission] operation kinds against GraphQL Query (Read) or Mutation (Write), and fails closed with AUTH_NOT_AUTHORIZED when unauthorized." tests=["RequirePermissionMiddlewareTests.Evaluate_ReadAndWriteAttributes_OnMutation_OnlyWriteCheckedAsync", "RequirePermissionMiddlewareTests.FieldMiddleware_NoScopeContextRegistered_FailsClosedAsync", "RequirePermissionMiddlewareTests.Evaluate_FailureCarriesPermissionAndOperationExtensionsAsync"]}
flowchart TD
    Call["GraphQL Field Invocation"] --> HasScope{"IScopeContext present?"}
    HasScope -->|No| Deny["Fail closed: AUTH_NOT_AUTHORIZED"]
    HasScope -->|Yes| Filter["Filter attributes matching operation<br/>(Query -> Read/Any, Mutation -> Write/Any)"]
    Filter --> Check{"All matching permissions present?"}
    Check -->|No| DenyExt["Return AUTH_NOT_AUTHORIZED with permission & operation"]
    Check -->|Yes| Next["Invoke next resolver middleware"]
```

- **Fail-closed defaults**: Missing `IScopeContext` services or an anonymous request with no scope fail with `AUTH_NOT_AUTHORIZED` whenever a requirement applies {verified: RequirePermissionMiddlewareTests.Evaluate_NullScope_WithRequirement_FailsAsync, RequirePermissionMiddlewareTests.FieldMiddleware_NoScopeContextRegistered_FailsClosedAsync}.
- **Operation filtering**: Attributes with `Operation = ScopeOperation.Read` are checked on queries and skipped on mutations; `ScopeOperation.Write` attributes are checked on mutations and skipped on queries; default `Any` applies to both {verified: RequirePermissionMiddlewareTests.Evaluate_ReadAttribute_OnMutation_IsSkippedAsync, RequirePermissionMiddlewareTests.Evaluate_WriteAttribute_OnQuery_IsSkippedAsync, RequirePermissionMiddlewareTests.Evaluate_ReadAndWriteAttributes_OnMutation_OnlyWriteCheckedAsync}.
- **Multiple attributes**: All applicable `[RequirePermission]` declarations must be satisfied (logical AND), returning the first missing permission in error extensions {verified: RequirePermissionMiddlewareTests.Evaluate_MultipleAttributes_AllSatisfied_ReturnsNullAsync, RequirePermissionMiddlewareTests.Evaluate_MultipleAttributes_OneMissing_ReturnsFirstFailureAsync}.
- **Schema safety**: Applying `[UseRequirePermission]` to a field without a backing C# member throws `SchemaException` at schema build time so permissions cannot silently fail open {verified: RequirePermissionMiddlewareTests.Attribute_AppliedWithoutAMember_FailsSchemaCreationAsync}.

## See Also

- [GraphQL Scoping](./scoping.md)
- [GraphQL Setup](./setup.md)
- [Security Overview](../../fundamentals/security/security.md)

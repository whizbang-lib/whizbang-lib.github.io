---
title: GraphQL Scoping
pageType: concept
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: GraphQL
order: 7
description: >-
  Scope middleware for automatic multi-tenancy and security filtering in GraphQL
  queries. Extracts tenant and user context from JWT claims and headers via
  IScopeContextAccessor for transparent lens query filtering.
tags: 'graphql, scoping, multi-tenancy, security, middleware, jwt, scope-context'
codeReferences:
  - src/Whizbang.Transports.HotChocolate/Middleware/WhizbangScopeMiddleware.cs
  - src/Whizbang.Transports.HotChocolate/Middleware/ScopeMiddlewareExtensions.cs
  - src/Whizbang.Core/Security/ScopeContextAccessor.cs
testReferences:
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangScopeMiddlewareTests.cs
  - tests/Whizbang.Transports.HotChocolate.Component.Tests/Unit/ScopeMiddlewareExtensionsTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangScopeOptionsSymmetryTests.cs
  - tests/Whizbang.Transports.HotChocolate.Integration.Tests/ScopedQueryTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/ScopeHopPropagationTests.cs
lastMaintainedCommit: '01f07906'
---

# GraphQL Scoping

Whizbang's scope middleware provides automatic multi-tenancy and security filtering for GraphQL queries, ensuring users only see data they're authorized to access.

## Overview

The `WhizbangScopeMiddleware` extracts scope information from the authenticated principal (the access token's claims) and makes it available to lens queries for automatic filtering. A request header is never read as an identity unless you opt in, which is safe only behind a trusted gateway (see [Trusted gateway headers](#trusted-gateway-headers)).

```mermaid{caption="HTTP request reaches WhizbangScopeMiddleware, which extracts scope values into an IScopeContext, sets IScopeContextAccessor.Current, and propagates it into lens query filtering" tests=["WhizbangScopeMiddlewareTests.InvokeAsync_ShouldSetScopeContextOnAccessorAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_ImmutableScopeContext_ShouldPropagateAsync"]}
flowchart TD
    Request["Authenticated HTTP Request<br/>- JWT Claims (tenant_id, sub, groups, ...)"]
    Middleware["WhizbangScopeMiddleware<br/>- Extracts scope values<br/>- Creates IScopeContext"]
    Accessor["IScopeContextAccessor.Current"]
    Lens["Lens Query (automatic filtering)"]

    Request --> Middleware --> Accessor --> Lens
```

## Setup

### 1. Register Services

```csharp{title="Register Services" description="Register Services" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Register", "Services"] tests=["ScopeMiddlewareExtensionsTests.AddWhizbangScope_ShouldRegisterIScopeContextAccessorAsync"]}
builder.Services.AddWhizbangScope();
```

### 2. Add Middleware

```csharp{title="Add Middleware" description="Add Middleware" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Add", "Middleware"] tests=["ScopeMiddlewareExtensionsTests.UseWhizbangScope_ShouldReturnApplicationBuilderForChainingAsync"]}
app.UseAuthentication();
app.UseWhizbangScope();  // After auth
app.MapGraphQL();
```

## Configuration

### Default Claim Mappings

| Scope Value | Claim Type(s), tried in order |
|-------------|-------------------------------|
| TenantId | `tenant_id` |
| UserId | Azure AD `objectidentifier` claim, `objectid`, `oid`, `sub`, `ClaimTypes.NameIdentifier` |
| OrganizationId | `org_id` |
| CustomerId | `customer_id` |
| Roles | `ClaimTypes.Role` |
| Groups | `groups` |
| Permissions | `permissions` |

Every identity value comes from the authenticated principal. If the token has no matching claim, the value is empty: it is never filled from a request header unless you opt in below. The one header read by default is `X-Correlation-ID`, a tracing token that grants nothing.

### Custom Configuration

```csharp{title="Custom Configuration" description="Custom Configuration" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Custom", "Configuration"] tests=["ScopeMiddlewareExtensionsTests.AddWhizbangScope_WithConfigure_ShouldRegisterOptionsAsync"]}
builder.Services.AddWhizbangScope(options => {
    // Custom claim types
    options.TenantIdClaimType = "https://myapp.com/tenant_id";
    options.UserIdClaimType = "sub";
    options.GroupsClaimType = "https://myapp.com/groups";

    // Extension mappings
    options.ExtensionClaimMappings["region"] = "Region";
    options.ExtensionClaimMappings["department"] = "Department";
});
```

### Carrying scope to other services

{verified: ScopeHopPropagationTests.ExtensionMappedAtTheEdge_ReachesAReceptorTwoHopsAway_AndTheEventItEmitsAsync, WhizbangScopeMiddlewareTests.InvokeAsync_PropagatedClaimTypes_AreListedOnTheScopeContextAsync, WhizbangScopeMiddlewareTests.InvokeAsync_NoPropagatedClaimTypes_ListsNoneAsync}

The scope the middleware builds, including every extension mapped with `ExtensionClaimMappings`, travels on each message the request dispatches, so a receptor in another service reads the same extensions from `IScopeContext.Scope.Extensions`. Claims do not travel unless you list their types in `PropagatedClaimTypes` (empty by default). The request itself still sees every claim; the list governs only outgoing messages. Each listed claim's value is written into message metadata, so never list a token or personal data. See [Scope Extensions and Claims Across Services](../../fundamentals/security/scope-propagation#extensions-and-claims) for a full sample and [Hop Scope](../../fundamentals/security/message-security#hop-scope) for the rules.

### Trusted gateway headers

A request header is written by the caller, so reading one as a tenant or user lets the caller choose its own identity. Name a header only when every request reaches the application through a gateway that authenticates the caller, sets the header itself, and strips any copy the caller sent:

```csharp{title="Trusted Gateway Headers" description="Opt in to a gateway-set header when the token has no matching claim" category="API" difficulty="ADVANCED" tags=["Apis", "Graphql", "Scope", "Security"] tests=["WhizbangScopeMiddlewareTests.InvokeAsync_WithTenantIdHeaderOptedIn_ShouldExtractTenantIdAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_HeaderOptedIn_ClaimsStillHavePriorityAsync", "ScopeMiddlewareExtensionsTests.UseWhizbangScope_HeaderOptedIn_ReadsThatHeaderAsync"]}
// Only behind a trusted gateway: a claim still wins when the token has one
builder.Services.AddWhizbangScope(options => {
    options.TenantIdHeaderName = "X-Gateway-Tenant";
});
```

`TenantIdHeaderName`, `UserIdHeaderName`, `OrganizationIdHeaderName` and `CustomerIdHeaderName` default to `null` (no header read). `ExtensionHeaderMappings` is empty by default and follows the same rule.

## How Scoping Works

### 1. Scope Extraction

The middleware extracts scope from the authenticated principal:

```csharp{title="Scope Extraction" description="The middleware extracts scope from the authenticated principal:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Scope", "Extraction"] tests=["WhizbangScopeMiddlewareTests.InvokeAsync_DefaultOptions_TokenWithoutTheClaim_DoesNotTakeTheHeaderAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_DefaultOptions_AnonymousRequest_IgnoresEveryIdentityHeaderAsync"]}
// Conceptually (simplified): each configured claim type is tried in order.
// A header is consulted only if the application named one (TenantIdHeaderName).
var tenantId = options.TenantIdClaimTypes
        .Select(claimType => context.User?.FindFirst(claimType)?.Value)
        .FirstOrDefault(value => !string.IsNullOrEmpty(value));
```

### 2. Context Population

The scope context is populated with:

```csharp{title="Context Population" description="The scope context is populated with:" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Context", "Population"] tests=["WhizbangScopeMiddlewareTests.InvokeAsync_ShouldSetScopeContextOnAccessorAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_ImmutableScopeContext_ShouldHaveCorrectSourceAsync", "WhizbangScopeMiddlewareTests.InvokeAsync_ImmutableScopeContext_ShouldPropagateAsync"]}
// The middleware wraps everything it extracted in a SecurityExtraction,
// then publishes it as an immutable, propagating scope context
var extraction = new SecurityExtraction {
    Scope = new PerspectiveScope {
        TenantId = "tenant-123",
        UserId = "user-456",
        OrganizationId = "org-789"
    },
    Roles = new HashSet<string> { "Admin", "User" },
    Permissions = new HashSet<Permission> { new("orders:read") },
    SecurityPrincipals = new HashSet<SecurityPrincipalId> {
        SecurityPrincipalId.User("user-456"),
        SecurityPrincipalId.Group("sales-team")
    },
    Claims = claims,                    // all raw claims from the request
    Source = "HttpContext",
    ActualPrincipal = "user-456",
    EffectivePrincipal = "user-456",
    ContextType = SecurityContextType.User
};

scopeContextAccessor.Current = new ImmutableScopeContext(extraction, shouldPropagate: true);
```

### 3. Lens Filtering

Your lens implementation uses the scope context:

```csharp{title="Lens Filtering" description="Your lens implementation uses the scope context:" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Lens", "Filtering"] unverified="verified by ScopedQueryTests, which is outside the current coverage map"}
public class ScopedOrderLens : IOrderLens {
    private readonly IScopeContextAccessor _scopeContextAccessor;
    private readonly DbContext _db;

    public IQueryable<PerspectiveRow<OrderReadModel>> Query {
        get {
            var context = _scopeContextAccessor.Current;
            var query = _db.Orders.AsQueryable();

            // Filter by tenant
            if (!string.IsNullOrEmpty(context?.Scope.TenantId)) {
                query = query.Where(o => o.Scope.TenantId == context.Scope.TenantId);
            }

            // Filter by allowed principals (array overlap).
            // AllowedPrincipals is a List<string> ("user:alice", "group:sales-team");
            // an empty list means the row is not principal-restricted.
            if (context?.SecurityPrincipals.Count > 0) {
                var principals = context.SecurityPrincipals
                    .Select(p => p.Value)
                    .ToList();
                query = query.Where(o =>
                    o.Scope.AllowedPrincipals.Count == 0 ||
                    o.Scope.AllowedPrincipals.Any(p => principals.Contains(p)));
            }

            return query;
        }
    }

    // ... other ILensQuery<OrderReadModel> members omitted for brevity
}
```

## Security Principal Filtering

### Row-Level Security

Each `PerspectiveRow` can have `AllowedPrincipals`:

```csharp{title="Row-Level Security" description="Each PerspectiveRow can have AllowedPrincipals:" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Row-Level", "Security"] unverified="verified by ScopedQueryTests, which is outside the current coverage map"}
var order = new PerspectiveRow<OrderReadModel> {
    Data = orderData,
    Scope = new PerspectiveScope {
        TenantId = "tenant-123",
        AllowedPrincipals = [
            SecurityPrincipalId.User("user-456"),
            SecurityPrincipalId.Group("sales-team")
        ]
    }
};
```

### Query Filtering

The lens filters using "array overlap":

```sql{title="Query Filtering" description="The lens filters using 'array overlap':" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Query", "Filtering"]}
-- PostgreSQL example
WHERE scope->'AllowedPrincipals' ?| ARRAY['user:user-456', 'group:sales-team']
```

## Accessing Scope in Resolvers

### Via IScopeContextAccessor

```csharp{title="Via IScopeContextAccessor" description="Via IScopeContextAccessor" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "IScopeContextAccessor"] unverified="verified by ScopedQueryTests, which is outside the current coverage map"}
public class Query {
    public CurrentUser GetCurrentUser([Service] IScopeContextAccessor accessor) {
        var context = accessor.Current;
        return new CurrentUser {
            UserId = context?.Scope.UserId,
            TenantId = context?.Scope.TenantId,
            Roles = context?.Roles.ToList() ?? []
        };
    }
}
```

### Exposing Current Scope

```graphql{title="type Query" description="type Query" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
type Query {
  currentScope: ScopeInfo!
  orders(...): OrdersConnection
}

type ScopeInfo {
  tenantId: String
  userId: String
  organizationId: String
  roles: [String!]!
}
```

## Multi-Tenancy Patterns

### Tenant-Per-Row

Each row has a `TenantId` in its scope:

```csharp{title="Tenant-Per-Row" description="Each row has a TenantId in its scope:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Tenant-Per-Row"] unverified="verified by ScopedQueryTests, which is outside the current coverage map"}
[GraphQLLens(QueryName = "orders")]
public interface IOrderLens : ILensQuery<OrderReadModel> { }

// Lens filters by TenantId from context
```

### Tenant-Per-Database

Different databases per tenant (configured at startup):

```csharp{title="Tenant-Per-Database" description="Different databases per tenant (configured at startup):" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Tenant-Per-Database"]}
builder.Services.AddScoped<IOrderLens>(sp => {
    var context = sp.GetRequiredService<IScopeContextAccessor>().Current;
    var tenantId = context?.Scope.TenantId ?? "default";
    var connectionString = GetTenantConnectionString(tenantId);
    return new EFCoreOrderLens(connectionString);
});
```

## Permission Checks

### In Resolvers

```csharp{title="In Resolvers" description="In Resolvers" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Resolvers"] tests=["WhizbangScopeMiddlewareTests.HasPermission_WithMatchingPermission_ShouldReturnTrueAsync", "WhizbangScopeMiddlewareTests.HasPermission_WithoutMatchingPermission_ShouldReturnFalseAsync"]}
public class Query {
    public async Task<OrderReadModel?> GetOrder(
        Guid id,
        [Service] IOrderLens lens,
        [Service] IScopeContextAccessor accessor) {

        var context = accessor.Current;

        // Check permission
        if (!context?.HasPermission(Permission.Read("orders")) ?? true) {
            throw new UnauthorizedAccessException();
        }

        return await lens.GetByIdAsync(id);
    }
}
```

### With Attributes

`[RequirePermission]` declares the required permission; `[UseRequirePermission]` installs the HotChocolate middleware that enforces it (returning an `AUTH_NOT_AUTHORIZED` error when the permission is missing). Both attributes are needed on a resolver:

```csharp{title="With Attributes" description="With Attributes" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Attributes"]}
[UseRequirePermission]
[RequirePermission("orders:read", Operation = ScopeOperation.Read)]
public IQueryable<PerspectiveRow<OrderReadModel>> GetOrders(
    [Service] IOrderLens lens) {
    return lens.Query;
}
```

`[UseRequirePermission]` reads `[RequirePermission]` from the member HotChocolate binds the field to. Applied where
HotChocolate supplies no member (a field declared through the descriptor with only a resolver delegate), it fails
schema creation, because no permission could be read and the field would otherwise let every caller through.

## Testing Scoped Queries

```csharp{title="Testing Scoped Queries" description="Testing Scoped Queries" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Testing", "Scoped"] unverified="verified by ScopedQueryTests, which is outside the current coverage map"}
[Test]
public async Task Query_FiltersByTenantAsync() {
    // Arrange - seed the ambient scope the same way the middleware does
    var scopeAccessor = new ScopeContextAccessor();
    scopeAccessor.Current = new ImmutableScopeContext(
        new SecurityExtraction {
            Scope = new PerspectiveScope { TenantId = "tenant-a" },
            Roles = new HashSet<string>(),
            Permissions = new HashSet<Permission>(),
            SecurityPrincipals = new HashSet<SecurityPrincipalId>(),
            Claims = new Dictionary<string, string>(),
            Source = "Test"
        },
        shouldPropagate: true);

    var lens = new ScopedOrderLens(scopeAccessor, db);

    // Add test data
    db.Orders.Add(CreateOrder("tenant-a"));
    db.Orders.Add(CreateOrder("tenant-b"));
    await db.SaveChangesAsync();

    // Act
    var results = await lens.Query.ToListAsync();

    // Assert
    Assert.That(results).AllSatisfy(r =>
        Assert.That(r.Scope.TenantId).IsEqualTo("tenant-a"));
}
```

## Best Practices

1. **Always filter by scope** - Never bypass scope filtering, even for admin queries
2. **Use row-level security** - Combine tenant filtering with principal filtering
3. **Validate scope values** - Don't trust scope values for authorization decisions alone
4. **Log scope context** - Include scope in audit logs for troubleshooting
5. **Test with multiple tenants** - Ensure queries don't leak data across tenants

## Related Documentation

- [Setup](setup.md) - Initial configuration
- [Filtering](filtering.md) - Query filtering
- [Security](../../fundamentals/security/security.md) - Security principals and permissions

---
title: JWT Claim Builder
pageType: reference
version: 1.0.0
category: Security
order: 9
description: >-
  Build JWT claim sets with distinct scalar and multi-valued claims using
  JwtClaimSet so permission and group arrays survive serialization intact.
tags: 'security, jwt, claims, authentication, permissions, tokens'
codeReferences:
  - src/Whizbang.Core/Security/JwtClaimSet.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/JwtClaimSetTests.cs
---

# JWT Claim Builder

Many JWT signing libraries collapse dictionary entries into a single scalar claim, losing multi-value semantics for claims such as `permissions`, `groups`, and `roles` that `WhizbangScopeMiddleware` and OIDC clients read with `FindAll`. `JwtClaimSet` keeps single-valued and multi-valued claims separate so token emitters serialize both shapes faithfully.

## Building Claims

- **Scalar claims (`SetScalar`)**: Last write wins; useful for `sub`, `tenant_id`, or `name` {verified: JwtClaimSetTests.SetScalar_AddsEntryAsync, JwtClaimSetTests.SetScalar_LastWriteWinsAsync}.
- **Multi-valued claims (`AddMultiValued` / `AddMultiValuedRange`)**: Accumulates one `Claim` entry per value; empty sequences are no-ops {verified: JwtClaimSetTests.AddMultiValued_AccumulatesAsync, JwtClaimSetTests.AddMultiValuedRange_ExpandsEachValueIntoSeparateEntryAsync, JwtClaimSetTests.AddMultiValuedRange_EmptyEnumerable_IsNoOpAsync}.

```csharp{title="Construct a mixed scalar and multi-valued JWT claim set" description="Combines SetScalar and AddMultiValuedRange on JwtClaimSet and materializes System.Security.Claims.Claim instances." framework="NET10" category="Security" difficulty="BEGINNER" tags=["security", "jwt", "claims"] tests=["JwtClaimSetTests.ToClaims_EmitsScalarsAndMultiValued_PreservesOrderAsync", "JwtClaimSetTests.SetScalar_LastWriteWinsAsync", "JwtClaimSetTests.AddMultiValuedRange_ExpandsEachValueIntoSeparateEntryAsync"]}
using Whizbang.Core.Security;

var claimSet = new JwtClaimSet()
  .SetScalar("sub", userId.ToString())
  .SetScalar("tenant_id", tenantId)
  .AddMultiValuedRange("permissions", snapshot.Permissions)
  .AddMultiValued("roles", "OrderManager");

// Hand directly to SecurityTokenDescriptor or JwtBearer token creation
var claims = claimSet.ToClaims().ToList();
```

`ToClaims()` emits all scalar claims first, followed by multi-valued entries in insertion order {verified: JwtClaimSetTests.ToClaims_EmitsScalarsAndMultiValued_PreservesOrderAsync}.

## See Also

- [Effective Permissions Store](./effective-permissions.md)
- [Token Refresh Notifications](./token-refresh.md)
- [Security Context Propagation](./security-context-propagation.md)

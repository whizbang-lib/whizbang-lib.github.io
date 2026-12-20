---
title: Effective Permissions Store
pageType: concept
version: 1.0.0
category: Security
order: 8
description: >-
  Materialize and cache flattened per-user effective permissions snapshots with
  hash-based idempotency via IEffectivePermissionsStore<TUserId>.
tags: 'security, permissions, authorization, caching, snapshots, multi-tenancy'
codeReferences:
  - src/Whizbang.Core/Security/IEffectivePermissionsStore.cs
  - src/Whizbang.Core/Security/InMemoryEffectivePermissionsStore.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/EffectivePermissionsStoreTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Security/EffectivePermissionsSnapshotTests.cs
---

# Effective Permissions Store

Calculating a user's effective permissions on every request by walking direct grants, roles, groups, and organizational hierarchies adds avoidable query work. `IEffectivePermissionsStore<TUserId>` lets your application materialize a flattened `EffectivePermissionsSnapshot` once per permission change and read it cheaply during authorization or token issuance.

## The Snapshot Shape

`EffectivePermissionsSnapshot` holds sorted permission strings, security group IDs, display role names, a content `Hash` for idempotent writes, a monotonically increasing `Version`, and `ComputedAt` timestamp {verified: EffectivePermissionsStoreTests.EffectivePermissionsSnapshot_RecordEquality_OnSameValuesAsync}:

```csharp{title="Materialize and store an effective permissions snapshot" description="Writes an EffectivePermissionsSnapshot through IEffectivePermissionsStore<Guid>; repeated writes with the same hash are no-ops." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["security", "permissions", "snapshot"] tests=["EffectivePermissionsStoreTests.SetAsync_ThenGetAsync_RoundTripsSnapshotAsync", "EffectivePermissionsStoreTests.SetAsync_SameHash_IsIdempotentAsync", "EffectivePermissionsStoreTests.SetAsync_DifferentHash_OverwritesAsync"]}
using Whizbang.Core.Security;

var snapshot = new EffectivePermissionsSnapshot(
  Permissions: ["orders:read", "orders:write"],
  GroupIds: ["group-west"],
  RoleNames: ["OrderManager"],
  Hash: "sha256-abc123",
  Version: 1,
  ComputedAt: DateTimeOffset.UtcNow);

await store.SetAsync(userId, snapshot, cancellationToken);
var loaded = await store.GetAsync(userId, cancellationToken);
```

- **Unknown users return `null`**: `GetAsync` returns `null` when no snapshot has been materialized for that user yet {verified: EffectivePermissionsStoreTests.GetAsync_UnknownUser_ReturnsNullAsync}.
- **Idempotent writes**: Implementations compare `snapshot.Hash` against the currently stored snapshot and skip redundant writes when the hash matches {verified: EffectivePermissionsStoreTests.SetAsync_SameHash_IsIdempotentAsync}.

## In-Memory Store {#in-memory}

Whizbang ships `InMemoryEffectivePermissionsStore<TUserId>` backed by a `ConcurrentDictionary<TUserId, EffectivePermissionsSnapshot>` for unit tests, local development, single-instance hosts, and as a reference implementation for distributed Redis or database-backed stores {verified: EffectivePermissionsStoreTests.DifferentUsers_HaveIsolatedSnapshotsAsync}:

```csharp{title="Register InMemoryEffectivePermissionsStore" description="Wires the built-in in-memory effective permissions store for Guid user identities." framework="NET10" category="Security" difficulty="BEGINNER" tags=["security", "permissions", "dependency-injection"] tests=["EffectivePermissionsStoreTests.DifferentUsers_HaveIsolatedSnapshotsAsync"]}
using Whizbang.Core.Security;

services.AddSingleton<IEffectivePermissionsStore<Guid>, InMemoryEffectivePermissionsStore<Guid>>();
```

## See Also

- [JWT Claim Builder](./jwt-claim-builder.md)
- [Token Refresh Notifications](./token-refresh.md)
- [Security Overview](./security.md)

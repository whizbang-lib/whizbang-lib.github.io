---
title: Type Definition Fingerprints
pageType: concept
version: 1.0.0
category: Core Concepts
order: 20
description: >-
  Startup type-definition reconciliation registers compiled message fingerprints,
  detects retention or schema drift, and hands historical reclassification to maintenance.
tags: 'fingerprint, type-definition, reconciliation, ephemeral, schema, startup'
codeReferences:
  - src/Whizbang.Core/Fingerprint/TypeDefinitionReconciler.cs
  - src/Whizbang.Core/Fingerprint/TypeDefinitionReconcilerHostedService.cs
  - src/Whizbang.Core/Configuration/EphemeralOptions.cs
  - src/Whizbang.Core/Messaging/IMessageTypeCatalog.cs
testReferences:
  - tests/Whizbang.Core.Tests/Fingerprint/TypeDefinitionReconcilerCoverageTests.cs
  - tests/Whizbang.Core.Tests/Fingerprint/TypeDefinitionReconcilerBranchCoverageTests.cs
  - tests/Whizbang.Core.Component.Tests/Fingerprint/TypeDefinitionReconcilerHostedServiceTests.cs
---

# Type Definition Fingerprints

Whizbang computes content hashes for every compiled message type in `IMessageTypeCatalog`. At startup, `TypeDefinitionReconcilerHostedService` runs `TypeDefinitionReconciler.ReconcileAsync` once the schema is ready to register current fingerprints, detect changes against previously recorded definitions, and record lineage edges {verified: TypeDefinitionReconcilerHostedServiceTests.OnceTheSchemaIsReady_TheReconcileRunsAndReportsAsync}.

## Startup Coordination and Safety

- **Fleet-claimed pass**: `TryClaimTypeDefinitionReconcileAsync` ensures only one replica per 2-minute startup window performs the catalog reconciliation pass against the shared database.
- **Non-fatal errors**: Reconciliation failures are logged and never crash host startup {verified: TypeDefinitionReconcilerHostedServiceTests.AReconcileFailureIsLoggedAndNeverFatalAsync}.
- **Bounded historical reclassification**: `TypeDefinitionReconciler` detects retention and classification drift at startup, while historical event reclassification runs asynchronously in bounded batches during the maintenance cycle when opted in via `EphemeralOptions.ReconcileHistoricalOnStartup`, so host startup never stalls on large tables.

```csharp{title="Configure historical fingerprint reconciliation" description="Configures EphemeralOptions to opt into historical reclassification when a message type definition changes." framework="NET10" category="Configuration" difficulty="INTERMEDIATE" tags=["fingerprint", "ephemeral", "configuration"] unverified="illustrative EphemeralOptions wiring; reconciler pass verified in TypeDefinitionReconcilerHostedServiceTests"}
services.AddWhizbang(options => {
  // Options bind under Whizbang:Ephemeral
});
```

## See Also

- [Pinned Type Ledger](../identity/pinned-type-ledger.md)
- [Ephemeral Events](./ephemeral-events.md)
- [Retired Event Types](./retired-event-types.md)

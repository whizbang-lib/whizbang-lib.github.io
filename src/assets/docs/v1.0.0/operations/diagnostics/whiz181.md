---
title: 'WHIZ181: A [RequiresCapability] Receptor Cannot Be Registered'
pageType: troubleshooting
verifiedAgainstCommit: cfa56208
verifiedDate: 2026-12-01
description: >-
  Error when a class carries [RequiresCapability] but generated code cannot name it, so the operating state would never
  be applied to the receptor's external effect.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - operating-mode
  - aot
  - source-generators
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/RequiresCapabilityRegistryGenerator.cs
  - src/Whizbang.Core/OperatingMode/RequiresCapabilityAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/RequiresCapabilityRegistryGeneratorTests.cs
  - tests/Whizbang.Core.Tests/OperatingMode/RequiresCapabilityTests.cs
lastMaintainedCommit: 'cfa56208'
---

# WHIZ181: A [RequiresCapability] Receptor Cannot Be Registered

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: RequiresCapabilityRegistryGeneratorTests.Generator_AnUnnameableReceptor_IsReportedNotRegisteredAsync}

The operating state is applied to a receptor marked `[RequiresCapability("...")]` from a registry the generator fills
when the assembly loads, because Whizbang reads no attribute by reflection. The generator can only register a class
that generated code can name: a non-generic class that is public or internal, along with every type that contains it.
A private or protected nested class, or an open generic class, cannot be named from the generated registration, so its
capability would never be checked and its external effect would run in every mode. A receptor whose effect is never
gated must not build, so this is an error.

## Example

```csharp{title="A private receptor the generator cannot register" category="Diagnostics" difficulty="BEGINNER"}
public static class Billing {
  [RequiresCapability("billing.email")]
  private sealed class SendInvoiceEmail(IMailClient mail) : IReceptor<InvoiceIssued> {   // WHIZ181
    public async ValueTask HandleAsync(InvoiceIssued message, CancellationToken cancellationToken) {
      await mail.SendAsync(message.CustomerEmail, InvoiceTemplate.Render(message), cancellationToken);
    }
  }
}
```

## How to fix

Make the receptor a non-generic class that is internal or public (and every class that contains it). The generator
then registers it with the rest, and its capability is checked on every invocation path.

## Related

- [Application hooks: `[RequiresCapability]`](../operating-mode/app-hooks#requires-capability)
- [WHIZ182: An external-effect decorator cannot be generated](whiz182)

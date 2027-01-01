---
title: "WHIZ210: Message Changed Without a New Message Contract Version"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Services on other versions and events already stored depend on the shape a version was locked with.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractFieldVersionTests.cs
---

# WHIZ210: Message Changed Without a New Message Contract Version

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AChangedMessage_IsAnErrorOnItsType_NamingTheFieldAndBothWaysToLockAsync, MessageContractAnalyzerTests.TheTwoSettings_TurnOffWhatTheyNameAsync, MessageContractAnalyzerTests.ALockBuild_StillReportsWhatItCannotPutRight_AndCarriesNothingAsync, MessageContractFieldVersionTests.AChangeThatAltersAnOlderVersion_IsFoundInThatVersionAsync}

Services on other versions and events already stored depend on the shape a version was locked with. A change under
the same version number leaves them no way to tell the two shapes apart.

## Diagnostic Message

```text
'{type}' changed since version {version} of message '{message}' was locked: {what changed}. Give the change a new version that says why, with [InVersions] on the member or [SchemaVersion] on the type, then run 'whizbang contracts lock --new' or 'dotnet build -p:WhizbangLockContracts=new'. If version {version} was never released, 'whizbang contracts lock --update' or 'dotnet build -p:WhizbangLockContracts=update' rewrites it instead.
```

## How to Fix

Give the change a version and say why, then lock it. Mark the member when one class can describe both shapes:

```csharp{title="Fixing WHIZ210" description="The added member names the version it came in and the reason." framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "message-contracts"] tests=["MessageContractFieldVersionTests.AnAddedField_MakesTheNextVersion_AndTheOldOneStillMatchesAsync"]}
public sealed record CartCreated : IEvent {
  [StreamId] public required Guid CartId { get; init; }

  [InVersions(From = 2, Reason = "Promotions need to know which coupon was used")]
  public string? CouponCode { get; init; }
}
```

```bash{title="Lock a new version" description="Writes the lock file of the new version." category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "message-contracts"]}
whizbang contracts lock --new
# or, with nothing to install:
dotnet build -p:WhizbangLockContracts=new
```

If the version you changed was never released, `--update` rewrites its lock instead. A change inside a type that messages carry counts for every message that carries it, so each of them needs a new version. If you didn't mean to change the message, undo the change.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

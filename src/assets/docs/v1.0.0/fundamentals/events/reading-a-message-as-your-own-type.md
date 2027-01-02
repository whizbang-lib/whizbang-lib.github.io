---
title: Reading a Message as Your Own Type
pageType: guide
audience: [consumer]
version: 1.0.0
category: Core Concepts
order: 17
description: >-
  Handle another service's event or command without referencing its assembly: declare a type with the members you need and
  say which message it stands for.
tags: 'message-contracts, versioning, events, commands, decoupling, services'
codeReferences:
  - src/Whizbang.Core/Attributes/RepresentsMessageAttribute.cs
  - src/Whizbang.Core/Messaging/RepresentedMessageReader.cs
  - src/Whizbang.Generators/Analyzers/RepresentsMessageAnalyzer.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/RepresentsMessageAnalyzerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerStoresBeforeSkippingTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.UnreadableRows.cs
---

# Reading a message as your own type

A service can handle another service's message without referencing the assembly it is declared in. Declare a type with the
members you need, and say which message it stands for:

```csharp{title="A type that stands for another service's event" description="Only the members this service needs are declared." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["message-contracts", "events", "decoupling"] tests=["TransportConsumerWorkerStoresBeforeSkippingTests.AnEventALocalTypeRepresents_IsStoredLiveAsAnEventAsync"]}
[RepresentsMessage("Domain.Events.CartCreated, Domain.Contracts")]
public sealed record CartForShipping : IEvent {
  [StreamId] public required Guid CartId { get; init; }
  public string? CouponCode { get; init; }
}
```

Receptors and perspectives use it like any other event. The service subscribes to the sender's message, and what it stores
is always the sender's name and payload.

- **Name the message as it is sent:** its full type name and its assembly. Repeat the attribute when it is sent from more
  than one assembly.
- **Extra members are ignored.** A message without one of your `required` members is refused, and the refusal is logged and
  counted (`whizbang.messages.representation_refused`).
- **The real type wins.** If the service also has the sender's class, yours is never read, and the build warns
  ([WHIZ232](../../operations/diagnostics/whiz232)).
- **It is for reading.** Sending your type sends your message, not theirs.

## Versions {#versions}

Without a `Version`, the type reads every version it can hold. To treat versions differently, give each type its own:

```csharp{title="One type for each version" description="Version 1 and version 2 of the message are read as different types." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["message-contracts", "versioning"] tests=["RepresentsMessageAnalyzerTests.TwoTypesForOneMessageAndVersion_IsAnErrorOnBothAsync"]}
[RepresentsMessage("Domain.Events.CartCreated, Domain.Contracts", Version = 1)]
public sealed record FirstCart : IEvent { /* ... */ }

[RepresentsMessage("Domain.Events.CartCreated, Domain.Contracts", Version = 2)]
public sealed record SecondCart : IEvent { /* ... */ }
```

## Check your type in the build {#check}

{verified: RepresentsMessageAnalyzerTests.TheSendersLock_SaysWhetherTheTypeCanReadItAsync}

With the sender's [message contract lock](message-contract-locking), the build says whether your type can read the message
([WHIZ233](../../operations/diagnostics/whiz233)). A referenced package or project brings its locks along. Otherwise copy the
file to `.whizbang/represented/Domain.Events.CartCreated/v2.json`, or point at it:

```xml{title="Point at the sender's locks" description="For two services in one repository." category="Messaging" difficulty="INTERMEDIATE" tags=["message-contracts", "msbuild"]}
<ItemGroup>
  <WhizbangRepresentedContracts Include="../Sales/.whizbang/contracts/*/v*.json" />
</ItemGroup>
```

## Related

- [Message contract versions](message-contract-versions)
- [Message contract locking](message-contract-locking#libraries)

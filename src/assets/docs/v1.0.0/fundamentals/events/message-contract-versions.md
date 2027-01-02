---
title: Message Contract Versions
pageType: guide
audience: [consumer]
version: 1.0.0
category: Core Concepts
order: 15
description: >-
  Change an event or a command without breaking the services that still use the earlier shape, and without losing the
  events already stored: which approach fits which change, what each handler receives, and what travels with a message.
tags: 'versioning, message-contracts, events, commands, schema-evolution, deployment, compatibility'
codeReferences:
  - src/Whizbang.Core/Attributes/InVersionsAttribute.cs
  - src/Whizbang.Core/Attributes/SchemaVersionAttribute.cs
  - src/Whizbang.Core/Attributes/FormerNameAttribute.cs
  - src/Whizbang.Core/Messaging/MessageContracts.cs
  - src/Whizbang.Core/Observability/MessageContractStamp.cs
  - src/Whizbang.Core/Serialization/FormerNameWriting.cs
  - src/Whizbang.Core/Addressing/ReaderVersions.cs
  - src/Whizbang.Core/Messaging/LearnedMessageNames.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractFieldVersionTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/FormerMemberNameReadTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/FormerMemberNameWriteTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageContractsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LearnedMessageNamesTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Addressing/ReaderVersionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StoredContractVersionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MissingRegistrationReplayIntegrationTests.cs
---

# Message contract versions

A message is a contract. Other services read it, and if it is an event, it stays stored after every one of them has
changed. A **message contract version** is one shape of a message, with a number and the reason it exists. Each version
is recorded in a file you commit, its [message contract lock](message-contract-locking), and the build compares every
message with its lock.

Two rules cover everything on this page:

- **Any change to a released message needs a new version**, with a reason.
- **Services are deployed one at a time**, so for a while some use the new version and some the earlier one. Whizbang
  keeps both working.

## Which approach to use {#which-approach}

| The change | What you write |
|---|---|
| [Add a member](#add) | `[InVersions(From = n)]` |
| [Remove a member](#remove) | `[InVersions(Through = n)]` |
| [Rename a member](#rename) | `[InVersions(Through = n, Name = "Old")]` |
| [Rename inside a type several messages carry](#carried) | `[FormerName("Old")]`, and a new version of each message |
| [Change a member's type](#retype) | Retire the old member and add a new one |
| [A different shape, or the same shape with a new meaning](#new-class) | A new class with `[SchemaVersion]` |
| [Rename or move the class](#rename-class) | `[PinnedId]`, and no new version |
| [Delete an event](#delete) | `whizbang contracts remove` |

Use one class for changes a reader can follow member by member. Use a new class when old and new need different code.

## The first version

A message without an attribute is version 1, and version 1 needs no reason. Lock it once and commit the file:

```csharp{title="A message at version 1" description="No version attribute means version 1." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts", "events"] tests=["MessageContractAnalyzerTests.AProjectThatNeverLocked_GetsOneErrorWithBothCommandsAsync"]}
public sealed record CartCreated : IEvent {
  [StreamId] public required Guid CartId { get; init; }
  public required string CustomerName { get; init; }
  public decimal Total { get; init; }
}
```

### The message's key {#key}

Every message has a **key**, which says which message it is whatever its class is called. Unless you choose one, it is the
full name the class had when it was first locked. To choose one that never depends on a class, name it before the first
release. It can't change afterwards ([WHIZ219](../../operations/diagnostics/whiz219)):

```csharp{title="A key of its own" description="The first argument is the message's key." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts"] tests=["MessageContractAnalyzerTests.AKeyOrAPinnedIdThatChanged_IsAnErrorAsync"]}
[SchemaVersion("cart-created", 1)]
public sealed record CartCreated : IEvent { /* ... */ }
```

## Add a member {#add}

```csharp{title="A member added in version 2" description="Messages of version 1 read as null." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts"] tests=["MessageContractFieldVersionTests.AnAddedField_MakesTheNextVersion_AndTheOldOneStillMatchesAsync", "MessageContractFieldVersionTests.AFieldMissingFromAVersion_MustBeReadableWithoutItAsync"]}
[InVersions(From = 2, Reason = "Promotions need to know which coupon was used")]
public string? CouponCode { get; init; }
```

Earlier messages don't have it, so it must be nullable or have a default
([WHIZ226](../../operations/diagnostics/whiz226)). Choose the default with care: every earlier event replays with it, so
changing it later is a new version too.

Changes made together share one version. Give each the same number, across as many messages as you like.

## Remove a member {#remove}

Keep the property, and say which version was the last to use it. That makes the version after it, the first without it:

```csharp{title="A member last used in version 2" description="The message is now at version 3. Stored events keep the value." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts"] tests=["MessageContractFieldVersionTests.AChangeThatAltersAnOlderVersion_IsFoundInThatVersionAsync"]}
[InVersions(Through = 2, Reason = "Totals are calculated by Pricing")]
public decimal Total { get; init; }
```

{verified: MessageContractFieldVersionTests.ARequiredMember_CanBeRetiredAsync}

If the member was `required`, take that off, because later messages are read without it. Give it a default rather than making
it nullable: a service that isn't deployed yet still requires it, and gets the default. The lock of the earlier version stays
as it was.

```csharp{title="A required member, retired" description="Services on version 1 still find a value." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts"] tests=["MessageContractFieldVersionTests.ARequiredMember_CanBeRetiredAsync"]}
[InVersions(Through = 1, Reason = "Nobody looks orders up by code")]
public string LegacyCode { get; init; } = "none";
```

## Rename a member {#rename}

```csharp{title="A member renamed after version 3" description="Versions 1 to 3 call it CustomerName." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts", "rename"] tests=["FormerMemberNameReadTests.APositionalRecord_IsReadUnderEveryNameItsMembersHadAsync", "FormerMemberNameWriteTests.AMessage_IsWrittenUnderEveryNameItsMembersHad_WithOneValueAsync", "FormerMemberNameWriteTests.WithNoReaderThatNeedsThem_OnlyItsOwnNamesAreWrittenAsync", "FormerMemberNameWriteTests.AMessageWrittenForAClient_HasItsOwnNamesOnlyAsync"]}
[InVersions(Through = 3, Name = "CustomerName", Reason = "A buyer may not be a customer yet")]
public required string BuyerName { get; init; }
```

- **Reading:** a message under either name is read into `BuyerName`.
- **Writing:** a message that is sent, or stored as an event, has the value under both names for as long as a service that
  reads it may still be on an earlier version. Once every one of them has caught up, only the new name is written.
- **Nowhere else:** an answer to a client and a read model's document only ever have the new name.

A name belongs to one member for as long as the message exists. Giving an old name to another member is refused
([WHIZ228](../../operations/diagnostics/whiz228)), because nothing could tell whose value an earlier message holds.

### Inside a type several messages carry {#carried}

A type like `Address` has no versions of its own. Mark the member with the name it had, and give every message that carries
the type a new version. The build lists them.

```csharp{title="A rename inside a carried type" description="Messages written before the rename hold Street, and it is read into FirstLine." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["versioning", "message-contracts", "rename"] tests=["FormerMemberNameWriteTests.ACarriedType_IsWrittenSoInAMessage_AndNeverInADocumentAsync"]}
public sealed record Address {
  [FormerName("Street")]
  public required string FirstLine { get; init; }
}

[SchemaVersion(2, Reason = "Addresses can have several lines")]
public sealed record CustomerMoved([property: StreamId] Guid CustomerId, Address To) : IEvent;
```

## Change a member's type {#retype}

Don't change the type in place. Retire one member and add another, and fill in the new one as earlier events are read, with
an [upcaster](event-upcasting):

```csharp{title="A member replaced by one of another type" description="Version 5 introduces the amount and its currency." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["versioning", "message-contracts", "upcasting"] tests=["MessageContractFieldVersionTests.AnAddedField_MakesTheNextVersion_AndTheOldOneStillMatchesAsync"]}
[InVersions(Through = 4, Reason = "Carts can hold more than one currency")]
public decimal Total { get; init; }

[InVersions(From = 5, Reason = "Carts can hold more than one currency")]
public Money? TotalAmount { get; init; }
```

## A new class for a new version {#new-class}

Use a new class when the shape is too different to describe member by member. Use one too when the shape stays the same and
the **meaning** changes, such as a price that now includes tax: no tool can see that change, so you have to declare it.

```csharp{title="Version 7 as a class of its own" description="The attribute says which message the class is a version of." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["versioning", "message-contracts"] tests=["SchemaVersionAttributeTests.AType_PointsAtTheMessageAsync", "LearnedMessageNamesTests.OfSeveralVersions_TheOneThatWasSentReadsIt_OrTheLatestAsync"]}
[SchemaVersion(typeof(CartCreated), 7, Reason = "A cart can now have several buyers")]
public sealed record CartCreatedV7 : IEvent {
  [StreamId] public required Guid CartId { get; init; }
  public required IReadOnlyList<Buyer> Buyers { get; init; }
}
```

`typeof` stays right when the earlier class is renamed. Use the key, as in `[SchemaVersion("cart-created", 7)]`, when that
class isn't in this project.

Each handler receives exactly the type it asks for: a receptor of `CartCreated` gets that one only, and a receptor of
`CartCreatedV7` the other. To turn earlier messages into the new class, register an
[upcaster](event-upcasting#received-messages). A perspective only ever applies the final event, so nothing is counted twice.

## Rename or move the class {#rename-class}

The message hasn't changed, so this is no new version. Keep its `[PinnedId]` and record the earlier name in the
[pinned type ledger](../identity/pinned-type-ledger). The lock's key stays the same, and the message carries it from then on:
it is how a service that isn't deployed yet recognizes the message under its new name. So lock the message before you rename
it. Without a lock the key is the class's new name, which that service has never heard of.

Moving an **event to another namespace** has one more effect: events are published to a topic named after their namespace, and a
service that isn't deployed yet doesn't subscribe to the new one. It doesn't see the event until it is deployed, and then asks
for what it missed. If it can't wait, subscribe it to the new namespace before you move the event. Renaming the class within
its namespace has no such gap.

## Delete an event {#delete}

Events stay stored after their class is gone, so the build asks for the class back
([WHIZ221](../../operations/diagnostics/whiz221)) until you record why it went:

```bash{title="Record a removal" description="Writes removed.json beside the event's locks, which stay." category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts", "cli"]}
whizbang contracts remove CartAbandoned --reason "Carts no longer expire"
```

See [whizbang contracts](../../tools/cli-contracts#restore) for bringing it back.

## While services are on different versions {#mixed-versions}

| The sender, deployed first | A service that isn't deployed yet |
|---|---|
| Added a member | Reads the message, ignores the member, and stores the message as it was sent |
| Renamed a member | Reads the value under the name it knows |
| Renamed or moved the class | Recognizes the message by its key, and handles it as the one it has |
| Sent a version it can't read | Keeps the message, and handles it once it is deployed with that version |

Nothing is dropped, and nobody has to step in.

### A version it can't read {#a-later-version}

{verified: MissingRegistrationReplayIntegrationTests.AMessageOfALaterVersion_IsHandledByTheFirstBuildThatHasIt_WithNoOperatorActionAsync}

An event is stored as it was received, and only its handling waits. A command waits whole. The message is held as a dead
letter of its own kind, `WrittenByALaterVersion`, and the first start of a build that has the version releases it, however
many deploys come between. Until then a read model of that service is missing what the message says, and after a day the
service's health says so. See
[dead-letter recovery](../../operations/dead-letter-queue/recovery#a-later-version-waits-for-the-build-that-has-it).

### A name it doesn't know {#a-renamed-message}

{verified: LearnedMessageNamesTests.ANameNothingHereKnows_IsReadAsTheTypeOfItsKeyAsync, LearnedMessageNamesTests.AKnownNameWithAnothersKey_IsToldApartAsync}

A message under a name the service has never seen says which message it is by its key. The service remembers the name, and
from then on it is one more former name of its type: its receptors and perspectives get the message as they always have.
What is stored is the name the sender used. The name itself is stored too, before the first message under it, so every
instance has it after a restart.

Events under the new name that were lost before the service knew it are
[asked for](../../resilience/stream-integrity#a-renamed-event) as soon as it does. A service learns up to 1,000 names. Past
that it logs a warning and no longer recognizes new ones, until it is deployed with the renames.

With [addressed delivery](../../messaging/addressed-delivery), a service that still lists the earlier name is sent the message
under the new one.

A service that only [represents the message with a type of its own](reading-a-message-as-your-own-type) recognizes it too, as
long as the message's key is the name the type declares. A message that was given [a key of its own](#key) isn't recognized
under a new name until the type names it.

{verified: LearnedMessageNamesTests.ARenamedMessageThatIsOnlyRepresented_IsReadAsTheTypesThatRepresentItAsync}

Two cases are held instead, for the next deploy:

- A message under the name of one message here, with the key of another. Two messages swapped names, and read by its name it
  would be the wrong one.
- A renamed event inside a coalesced bundle, which names its events without their assembly.

### What travels with a message {#on-the-wire}

{verified: StoredContractVersionSqlTests.TheOutboxChain_KeepsTheVersionAPayloadWasWrittenAsAsync, StoredContractVersionSqlTests.TheReceiveChain_KeepsTheVersionAPayloadWasWrittenAsAsync}

The envelope carries the message's key and version, as `"cv": { "k": "cart-created", "v": 7 }`. The key is left out when it is
the class's own name, and a message at version 1 that is named after its class carries nothing. The version is stored with
the event. A message without one has an **unknown** version, which isn't the same as version 1.

A message handled in the process that sent it is never serialized, checked or converted. None of this costs it anything.

## Related

- [Message contract locking](message-contract-locking) - the files, the commands and the check in CI
- [Event upcasting](event-upcasting) - turn earlier messages into the current ones
- [Reading a message as your own type](reading-a-message-as-your-own-type) - without the sender's assembly

---
title: Type Binding
pageType: concept
verifiedAgainstCommit: b584ef266
verifiedDate: 2026-12-16
version: 1.0.0
category: Fundamentals
order: 1
description: >-
  How a receiver binds the type name a publisher wrote to a local type: three passes over the
  names generated JSON contexts register, with no reflection, so it works under trimming and native AOT
tags: 'type-binding, message-type-binder, wire-type-name, assembly-rename, serialization, aot'
codeReferences:
  - src/Whizbang.Core/Messaging/IMessageTypeBinder.cs
  - src/Whizbang.Core/Messaging/MultiPassMessageTypeBinder.cs
  - src/Whizbang.Core/Serialization/JsonContextRegistry.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbReceiveDecisionMaker.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MultiPassMessageTypeBinderTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MultiPassMessageTypeBinderCoverageTests.cs
  - tests/Whizbang.NativeAot.Integration.Tests/Messaging/RuntimeTypedReceiveTests.cs
lastMaintainedCommit: 'b584ef266'
---

# Type Binding

A publisher writes the assembly-qualified name of each message's envelope type on the wire (the `EnvelopeType`
property or header). A receiver needs the local type for that name before it can read the message as typed. Most names
are found directly in the names generated JSON contexts register. When they are not, because the publisher runs a
different version of the contracts assembly or the assembly was renamed, the Azure Service Bus transport asks the
**type binder** (`IMessageTypeBinder`, in `Whizbang.Core.Messaging`).

## The three passes {#passes}

`MultiPassMessageTypeBinder`, the default, tries three passes in order and returns the first hit:

| Pass | `MessageTypeBinderPass` | Matches |
|------|-------------------------|---------|
| 1 | `ExactStrongName` | The full name with the same assembly, version, culture and public key token |
| 2 | `AssemblySimpleName` | The full name and assembly name, ignoring version, culture and public key token |
| 3 | `TypeFullNameAcrossAssemblies` | The full name alone, under any assembly name (an assembly rename) |

A miss on all three returns `null` with `MessageTypeBinderPass.Miss`.
{verified: MultiPassMessageTypeBinderTests.Bind_FullStrongName_HitsPass1Async, MultiPassMessageTypeBinderTests.Bind_VersionMetadataDiffersFromTheLoadedType_HitsPass2Async, MultiPassMessageTypeBinderTests.Bind_AssemblyNameWrong_HitsPass3Async, MultiPassMessageTypeBinderTests.Bind_NoMatch_ReturnsNullMissAsync}

```csharp{title="Binding a wire type name" description="Bind a received type name and see which pass found it" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Serialization", "Type Binding"] tests=["MultiPassMessageTypeBinderTests.Bind_AssemblyNameWrong_HitsPass3Async", "MultiPassMessageTypeBinderTests.Bind_NoMatch_ReturnsNullMissAsync"]}
using Whizbang.Core.Messaging;

IMessageTypeBinder binder = new MultiPassMessageTypeBinder();

var (type, pass) = binder.BindWithDiagnostics(
  "MyApp.Contracts.OrderCreated, MyApp.Contracts.Renamed");

if (type is null) {
  // No registered type matches: the message is stored as received (see below)
} else if (pass == MessageTypeBinderPass.TypeFullNameAcrossAssemblies) {
  // Found under another assembly name: publisher and receiver disagree on the assembly
}
```

A sustained rate of pass 3 hits means publishers and receivers disagree on an assembly name, and a coordinated rename
is overdue.

## Only registered types bind {#registered-types-only}

Every pass looks only at the type names generated JSON contexts register in `JsonContextRegistry`, never at the
assemblies loaded in the process. Under trimming and native AOT a type that is found only by its name may have been
removed, while a registered type is kept by its generated registration. Nothing readable is lost: a bound type is only
ever used to read the message with JSON metadata a registered context provides, so a type no context registered could
not have been read anyway.
{verified: MultiPassMessageTypeBinderTests.Bind_ATypeNoGeneratedContextRegistered_IsAMissAsync, MultiPassMessageTypeBinderTests.Bind_AnUnregisteredTypeUnderAnotherAssembly_IsAMissAsync, RuntimeTypedReceiveTests.TypeBinder_BindsTheWireName_UnderEachPassAsync}

Pass 3 matches by full name alone, so it refuses a full name that two **different** registered types share: it can't
tell which one the publisher meant, and reading the message as the wrong type is worse than not binding it. One type
registered under two names (by two contexts) is not ambiguous and still binds.
{verified: MultiPassMessageTypeBinderTests.Bind_AFullNameTwoRegisteredTypesShare_IsAMissAsync, MultiPassMessageTypeBinderTests.Bind_AFullNameOneTypeIsRegisteredUnderTwice_StillHitsPass3Async}

:::updated
Binding by wire type name is registry-only (whizbang#3137). Earlier releases also searched the loaded assemblies with `Type.GetType` and `Assembly.GetType`, so a type no generated context registered could bind, and pass 3 took the first loaded type with a matching full name. Now only registered types bind, and a full name two different registered types share no longer binds. Nothing a service could read before is lost: an unregistered type could not be read as typed.
:::

The change is tracked in [whizbang#3137](https://github.com/whizbang-lib/whizbang/issues/3137).

A context that loads late registers after earlier lookups, and later lookups find its names.
{verified: MultiPassMessageTypeBinderTests.Bind_ANameRegisteredAfterAnEarlierLookup_IsFoundByPass3Async}

## When nothing binds {#miss}

A miss does not drop the message. The transport reads it as received, an envelope of `JsonElement` under the type the
publisher named, and stores it like any other; an opt-in raw receptor for that type runs once it is stored. See
[Stored before settling](../../messaging/transports/transport-consumer#batch-handler).

## Caching {#caching}

The binder caches each answer, hit or miss, so a repeated name costs one dictionary lookup. The names come from
publishers, and one type has endless spellings, so the cache is bounded: `DEFAULT_CAPACITY` is 4096 names, and
`new MultiPassMessageTypeBinder(capacity)` sets another. Past the bound, names still resolve but are not remembered.
{verified: MultiPassMessageTypeBinderTests.Bind_Cached_ReturnsSameInstanceOnSecondCallAsync, MultiPassMessageTypeBinderTests.Bind_PastTheCacheCapacity_StillResolvesButCachesNoMoreAsync, MultiPassMessageTypeBinderTests.Bind_DefaultCapacity_IsBoundedAsync}

## Replacing the binder {#replacing}

The Azure Service Bus transport resolves `IMessageTypeBinder` from the container and uses `MultiPassMessageTypeBinder`
when none is registered. Register your own to change how names bind:

```csharp{title="Registering a type binder" description="Replace the default multi-pass binder" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Serialization", "Type Binding", "DI"] unverified="consumer DI registration of an IMessageTypeBinder; the transport's container lookup is not covered by the binder tests"}
builder.Services.AddSingleton<IMessageTypeBinder>(new MultiPassMessageTypeBinder(capacity: 16_384));
```

A binder of your own should bind only types a registered JSON context describes, or the transport cannot read the
message as typed anyway.

## See Also

- [Native AOT](../../operations/deployment/native-aot) - Where Whizbang stands under native AOT
- [Type names](../identity/type-formatting) - How Whizbang formats type names
- [Transport consumer](../../messaging/transports/transport-consumer) - The receive path
- [Envelope serialization](../messages/envelope-serialization) - Serializing an envelope for storage and the wire

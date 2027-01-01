---
title: "Cryptography and Post-Quantum Readiness"
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Security
order: 11
description: >-
  What cryptography Whizbang implements (AES-256-GCM for offloaded message bodies, a versioned descriptor, a
  keyring and a wrap budget), what it does not implement, what it inherits from the host and who owns it, and what
  to configure so the connections Whizbang makes are ready for post-quantum key exchange.
tags: 'security, cryptography, post-quantum, pqc, aes-256-gcm, tls, ml-kem, key-rotation, keyring, envelope-encryption'
codeReferences:
  - src/Whizbang.Core/Offloads/AesGcmEnvelopeCipher.cs
  - src/Whizbang.Core/Offloads/IMessageBodyCipher.cs
  - src/Whizbang.Core/Offloads/IMessageBodyKeyWrapper.cs
  - src/Whizbang.Core/Offloads/RotatingAesKeyWrapper.cs
  - src/Whizbang.Core/Offloads/MessageBodyKeyWrapBudget.cs
  - src/Whizbang.Core/Offloads/MessageBodyOffloadOptions.cs
  - src/Whizbang.Core/Offloads/OffloadServiceCollectionExtensions.cs
  - src/Whizbang.Core/Offloads/IMessageBodyStore.cs
  - src/Whizbang.Core/Offloads/MessageBodyKeyRewrapper.cs
  - src/Whizbang.Core/Offloads/MessageBodyCipherDescriptorCodec.cs
  - src/Whizbang.Core/Commands/System/RewrapOffloadedBodyKeysCommand.cs
  - src/Whizbang.Data.Postgres/OffloadedBodyKeyRewrapReceptor.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobMessageBodyStore.cs
  - src/Whizbang.Offloads.InMemory/InMemoryMessageBodyStore.cs
  - src/Whizbang.Core/Security/MessageSecurityOptions.cs
  - SECURITY.md
testReferences:
  - tests/Whizbang.Core.Tests/Offloads/AesGcmEnvelopeCipherTests.cs
  - tests/Whizbang.Core.Tests/Offloads/BodyCipherDescriptorFormatTests.cs
  - tests/Whizbang.Packages.Component.Tests/JsonAbsentMemberDefaultTests.cs
  - tests/Whizbang.Core.Tests/Offloads/MessageBodyKeyringTests.cs
  - tests/Whizbang.Core.Tests/Offloads/RotatingAesKeyWrapperTests.cs
  - tests/Whizbang.Core.Tests/Offloads/StoredCipherDescriptorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OffloadedBodyKeyRewrapReceptorTests.cs
  - tests/Whizbang.Storage.AzureBlob.Integration.Tests/AzureBlobStoredDescriptorTests.cs
---

# Cryptography and Post-Quantum Readiness

A large enough quantum computer would break the public-key algorithms that protect most traffic today (RSA and
elliptic-curve key exchange and signatures), and traffic recorded now could be decrypted then. Symmetric
cryptography holds up: Grover's algorithm halves a key's effective strength, so AES-256 keeps a comfortable margin
where AES-128 does not. Guidance from national security agencies is to move key exchange and signatures to
post-quantum algorithms (ML-KEM, ML-DSA) now and keep AES-256 as the symmetric baseline.

This page says where Whizbang stands on each part of that, in four parts: what Whizbang implements itself, what it
does not implement, what it inherits and who owns it, and what you configure.

| | In short |
|---|---|
| [What Whizbang implements](#what-whizbang-implements) | AES-256-GCM envelope encryption for offloaded message bodies, nothing public-key |
| [What it does not implement](#what-whizbang-does-not-implement) | No RSA, no elliptic curves, no TLS policy, no signed message scope yet |
| [What it inherits](#what-whizbang-inherits) | TLS from the host's .NET runtime and crypto library; package signing from nuget.org and Sigstore |
| [What to configure](#what-to-configure) | TLS 1.3 on a crypto library with hybrid ML-KEM, no pinned groups, `SslMode=VerifyFull`, `amqps` |

## What Whizbang implements {#what-whizbang-implements}

Whizbang's own cryptography is one feature: **sealing offloaded message bodies** before they reach a body store
([Sealing bodies](../offloads/message-body-store#sealing-bodies)). It is symmetric end to end, so it has no
public-key part for a quantum computer to break.

- **AES-256-GCM, envelope encryption.** Every body gets a fresh 256-bit data key and a fresh 96-bit nonce. The body
  is encrypted and authenticated with that key; the data key is then wrapped by a key-encryption key the store never
  holds, and only the wrapped form travels on the message's claim.
- **The key length is enforced on open.** AES-GCM also accepts 128- and 192-bit keys, so the cipher refuses any
  unwrapped data key that is not 32 bytes, whatever a key wrapper returns, and zeroes the buffer the wrapper handed
  back. {verified: AesGcmEnvelopeCipherTests.Open_WhenTheWrapperReturnsA16ByteKey_RefusesToOpenUnderAes128_NamingTheKeyAsync, AesGcmEnvelopeCipherTests.Open_ZeroesTheBufferTheWrapperReturnedAsync}
- **The built-in key wrap is AES-256-GCM too** (`LocalAesKeyWrapper`, wrap algorithm `A256GCMKW`), over a 32-byte
  key you supply from your secret store. A key wrapper over a vault or key service is yours to write against
  `IMessageBodyKeyWrapper`; choose a symmetric wrap key there (an AES key in a managed HSM, for example) rather than
  RSA, or your stored bodies inherit RSA's quantum exposure.

### The descriptor format {#descriptor-format}

{verified: BodyCipherDescriptorFormatTests.Seal_Format2_RecordsTheFormatVersionAndTheWrapAlgorithmAsync, BodyCipherDescriptorFormatTests.Open_Format2_WithTheAlgorithmAltered_FailsAsync, BodyCipherDescriptorFormatTests.Open_Format2_WithTheWrapAlgorithmAlteredToAnotherHeldWrapper_FailsAsync, BodyCipherDescriptorFormatTests.Open_Format2_DowngradedToFormat1_FailsAsync}

Each sealed body is described by a `MessageBodyCipherDescriptor` on its claim. It is self-describing, so stored data
alone says what produced each ciphertext, and a new algorithm or wrap scheme can be introduced beside the old one.

| Field | Meaning |
|---|---|
| `CipherName` | The registered cipher sender and receiver both resolve |
| `Algorithm` | The body algorithm, `AES-256-GCM` |
| `KeyId` | The key-encryption key's label (a rotation label or a vault key URI); never the key |
| `Nonce` | The body's 96-bit nonce |
| `WrappedKey` | The data key, wrapped |
| `FormatVersion` | `1` or `2`; `1` when absent, which is how every descriptor from before the field existed reads |
| `WrapAlgorithm` | The scheme that wrapped the data key (`A256GCMKW` for the built-in wrap); absent on older descriptors |

A descriptor with no format, which is how every release before the format was recorded wrote it, is format 1 on every
runtime.
{verified: BodyCipherDescriptorFormatTests.MixedFleet_ThisReleaseOpensADescriptorThePreviousReleaseWroteAsync, JsonAbsentMemberDefaultTests.EveryInitOnlyMemberOfASerializedType_KeepsItsDefault_WhenTheJsonLeavesItOutAsync}

:::updated
On .NET 10 a receiver used to read such a descriptor as format 0 and could not open the body
([#3277](https://github.com/whizbang-lib/whizbang/issues/3277)). Upgrade the receiver; nothing stored needs repair.
:::

The two formats differ in what the authentication tags cover:

| | Body's tag binds | Wrapped key binds | Re-wrap possible |
|---|---|---|---|
| **Format 1** | cipher name, key id | key id | No: the key id is in the body's tag |
| **Format 2** | cipher name, body algorithm, wrap algorithm | key id, cipher name, body algorithm, wrap algorithm | Yes: the key id is left out of the body's tag |

In format 2 an altered algorithm, wrap algorithm, cipher name or format version fails to open; a format 2 body
relabeled as format 1 fails too, so a downgrade is not possible.

**Rolling it out.** Format 2 is the declared default (`AesGcmEnvelopeCipherOptions.DEFAULT_SEAL_FORMAT_VERSION`), and
format 1 is this release's effective setting. A receiver on a release from before format 2 fails closed on a format 2
body: it dead-letters it as an integrity failure (it never reads a wrong body), and the body can be redriven once that
receiver is upgraded. So while a fleet may still hold such receivers, a release-compatibility pin seals an unset
`SealFormatVersion` as format 1. The plan:

| | Unset `SealFormatVersion` seals | Explicit `1` | Explicit `2` |
|---|---|---|---|
| This release | Format 1 (the pin) | Format 1 | Format 2 |
| The next release (the pin removed) | Format 2 (the default) | Format 1 | Format 2 |

{verified: BodyCipherDescriptorFormatTests.SealFormat_TheDeclaredDefaultIs2_ButThisReleasePinsAnUnsetFormatTo1Async, BodyCipherDescriptorFormatTests.SealFormat_WithThePinRemoved_AnUnsetFormatSealsTheDeclaredDefaultAsync, MessageBodyKeyringTests.Settings_SealFormatVersion1_SealsFormat1Async, MessageBodyKeyringTests.Settings_SealFormatVersion2_SealsFormat2Async}

To seal format 2 now, or to hold format 1 past the next release: {verified: BodyCipherDescriptorFormatTests.Seal_ByDefault_IsFormat1_SoReceiversOnThePreviousReleaseStillOpenItAsync, BodyCipherDescriptorFormatTests.MixedFleet_ThePreviousReleaseOpensWhatThisReleaseSealsByDefault_IgnoringTheNewFieldsAsync, BodyCipherDescriptorFormatTests.MixedFleet_ThisReleaseOpensADescriptorThePreviousReleaseWroteAsync, BodyCipherDescriptorFormatTests.MixedFleet_ThePreviousReleaseCannotOpenAFormat2Seal_WhichIsWhyFormat2IsOptInAsync}

1. Upgrade every service that receives offloaded bodies from a sender.
2. Then set the sender's seal format to 2 (or set `1` to keep format 1 after the pin is removed):

```json{
title: "Sealing format 2 once every receiver reads it"
description: "Set on a sender after every service that receives its offloaded bodies runs a release that reads descriptor format 2."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "encryption", "descriptor-format", "rolling-deploy"]
}
{
  "Whizbang__BodyOffload__Cipher__SealFormatVersion": "2"
}
```

**Several wrap schemes at once.** A cipher holds one key wrapper per wrap algorithm: it seals with the wrapper it was
registered with and opens each body with the wrapper its descriptor names. A deployment moving to a new wrap scheme
(a vault, or a post-quantum key encapsulation when one is added) seals with the new wrapper and keeps the old one for
opening. A format 1 descriptor from a release that did not record the wrap algorithm is tried under each wrapper,
the sealing one first, and the authentication tag decides. {verified: BodyCipherDescriptorFormatTests.Composite_SealsWithThePrimary_AndOpensWhatAnOpenOnlyWrapperSealedAsync, BodyCipherDescriptorFormatTests.Composite_AFormat1DescriptorWithNoWrapAlgorithm_OpensUnderWhicheverHeldWrapperSealedItAsync}

```csharp{
title: "Move to a new wrap scheme while older bodies still open"
description: "The cipher seals with the new vault wrapper and keeps the local AES wrapper as an open-only wrapper for bodies sealed before the move."
framework: "NET10"
category: "Offloads"
difficulty: "ADVANCED"
tags: ["body-offload", "encryption", "key-wrapper", "migration", "descriptor-format"]
tests: ["BodyCipherDescriptorFormatTests.Composite_SealsWithThePrimary_AndOpensWhatAnOpenOnlyWrapperSealedAsync"]
}
services.AddWhizbangAesGcmBodyCipher(
  "body-aes-v1",
  sp => sp.GetRequiredService<VaultKeyWrapper>(),            // seals from now on
  new AesGcmEnvelopeCipherOptions {
    SealFormatVersion = MessageBodyCipherDescriptor.FORMAT_VERSION_2,
    OpenOnlyWrappers = [new LocalAesKeyWrapper("kek-2026-09", previousKeyEncryptionKey)],
  });
```

### The keyring {#keyring}

{verified: MessageBodyKeyringTests.Keyring_OpensBodiesSealedUnderEveryRetainedKey_AndSealsUnderTheCurrentOneAsync, MessageBodyKeyringTests.Keyring_ABodyWhoseKeyIsGone_FailsNamingTheKeyIdAsync, MessageBodyKeyringTests.Settings_RetiredKeysList_AndTheLegacyPreviousKey_AllOpenAsync}

The settings-driven cipher holds a keyring (`RotatingAesKeyWrapper`): the current key seals, and any number of
retired keys open what they sealed. A body whose key is no longer in the keyring fails to open with a message naming
its key id and dead-letters as an integrity failure. Retired keys are listed under `RetiredKeys`, beside the older
single `PreviousKeyId` pair, which still works:

```json{
title: "A keyring with the current key and two retired keys"
description: "The current key seals; the previous key and every RetiredKeys entry open bodies sealed under them."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "encryption", "key-rotation", "keyring"]
}
{
  "Whizbang__BodyOffload__CipherName": "body-aes-v1",
  "Whizbang__BodyOffload__Cipher__KeyId": "kek-2026-12",
  "Whizbang__BodyOffload__Cipher__KeyEncryptionKey": "<44 base64 characters from the secret store>",
  "Whizbang__BodyOffload__Cipher__PreviousKeyId": "kek-2026-09",
  "Whizbang__BodyOffload__Cipher__PreviousKeyEncryptionKey": "<the key retired in December>",
  "Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyId": "kek-2026-06",
  "Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyEncryptionKey": "<the key retired in September>"
}
```

A retired key can be dropped once no stored body still needs it. Two things bring that about:

- **Expiry.** An offloaded body is deleted by the passive sweep after `PassiveExpiry` (30 days by default), so a key
  retired longer ago than that, plus your dead-letter retention, opens nothing anyone will read.
- **Re-wrap, for format 2 bodies.** The [re-wrap command](#rewrap-command) unwraps each format 2 body's data key under
  the retired key and wraps it again under the current one. Only the descriptor's `KeyId` and `WrappedKey` change; the
  stored body and its claim hash are untouched. A format 1 body cannot be re-wrapped, because its tag binds the key
  id, so it keeps its key until it expires. {verified: MessageBodyKeyringTests.Rewrap_MovesAFormat2DataKeyToTheCurrentKey_WithoutTouchingTheBody_SoTheRetiredKeyCanGoAsync, MessageBodyKeyringTests.Rewrap_AFormat1Descriptor_IsRefused_BecauseItsTagBindsTheKeyIdAsync}

### The re-wrap command {#rewrap-command}

{verified: StoredCipherDescriptorTests.Rewrap_MovesEveryFormat2BodyToTheCurrentKey_AndReportsWhatItCouldNotAsync, StoredCipherDescriptorTests.Rehydrate_PrefersTheStoredDescriptor_SoARewrappedBodyOpensWithTheRetiredKeyGoneAsync, OffloadedBodyKeyRewrapReceptorTests.HandleAsync_RewrapsTheNamedStore_AndLogsWhatItMovedAndTheKeysStillReferencedAsync}

A sealed body's descriptor travels on the claim of the message that carries it, and is also **stored beside the body**:
the built-in stores keep it in the body's metadata (`whizbang_cipher` on an Azure blob). A receiver prefers the stored
copy, so a body whose descriptor was re-wrapped opens once the old key is gone. It accepts the stored copy only when it
describes the same body as the claim's (cipher, algorithms, format and nonce); an altered or unreadable stored copy is
dead-lettered as an integrity failure. A body uploaded before stored descriptors existed has none, and the claim's
descriptor is used, exactly as before. {verified: StoredCipherDescriptorTests.Rehydrate_TheStoreHoldsNoDescriptor_UsesTheClaimsAsync, StoredCipherDescriptorTests.Rehydrate_AStoredDescriptorForAnotherBody_DeadLettersAsAnIntegrityFailureAsync, StoredCipherDescriptorTests.Rehydrate_AnUnreadableStoredDescriptor_DeadLettersAsAnIntegrityFailureAsync}

`RewrapOffloadedBodyKeysCommand` names a body store and a cipher. A service that holds both walks the store's bodies
and, for each format 2 body under a key that is not current, re-wraps its data key under the current key and replaces
the stored descriptor, only if the body has not changed since it was listed. Nothing else changes: not the body's
bytes, not its claim hash. Dispatch it in process on a service that holds the keyring, or send it, and every service
holding both the store and the cipher runs it; two running at once is safe, and the one that loses reports a conflict.

```csharp{
title: "Re-wrap a store's offloaded-body keys under the current key"
description: "Dispatches the operator command on a service that holds the body store and the cipher's keyring; it logs what it moved and the retired keys still referenced."
framework: "NET10"
category: "Offloads"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "encryption", "key-rotation", "rewrap", "operator-command"]
tests: ["OffloadedBodyKeyRewrapReceptorTests.HandleAsync_RewrapsTheNamedStore_AndLogsWhatItMovedAndTheKeysStillReferencedAsync", "OffloadedBodyKeyRewrapReceptorTests.Registrar_RegistersTheReceptorAtTheThreeDefaultStages_AndStopsAtOnceAsync"]
}
await dispatcher.SendAsync(new RewrapOffloadedBodyKeysCommand(
  ProviderName: "azure-blob-prod",
  CipherName: "body-aes-v1"));
```

The service logs one report at Information, for example:

```text
Offloaded-body key re-wrap of store 'azure-blob-prod' under cipher 'body-aes-v1': 1520 re-wrapped, 88 already current,
12 format 1 (cannot be re-wrapped), 1 failed, 0 changed by another re-wrap, 40 without a stored descriptor, 0 of another
cipher. Retired keys still referenced: kek-2026-06 (13)
```

and one Warning per body it could not re-wrap, naming its storage key and key id. **Retired keys still referenced**
is the list to read before dropping a key: a key it names is still needed by a format 1 body or a body whose key was
not found. Bodies without a stored descriptor were uploaded before this release (or are unsealed); their keys are not
known to the store, so keep any key they may need until `PassiveExpiry` has passed since the upgrade.

**Order of operations in a mixed fleet.** A receiver on an earlier release ignores the stored descriptor and opens with
the claim's, which still names the old key. Run the re-wrap whenever you like, but drop a retired key only after every
receiver of the store runs this release or later. {verified: StoredCipherDescriptorTests.MixedFleet_AReceiverThatIgnoresTheStoredDescriptor_StillOpensWhileTheRetiredKeyIsKeptAsync}

1. Rotate: put the new key in `KeyId`/`KeyEncryptionKey` and the old one under `RetiredKeys` (or `PreviousKeyId`).
2. Upgrade every receiver to a release that reads stored descriptors.
3. Send `RewrapOffloadedBodyKeysCommand` for each store and cipher.
4. When the report no longer names a retired key, and bodies without a stored descriptor have expired, remove it.

A custom `IMessageBodyStore` keeps no descriptors unless it implements `StoresCipherDescriptors`,
`DownloadWithDescriptorAsync`, `ListStoredBodiesAsync` and `ReplaceCipherDescriptorAsync`; until it does, receivers use
the claim's descriptor and the command reports that the store could not be walked.

### The wrap budget {#wrap-budget}

{verified: MessageBodyKeyringTests.Budget_EverySealAndRewrapIsCountedAgainstTheKeyThatWrappedItAsync, MessageBodyKeyringTests.Health_BelowTheWarningFraction_IsOperational_AtIt_DegradedNamingTheKeyAsync, MessageBodyKeyringTests.Health_TheDefaultWarningFraction_Is1In64_AndIsBoundFromSettingsAsync}

The built-in key wrap uses AES-GCM with a random 96-bit nonce, one wrap per sealed body, under one long-lived
key-encryption key. NIST SP 800-38D limits random-nonce AES-GCM to 2^32 invocations per key, past which the chance of
a repeated nonce stops being negligible. Every wrap is therefore counted against its key:

- `MessageBodyKeyWrapBudget` counts, per key-encryption key, every seal and re-wrap this process makes, against the
  key wrapper's `WrapLimit` (2^32 for the built-in wrap; none for a wrapper that manages its own nonces).
- The `offload-key-budget` health component reads **degraded** (never faulted; bodies still seal) once this process
  alone has used `Whizbang:BodyOffload:KeyWrapBudgetWarningFraction` of a key's limit, and names the key to rotate.

Each process counts only its own wraps since it started, so the fleet total is larger. The default fraction, 1/64,
warns a fleet of up to 32 replicas sealing evenly before the fleet has used half the limit; lower it for a larger
fleet. The control that does not depend on counting is the **rotation interval**: rotate a key-encryption key before
your fleet seals 2^31 bodies under it.

| Offloaded bodies sealed per second, fleet-wide | 2^31 bodies takes about |
|---|---|
| 1 | 68 years |
| 10 | 6.8 years |
| 100 | 248 days |
| 1,000 | 25 days |

Rotating at least once a year is sensible whatever the volume.

## What Whizbang does not implement {#what-whizbang-does-not-implement}

- **No public-key cryptography.** Whizbang contains no RSA and no elliptic-curve code, so it has no key exchange or
  signature of its own to migrate to ML-KEM or ML-DSA.
- **No TLS policy of its own.** It sets no protocol versions, cipher suites or key-exchange groups on any connection.
  The database driver, the broker clients and ASP.NET Core negotiate TLS through the host's runtime; see
  [What to configure](#what-to-configure).
- **No signed message scope, yet.** The scope a message carries (tenant, user, roles, permissions) is applied as
  written, so write access to the broker and the database is its trust boundary
  ([Trust boundary](message-security#trust-boundary)). Authenticating scope on the wire is planned, with the
  algorithm named per message so it can move to a post-quantum signature without a format break;
  `MessageSecurityOptions.ValidateCredentials` is reserved as its switch and has no effect today.
- **No application-layer encryption of the archive or the event and perspective stores.** They rely on the storage's
  own encryption at rest ([Archive encryption at rest](../events/archive-store#encryption-at-rest)).

MD5 and SHA-1 appear in Whizbang only to derive stable identifiers that are then stored, never to protect anything;
[Persisted ids derived from MD5 or SHA-1](../identity/whizbang-ids#hash-derived-ids) lists each one.

## What Whizbang inherits, and who owns it {#what-whizbang-inherits}

| What | Provided by | Post-quantum status is owned by |
|---|---|---|
| TLS to PostgreSQL (Npgsql), Azure Service Bus, RabbitMQ and Azure Storage | `SslStream` in the .NET runtime, which uses the operating system's TLS library: OpenSSL on Linux, Schannel on Windows | The .NET runtime and the host's TLS library; the far end (the database server, the broker, the cloud service) must offer the same groups |
| TLS for your HTTP endpoints | ASP.NET Core and Kestrel, over the same `SslStream` | The .NET runtime and the host's TLS library |
| AES-256-GCM | `System.Security.Cryptography.AesGcm`, over the same platform library | The .NET runtime; AES-256 needs no migration |
| Encryption at rest of the archive, event store and perspective store | Azure Storage service-side encryption; your PostgreSQL server's or disk's encryption | Your storage and database provider |
| Package signatures | nuget.org repository signatures | NuGet |
| Release provenance (signed SLSA provenance on every stable release) | Sigstore keyless signing in GitHub Actions ([Verifying a release](https://github.com/whizbang-lib/whizbang/blob/develop/SECURITY.md#verifying-a-release)) | Sigstore and GitHub |

The signatures on packages and provenance use classical algorithms today. A signature only has to resist forgery
until it is checked, so they are not exposed to "record now, decrypt later" the way key exchange is; their move to
post-quantum algorithms belongs to the services above. Whizbang releases will follow as those services offer it.

## What to configure {#what-to-configure}

The urgent post-quantum risk for a Whizbang service is traffic recorded today and decrypted later: the key exchange of
the TLS connections to the database and the broker. Hybrid key exchange (X25519 with ML-KEM-768) closes it, and
Whizbang gets it with no code change once the host's TLS library and the far end both offer it.

1. **Run on a TLS library that offers hybrid ML-KEM key exchange.** On Linux that is OpenSSL 3.5 or later, which
   offers `X25519MLKEM768` by default. On Windows, use a release whose Schannel supports ML-KEM key exchange and turn
   it on where it is opt-in. Check the container base image as well as the host: the OpenSSL that matters is the one
   inside the image.
2. **Use TLS 1.3 and do not pin key-exchange groups or cipher suites.** Leave `SslProtocols` at the operating system's
   default, or require TLS 1.3; do not set a `CipherSuitesPolicy` or a fixed group list in your TLS configuration.
   A pinned list is what stops a hybrid group from being negotiated when both sides support it.
3. **PostgreSQL: encrypt and verify the server.** Use `SslMode=VerifyFull` in the Npgsql connection string, so the
   connection is encrypted and the server's certificate and host name are checked. The server negotiates the key
   exchange too, so its TLS library must offer the hybrid groups as well.
4. **RabbitMQ: use `amqps://`.** A plain `amqp://` URI sends messages, including their security context, in the
   clear. Azure Service Bus always uses TLS.
5. **Seal offloaded bodies that hold sensitive data**, with a symmetric key-encryption key, and rotate it on the
   interval [above](#wrap-budget).

```bash{
title: "Check the OpenSSL version inside a service image"
description: "The OpenSSL the .NET runtime uses on Linux is the one in the container image; 3.5 or later offers hybrid ML-KEM key exchange."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["tls", "openssl", "post-quantum", "containers"]
}
docker run --rm --entrypoint openssl my-service:latest version
```

```json{
title: "Connection strings that encrypt and verify"
description: "Npgsql with full server verification and RabbitMQ over TLS; neither pins a protocol version, cipher suite or key-exchange group."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["tls", "npgsql", "rabbitmq", "connection-strings"]
}
{
  "ConnectionStrings": {
    "whizbang": "Host=db.internal;Database=orders;Username=orders_app;SslMode=VerifyFull",
    "rabbitmq": "amqps://orders_app@broker.internal:5671/orders"
  }
}
```

## Related

- [Message Body Store: sealing bodies](../offloads/message-body-store#sealing-bodies)
- [Message Security: trust boundary](message-security#trust-boundary)
- [Archive Store: encryption at rest](../events/archive-store#encryption-at-rest)
- [Persisted ids derived from MD5 or SHA-1](../identity/whizbang-ids#hash-derived-ids)
- [Security Advisories](security-advisories)

---
title: Body Offload (Claim-Check Pattern)
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Fundamentals
order: 1
description: >-
  Transparent claim-check pattern for messages that exceed transport
  wire-size ceilings — upload the body to a registered IMessageBodyStore,
  send a small claim envelope on the wire, rehydrate on receive.
tags: 'offload, claim-check, messaging, transports, body-size, encryption, envelope-encryption'
codeReferences:
  - src/Whizbang.Core/Offloads/IMessageBodyStore.cs
  - src/Whizbang.Core/Offloads/MessageBodyClaim.cs
  - src/Whizbang.Core/Offloads/BodyClaimEnvelopePayload.cs
  - src/Whizbang.Core/Offloads/MessageBodyOffloadOptions.cs
  - src/Whizbang.Core/Offloads/IMessageBodyCipher.cs
  - src/Whizbang.Core/Offloads/AesGcmEnvelopeCipher.cs
  - src/Whizbang.Core/Offloads/IMessageBodyKeyWrapper.cs
  - src/Whizbang.Core/Offloads/RotatingAesKeyWrapper.cs
  - src/Whizbang.Offloads.AzureBlob/AzureBlobOffloadServiceCollectionExtensions.cs
  - src/Whizbang.Core/Offloads/IPostSerializeHook.cs
  - src/Whizbang.Core/Offloads/PostSerializeHookChain.cs
  - src/Whizbang.Core/Offloads/BodyOffloadPostSerializeHook.cs
  - src/Whizbang.Core/Offloads/BodyClaimWireHelper.cs
  - src/Whizbang.Core/Offloads/BodyClaimRehydrator.cs
  - src/Whizbang.Core/Offloads/BodyClaimDownloadException.cs
  - src/Whizbang.Core/Offloads/OffloadServiceCollectionExtensions.cs
  - src/Whizbang.Offloads.InMemory/InMemoryMessageBodyStore.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobMessageBodyStore.cs
testReferences:
  - tests/Whizbang.Core.Tests/Offloads/BodyOffloadPostSerializeHookTests.cs
  - tests/Whizbang.Core.Tests/Offloads/PostSerializeHookChainTests.cs
  - tests/Whizbang.Core.Tests/Offloads/BodyClaimRehydratorTests.cs
  - tests/Whizbang.Core.Tests/Offloads/BodyClaimWireHelperTests.cs
  - tests/Whizbang.Core.Tests/Offloads/MessageBodyStoreContractTests.cs
  - tests/Whizbang.Core.Tests/Offloads/AddWhizbangMessageBodyStoreTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerBodyOffloadTests.cs
  - tests/Whizbang.Core.Tests/Offloads/BodyOffloadCipherTests.cs
  - tests/Whizbang.Core.Tests/Offloads/AesGcmEnvelopeCipherTests.cs
  - tests/Whizbang.Core.Tests/Offloads/BodyCipherFromConfigurationTests.cs
  - tests/Whizbang.Core.Tests/Offloads/RotatingAesKeyWrapperTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobOffloadFromConfigurationTests.cs
---

# Body Offload (Claim-Check Pattern)

When a message body exceeds the wire-size ceiling of the destination transport, sending it inline either fails outright (Azure Service Bus Standard rejects anything over 256 KB) or wastes broker resources (RabbitMQ accepts huge messages but they bog down dispatch). Whizbang's **body offload** feature solves this transparently:

1. **Producer**: detects pre-flight that the serialized envelope exceeds either the transport's `MaxMessageSizeBytes` or the configured threshold; uploads the body to a registered `IMessageBodyStore`; substitutes the wire payload with a small `BodyClaimEnvelopePayload` carrying the claim ticket.
2. **Wire**: the on-wire message is small (claim envelope) and carries a `whizbang.is-claim` header plus a `whizbang.body-store` provider name and `whizbang.original-type` so receivers know how to find and rehydrate the original.
3. **Receiver**: detects the `whizbang.is-claim` header pre-deserialization, deserializes the wire bytes as the claim envelope, downloads the body via the matching `IMessageBodyStore`, verifies SHA-256 integrity, deserializes the bytes as the original envelope type, and proceeds as if no claim ever existed.

The receiver-side experience is transparent: receptors and perspectives see the original message; the claim handling is invisible.

Offload reduces what goes over the transport, not what the database holds: the `wh_outbox` and `wh_inbox` rows keep the full body until the message completes. The claim exists only on the wire and in the `wh_offload_claims` ledger, so size those tables for the original messages.

## End-to-end DI

```csharp{
title: "End-to-end body-offload DI wire-up"
description: "Registers a transport, an Azure Blob body store, and the body-offload post-serialize hook so any envelope over the threshold or transport ceiling auto-offloads via claim-check."
framework: "NET10"
category: "Offloads"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "claim-check", "azure-blob", "dependency-injection", "size-threshold", "post-serialize-hook"]
unverified: "end-to-end DI wire-up — composes transport, Azure Blob offload, and hook registration across packages; no single behavior under test"
}
services.AddWhizbangRabbitMQ(opts => { /* … */ });   // or AddWhizbangAzureServiceBus

// Whizbang.Storage.AzureBlob registers the store, the hook and the selector (#2502); with it referenced,
// Whizbang:Storage:AzureBlob and its Offloads section in configuration do the same with no call.
services.AddWhizbangAzureBlobStorage(storage => {
  storage.ConnectionString = builder.Configuration.GetConnectionString("Storage");
  storage.Offloads = new AzureBlobOffloadOptions {
    ProviderName  = "azure-blob-prod",
    ContainerName = "whizbang-offload-bodies",
  };
});

services.Configure<MessageBodyOffloadOptions>(opts => {
  opts.SizeThresholdBytes = 64 * 1024;   // 25% of ASB Standard 256 KB
  opts.ActiveCleanup      = false;       // default: the passive sweep deletes old bodies
});
```

That's the complete wire-up. From this point, any envelope that exceeds 64 KB OR the transport's `MaxMessageSizeBytes` (whichever is smaller) auto-offloads. Below threshold, the inline path runs with zero overhead.

## The post-serialize hook chain

Body offload is implemented as a **post-serialize hook** on the publish strategy. The chain runs after the envelope serializes to bytes but before the transport's wire-send, so the offload hook sees the actual byte size — no estimation, no guessing.

```csharp{
title: "The IPostSerializeHook contract"
description: "Defines the post-serialize hook interface whose ordered chain runs on the serialized bytes before wire-send, letting body offload (Order 1000) measure and substitute the actual payload."
framework: "NET10"
category: "Offloads"
difficulty: "ADVANCED"
tags: ["post-serialize-hook", "body-offload", "claim-check", "hook-chain", "extensibility"]
unverified: "interface declaration — no behavior to assert; the ordered hook chain that runs these is exercised by PostSerializeHookChainTests"
}
public interface IPostSerializeHook {
  /// Lower runs first. Conventions:
  ///   100 = observability / size measurement
  ///   500 = compression / encoding
  ///   1000 = body offload / claim-check
  ///   2000 = encryption / signing
  int Order { get; }

  Task<PostSerializeResult> RunAsync(PostSerializeContext context, CancellationToken cancellationToken);
}
```

Each hook receives the current `(envelope, bytes, content-type, transport-max-size, JsonSerializerOptions, destination)` and may return a `PostSerializeResult` that replaces any of them and/or merges additional headers into the destination metadata.

`BodyOffloadPostSerializeHook` (Order 1000) is the built-in body-offload implementation. Custom hooks can compose alongside it.

Order is about the wire, not the store. A hook at 2000 runs after the offload hook, so what it sees and can protect is the small claim envelope that goes on the wire. It cannot protect the body: by the time it runs, the body has already left the process for the store. A body that must not reach the store in the clear is sealed inside the offload path, before the upload call, not in a later hook slot. See [Sealing bodies before they reach the store](#sealing-bodies).

## Wire headers

When the offload hook substitutes the body, it stamps three headers on the destination metadata that the receiver uses to rehydrate:

| Header | Value | Purpose |
|---|---|---|
| `whizbang.is-claim` | `true` | Receiver-side switch: deserialize as `MessageEnvelope<BodyClaimEnvelopePayload>` when it is set. |
| `whizbang.body-store` | provider name | Receiver looks up the matching `IMessageBodyStore` via `GetKeyedService<IMessageBodyStore>(name)`. |
| `whizbang.original-type` | assembly-qualified envelope type | What to deserialize the downloaded bytes as after rehydrate. |

The `EnvelopeType` header (RabbitMQ) or application property (Azure Service Bus) names the type that is on the wire, which for an offloaded message is the **claim envelope**, `MessageEnvelope<BodyClaimEnvelopePayload>`. The original type is in `whizbang.original-type`. A broker rule of your own that matches the original type on `EnvelopeType` does not match an offloaded message; match `whizbang.original-type` as well.

## Receive-side rehydrate

`BodyClaimRehydrator.MaybeRehydrateAsync` is the receive-side counterpart. The `TransportConsumerWorker` calls it inline before serializing to inbox:

1. If `envelope.Payload is not BodyClaimEnvelopePayload`, pass through unchanged (the common case — cost is one type-check).
2. Otherwise: resolve the matching `IMessageBodyStore` by claim provider name. Unknown provider → terminal failure with `MessageFailureReason.BodyClaimProviderUnknown`. A claim with no `Cipher` descriptor at a receiver that [requires sealed bodies](#require-sealed) → terminal failure with `MessageFailureReason.BodyClaimUnsealed`, before anything is downloaded.
3. Download the bytes, bounded by `MessageBodyOffloadOptions.DownloadTimeout` (default 100 s). A transient download failure or timeout throws `BodyClaimDownloadException` — a **retryable** failure: the transport redelivers, and only after the max-delivery count is exhausted does the message dead-letter.
4. Compute SHA-256; compare against `claim.ContentHash`. Mismatch → terminal failure with `MessageFailureReason.BodyClaimIntegrityFailure`.
5. If the claim carries a `Cipher` descriptor, resolve the `IMessageBodyCipher` registered under the descriptor's cipher name and open the verified bytes. No cipher under that name → terminal failure with `MessageFailureReason.BodyClaimCipherUnknown`. The bytes do not authenticate under the described key → terminal failure with `MessageFailureReason.BodyClaimIntegrityFailure` (the stored bytes matched the hash, so the key or the descriptor is wrong, not the storage). See [Sealing bodies before they reach the store](#sealing-bodies).
6. Deserialize the downloaded (and, if sealed, opened) bytes as the original envelope type from `claim.OriginalTypeName`. The rehydrator reads with the host's options completed by the registry: every registered context answers first, then the host's own resolver. This is the same chain the transport uses to read an inline body, so an offloaded body is readable exactly when its inline form is. That includes a polymorphic member, such as a collective event's `TenantCollectiveScope`, whose metadata lives in a contracts assembly's context that the host's own options do not chain. {verified: BodyClaimRehydratorCrossContextTests.MaybeRehydrateAsync_CollectiveEventWithTenantScope_HostOptionsWithoutContractContext_RehydratesAsync, BodyClaimRehydratorCrossContextTests.OffloadedAndInline_SamePayload_StoreAndDispatchIdenticallyAsync} No JsonTypeInfo → terminal failure with `MessageFailureReason.SerializationError`.
7. Return the rehydrated envelope. The worker treats it as if no claim ever existed.

The Azure Blob provider stops reading at the size the claim declares, so a stored body larger than its claim is refused before it is held in memory in full; the claim's size is also what `MaxDownloadBytes` is compared with. {verified: AzureBlobStoreDownloadDeleteTests.DownloadAsync_BlobLargerThanItsClaim_StopsReadingAtTheClaimedSizeAsync, AzureBlobStoreDownloadDeleteTests.DownloadAsync_BlobOfExactlyItsClaimedSize_ReturnsEveryByteAsync}

Terminal rehydrate failures (steps 2, 4, 5, 6) are logged with their `MessageFailureReason` and the message is **dead-lettered**: the worker writes it to `wh_dead_letters` with the downloaded body, or with the claim when nothing was downloaded, and does not insert an inbox row. The transport message is acknowledged once that record is stored; if it cannot be stored, the batch fails and the message is delivered again.

## Sealing bodies before they reach the store {#sealing-bodies}
{verified: BodyOffloadCipherTests.Hook_WithACipher_UploadsSealedBytes_NeverThePlaintextAsync, BodyOffloadCipherTests.Rehydrate_SealedBody_VerifiesTheHashThenOpens_AndReturnsTheOriginalAsync}

The body store is pluggable, provider-backed, and long-lived, and it is frequently a different trust domain from the broker. The bodies that reach it are by definition the largest messages a system produces. With a cipher configured (`MessageBodyOffloadOptions.CipherName`), the upload call receives sealed bytes. The store cannot receive plaintext, because sealing happens inside the offload path before the upload is made, not in a hook slot that ordering may or may not place first. A sender that names a `CipherName` with no cipher registered under it fails loudly before any upload.

Sealing is opt-in. Without a `CipherName`, bodies are stored as they were serialized, and anyone who can read the store can read those messages. A host that registers body offload with a store but no cipher logs one warning at start, naming the store, so the choice is visible rather than inherited. The warning never blocks startup. {verified: UnsealedOffloadStartupWarningTests.AStoreWithNoCipher_WarnsOnceAtStartAsync, UnsealedOffloadStartupWarningTests.AStoreWithACipher_IsQuietAsync}

### Two checks, in the safe order

`MessageBodyClaim.ContentHash` stays a hash of the **stored** bytes. The receiver verifies the download against the hash first, and only then hands the bytes to the cipher, so nothing unverified reaches the cipher. The authenticated cipher then covers the plaintext. A tampered blob dead-letters on the hash before the cipher runs, and the existing dead-letter path is unchanged. {verified: BodyOffloadCipherTests.Rehydrate_TamperedStoredBytes_DeadLettersOnTheHash_BeforeTheCipherRunsAsync}

### The built-in cipher
{verified: AesGcmEnvelopeCipherTests.Seal_ThenOpen_ReturnsTheOriginalBodyAsync, AesGcmEnvelopeCipherTests.Open_UnderADifferentKeyEncryptionKey_ThrowsAsync}

`AesGcmEnvelopeCipher` is AES-256-GCM with envelope encryption:

- Every body gets a fresh 32-byte data key and a fresh 12-byte nonce.
- The data key is wrapped by an `IMessageBodyKeyWrapper` holding a key encryption key the store never holds, and it travels on the claim only in wrapped form.
- The stored bytes are the ciphertext followed by the 16-byte authentication tag. The per-body size overhead is that tag.
- The cipher name and the key identifier are bound into the tag as associated data, so a sealed body cannot be replayed under a different cipher registration or key label. From descriptor format 2 on, the body algorithm and the key-wrap algorithm are bound into both the tag and the wrapped key as well (see [The descriptor format](../security/cryptography#descriptor-format)).
- Opening refuses a data key that is not 32 bytes, whatever the key wrapper returned, and zeroes the buffer the wrapper handed back. {verified: AesGcmEnvelopeCipherTests.Open_WhenTheWrapperReturnsA16ByteKey_RefusesToOpenUnderAes128_NamingTheKeyAsync, AesGcmEnvelopeCipherTests.Open_ZeroesTheBufferTheWrapperReturnedAsync}

The descriptor is also kept beside the body in the store, so a [re-wrap](../security/cryptography#rewrap-command) can move it to a newer key; a receiver prefers the stored copy when it describes the same body. What travels on the claim is a `MessageBodyCipherDescriptor` in `MessageBodyClaim.Cipher`: the cipher name, the algorithm (`AES-256-GCM`), the key id (a vault key URI or a rotation label), the nonce, the wrapped data key, the descriptor's format version and the key-wrap algorithm. Never a key. An operator with read access to the container, a snapshot, or the account key sees ciphertext and a wrapped key they cannot unwrap. Destroying or rotating the key encryption key makes every body sealed under it unreadable, whether or not the blob was ever deleted. A claim without a descriptor downloads exactly as before, so existing bodies and stores are unaffected. {verified: AesGcmEnvelopeCipherTests.Descriptor_NamesTheCipherAlgorithmAndKey_AndNeverHoldsTheKeyAsync, BodyOffloadCipherTests.Claim_WithoutADescriptor_DeserializesFromTheOldShapeAsync}

### Registering the cipher on both sides

The cipher is resolved by name on both sides, the same way the body store is resolved by provider name. The sender names it in `MessageBodyOffloadOptions.CipherName`. Every receiver that rehydrates its claims registers the same cipher name over the same key encryption key, or it dead-letters the claim with `MessageFailureReason.BodyClaimCipherUnknown`. A wrong or rotated key fails to open, and the receiver dead-letters as an integrity failure with a description that names the cipher and the key id. {verified: BodyOffloadCipherTests.Rehydrate_CipherNotRegisteredOnTheReceiver_DeadLettersAsCipherUnknownAsync, BodyOffloadCipherTests.Rehydrate_WrongKeyOnTheReceiver_DeadLettersAsIntegrityFailure_NamingTheKeyAsync}

Three registrations exist:

- `AddWhizbangMessageBodyCipher<TCipher>(name)` registers any `IMessageBodyCipher` implementation as a keyed singleton.
- `AddWhizbangAesGcmBodyCipher(name, keyId, keyEncryptionKey)` registers the built-in cipher over a 32-byte key encryption key the host supplies (`LocalAesKeyWrapper`). Suitable for development and for hosts that manage their own key material.
- `AddWhizbangAesGcmBodyCipher(name, sp => wrapper)` registers the built-in cipher over a key wrapper built from the container. This is how a vault-backed wrapper keeps the key encryption key out of the process entirely.

The key never comes from source. Read it from the host's secret store:

```csharp{
title: "Register the AES-256-GCM body cipher on the sender and the receiver"
description: "Both sides register the same cipher name over the same key encryption key, read from the host's secret store; the sender additionally names the cipher in MessageBodyOffloadOptions so every offloaded body is sealed before upload."
framework: "NET10"
category: "Offloads"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "claim-check", "encryption", "aes-gcm", "envelope-encryption", "dependency-injection"]
tests: ["BodyOffloadCipherTests.AddWhizbangAesGcmBodyCipher_ResolvesByName_WithTheContainerBuiltWrapperAsync", "BodyOffloadCipherTests.Hook_WithACipher_UploadsSealedBytes_NeverThePlaintextAsync", "BodyOffloadCipherTests.Rehydrate_SealedBody_VerifiesTheHashThenOpens_AndReturnsTheOriginalAsync"]
}
// The key encryption key is 32 bytes, base64 in the host's secret store; never a literal in source.
var keyEncryptionKey = Convert.FromBase64String(
  builder.Configuration["Offload:BodyKeyEncryptionKey"]
    ?? throw new InvalidOperationException("Offload:BodyKeyEncryptionKey is not configured"));

// Sender: seal every offloaded body before it is uploaded.
services.AddWhizbangAzureBlobStorage(storage => storage.Offloads = new AzureBlobOffloadOptions { ProviderName = "azure-blob-prod" /* … */ });
services.AddWhizbangAesGcmBodyCipher("body-aes-v1", keyId: "kek-v1", keyEncryptionKey);

services.Configure<MessageBodyOffloadOptions>(opts => {
  opts.CipherName   = "body-aes-v1";   // null (the default) stores bodies as serialized
});

// Receiver: the same provider name and the same cipher name, over the same key.
services.AddWhizbangAzureBlobStorage(storage => storage.Offloads = new AzureBlobOffloadOptions { ProviderName = "azure-blob-prod" /* … */ });
services.AddWhizbangAesGcmBodyCipher("body-aes-v1", keyId: "kek-v1", keyEncryptionKey);
```

A vault-backed wrapper implements `IMessageBodyKeyWrapper`. The key encryption key never leaves the vault; the process only ever sees per-body data keys, and it zeroes those after use:

```csharp{
title: "A vault-backed IMessageBodyKeyWrapper"
description: "Wraps and unwraps per-body data keys through the host's key service so the key encryption key never enters the process; an unknown or retired key surfaces as a CryptographicException, which the receiver dead-letters as an integrity failure."
framework: "NET10"
category: "Offloads"
difficulty: "ADVANCED"
tags: ["body-offload", "encryption", "envelope-encryption", "key-wrapper", "key-vault"]
unverified: "illustrative vault-backed wrapper over a host-specific key client; the IMessageBodyKeyWrapper contract is exercised through LocalAesKeyWrapper in AesGcmEnvelopeCipherTests"
}
public sealed class VaultKeyWrapper : IMessageBodyKeyWrapper {
  private readonly IKeyVaultClient _vault;   // the host's key service client

  public VaultKeyWrapper(IKeyVaultClient vault, string keyId) {
    _vault = vault;
    KeyId = keyId;   // a key URI or a rotation label; recorded on the claim, never the key
  }

  public string KeyId { get; }

  // Names the wrap scheme on every descriptor, so a cipher holding several wrappers opens
  // each body with the one that wrapped it.
  public string WrapAlgorithm => "VAULT-RSA-OAEP-256";

  // associatedData is what the cipher binds beside the key id (its name and algorithms, from
  // descriptor format 2 on). Pass it to the vault when its wrap supports associated data.
  public async ValueTask<ReadOnlyMemory<byte>> WrapAsync(
      ReadOnlyMemory<byte> dataKey, ReadOnlyMemory<byte> associatedData, CancellationToken cancellationToken = default) =>
    await _vault.WrapKeyAsync(KeyId, dataKey, cancellationToken);

  public async ValueTask<ReadOnlyMemory<byte>> UnwrapAsync(
      ReadOnlyMemory<byte> wrappedDataKey, string keyId, ReadOnlyMemory<byte> associatedData,
      CancellationToken cancellationToken = default) {
    // Unwrap under the key the CLAIM names, so a body sealed before a rotation still opens
    // while the old key exists, and fails as CryptographicException once it is destroyed.
    try {
      return await _vault.UnwrapKeyAsync(keyId, wrappedDataKey, cancellationToken);
    } catch (KeyNotFoundException ex) {
      throw new CryptographicException($"Key '{keyId}' is unknown or retired.", ex);
    }
  }
}

services.AddWhizbangAesGcmBodyCipher("body-aes-v1",
  sp => new VaultKeyWrapper(sp.GetRequiredService<IKeyVaultClient>(), "https://vault.example/keys/body-kek"));
```

### Configuring the cipher from settings {#cipher-from-settings}
{verified: BodyCipherFromConfigurationTests.WithANameAndAKey_RegistersTheAesGcmCipherByName_AndNamesItOnTheOptionsAsync, BodyCipherFromConfigurationTests.WithoutACipherName_RegistersNoCipher_AndLeavesTheOptionsAloneAsync, AzureBlobOffloadFromConfigurationTests.FromConfiguration_WithACipherInSettings_BindsTheCipherName_AndRegistersTheCipherAsync}

Hosts that offload from configuration (with `Whizbang.Storage.AzureBlob` referenced, or the earlier `AddWhizbangAzureBlobOffloadsFromConfiguration`) get the built-in cipher from the same settings, with no consumer code; a registration that runs before configuration can be read uses `AddWhizbangBodyCipherFromConfiguration()` with no argument, which reads it when the container is built. `AddWhizbangBodyCipherFromConfiguration` reads the `Whizbang:BodyOffload` section, registers `AesGcmEnvelopeCipher` under the configured name, and names it on `MessageBodyOffloadOptions` so the send side seals. Without a cipher name, nothing is registered and bodies are stored as serialized, exactly as before.

| Setting | Environment variable form | Value |
|---|---|---|
| `Whizbang:BodyOffload:CipherName` | `Whizbang__BodyOffload__CipherName` | The cipher's name, recorded on every claim; for example `body-aes-v1`. Not a secret. |
| `Whizbang:BodyOffload:Cipher:KeyId` | `Whizbang__BodyOffload__Cipher__KeyId` | The rotation label of the current key encryption key, recorded on every claim; for example `kek-2026-09`. Not a secret. |
| `Whizbang:BodyOffload:Cipher:KeyEncryptionKey` | `Whizbang__BodyOffload__Cipher__KeyEncryptionKey` | The current key encryption key: 32 bytes, base64 (44 characters). A secret. |
| `Whizbang:BodyOffload:Cipher:PreviousKeyId` | `Whizbang__BodyOffload__Cipher__PreviousKeyId` | During a rotation window, the label of the key being retired. Not a secret. |
| `Whizbang:BodyOffload:Cipher:PreviousKeyEncryptionKey` | `Whizbang__BodyOffload__Cipher__PreviousKeyEncryptionKey` | During a rotation window, the key being retired, same form as the current one. A secret. |
| `Whizbang:BodyOffload:Cipher:RetiredKeys:<n>:KeyId` | `Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyId` | Any number of further retired labels, `N` counting from 0. Not a secret. |
| `Whizbang:BodyOffload:Cipher:RetiredKeys:<n>:KeyEncryptionKey` | `Whizbang__BodyOffload__Cipher__RetiredKeys__0__KeyEncryptionKey` | The retired key for the same `N`. A secret. |
| `Whizbang:BodyOffload:Cipher:SealFormatVersion` | `Whizbang__BodyOffload__Cipher__SealFormatVersion` | The descriptor format new seals use: `1` or `2`. Unset means 2. Set `1` while any receiver runs a release before 0.8901.0, which cannot read format 2. See [The descriptor format](../security/cryptography#descriptor-format). |

Misconfiguration fails at startup and names the setting, because a cipher that silently did not engage would store plaintext under a sealed label:

- A cipher name without a key, or without a key id, throws. {verified: BodyCipherFromConfigurationTests.WithANameButNoKey_ThrowsAtStartup_NamingTheSettingAsync, BodyCipherFromConfigurationTests.WithANameAndAKeyButNoKeyId_ThrowsAtStartup_NamingTheSettingAsync}
- A key that is not base64, or not 32 bytes once decoded, throws. {verified: BodyCipherFromConfigurationTests.WithAKeyThatIsNotBase64OrNot32Bytes_ThrowsAtStartup_NamingTheSettingAsync}
- A previous key id without the previous key, or the reverse, throws. {verified: BodyCipherFromConfigurationTests.WithAPreviousKeyId_ButNoPreviousKey_ThrowsAtStartupAsync, RotatingAesKeyWrapperTests.Constructor_RejectsHalfAWindow_AndTheSameIdForBothKeysAsync}
- A retired key with only one of its two settings, two keys under one label, or a seal format other than 1 or 2 throws. {verified: MessageBodyKeyringTests.Settings_ARetiredKeyIdThePreviousKeyAlreadyUses_FailsAtStartupAsync}

#### Rotating the key
{verified: BodyCipherFromConfigurationTests.WithAPreviousKey_OpensABodySealedUnderThePreviousKeyId_AndSealsUnderTheCurrentAsync, BodyCipherFromConfigurationTests.AfterTheWindow_ABodySealedUnderTheRetiredKey_FailsToOpenAsync, RotatingAesKeyWrapperTests.KeyId_IsTheCurrentKeyId_AndWrap_UsesTheCurrentKeyAsync, RotatingAesKeyWrapperTests.Unwrap_UnderThePreviousKeyId_UsesThePreviousKeyAsync, RotatingAesKeyWrapperTests.Unwrap_UnderAnUnknownKeyId_ThrowsCryptographicAsync}

A body opens only under the key its claim names. `RotatingAesKeyWrapper` is a keyring: it seals under the current key and opens under the current key or any retired one (`PreviousKeyId` and every `RetiredKeys:N` entry), chosen by the key id the claim names. A rotation is three settings changes, in this order:

1. Move the current key and its label to a retired entry (`PreviousKeyId` and `PreviousKeyEncryptionKey`, or the next `RetiredKeys:N`), and put the new key and its new label in `KeyId` and `KeyEncryptionKey`. Roll every sending and receiving service. New bodies seal under the new label; bodies already sealed still open, however many rotations ago.
2. Wait until no body sealed under the old label remains: the passive expiry (`PassiveExpiry`, 30 days by default) is the upper bound, and active cleanup shortens it.
3. Remove the retired key's two settings and roll again. A body sealed under the retired label now fails to open and dead-letters as an integrity failure naming the key id, which is the intended outcome for anything that outlived the window.

How often to rotate, re-wrapping format 2 bodies so a retired key can go sooner, and the health warning that says a key is due are on [Cryptography and post-quantum readiness](../security/cryptography#keyring).

#### Requiring sealed bodies {#require-sealed}
{verified: BodyOffloadCipherTests.Rehydrate_UnsealedClaim_WhenTheReceiverRequiresSealing_DeadLettersWithoutDownloadingAsync, BodyOffloadCipherTests.Rehydrate_SealedClaim_WhenTheReceiverRequiresSealing_OpensAsync, BodyOffloadCipherTests.Rehydrate_UnsealedClaim_ByDefault_StillRehydratesAsync}

A receiver reads a claim that carries no cipher descriptor as a body stored in the clear. That is what lets senders be moved to sealing one at a time, and it also means that whoever can write the store and send a claim can hand an encrypting receiver a body in the clear: the hash in the claim is the sender's, so it proves nothing about who wrote the bytes. Once every sender a receiver hears from seals, set `RequireSealedBodies` on that receiver. A claim with no descriptor is then refused as `BodyClaimUnsealed`, before the body is fetched.

```json{
title: "Refusing unsealed bodies"
description: "Set on a receiver once every sender it hears from seals."
category: "Offloads"
difficulty: "BEGINNER"
tags: ["body-offload", "encryption", "configuration"]
}
{
  "Whizbang__BodyOffload__RequireSealedBodies": "true"
}
```

It is off by default. Bodies are stored as serialized unless `CipherName` is set, so a deployment that offloads personal or regulated data sets both.

#### Operations checklist {#cipher-operations}

For the team that owns secrets and deployments. Nothing here requires a code change on the consumer.

1. Generate the key encryption key once: `openssl rand -base64 32`. Store it in the secret store the services already read from.
2. Provide the three settings to every service that sends or receives offloaded bodies, using the same value of each on all of them. A service without the key, or with a different one, dead-letters the claim instead of reading it; a service with a different cipher name dead-letters it as `BodyClaimCipherUnknown`.
3. Keep the two labels stable. They are recorded on every claim; changing a label without changing the key is a rotation with no new key and breaks bodies already sealed.
4. Plan the rotation window above before the first rotation, and keep the previous key available until the window has drained.
5. Once every sender seals, set `RequireSealedBodies` on each receiver ([above](#require-sealed)).
6. The blob container needs nothing new. The store keeps receiving bytes; they are ciphertext now. An operator with read access to the container, a snapshot, or the account key sees ciphertext and a wrapped key they cannot unwrap.

```json{
title: "The five cipher settings, as environment variables"
description: "The complete operator-side configuration for the built-in cipher during a rotation window; outside a window the two previous-key entries are absent."
category: "Offloads"
difficulty: "BEGINNER"
tags: ["body-offload", "encryption", "configuration", "key-rotation", "operations"]
}
{
  "Whizbang__BodyOffload__CipherName": "body-aes-v1",
  "Whizbang__BodyOffload__Cipher__KeyId": "kek-2026-09",
  "Whizbang__BodyOffload__Cipher__KeyEncryptionKey": "<44 base64 characters from the secret store>",
  "Whizbang__BodyOffload__Cipher__PreviousKeyId": "kek-2026-08",
  "Whizbang__BodyOffload__Cipher__PreviousKeyEncryptionKey": "<the key being retired>"
}
```

What is tested and working: the built-in AES-256-GCM cipher (seal, open, tamper detection, wrong key, wrong key id, wrong cipher name, wrong algorithm, a data key of the wrong length), both descriptor formats in a mixed fleet, the local key wrapper, the keyring with any number of retired keys, re-wrap, the wrap budget, registration by name from code and from settings, every startup validation above, and the end-to-end path through the offload hook and the rehydrator. What is not in the library: a vault-backed key wrapper; the example above is illustrative, and a host that needs the key encryption key to stay in a vault writes that wrapper against `IMessageBodyKeyWrapper`.

## Passive cleanup {#passive-cleanup}

By default, Whizbang removes offloaded bodies itself. Each upload is recorded in the `wh_offload_claims` ledger, and the maintenance worker deletes every body older than `PassiveExpiry` (30 days), then its ledger row. Nothing depends on a subscriber having finished, so this is safe with any number of subscribers.

| Setting (`Whizbang:BodyOffload`) | Default | What it does |
|---|---|---|
| `PassiveExpiry` | 30 days | Age at which a body is deleted. Read at each sweep, so a change also applies to bodies already stored. `null` turns the sweep off. |
| `PassiveSweepClaimWindow` | 1 hour | Least time between two sweeps of the service. One instance sweeps per window. |
| `PassiveSweepBatchSize` | 500 | Ledger rows read per batch. |
| `PassiveSweepMaxBatchesPerCycle` | 10 | Most batches in one maintenance cycle. A larger backlog carries on in later cycles. |

`PassiveExpiry` must be longer than the transport's dead-letter retention plus the time you need to recover a message. A message replayed after its body is gone cannot be read.

A lifecycle rule on the storage account is a backstop for a body the ledger does not know, such as one uploaded just before a crash. Set it longer than `PassiveExpiry`. With `PassiveExpiry` set to `null` it is the only cleanup.

## Active cleanup {#active-cleanup}

:::warning
Use active cleanup only when each message has **one** subscriber. The first subscriber to store the message deletes the body. Another that has not downloaded it yet can no longer read it: its download fails, the transport redelivers the message, and it ends in the broker's dead-letter queue.
:::

When `ActiveCleanup = true`, the consumer worker fires `IMessageBodyStore.DeleteAsync(claim)` **after the inbox row commits**, in a fresh DI scope, in the background: the receive path does not wait for it, but the worker's stop does, so a delete still running at shutdown finishes before the host disposes the service provider ([#1721](https://github.com/whizbang-lib/whizbang/issues/1721)). The message has not been processed yet at that point, and no lifecycle hook is involved. A failed inbox INSERT never deletes a body that's still needed for redelivery. Deleting a body that is already gone is not an error (`MessageBodyDeleteOptions.IgnoreMissing`, default `true`), and the passive sweep removes a body whose delete failed.
{verified: TransportConsumerWorkerBodyOffloadTests.BatchHandler_ActiveCleanupInFlight_WorkerStopWaitsForItBeforeTheContainerIsDisposedAsync}

## Built-in providers

- **`Whizbang.Offloads.InMemory`** — dev/test/fixture provider. Bodies live in a process-local `ConcurrentDictionary`. Not suitable for production: bodies don't cross processes, no durability. Mirrors the in-process transport (`InProcessTransport`) in role: a process-local stand-in for dev/test.
- **`Whizbang.Storage.AzureBlob`** — production provider (the earlier `Whizbang.Offloads.AzureBlob` is a shim over it this release), active from `Whizbang:Storage:AzureBlob` with no call. Wraps `Azure.Storage.Blobs`. Works identically against the Azurite emulator and live Azure Blob; the connection string distinguishes them via standard Azure SDK conventions. Supports optional Hot/Cool/Cold/Archive access tiers and a defensive `MaxDownloadBytes` cap.

Custom providers implement `IMessageBodyStore` and register via `AddWhizbangMessageBodyStore<TStore>(name)`. The interface is three storage methods (`UploadAsync`, `DownloadAsync`, `DeleteAsync`), each accepting an optional per-call options record so providers can expose features like custom metadata, container overrides, or per-blob TTL without bloating the core contract, plus a default-implemented `CheckConnectivityAsync` reachability probe (returns `true` unless a remote provider overrides it) used by the managed-resource health model.

## Failure semantics

| Failure mode | Reason code | Behavior |
|---|---|---|
| Body exceeds transport ceiling AND no offload hook configured | `MessageFailureReason.MessageBodyTooLarge` | `TransportPublishStrategy` returns `Success=false` pre-flight; outbox row stays put. |
| The body of a message cannot be uploaded | from the error that was caught | Publish-side: that message fails and is retried. The messages behind it on its stream wait for the retry and use up no attempt; other streams go out ([#3469](https://github.com/whizbang-lib/whizbang/issues/3469)). {verified: TransportPublishStrategyHookChainTests.PublishBatchAsync_AnItemThatCannotBePrepared_HoldsWhatIsBehindItOnItsStreamAsync} |
| Receiver doesn't have the sender's `whizbang.body-store` provider registered | `MessageFailureReason.BodyClaimProviderUnknown` | Terminal — logged (with remediation pointer at `AddWhizbang*Offload(name)`) and dead-lettered. |
| Body download fails transiently or exceeds `DownloadTimeout` | — (`BodyClaimDownloadException`) | **Retryable** — transport redelivery, not immediate dead-letter; DLQ only after the transport's max-delivery count is exhausted. |
| Downloaded body's SHA-256 doesn't match `claim.ContentHash` | `MessageFailureReason.BodyClaimIntegrityFailure` | Terminal — refuses to process potentially-tampered payload; logged and dead-lettered. |
| Sender names a `MessageBodyOffloadOptions.CipherName` with no cipher registered under it | (`InvalidOperationException` from the offload hook) | Publish-side: fails loudly before any upload, so nothing reaches the store in the clear. {verified: BodyOffloadCipherTests.Hook_CipherNamedButNotRegistered_FailsLoudlyBeforeUploadingAsync} |
| Receiver doesn't have the claim's cipher name registered | `MessageFailureReason.BodyClaimCipherUnknown` | Terminal, logged (with remediation pointer at `AddWhizbangMessageBodyCipher` / `AddWhizbangAesGcmBodyCipher`) and dead-lettered. {verified: BodyOffloadCipherTests.Rehydrate_CipherNotRegisteredOnTheReceiver_DeadLettersAsCipherUnknownAsync} |
| Sealed body doesn't authenticate under the descriptor's key (wrong or rotated key encryption key, altered descriptor) | `MessageFailureReason.BodyClaimIntegrityFailure` | Terminal; the description names the cipher and key id and states that the storage matched the hash; logged and dead-lettered. {verified: BodyOffloadCipherTests.Rehydrate_WrongKeyOnTheReceiver_DeadLettersAsIntegrityFailure_NamingTheKeyAsync} |
| No `JsonTypeInfo` registered for `claim.OriginalTypeName` | `MessageFailureReason.SerializationError` | Terminal — logged and dead-lettered; consumer needs the type registered in a `JsonSerializerContext`. |

## Composite events + body offload

The body-offload pattern pairs particularly well with [composite events](/v1.0.0/fundamentals/messaging/composite-events): a 5,000-inner-event composite easily exceeds the 256 KB Azure Service Bus Standard ceiling. With body offload configured, the composite envelope's serialized form auto-uploads to blob storage and a small claim envelope flows on the wire. The receiver rehydrates, expands the composite into N inner events, and proceeds normally — fan-out + claim-check working transparently together.

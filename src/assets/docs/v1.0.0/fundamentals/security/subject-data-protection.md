---
title: "Subject Data Protection"
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Security
order: 12
description: >-
  Encrypt the members of commands, events and perspective models that hold a subject's sensitive data under a key per
  (subject, data class, purpose), held outside the service's database, and erase that data everywhere by destroying
  the key (crypto-shredding for GDPR and similar obligations).
tags: 'security, gdpr, crypto-shredding, data-protection, right-to-erasure, protected-data, subject-keys, aes-256-gcm, key-store'
codeReferences:
  - src/Whizbang.Data.Postgres/DataProtection/SubjectIdentity.cs
  - src/Whizbang.Core/Attributes/DataClass.cs
  - src/Whizbang.Core/Attributes/DataSubjectAttribute.cs
  - src/Whizbang.Core/Attributes/DataSubjectIdAttribute.cs
  - src/Whizbang.Core/Attributes/ProtectedAttribute.cs
  - src/Whizbang.Core/DataProtection/ISubjectKeyStore.cs
  - src/Whizbang.Core/DataProtection/SubjectKeyRef.cs
  - src/Whizbang.Core/DataProtection/SubjectKeySelector.cs
  - src/Whizbang.Core/DataProtection/SubjectKey.cs
  - src/Whizbang.Core/DataProtection/SubjectKeyVersion.cs
  - src/Whizbang.Core/DataProtection/ISubjectKeyRotator.cs
  - src/Whizbang.Core/DataProtection/SubjectKeyRotator.cs
  - src/Whizbang.Core/DataProtection/ProtectedEnvelopeRewriter.cs
  - src/Whizbang.Core/DataProtection/ISubjectKeyCache.cs
  - src/Whizbang.Core/DataProtection/SubjectKeyCache.cs
  - src/Whizbang.Core/DataProtection/IFieldCipher.cs
  - src/Whizbang.Core/DataProtection/AesGcmFieldCipher.cs
  - src/Whizbang.Core/DataProtection/ProtectedFieldConverter.cs
  - src/Whizbang.Core/DataProtection/ProtectedDocumentFieldConverter.cs
  - src/Whizbang.Core/DataProtection/ProtectedDocuments.cs
  - src/Whizbang.Core/DataProtection/ProtectedClientOutput.cs
  - src/Whizbang.Core/DataProtection/DataProtectionOptions.cs
  - src/Whizbang.Core/Attributes/ProtectedStorage.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/ProtectedDocumentMembers.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/ProtectedReadInterceptor.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/ProtectedQueryRewriter.cs
  - src/Whizbang.Core/DataProtection/ProtectedStorageConversions.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRewriteSettlement.cs
  - src/Whizbang.Data.Postgres/DataProtection/PerspectiveProtectedForms.cs
  - src/Whizbang.Data.Postgres/DataProtection/PerspectiveProtectedFormsWorker.cs
  - src/Whizbang.Data.Postgres/DataProtection/PerspectiveProtectedFormsStartupStep.cs
  - src/Whizbang.Data.Postgres/Migrations/1561_AProtectedMembersStoredFormIsRecordedUntilItsRowsAreRewritten.sql
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/ProtectedQueryCompiler.cs
  - src/Whizbang.Data.EFCore.Postgres/Functions/ProtectedIndexTranslator.cs
  - src/Whizbang.Core/DataProtection/ProtectedIndex.cs
  - src/Whizbang.Core/DataProtection/ProtectedIndexSlice.cs
  - src/Whizbang.Generators/ProtectedQueryAnalyzer.cs
  - src/Whizbang.Core/DataProtection/ProtectedPayloadLeases.cs
  - src/Whizbang.Core/DataProtection/ProtectedTypes.cs
  - src/Whizbang.Core/DataProtection/ProtectedDataException.cs
  - src/Whizbang.Core/DataProtection/DataProtectionServiceCollectionExtensions.cs
  - src/Whizbang.Core/DataProtection/SubjectKeyStoreStartupStep.cs
  - src/Whizbang.Core/Messaging/IAuthorRegistry.cs
  - src/Whizbang.Data.Postgres/DataProtection/PostgresSubjectKeyStore.cs
  - src/Whizbang.Data.Postgres/DataProtection/SubjectKeyDatabaseOptions.cs
  - src/Whizbang.Data.Postgres/DataProtection/SubjectKeyDatabaseServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/DataProtection/SubjectKeyDatabaseStartupStep.cs
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Core/DataProtection/ISubjectEraser.cs
  - src/Whizbang.Core/DataProtection/SubjectEraser.cs
  - src/Whizbang.Core/DataProtection/SubjectErasure.cs
  - src/Whizbang.Core/DataProtection/SubjectErasedSignal.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureFollower.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureFollowerOptions.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureCascade.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureCascadeContracts.cs
  - src/Whizbang.Data.Postgres/DataProtection/PostgresSubjectErasureStore.cs
  - src/Whizbang.Core/Lifecycle/StreamPrefixTruncator.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureOrigin.cs
  - src/Whizbang.Core/DataProtection/ISubjectErasureScheduler.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureScheduler.cs
  - src/Whizbang.Core/DataProtection/ScheduledSubjectErasure.cs
  - src/Whizbang.Data.Postgres/DataProtection/ScheduledSubjectErasureReceptor.cs
  - src/Whizbang.Data.Postgres/DataProtection/PostgresPendingSubjectErasureCatalog.cs
  - src/Whizbang.Core/DataProtection/ISubjectRetentionSweeper.cs
  - src/Whizbang.Core/DataProtection/SubjectRetentionSweeper.cs
  - src/Whizbang.Testing/Contracts/SubjectKeyStoreContractTests.cs
  - src/Whizbang.Core/DataProtection/SubjectRetentionOptions.cs
  - src/Whizbang.Core/DataProtection/SubjectRetentionWorker.cs
  - src/Whizbang.Core/DataProtection/SubjectDataProtectionMetrics.cs
testReferences:
  - tests/Whizbang.Central.Tests/SubjectIdentityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/ProtectedFormsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/PerspectiveProtectedFormsTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ProtectedStorageChangeTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedStorageConversionsTests.cs
  - tests/Whizbang.Central.Integration.Tests/SubjectPseudonymizationTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/AesGcmFieldCipherTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/DataProtectionServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/GeneratedProtectionTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedFieldConverterTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedDocumentFieldConverterTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedClientOutputTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ProtectedClientOutputDocumentTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/GraphQLProtectedLensTests.cs
  - tests/Whizbang.SignalR.Tests/DependencyInjection/SignalRProtectedPayloadTests.cs
  - tests/Whizbang.Transports.FastEndpoints.Tests/Unit/ProtectedResponseJsonTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedStorageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/ProtectedProjectionsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DataProtection/DapperProtectedProjectionsTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ProtectedEventDrainTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ProtectedModelSaveSeamTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedModelKeyPrefetchTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/ProtectedQueryRewriterTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedIndexTests.cs
  - tests/Whizbang.Generators.Tests/ProtectedQueryAnalyzerTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedPayloadLeasesTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedTypesTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyCacheTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyDatabaseRegistrationTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyRefTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeySelectorTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyStoreDefaultsTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyStoreStartupStepTests.cs
  - tests/Whizbang.Core.Unit.DataProtection.Tests/ProtectedTypeStartupCheckTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DataProtection/PostgresSubjectKeyStoreTests.cs
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/ProtectedDataGeneratorTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectEraserTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectErasureFollowerTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectErasureCascadeTests.cs
  - tests/Whizbang.Core.Component.Tests/DataProtection/SubjectErasureFollowerLoopTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DataProtection/PostgresSubjectKeyStoreErasureFeedTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ErasureCascadeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/StreamPrefixTruncatorCryptoShredTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectErasureSchedulerTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectRetentionSweeperTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectKeyStoreAgeBoundTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/SubjectDataProtectionMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/DataProtection/SubjectRetentionWorkerTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/ScheduledErasureTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/RetentionSweepTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DataProtection/ScheduledSubjectErasureRegistrationTests.cs
---

# Subject Data Protection

An event-sourced log is append-only, and a right to erasure asks you to forget a person. Deleting their events
breaks replay and still does not erase them: the bytes live on in the write-ahead log, in replicas, in backups and in
every broker copy of the message. Whizbang answers with **crypto-shredding**. Each member that holds a subject's
sensitive data is encrypted under a key that belongs to that subject, the key is kept outside the database that holds
the data, and erasing the subject means destroying the key. The ciphertext stays where it is, the events still replay,
and the protected values can never be read again, wherever a copy of them went.

A **subject** is any entity whose data you protect: a person, a company, an account. **Protected data** is any
classification you choose; personal data under GDPR is the flagship case, not the only one.

:::new
This page describes subject data protection as it stands: protected members of **commands and events**, protected
members of **perspective models** stored [sealed or plaintext](#protected-projections), the key store, the key cache,
the separate-database key provider, [output to callers](#output-to-callers), [erasing a subject](#erasing-a-subject)
with the erasure feed and the cascade every service runs, [scheduled erasure](#scheduled-erasure), [retention](#retention), [key rotation](#key-rotation)
(the key encryption key, data-key versions and eager re-encryption) and the [meters](#metrics). What is still to come is listed under [What is planned](#what-is-planned).
:::

## The short version

You do two things:

1. **Declare** which members are protected and whose data they are, with attributes.
2. **Register** a key store, with one call.

Everything else belongs to the pipeline. The dispatcher resolves the keys a message needs before it serializes it, the
event store and the perspective drain resolve them before they read it, the generated converters seal and open each
member, and analyzers refuse a declaration that could leave a value unprotected. Application code never fetches,
holds or passes a key, so there is no helper to forget.

```csharp{title="Protected event and registration" description="Declare protected members on an event and register the separate-database key store; the pipeline does the rest." framework="NET10" category="Security" difficulty="BEGINNER" tags=["gdpr", "crypto-shred", "data-protection"] nugetPackages=["Whizbang.Core", "Whizbang.Data.Postgres"] tests=["ProtectedDataGeneratorTests", "SubjectKeyDatabaseRegistrationTests"]}
using Whizbang.Core;
using Whizbang.Core.Attributes;
using Whizbang.Data.Postgres.DataProtection;

namespace MyApp.Customers;

public sealed record CustomerRegistered(
    [DataSubjectId] Guid CustomerId,
    [Protected(DataClass.PersonalData)] string FullName,
    [Protected(DataClass.Financial)] string TaxId,
    [Protected(DataClass.PersonalData, purpose: "Marketing")] string? AdInterests,
    string CountryCode) : IEvent;

// Program.cs
builder.Services.AddWhizbangSubjectKeyDatabase();   // reads Whizbang:DataProtection:KeyDatabase
```

`CountryCode` is not protected and stays readable. `FullName` and `TaxId` are sealed under two different keys of the
same customer, so the personal data can be erased while the financial record is kept for its retention period.
`AdInterests` has a key of its own, so withdrawing marketing consent erases only that value.

## Declaring protected data {#declaring-protected-data}

Three attributes in `Whizbang.Core.Attributes` declare the contract. The source generator reads them at build time and
emits the converters; nothing is discovered by reflection at run time.

| Attribute | On | Meaning |
|---|---|---|
| `[DataSubjectId]` | a property, a field or a record's primary-constructor parameter | The member that identifies the subject the message's protected data belongs to. It is a `Guid`, a `Guid?` or a Whizbang id, and it always stays readable. |
| `[Protected(dataClass, purpose: ...)]` | a property, a field or a record's primary-constructor parameter | A member whose value is encrypted under its subject's key for (subject, class, purpose). |
| `[DataSubject]` | a class or struct | Marks a type as representing a subject. Informational in this release. |

Some rules the analyzers hold you to:

- **No `[property: ...]` specifier is needed.** On a positional record a bare attribute binds to the constructor
  parameter; on a class it binds to the property. The generator reads the union of both, so a `[Protected]` member is
  never left unencrypted because its attribute landed on the parameter rather than the property.
- **Every protected member has a subject.** A type with protected members needs a `[DataSubjectId]` member, on itself
  or on a base type ([WHIZ149](#analyzers)).
- **More than one subject is allowed.** A transfer between two parties carries two `[DataSubjectId]` members, and each
  protected member then names its subject with `Subject = nameof(...)` ([WHIZ146](../../operations/diagnostics/whiz146)).
  With a single subject, `Subject` is not needed.
- **A subject id is never protected** ([WHIZ144](../../operations/diagnostics/whiz144)), and **a protected value is
  never an identifier**: not a `[StreamId]`, not a `[SupersedingKey]` ([WHIZ145](../../operations/diagnostics/whiz145)).
  Identifiers are copied into columns and indexes that no key destroy can reach.
- **`[Protected]` applies to members of commands, events and perspective models**
  ([WHIZ147](../../operations/diagnostics/whiz147)). On a perspective model, `Storage` says how the projection row
  keeps the value; see [Protected projections](#protected-projections).

```csharp{title="Two subjects on one event" description="Each protected member names the subject it belongs to with Subject = nameof(...)." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "data-protection", "WHIZ146"] tests=["ProtectedDataAnalyzerTests.TwoSubjects_AndAMemberNamingNone_OrNamingANonSubject_ReportWHIZ146Async"]}
using Whizbang.Core;
using Whizbang.Core.Attributes;

namespace MyApp.Payments;

public sealed record TransferSent(
    [DataSubjectId] Guid PayerId,
    [DataSubjectId] Guid PayeeId,
    [Protected(DataClass.Financial, Subject = nameof(PayerId))] string PayerIban,
    [Protected(DataClass.Financial, Subject = nameof(PayeeId))] string PayeeIban,
    decimal Amount) : IEvent;
```

Erasing the payer destroys the payer's keys only: `PayerIban` reads back redacted, `PayeeIban` stays readable.

### Purposes

`purpose:` gives a member its own key **within** its class. Members with the same purpose share a key; members with no
purpose share the class's default key. Purpose is a per-member parameter, so one event can spread its protected members
over several purposes. Keep it a bounded label (a consent, a processing purpose, a retention basis), never a
per-record value: each distinct purpose is a key per subject.

## Data classes {#data-classes}

`DataClass` is open. The built-in constants cover the common cases, and any non-empty string is a class:

| Constant | Use |
|---|---|
| `DataClass.PersonalData` | Personal data about a natural person (the GDPR preset) |
| `DataClass.Health` | Health data |
| `DataClass.Financial` | Financial data, often retained under a different legal basis than personal data |
| `DataClass.Other` | Anything else; pair it with a purpose to keep its buckets independently erasable |

```csharp{title="A data class of your own" description="Any non-empty string constant is a data class." framework="NET10" category="Security" difficulty="BEGINNER" tags=["gdpr", "data-protection"] unverified="declaration illustration; open classes are verified by SubjectKeyRefTests"}
namespace MyApp;

public static class MyDataClasses {
  public const string Biometric = "Biometric";
}

// [Protected(MyDataClasses.Biometric)] byte[] FingerprintTemplate
```

The class is part of the key's identity, not just a label. That is what lets you erase one class of a subject's data
and keep another: destroy a customer's `PersonalData` on an erasure request while their `Financial` records stay
readable for a tax retention obligation.

## How it works {#how-it-works}

```mermaid{caption="A protected message from dispatch to read: its keys are resolved and held, each protected member is sealed before it leaves the process, every stored and sent copy is ciphertext, and a read resolves the keys again, with a destroyed key reading as the default." tests=["ProtectedEventsEndToEndTests.AProtectedEvent_IsStoredAndSentAsCiphertext_TaggedWithItsSubjects_AndAPerspectiveAppliesPlaintextAsync", "ProtectedEventsEndToEndTests.AfterAClassIsDestroyed_TheEventReadsWithThatClassRedacted_AndTheOtherIntactAsync", "ProtectedPayloadEntryPointTests.EnvelopeSerializer_SealsTheProtectedPayload_AndOpensItAgain_UnderItsLeasesAsync"]}
flowchart LR
  A[Dispatch a message] --> B[ProtectedPayloadLeases:<br/>resolve and hold its keys]
  B --> C[Serialize: each protected<br/>member sealed in an envelope]
  C --> D[Outbox, transport,<br/>wh_event_store: ciphertext]
  D --> E[Read or drain: leases<br/>resolve the keys again]
  E --> F[Deserialize: envelopes opened,<br/>a destroyed key reads as default]
```

- **Write.** Before the dispatcher serializes a message, `ProtectedPayloadLeases` works out the (subject, class,
  purpose) of every protected member (subjects from the message's `[DataSubjectId]` members, class and purpose from the
  generated metadata) and acquires them from the key cache in one call, creating any key that does not exist yet. The
  generated converter then seals each member in an [envelope](#the-field-envelope).
- **Everywhere the message goes, it is ciphertext.** The outbox, `wh_event_store` and every transport copy hold the
  envelope, never the plaintext, so a dead-letter queue or a broker's retention holds nothing a key destroy cannot
  erase. Every service that reads the data resolves keys from the [same key store](#the-key-store).
- **Read.** Every entry point that turns stored or received JSON into a message resolves the keys its envelopes need
  first: both event stores' reads, the envelope serializer and the lifecycle deserializer that every receive path uses.
  The perspective drain resolves the keys of a whole batch in one call before it reads the batch, so each event's read
  finds its keys cached. Receptors and perspective `Apply` methods see plaintext, as they always have.
- **The entry points are the pipeline's, not yours.** The serializers that run inside these entry points are
  synchronous, so a key that is not cached is fetched before the call returns; the dispatcher and the drain resolve keys
  ahead of time, so in practice it is a cache hit. A test in the library fails when a new serialize or deserialize site
  appears that neither resolves keys nor says why it cannot carry a protected payload.
- **Erasure locator.** The subject ids of a protected message are stamped into its metadata under `ds` and copied into
  `wh_event_store.subject_ids` (a `uuid[]` column with a GIN index, added by migration 932). It is how the erasure
  cascade will find a subject's streams; see [What is planned](#what-is-planned).

### Reading after a key is destroyed {#reading-after-a-key-is-destroyed}

A protected member whose key is gone reads back as **its type's default**: `null` for a reference or nullable type,
`0` for an `int`, `DateTime.MinValue` for a date. One exception: an optional date or time (`DateTime?`) of a perspective
model read through Entity Framework reads as its type's default (`DateTime.MinValue`), not `null`, because the canonical
form is a stored number Entity Framework reads before its converter can say null. Every other reader returns `null`. The event still materializes, other members are untouched, and members sealed under the subject's
other keys still decrypt. A read never throws because a subject was erased.

A value stored **before** its member was protected (plain JSON rather than an envelope) reads as written, so adding
`[Protected]` to an existing event type does not break reading its history. Those earlier values are not encrypted by
the change; only values written afterwards are.

## Protected projections {#protected-projections}

A perspective model can carry `[Protected]` members too. Each one is stored in the projection row in one of two forms,
chosen per member:

| Storage | In the row | Query it? | Erased by |
|---|---|---|---|
| `ProtectedStorage.Ciphertext` | Sealed under the subject's key, like a message member | No: the database cannot filter, sort, group or join on it | Destroying the key, with no rewrite |
| `ProtectedStorage.Plaintext` | The value as written, like any member | Yes, as today | A rebuild that redacts it (the erasure cascade, planned) |

A member that names neither takes the service's default, `Whizbang:DataProtection:DefaultProjectionStorage`, whose
shipped value is **`Ciphertext`**: the path of least resistance keeps the database from ever holding the value. Mark a
member `Storage = ProtectedStorage.Plaintext` when you need to query it.

```csharp{title="A protected perspective model" description="Per-member projection storage on a perspective model: the default (ciphertext), an explicit plaintext member that stays queryable, and an explicit ciphertext member." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "data-protection", "perspectives"] nugetPackages=["Whizbang.Core"] tests=["ProtectedProjectionsTests.AppliedModel_StoresNoPlaintextForACiphertextMember_AndALensReadReturnsPlaintextAsync", "ProtectedProjectionsTests.APlaintextMember_IsQueryableAsToday_AndTheRowItFindsReadsInPlaintextAsync", "ProtectedDataGeneratorTests.Generator_APerspectiveModelsProtectedMembers_GetTheDocumentConverter_AnOwnedGetter_AndTheirStorageAsync"]}
using Whizbang.Core;
using Whizbang.Core.Attributes;
using Whizbang.Core.Perspectives;

namespace MyApp.Accounts;

public sealed record AccountModel {
  [StreamId, DataSubjectId] public Guid AccountId { get; init; }

  // The service default: sealed unless Whizbang:DataProtection:DefaultProjectionStorage says Plaintext.
  [Protected(DataClass.PersonalData, purpose: "Contact")] public string? Email { get; init; }

  // Queryable: stored as written, erased later by a rebuild that redacts it.
  [Protected(DataClass.PersonalData, Storage = ProtectedStorage.Plaintext)] public string? Nickname { get; init; }

  // Always sealed, whatever the default.
  [Protected(DataClass.Financial, Storage = ProtectedStorage.Ciphertext)] public int CreditScore { get; init; }

  public string Region { get; init; } = "";
}

public sealed class AccountPerspective : IPerspectiveFor<AccountModel, AccountOpened> {
  public AccountModel Apply(AccountModel current, AccountOpened @event) => current with { /* ... */ };
}
```

Nothing else changes in your code. `Apply` sees plaintext, and a lens query returns plaintext:

- **Writes.** The perspective pipeline seals each ciphertext member when it writes the model: the perspective worker,
  every perspective runner (the drain, a rebuild, a rewind, maintenance), and the EF Core and Dapper perspective stores
  name the service's keys for the flow they run in. The generated getter of each protected member names the model it is
  read from, so the value is sealed under that model's subject. A protected model serialized outside the pipeline throws
  `ProtectedDataException` rather than store plaintext.
- **Reads.** Every EF Core lens query names the service's keys before it hands out a query, and Entity Framework reads
  each protected member through the protected reader, so a lens read, a `Select` of the member and a `GetByIdAsync` all
  return plaintext. A member whose key was destroyed reads as its type's default, and the rest of the model is intact.
  Entity Framework never writes a protected member: a perspective row is written by the pipeline.
- **Keys.** A sealed value in a document also names its key (`"sub"`, `"cls"` and `"pur"` beside the
  [envelope](#the-field-envelope)'s fields), because a document reader sees one value at a time. A reader finds the key
  in the key cache; the first read of a subject's key after it leaves the cache waits for the key store.

### Changing the default is safe {#changing-the-projection-default}

The default is runtime configuration, and **every reader accepts both stored forms** of every protected member. Flip
`DefaultProjectionStorage` on a running service and nothing breaks: rows already written still read, each new write
takes the new form, and the service rebuilds the perspective to convert the rows written before. The same holds when
you change a member's `Storage`. Until that rebuild has rewritten every row, the member is queried as if it were sealed;
see [changing a member's storage](#changing-a-members-storage).

```json{title="appsettings.json" description="The service's default projection storage for protected members that name none." category="Security" difficulty="BEGINNER" tags=["data-protection", "configuration", "perspectives"] tests=["ProtectedStorageTests.TheServiceDefault_ComesFromConfiguration_ForTheDefaultLeases_AndAKeyStoresLeasesAsync", "ProtectedProjectionsTests.FlippingTheDefault_ReadsTheRowsAlreadyWritten_AndARebuildRewritesThemInTheNewFormAsync"]}
{
  "Whizbang": {
    "DataProtection": {
      "DefaultProjectionStorage": "Ciphertext"
    }
  }
}
```

### Changing a member's storage {#changing-a-members-storage}

{verified: ProtectedStorageChangeTests.CiphertextToPlaintext_IsOpenedAndRefusedUntilTheRebuildRewroteTheRows_ThenQueryableAsync, ProtectedStorageChangeTests.PlaintextToCiphertext_TheOldInstanceStopsQueryingTheMemberInTheDatabase_AndReadsTheEnvelopeOpenedAsync, PerspectiveProtectedFormsTests.Reconcile_ADefaultChangedToPlaintext_ConvertsTheMember_QueuesItsRebuild_AndIsGuardedAsCiphertextAsync, PerspectiveProtectedFormsTests.Begin_ThenAWholeRebuild_SettlesTheMember_AndTheGuardsQueryItAsPlaintextAgainAsync}

A change of storage, on the member or through `DefaultProjectionStorage`, changes only what is written next. Rows
written before still hold the other form until they are rewritten. Reading a row whole is always right, because the
reader accepts both forms, but the database cannot be trusted with the member in the meantime: projecting it would
hand back an envelope as the value, and filtering or sorting on it would compare ciphertext. So the service records
each protected member's stored form and rebuilds the perspective for you:

1. **At start, before it serves a query**, each instance records the form it writes each protected member of each
   perspective table in (the `PerspectiveProtectedForms` [startup step](../../operations/startup/startup-pipeline)).
   A member whose form changed is **converting**.
2. **A converting member is queried as ciphertext**, whatever its storage says: it is opened on read, never projected
   by the database, and a filter or sort on it is [refused](#refused-queries). The EF Core driver's query guards apply it;
   both Postgres drivers keep the record and queue the rebuild.
3. **The service queues a blue-green rebuild** of each perspective over that table on its background rebuild queue,
   recorded in the [operations ledger](../perspectives/rebuild#operations-ledger) as requested by `protected-storage`.
   It survives a restart and runs on one instance.
4. **The member settles** once a rebuild of every stream, begun after the change, has rewritten every row. From then
   on it is queried as its storage says: a plaintext member is queryable again.

```mermaid{caption="A protected member whose storage changed is queried as ciphertext from the moment the change is recorded until a whole rebuild begun after it has rewritten every row." tests=["PerspectiveProtectedFormsTests.Reconcile_ADefaultChangedToPlaintext_ConvertsTheMember_QueuesItsRebuild_AndIsGuardedAsCiphertextAsync", "PerspectiveProtectedFormsTests.Begin_ThenAWholeRebuild_SettlesTheMember_AndTheGuardsQueryItAsPlaintextAgainAsync", "ProtectedFormsSqlTests.Settle_SettlesOnlyTheGenerationTheRebuildBeganWith_InTheFormItWroteAsync"]}
stateDiagram-v2
    [*] --> settled: first record (empty table, or a ciphertext member)
    [*] --> converting: first record of a plaintext member on a table with rows
    settled --> converting: storage changed
    converting --> converting: rebuild queued (protected-storage), retried after RetryAfter (default 5 minutes) once one ends unsettled
    converting --> settled: a whole rebuild begun at this generation rewrote every row
```

**The rules, and why.**

| Rule | Why | |
|---|---|---|
| A change toward ciphertext is recorded at once; a change toward plaintext waits until no other live instance writes ciphertext. | Sealing is the safe direction: every instance that reads the record stops querying the member in the database at once. | {verified: ProtectedFormsSqlTests.Reconcile_TowardPlaintext_WaitsForALiveCiphertextWriter_TowardCiphertext_NeverWaitsAsync} |
| A rebuild is queued, and settles, only while every live instance writes the recorded form. Each instance declares the forms it writes; a live instance of a release that declares nothing holds both. | A rebuild done while another instance still writes the other form would be overwritten after it. | {verified: ProtectedFormsSqlTests.Reconcile_ALiveInstanceOfAnEarlierRelease_HoldsTheRebuildUntilItIsGoneAsync, ProtectedFormsSqlTests.Settle_WaitsWhileALiveInstanceWritesAnotherFormAsync, PerspectiveProtectedFormsTests.Begin_ByAnInstanceWritingAnotherForm_SettlesNothingAsync} |
| Settlement is by generation, not time: the generation is read before a whole rebuild replays anything, and only that generation settles. | A change made during a rebuild is never taken as rewritten. | {verified: ProtectedFormsSqlTests.Settle_SettlesOnlyTheGenerationTheRebuildBeganWith_InTheFormItWroteAsync} |
| One rebuild is queued however many instances reconcile; another is queued only once the last is no longer active and the retry delay (`StorageChange:RetryAfter`, default 5 minutes, see [configuration](#configuration)) has passed since it was requested. | The rebuild is the one way to settle, so a rebuild that ended without settling is tried again, without a storm. | {verified: ProtectedFormsSqlTests.Reconcile_AChangedForm_IsConverting_AndQueuesOneRebuild_HoweverManyInstancesReconcileAsync, ProtectedFormsSqlTests.Reconcile_QueuesARebuildAgain_OnlyOnceTheLastIsNoLongerActiveAndTheRetryDelayPassedAsync, PerspectiveProtectedFormsTests.Registration_AConfiguredRetryDelay_IsTheDelayTheReconcileQueuesAnotherRebuildAfterAsync} |
| The reconcile also runs every check interval (`StorageChange:CheckInterval`, default 30 seconds, see [configuration](#configuration)) while an instance runs, under the instance's run permit. | That is how a rebuild held by a mixed fleet starts once the fleet is uniform, and how an instance started before a change toward ciphertext learns of it. | {verified: PerspectiveProtectedFormsWorkerTests.TheWorker_ReconcilesEachInterval_UnderThePermit_LogsAFailedPass_AndStopsWithTheHostAsync, PerspectiveProtectedFormsTests.Refresh_AnInstanceStillWritingPlaintext_StopsQueryingTheMember_OnceAnotherRecordsCiphertextAsync, PerspectiveProtectedFormsTests.Registration_AConfiguredCheckInterval_IsTheIntervalTheWorkerWaitsBetweenPassesAsync} |
| The first record of a plaintext member on a table that already holds rows is converting; on an empty table, or for a ciphertext member, it is settled. | Nothing recorded the form before, and rows an earlier storage sealed may still be there. | {verified: ProtectedFormsSqlTests.Reconcile_AFirstRecord_OfAPlaintextMemberOnATableWithRows_IsConvertingAndQueuesItsRebuildAsync, ProtectedFormsSqlTests.Reconcile_AFirstRecord_OnAnEmptyTable_OrOfACiphertextMember_IsSettledAsync} |

A rebuild settles what waits on it only when it rewrote every row: a blue-green rebuild settles after its swap; a
rebuild in place only when it refused no stream, since a refused (state-based) stream's row is left as it was. A rebuild
of named streams, or one that fails, settles nothing; see [rebuild](../perspectives/rebuild#protected-storage-rebuilds).

**On upgrade.** The release that adds the record (migration 1561) has nothing recorded, so every plaintext protected
member on a table that already holds rows converts once: it is queried as ciphertext until one rebuild of its
perspective, queued at the first start, rewrites the table. Plan for that rebuild, and for those members' filters and
sorts being refused until it finishes ([upgrade guide](../../upgrading/upgrade-guide#protected-storage-record)).

**Rolling deploys.** An instance of a release older than migration 1561 cannot read the record. While one is live after
a change toward ciphertext, it may still project, filter or sort the member in the database, so its query results over
that member can be wrong until it is replaced; its row reads stay correct. See
[rolling upgrades](../../operations/startup/rolling-upgrades#protected-member-storage).

The record is two framework tables, `wh_perspective_protected_forms` (each table and member's form, its generation and
when it settled) and `wh_perspective_protected_form_declarations` (the forms each live instance writes); see
[operational retention](../../operations/infrastructure/operational-retention#inventory).

### What a protected model member can be

A protected member of a perspective model is a scalar stored in the document: a string, a number, a Boolean, a `Guid`,
a date or a time. A protected member promoted to a column (`[PhysicalField]`, or a split model's promoted field) or one
that is itself an object is refused at build time ([WHIZ153](../../operations/diagnostics/whiz153)), and again when the EF Core model is built, naming it: its value would be written where the
sealing converter does not reach.

### Hashed lookups {#hashed-lookups}

Mark a sealed member `Indexed = true` to look rows up by its exact value. Beside the sealed value the row stores a keyed
hash: HMAC-SHA256 under an **index key** of the member's (class, purpose), over the value's persistence form. An index key
is not a subject's key, so equal values of different subjects hash equal and a lookup finds a row whoever's it is.

```csharp{title="A hashed lookup" description="An indexed sealed member answers equality and Contains through its stored hash." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "data-protection", "lenses"] tests=["ProtectedProjectionsTests.AnIndexedEqualityLookup_FindsEachRow_OneQueryShapeTwoValuesTwoRows_AndNotEqualAndContainsToo", "ProtectedProjectionsTests.ALookup_SendsTheHashAsAParameter_NeverTheValueOrAnyKey_AndTheIndexAnswersItAsync"]}
// [Protected(DataClass.PersonalData, purpose: "Contact", Indexed = true)] public string? Email { get; init; }

var byEmail = await lens.Query.Where(r => r.Data.Email == email).ToListAsync();
var anyOf = await lens.Query.Where(r => emails.Contains(r.Data.Email!)).ToListAsync();
```

- **What it answers.** `==`, `!=`, and `Contains` over a list of values. Range, prefix, pattern and sort stay
  [refused](#refused-queries): a hash has no order.
- **How.** The lens query pipeline rewrites `member == value` to compare the stored hash with the value's hash. The hash
  is computed on the client and sent as a query parameter, so the index key never reaches the database, and one query
  shape is compiled once whatever value it looks for.
- **Indexed.** The generated schema builds an index over the stored hash, so a lookup is an index scan.
- **Keys.** Index keys live in the key store (the key database keeps them in `wh_index_keys`, apart from subject keys, so
  no subject's erasure destroys one) and are loaded by the `SubjectKeyStore` startup step, so a lookup never waits for
  the key store.
- **Where it lives.** Only in the projection row: never in the event store, the outbox or on the wire.
- **What it reveals.** Which rows share a value, within one (class, purpose). That is the trade an opted-in lookup makes.

A member stored plaintext stores no hash; query it directly.

### Refused queries {#refused-queries}

A query the database cannot answer over a sealed member is refused, never answered wrong: filtering, sorting, grouping or
joining on it, and anything but equality on an indexed one. Projecting it (`Select`) is always allowed.

- **At build time**, [WHIZ152](../../operations/diagnostics/whiz152) reports the query. The service default is runtime
  configuration, so the analyzer treats a member that names no `Storage` as ciphertext, the shipped default: querying it
  needs `Storage = ProtectedStorage.Plaintext`, or `Indexed = true` for equality.
- **At run time**, every lens query passes the guard before Entity Framework compiles it, so no query path bypasses it.
  It applies the resolved storage (under a plaintext service default, an unmarked member is queryable) and refuses the
  rest with a `ProtectedDataException` naming the model, the member and the operator. A member still
  [converting](#changing-a-members-storage) after a change of storage is treated as sealed, whatever its storage says.

### Reading protected projections {#reading-protected-projections}

An **asynchronous** lens query (`ToListAsync`, `FirstOrDefaultAsync`, `GetByIdAsync`) reads its rows, collects the key
each sealed value names, fetches the missing keys in one asynchronous call, and only then materializes the models, so it
never holds a thread waiting for the key store. The perspective drain never waits either: it resolves the keys of the
subjects a batch's protected events name in one call before it applies the batch, and the perspective runner resolves
the keys of every model it folds as it folds it, before anything (the row write, a snapshot, a held row) serializes it,
whatever named the model's subject. A snapshot or a stored row the runner reads has the keys its sealed values name
resolved before it is deserialized.

:::warning
**Known limitation: synchronous queries wait.** A synchronous lens query (`ToList`, `First`) cannot await. When a row
names a key that is not cached, the read waits for the key store on the calling thread, at most
`Whizbang:DataProtection:KeyFetchTimeout` (default 10 seconds), and then fails with `ProtectedDataException`. Use the
asynchronous query methods over a protected model.
:::


### Projections and GraphQL lens fields {#projecting-protected-members}

A projection returns a protected member's value, the same value a whole-model read returns, never the form the row
stores it in. This holds however the projection is written:

- **A `Select` of one member**, such as `lens.DefaultScope.Query.Select(r => r.Data.Email)`, or a `Select` that
  builds a new object from several members. The lens query pipeline reads each sealed member a projection names from its document opened
  through the protected reader, so the database never projects the stored envelope, its key ids or its lookup hash.
- **A GraphQL lens field with projection.** HotChocolate builds a `Select` from the fields a request asks for and runs
  the query in its middleware, outside the flow of the resolver that took it from the lens. The query names the
  service's keys in the flow that runs it, so the rows open there too.
- **A member whose key was destroyed** reads as its type's default in a projection, as it does in a whole-model read.

Filtering through GraphQL follows the [hashed lookups](#hashed-lookups) and [refused queries](#refused-queries) rules:
`eq` and `in` on an indexed sealed member are answered through its stored hash, a plaintext member filters and sorts as
any other, and a filter or sort the database cannot answer over a sealed member returns an error and no rows.

```graphql{title="Protected members through a GraphQL lens field" description="An indexed sealed member answers eq and in; every protected member in the selection carries its value." category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "data-protection", "graphql", "lenses"] tests=["GraphQLProtectedLensTests.ALensField_ReturnsEachProtectedMembersValue_NeverItsStoredFormAsync", "GraphQLProtectedLensTests.AnIndexedMember_AnswersEqualityAndIn_ThroughALensFieldAsync", "GraphQLProtectedLensTests.AFilterOrSortOnASealedMember_IsRefused_AnsweringNoRowsAsync", "ProtectedProjectionsTests.AProjectionOfEachProtectedMember_ReturnsItsValue_NeverItsStoredFormAsync", "ProtectedProjectionsTests.AProjectionMemberByMember_AsAGraphQLLensFieldBuildsIt_ReturnsEachValueAsync", "ProtectedProjectionsTests.AQueryRunOutsideTheFlowThatTookIt_OpensItsRowsAndAnswersItsLookups_AsAGraphQLFieldRunsItAsync"]}
# email is [Protected(..., Indexed = true)], stored sealed: eq and in are answered through its hash
{
  profiles(where: { data: { email: { eq: "bob@example.com" } } }) {
    nodes { data { name email score } }
  }
}
```

## The field envelope {#the-field-envelope}

Each protected member is written as a JSON object in place of its value:

```json{title="A protected member in the stored payload" description="The envelope that replaces a protected member's value." category="Security" difficulty="INTERMEDIATE" tags=["data-protection", "envelope"] tests=["ProtectedFieldConverterTests", "AesGcmFieldCipherTests"]}
{
  "CustomerId": "0193b0a2-7c41-7d3e-9a55-1f0c2e8b4d10",
  "FullName": {
    "dek": "0193b0a2-8e02-7b11-b4c9-62f1d0a7e3c5",
    "ver": 1,
    "alg": "A256GCM",
    "nonce": "q3V0b1p8Zk1hQ2Rl",
    "ct": "u5mY0Jb7...base64 ciphertext and tag..."
  },
  "CountryCode": "DE"
}
```

| Field | Meaning |
|---|---|
| `dek` | The opaque, stable id of the data key the value was sealed under |
| `ver` | The key's version |
| `alg` | The algorithm, `A256GCM` (AES-256-GCM) for the built-in cipher |
| `nonce` | The value's 96-bit nonce, base64 |
| `ct` | The ciphertext followed by the 128-bit authentication tag, base64 |

The built-in cipher is `AesGcmFieldCipher` behind `IFieldCipher`: AES-256-GCM with a fresh random nonce for every
value. The key id, version and algorithm are bound as associated data, so an envelope cannot be opened as though a
different key or algorithm had sealed it, and a tampered envelope fails to authenticate.

The subject, class and purpose are **not** in a message's envelope. The envelope names only an opaque key id, so a key
can be moved between stores, or the store's row identity changed, without rewriting a single stored value. A sealed
member of a [perspective document](#protected-projections) also names its key (`sub`, `cls`, `pur`), which a reader
seeing one value at a time needs; those name the key's identity, not where it is stored.

## Output to callers {#output-to-callers}

A protected member is sealed wherever Whizbang stores or transports it, and carries its value wherever Whizbang hands
it to a caller:

| Sealed (the [field envelope](#the-field-envelope)) | Its value |
|---|---|
| The event store | GraphQL lens results |
| The outbox and the inbox | REST responses from FastEndpoints |
| Every transport | SignalR hub payloads |
| Perspective rows stored `Ciphertext` | [Tag payloads](../messages/message-tags#payload-values), at the top level or nested |

The value a caller receives is the one the [lens API](#reading-protected-projections) returns to your code. A member
whose key was destroyed reads as its type's default there too. Who may see a member is a separate question, answered
by field permissions: a FastEndpoints response still masks a `[FieldPermission]` member for a caller without the
permission.

**What uses it for you.** Nothing to configure for these:

- **GraphQL.** HotChocolate writes each field from the opened model, and [projections](#projecting-protected-members)
  open the members they name.
- **FastEndpoints.** `AddWhizbangLenses()` sets the host's JSON options that responses are written with.
- **SignalR.** `AddWhizbangSignalR()` sets the hub protocol's payload options.
- **Message tags.** The payload a hook receives is written for callers.

**A response you write yourself.** The generated JSON contracts seal every protected member, so options built from
them (such as `JsonContextRegistry.CreateCombinedOptions()`) write the envelope inside a flow that names keys, and throw
outside one. A host that serializes a response another way writes it with `ProtectedClientOutput.CreateOptions()`, the
combined options for callers, or calls `ForClients()` on options of its own before first use. Either one takes the
sealing converter off each protected member, so the member is written as the value the object holds, with no key
needed. A value a caller sends is read as written; the pipeline seals it when it stores or sends it.

```csharp{title="Writing a response yourself" description="Options for output to callers: each protected member is written as its value." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "data-protection", "serialization"] nugetPackages=["Whizbang.Core"] tests=["ProtectedClientOutputTests.TheClientOptions_WriteEachProtectedValue_OutsideAKeyedFlowAsync", "ProtectedClientOutputTests.TheClientOptions_WriteEachProtectedValue_InsideAKeyedFlow_WhileTheCombinedOptionsSealItAsync", "ProtectedClientOutputTests.ForClients_KeepsTheOptionsResolver_AndLeavesAnUnprotectedContractAsItIsAsync", "ProtectedClientOutputDocumentTests.AnOpenedModel_WrittenForACaller_CarriesItsValues_OutsideAKeyedFlowAsync", "ProtectedClientOutputDocumentTests.ThePersistenceOptions_StillSealIt_InsideAKeyedFlowAsync"]}
using System.Text.Json;
using Whizbang.Core.DataProtection;

// Built once and reused.
var forCallers = ProtectedClientOutput.CreateOptions();

app.MapGet("/accounts/{id:guid}", async (Guid id, ILensQuery<AccountModel> lens) => {
  var account = await lens.DefaultScope.GetByIdAsync(id);
  return account is null ? Results.NotFound() : Results.Json(account, forCallers);
});

// Or options you already have, before they are first used:
var options = new JsonSerializerOptions { TypeInfoResolver = MyAppJsonContext.Default }.ForClients();
```

`ForClients()` keeps the options' contract resolver and throws `InvalidOperationException` when they have none.

## Subject keys {#subject-keys}

A key belongs to one (subject, class, purpose), identified by `SubjectKeyRef`:

```csharp{title="Key references" description="SubjectKeyRef identifies one key; a null or empty purpose is the class's default key." framework="NET10" category="Security" difficulty="BEGINNER" tags=["data-protection", "subject-keys"] tests=["SubjectKeyRefTests"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

var defaultKey = new SubjectKeyRef(customerId, DataClass.PersonalData);              // the class's default key
var marketingKey = new SubjectKeyRef(customerId, DataClass.PersonalData, "Marketing"); // its own key
```

- An empty purpose is read as none: the class's default key. The data class may not be empty.
- **Keys are independent.** Each (subject, class, purpose) has its own randomly generated 256-bit key, never derived
  from another key or a master secret, so destroying one never leaves it re-derivable from what remains.
- A key (`SubjectKey`) carries its opaque id, its version and its key material. The envelope records the id and
  version, never the subject.

Erasure is a hierarchy: a purpose key, every key of a class (all its purposes), or every key of a subject.

## The key store {#the-key-store}

`ISubjectKeyStore` holds the keys, outside the database that holds the data they protect. One store is shared by every
service that reads the data, which is what makes one destroy erase the data in every service and in every broker copy.

Applications reach keys through the pipeline, never directly. The store is what you call to **erase** and to
**report**:

```csharp{title="Erasing through the key store" description="Preview a destroy with dryRun, then destroy; every destroy returns the keys it removed." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "erasure", "key-store"] tests=["SubjectKeyStoreDefaultsTests"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

namespace MyApp.Privacy;

public sealed class ErasureService(ISubjectKeyStore keys) {
  // Withdrawn marketing consent: one purpose key.
  public ValueTask<IReadOnlyList<SubjectKeyRef>> WithdrawMarketingAsync(Guid customerId, CancellationToken ct) =>
    keys.DestroyPurposeAsync(customerId, DataClass.PersonalData, "Marketing", cancellationToken: ct);

  // Erasure request that keeps financial records: every PersonalData key, all purposes.
  public async Task<IReadOnlyList<SubjectKeyRef>> ErasePersonalDataAsync(Guid customerId, CancellationToken ct) {
    var preview = await keys.DestroyAsync(customerId, DataClass.PersonalData, dryRun: true, ct);
    // ... record or approve the preview ...
    return await keys.DestroyAsync(customerId, DataClass.PersonalData, cancellationToken: ct);
  }

  // Full erasure: every key of the subject.
  public ValueTask<IReadOnlyList<SubjectKeyRef>> ForgetAsync(Guid customerId, CancellationToken ct) =>
    keys.DestroyAllAsync(customerId, cancellationToken: ct);
}
```

| Operation | Does |
|---|---|
| `GetOrCreateAsync(ref)` | The key for one (subject, class, purpose), created on first use |
| `TryGetAsync(ref)` | The key, or `null` once it is destroyed or if it was never created |
| `DestroyPurposeAsync(subject, class, purpose, dryRun)` | Destroys one purpose key |
| `DestroyAsync(subject, class, dryRun)` | Destroys every key of the subject's class, every purpose included |
| `DestroyAllAsync(subject, dryRun)` | Destroys every key of the subject |

Every destroy:

- takes `dryRun`. With `dryRun: true` it returns exactly the keys a real destroy would remove and changes nothing;
- returns the `SubjectKeyRef` set it removed, as the record of the erasure;
- is idempotent: a key already gone is simply absent from the result.

A destroy through the registered `ISubjectKeyStore` also drops the destroyed keys from this instance's
[key cache](#the-key-cache) at once.

### Bulk operations {#bulk-operations}

A provider implements five bulk primitives; the single-key operations above are defined over them.

| Operation | Does |
|---|---|
| `GetOrCreateManyAsync(refs)` | Every requested key, creating each one that does not exist |
| `GetManyAsync(refs)` | The requested keys that exist; destroyed or never-created keys are absent |
| `GetManyAsync(selector)` | Every key a selector matches |
| `DescribeAsync(selector)` | The references of every key a selector matches, without key material: what is held about a subject |
| `DestroyManyAsync(selector, dryRun)` | Destroys every key a selector matches and returns the keys removed |

A `SubjectKeySelector` narrows on any combination of three axes. A `null` axis matches every value on it, and a `null`
(or empty) entry in `Purposes` matches a class's default key:

```csharp{title="Selectors" description="Narrow a bulk operation by subjects, classes and purposes." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["data-protection", "bulk", "key-store"] tests=["SubjectKeySelectorTests"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

// What do we hold about this customer?
var held = await keys.DescribeAsync(SubjectKeySelector.ForSubject(customerId), ct);

// Offboard a batch of subjects' personal data, previewing first.
var batch = new SubjectKeySelector {
  Subjects = offboardedIds,
  Classes = [DataClass.PersonalData],
};
var wouldRemove = await keys.DestroyManyAsync(batch, dryRun: true, ct);

// Cease a processing purpose for everyone.
var removed = await keys.DestroyManyAsync(new SubjectKeySelector { Purposes = ["Marketing"] }, cancellationToken: ct);
```

`ForSubject`, `ForClass(subject, class)` and `ForPurpose(subject, class, purpose)` build the common selectors. A
destroy refuses a **fully open** selector (no axis constrained) with `ArgumentException`, so erasing every key is never
an accident.

Two more members narrow or label a selection without being axes. `CreatedBefore` matches only keys created before a
time, which is how a [retention sweep](#retention) finds the keys older than its period; the key store applies it, since
only the store knows when a key was created, and a selector that sets nothing else is still open and refused. `Origin`
records [why an erasure ran](#erasure-origin) and is no part of what matches. A provider that serves keys over an API
carries both with the selector.

{verified: SubjectKeySelectorTests.CreatedBefore_NarrowsButIsNeverAnAxis_SoAloneItIsStillOpenAsync, SubjectKeySelectorTests.TheLevel_IsReadFromTheSelectorsShapeAsync}

## The key cache {#the-key-cache}

`ISubjectKeyCache` (built in: `SubjectKeyCache`) holds unwrapped keys in process memory over the key store, so a key is
fetched once per idle period rather than once per message. The pipeline uses it through leases:

- `AcquireAsync(refs)` warms and holds the keys a read needs; a key that does not exist is absent from the lease.
- `AcquireOrCreateAsync(refs)` does the same for a write, creating any key that does not exist yet.
- `TryAcquireResident(refs, out lease)` takes the keys only when every one is already cached and within `MaxAge`, without
  asking the key store. A synchronous read or write, which cannot await, tries it first: anything it does not cover is a
  fetch the read waits on, bounded, and is counted as one (`ProtectedPayloadLeases.BlockingFetches` and the key-fetch
  wait metric). A cache that does not implement it reports nothing resident, so every synchronous read through it is
  counted rather than hidden.
- `Revoke(refs)` drops keys at once, every version of each, whatever holds them: an erasure.
- `RevokeVersions(versions)` drops only the named versions of their keys: a [retired version](#eager-re-encryption).
- `Forget(refs)` stops serving keys from the cache without revoking them, so the next acquire fetches them again: what
  a [rotation](#data-key-versions) in this instance does, while every lease already holding them keeps them.

The rules that make it correct:

- **Expiry slides.** A hit re-fetches nothing and restarts the key's idle timer. A key leaves the cache once it has been
  idle for the TTL (`Whizbang:DataProtection:KeyCache:Ttl`, default five minutes).
- **A key held by a lease is never evicted for idleness.** The idle timer starts only when the last lease holding the
  key is released, and holds are reference counted across concurrent work. A key in use stays resident as an
  invariant, not because the TTL happens to be longer than the work.
- **Revocation overrides every hold.** A lease looking up a revoked key finds nothing, so a value read after the
  revocation is redacted rather than decrypted.
- **Holds, leases and revocation are per version.** A lease holds every version of each key it was given, and finds the
  exact version a sealed value's envelope pins; retiring a version drops it alone.
- **A key is fetched again once it is older than `MaxAge`** (`Whizbang:DataProtection:KeyCache:MaxAge`, default
  15 minutes), however often it is used, so a rotation made by another process reaches this one within it.

A destroy through the registered `ISubjectKeyStore` revokes the destroyed keys in **this instance's** cache at once.
Other instances and services drop them when their TTL passes, so the TTL bounds how long another process can still read
a value it had already cached the key for. It is a staleness bound, not the erasure: the key is gone from the store, and
no process can fetch it again. A durable `SubjectErased` broadcast that revokes the keys in every instance at once
arrives with the erasure cascade; see [What is planned](#what-is-planned).

## The key database {#the-key-database}

The `Whizbang.Data.Postgres` package ships a key store that keeps keys in a **dedicated PostgreSQL database**, reached
over its own connection. Keys never live in the database that holds the service's events and perspectives: a key next
to its ciphertext would be in the same backups, replicas and write-ahead log, which is exactly what crypto-shredding has
to escape.

The keys live in `wh_subjects`, in the key database:

| Column | Type | Meaning |
|---|---|---|
| `subject_id` | `uuid` | The subject, or with [pseudonymized subject ids](#pseudonymized-subject-ids) the first 128 bits of its keyed hash |
| `data_class` | `text` | The class |
| `purpose` | `text`, default `''` | The purpose; `''` is the class's default key |
| `dek_id` | `uuid`, unique | The key's opaque id, the one envelopes record |
| `key_version` | `int` | The key's version |
| `wrapped_key` | `bytea` | The data key, wrapped under the key encryption key |
| `kek_id` | `text` | The id of the key encryption key that wrapped it |
| `wrap_algorithm` | `text` | The wrap algorithm |
| `created_at` | `timestamptz` | When the key was created |
| `sealed_subject` | `bytea`, null | With pseudonymized subject ids, the subject id sealed under a key derived from the pepper |
| `pepper_id` | `text`, null | The pepper the row is hashed under; null for a row stored as itself |

The primary key is `(subject_id, data_class, purpose)`.

- **Every data key is wrapped.** The key database holds no usable key on its own: each data key is wrapped under a
  key encryption key (KEK) through an `IMessageBodyKeyWrapper`, the same seam
  [offloaded message bodies](../offloads/message-body-store) use, with the row's identity bound as associated data, so
  a wrapped key copied onto another row fails to unwrap. Supply the KEK from a secret store as 32 bytes (the built-in
  `LocalAesKeyWrapper`, AES-256-GCM), or set a wrapper whose KEK stays in a vault or key service.
- **A destroy deletes the rows.** The destroyed keys are physically removed with `DELETE`. The key database's own
  write-ahead log and backups still hold them until those age out, so **the key database's WAL and backup retention
  bounds how long an erased key remains recoverable**. Keep that retention short and deliberate; it is the erasure
  window for every protected value in every service that shares the store.
- **It refuses the service's own database.** The `SubjectKeyDatabase` [startup step](../../operations/startup/startup-pipeline)
  creates `wh_subjects` if it does not exist and, before the instance becomes ready, compares the key connection with
  the service's own database. When both reach the same server (address, port and server start time) and the same
  database name, it throws `SubjectKeyDatabaseRefusedException` and the instance never becomes ready. The weak
  configuration cannot be reached by accident. The comparison is against the service database Whizbang's PostgreSQL
  driver registers; a host that registers none is not compared.
- **It refuses to build without its settings.** A missing connection string, or neither a KEK nor a key wrapper, fails
  when the store is built.

### Pseudonymized subject ids {#pseudonymized-subject-ids}

Off by default, the key database can store a keyed hash of each subject id instead of the id
(`Whizbang:DataProtection:KeyDatabase:PseudonymizeSubjects`). It is a setting of the key database, so it works the same
for a service that uses the key database directly and behind the [central service](central-service).
`ISubjectKeyStore` is unchanged: services ask for and receive real `(subject, class, purpose)` references.

**What it protects.** A copy of the key database alone (a leaked backup, a replica, a dump) does not say whose keys it
holds, or how many subjects there are:

- A key's row is stored under `HMAC-SHA256(pepper, subject)`, its first 128 bits written in the `subject_id` column, so
  every lookup keeps its index. The pepper is a secret held outside the key database; without it the hash cannot be
  recomputed for a guessed subject id.
- The subject id itself is kept beside the hash only **sealed**: AES-256-GCM under a second key derived from the pepper,
  with a random nonce, so two rows of one subject seal differently.
- The erasure feed keeps the removed ids and the selector's ids sealed the same way, and the central service's destroy
  audit keeps its selector's ids sealed and reads the removed ids from the feed. Every service following the feed still
  receives the real ids, and the audit still reads them.
- Data classes and purposes stay readable: they are needed to query by and are far less sensitive than *who*.

**What it does not protect.** The subject id is still plain in every event's scope: it is the lookup key, and the
analyzer forbids protecting it. So this does not hide subjects from anyone who also reads the event store; its value is
keeping the key database a separate blast radius. Anyone holding the pepper can recompute hashes and open the sealed ids:
the pepper is as critical as the key encryption key. A row written before the setting was turned on stays plain until
the migration converts it, and rows already erased survive in the key database's WAL and backups in the form they had.

```mermaid{caption="With pseudonymized subject ids, the key database holds a keyed hash and a sealed copy of each subject id; only a holder of the pepper maps either back." tests=["SubjectPseudonymizationTests.WithPseudonymizationOn_NoTableHoldsASubjectIdInAnyForm_WhileServicesReadTheRealIds_AndOffTheScanFindsThemAsync", "SubjectIdentityTests.AHashedIdentity_IsTheSameForASubjectAndPepper_WhileItsSealedIdIsNeverTheSame_AndOnlyThePepperRevealsItAsync"]}
flowchart LR
    S["(subject, class, purpose)"] --> H["subject_id = HMAC-SHA256(pepper, subject), first 128 bits"]
    S --> E["sealed_subject = AES-256-GCM(key derived from pepper, subject), random nonce"]
    P["pepper: configuration or the central service's vault, never the key database"] --> H
    P --> E
    H --> R["wh_subjects row: subject_id, data_class, purpose, wrapped key, sealed_subject, pepper_id"]
    E --> R
```

**Where the pepper comes from.**

- **Configuration:** `Whizbang:DataProtection:KeyDatabase:SubjectPepper`, at least 32 bytes in base64, from a secret
  store. It is a sensitive setting: the startup settings report redacts it.
- **The central service's vault:** behind the central service with a [vault key backend](central-service#key-backends)
  and no configured pepper, the vault holds it. 32 random bytes are made once, wrapped by the vault key and kept wrapped
  in `wh_central_vault_keys`, then unwrapped once per instance and `VaultKeyLifetime`, exactly as the key that wraps the
  data keys. The key database holds it only wrapped, so a copy of it alone opens nothing. A configured pepper wins over
  the vault's.
- **In code:** `SubjectKeyDatabaseOptions.PepperSource`, any `ISubjectPepperSource`.

Turning it on with no pepper fails when the store is built, naming the setting.

**Turning it on for a key database that holds keys, and rotating the pepper.** Both are the
[backend migration](central-service#backend-migration): `whizbang central migrate-keys` (or `RewrapAsync` on the key
database directly) re-stores each row in the current form in bounded, resumable batches, then the feed's entries and the
destroy audit's records. A key's wrap binds its subject id, never the form it is stored in, so no key is re-wrapped for
it, and no data is touched. Meanwhile a key is found in either form, and a destroy reaches its row in either form. To
rotate, set a new `SubjectPepper` with a new `SubjectPepperId`, keep the old one under `RetiredSubjectPeppers` until the
migration reports nothing left, then remove it. Turning it off is the same migration in reverse, with the pepper kept as
`SubjectPepper` until it completes.

{verified: SubjectPseudonymizationTests.WithPseudonymizationOn_NoTableHoldsASubjectIdInAnyForm_WhileServicesReadTheRealIds_AndOffTheScanFindsThemAsync, SubjectPseudonymizationTests.TurningItOn_ConvertsTheKeysFeedAndAudit_InResumableBatches_ReadingAndErasingEitherFormMeanwhile_AndRotatingOrTurningItOffIsTheSameMigrationAsync, SubjectPseudonymizationTests.TheVault_CanHoldThePepper_SoTheKeyDatabaseHoldsItWrappedOnlyAsync, PseudonymizedKeyDatabaseContractTests.AnAgeBound_IsHonoredOrRefused_NeverDroppedAsync, PseudonymizedCentralContractTests.AnAgeBound_IsHonoredOrRefused_NeverDroppedAsync, SubjectIdentityTests.ARetiredPepper_StillMatchesAndReveals_WhileNewRowsAreHashedUnderTheCurrentOneAsync, SubjectIdentityTests.AShortPepper_OrPseudonymizingWithNoPepper_IsRefused_NamingTheSettingAsync}

## Key rotation {#key-rotation}

Keys rotate at two levels, and neither needs downtime:

| Level | What changes | What is rewritten | When to use it |
|---|---|---|---|
| [The key encryption key](#rotating-the-key-encryption-key) | The key every data key is wrapped under | Every data key's wrap, in the key database; no data | On a schedule, or when the KEK may have leaked |
| [A data key, lazily](#data-key-versions) | A new version of one (subject, class, purpose) key | Nothing: new writes use the new version | On a schedule, or to limit how much one version seals |
| [A data key, eagerly](#eager-re-encryption) | A new version, and the old one destroyed | Every stored value under the old version, in place | After a suspected compromise of a data key |

### Rotating the key encryption key {#rotating-the-key-encryption-key}

A key encryption key (KEK) rotation re-wraps every data key, every version of each, every index key and, behind the
central service, every signing key under the new KEK. Data is never read or rewritten: the cost is the number of keys.

1. Configure the new KEK under `KeyEncryptionKey` with a new `KeyEncryptionKeyId`, and keep the old one under
   `RetiredKeyEncryptionKeys`. New keys are wrapped under the new KEK at once; every existing key still reads.
2. Run the re-wrap. Behind the central service it is `whizbang central migrate-keys`, the same command and endpoint as a
   [backend migration](central-service#key-rotation); against the key database directly it is
   `PostgresSubjectKeyStore.RewrapAsync`, called in bounded batches until it returns no next batch. Either is resumable:
   a key's wrap is its own progress.
3. When the status shows no key under the old KEK (`GetRewrapStatusAsync().ByKeyEncryptionKey`, or the migration
   report's `byKeyEncryptionKey`), remove it from `RetiredKeyEncryptionKeys`.

```json{title="Rotating the key database's key encryption key" description="The new KEK is current; the old one stays readable until the re-wrap has moved every key." category="Security" difficulty="INTERMEDIATE" tags=["data-protection", "key-rotation", "configuration"] tests=["SubjectKeyDatabaseRegistrationTests.RetiredKeyEncryptionKeys_BindFromConfiguration_BesideTheCurrentOneAsync", "PostgresKeyEncryptionKeyRotationTests.ANewKeyEncryptionKey_KeepsEveryKeyReadable_AndTheReWrapMovesThemUnderIt_InResumableBatchesAsync"]}
{
  "Whizbang": {
    "DataProtection": {
      "KeyDatabase": {
        "KeyEncryptionKeyId": "subject-keys-2",
        "RetiredKeyEncryptionKeys": [
          { "Id": "subject-keys-1" }
        ]
      }
    }
  }
}
```

Supply `KeyEncryptionKey` and each retired `Key` from your secret store, never from source.

**Retiring a KEK too early is refused.** The key database's startup step (and the central service when it becomes ready)
unwraps one key under each KEK other than the current one. If a configured KEK cannot unwrap it, the instance does not
start: `SubjectKeyEncryptionKeyRetiredException` names the KEK and how many keys are still under it. Configure it again
as retired, finish the re-wrap, and only then remove it. A KEK is never retired with keys left under it by accident.

{verified: PostgresKeyEncryptionKeyRotationTests.ANewKeyEncryptionKey_KeepsEveryKeyReadable_AndTheReWrapMovesThemUnderIt_InResumableBatchesAsync, PostgresKeyEncryptionKeyRotationTests.RetiringAKeyEncryptionKey_WhileAKeyIsStillUnderIt_IsRefusedAtStartup_NamingItAndTheCountAsync, PostgresKeyEncryptionKeyRotationTests.AnIndexKeyAloneUnderARetiredKeyEncryptionKey_IsFoundToo_AndARetiredKeyStillConfiguredIsProbedAsync, PostgresSubjectKeyVersionTests.AKeyEncryptionKeyRotation_ReWrapsEveryVersion_AndCountsThemByKeyEncryptionKeyAsync, PostgresSubjectKeyVersionTests.AnEarlierVersionUnderARetiredKeyEncryptionKey_IsRefusedAtStartup_EvenWhenTheCurrentOneIsUnderTheNewAsync}

### Data-key versions {#data-key-versions}

`ISubjectKeyRotator.RotateAsync(selector)` gives every key the selector matches a new **version**: new key material
under the same key id. The earlier versions are kept, so nothing written before is rewritten:

- **New writes use the current version.** This instance uses it at once; other instances and services fetch it within
  the key cache's `MaxAge` (default 15 minutes), however often they use the key.
- **Old ciphertext keeps decrypting.** Each value's [envelope](#the-field-envelope) pins `ver`, and a read opens it with
  that exact version, in events, read model rows and snapshots alike. A batched key read returns every version a key
  has (`ISubjectKeyStore.GetKeyVersionsAsync`), and the cache asks for earlier versions only of a key past its first.
- **An erasure destroys every version.** The versions live on the key's own row, so a destroy removes them together,
  and a re-wrap or a conversion moves them together.
- **A key's age is unchanged.** Retention measures it from the key's creation, not its last rotation.
- **A rotation never creates a key.** A key erased before its rotation stays erased.

```csharp{title="Rotating a subject's keys" description="Every key of the subject gets a new version; the dry run returns the versions it would make." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["data-protection", "key-rotation"] tests=["SubjectKeyRotatorTests.Rotate_MakesANewVersionOfEveryKeyTheSelectorMatches_AndItsDryRunChangesNothingAsync", "KeyRotationTests.ALazyRotation_SealsNewEventsUnderTheNewVersion_AndEverythingWrittenBeforeStillReadsAndReplaysAsync"]}
var rotator = services.GetRequiredService<ISubjectKeyRotator>();

var preview = await rotator.RotateAsync(SubjectKeySelector.ForSubject(customerId), dryRun: true);
var rotated = await rotator.RotateAsync(SubjectKeySelector.ForSubject(customerId));
// rotated.Rotated: each key's new current version
```

A key store that keeps one version of each key answers reads with it and refuses `RotateManyAsync` and
`RetireVersionsAsync` with `NotSupportedException`. The key database and the central service keep versions; every
provider runs the shared `SubjectKeyStoreContractTests` to prove which it is.

{verified: SubjectKeyCacheTests.ARotatedKey_IsHeldAtEveryVersion_WritesTakeTheCurrentOne_AndReadsFindTheVersionAnEnvelopePinsAsync, SubjectKeyCacheTests.AKeyInConstantUse_IsFetchedAgain_OnceOlderThanTheMaximumAgeAsync, PostgresSubjectKeyVersionTests.Rotating_MakesANewVersionCurrent_AndKeepsTheEarlierOnes_SoEveryValueStillOpensAsync, PostgresSubjectKeyVersionTests.AnErasure_DestroysEveryVersionOfTheKeyAsync, ProtectedFieldConverterTests.Read_OfAMessageSealedUnderAnEarlierVersion_OpensWithTheVersionItPinsAsync, ProtectedDocumentFieldConverterTests.Read_OfAValueSealedUnderAnEarlierVersion_OpensWithTheVersionItPinsAsync, SubjectKeyStoreDefaultsTests.AProviderThatKeepsOneVersion_ReadsItsCurrentVersion_AndRefusesRotationAndRetirementAsync}

### Eager re-encryption {#eager-re-encryption}

After a suspected compromise of a data key, rotating it is not enough: the old version can still open every copy sealed
under it, including copies in write-ahead logs, replicas, backups and broker queues. `ReencryptAsync` seals every value
this service stores under an earlier version again under the current one, and then **retires** (destroys) the earlier
version, so those copies can no longer be opened.

```csharp{title="Re-encrypting after a suspected compromise" description="Rotate, preview the re-encryption, run it, and retire the old version once nothing is left under it." framework="NET10" category="Security" difficulty="ADVANCED" tags=["data-protection", "key-rotation", "re-encryption"] tests=["KeyRotationTests.AnEagerReencryption_ReSealsEveryEventRowAndSnapshot_RetiresTheOldVersion_AndItsDryRunIsItsEffectAsync"]}
var selector = SubjectKeySelector.ForSubject(customerId);
await rotator.RotateAsync(selector);

var preview = await rotator.ReencryptAsync(selector, new SubjectKeyReencryptionOptions { DryRun = true });
// preview.Documents: every event, read model row and snapshot the run will rewrite

var run = await rotator.ReencryptAsync(selector, new SubjectKeyReencryptionOptions { Retire = true });
// run.Retired: the earlier versions destroyed; run.RetireAfter: when retiring must wait
```

How a run finds and rewrites what it touches:

- **The erasure locator, not a map of its own.** The documents are found exactly as the [erasure cascade](#the-erasure-cascade)
  finds them: the events whose `subject_ids` name a key's subject, each protected read model's rows keyed by those
  streams or naming the subject in their own `subject_ids`, and those rows' snapshots. A sealed value describes itself,
  so each document is walked and every value under an earlier version of a selected key is opened with the version it
  pins and sealed again; everything else, a keyed hash included, is kept as it was.
- **Stored events are rewritten in place.** Only the sealed values' bytes in the event's body change. The event keeps
  its id, stream, version, position and subjects, and stream digests hash event identities, never payloads, so no
  digest or integrity record changes: the same rule the erasure cascade's in-place redaction follows. Rewriting through
  an upcaster or a new event was rejected: it would change what the stream is, not how one value is sealed.
- **The dry run is the effect.** It reports exactly the documents a run then rewrites, and changes nothing.
- **Resumable.** A rewritten document carries the current version and is not found again, so a run stopped anywhere is
  continued by running it again.
- **Safe against concurrent writes.** A document is replaced only if it is still as it was read. One written meanwhile is
  left (`ChangedConcurrently`) and read again by the next pass; a run makes passes until one finds nothing
  (`MaxPasses`, default 5).
- **An erasure wins.** The keys are read again between batches (`BatchSize`, default 100); a key destroyed meanwhile
  leaves the run (`Erased`), its documents are left for the cascade, and no key is ever re-created.
- **A version already gone** leaves its values as they are, counted as `Unreadable`: they were already unreadable.
- **Retiring waits for every process.** Earlier versions are destroyed only when `Retire` is set, a pass finds nothing
  left, and the key cache's `MaxAge` has passed since the rotation, so no instance is still sealing under the old version.
  A run asked to retire too early re-encrypts and reports `RetireAfter`; run it again then.
- **Audited.** Each run writes one row to `wh_subject_key_reencryptions` in the service's database (migration 1310):
  the selector's shape, the counts and the times, never a subject id. Retiring a version is not an erasure and does not
  appear in the erasure feed.

Each service re-encrypts its own database. Where several services hold data under the same keys, run the re-encryption
without `Retire` in each, then with `Retire` in the last, once every service reports nothing remaining. Bodies offloaded
to an archive and messages still in flight are not rewritten; a message sealed under a retired version reads as erased.

```mermaid{caption="An eager re-encryption: rotate, find every document under the old version through the erasure locator, re-seal each in place if it is unchanged, pass again until nothing is left, then retire the old version." tests=["KeyRotationTests.AnEagerReencryption_ReSealsEveryEventRowAndSnapshot_RetiresTheOldVersion_AndItsDryRunIsItsEffectAsync", "KeyRotationTests.AConcurrentWrite_IsLeftByThePass_AndReencryptedByTheNextAsync", "KeyRotationTests.AnErasureMidRun_Wins_TheRunStopsForTheSubject_AndTheCascadeStillClearsItAsync"]}
sequenceDiagram
    participant O as Operator
    participant R as ISubjectKeyRotator
    participant K as Key store
    participant D as Service database
    O->>R: RotateAsync(selector)
    R->>K: rotate: version 2 current, version 1 kept
    O->>R: ReencryptAsync(selector, Retire)
    loop until a pass finds nothing
        R->>K: every version of each key (an erased key leaves the run)
        R->>D: events, rows and snapshots naming the subjects
        R->>R: open each value under version 1, seal under version 2
        R->>D: replace each document if unchanged
    end
    R->>K: retire version 1 (after the key cache's MaxAge)
    R->>D: audit record
```

{verified: KeyRotationTests.AnEagerReencryption_ReSealsEveryEventRowAndSnapshot_RetiresTheOldVersion_AndItsDryRunIsItsEffectAsync, KeyRotationTests.AnInterruptedRun_ResumesWithWhatIsLeft_AndNothingIsReencryptedTwiceAsync, KeyRotationTests.AConcurrentWrite_IsLeftByThePass_AndReencryptedByTheNextAsync, KeyRotationTests.AnErasureMidRun_Wins_TheRunStopsForTheSubject_AndTheCascadeStillClearsItAsync, SubjectKeyRotatorTests.Reencrypt_ReSealsEveryDocumentUnderAnEarlierVersion_ItsDryRunIsItsEffect_AndRetiresOnceTheMaxAgeHasPassedAsync, SubjectKeyRotatorTests.AVersionTheStoreNoLongerKeeps_IsCountedUnreadable_AndLeftAsItIsAsync, ProtectedEnvelopeRewriterTests.EveryValueUnderAnEarlierVersion_AtAnyDepth_IsResealedUnderTheCurrentOne_KeepingWhatElseItCarriesAsync}

## Erasing a subject {#erasing-a-subject}

Resolve `ISubjectEraser` (registered with the key store) and erase at the level the request names: a whole subject, one
data class, or one purpose. Every operation takes `dryRun`: the preview changes nothing and returns exactly what the
same call then erases, the keys and this service's streams that hold their data, so an operator or an approval step
always looks first.

```csharp{title="Erasing a subject" description="Preview, then erase; the scoped operations keep the subject's other slices readable." framework="NET10" category="Security" difficulty="BEGINNER" tags=["gdpr", "crypto-shred", "right-to-erasure"] nugetPackages=["Whizbang.Core"] tests=["SubjectEraserTests.ADryRun_ChangesNothing_AndPreviewsExactlyWhatTheErasureThenRemovesAsync", "SubjectEraserTests.EachEntryPoint_DestroysTheNarrowestSelector_AndLeavesTheOtherSlicesAsync", "ErasureCascadeTests.AScopedErasure_LeavesTheSubjectsOtherSlicesReadableAsync"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

// Preview: nothing changes, and the result is exactly what the erasure below removes.
var preview = await eraser.EraseSubjectAsync(customerId, dryRun: true, ct);

// Full erasure: every key of the subject.
var erased = await eraser.EraseSubjectAsync(customerId, cancellationToken: ct);

// Erase personal data, keep financial records under their retention obligation.
await eraser.EraseSubjectClassAsync(customerId, DataClass.PersonalData, cancellationToken: ct);

// A withdrawn consent: one purpose, the rest of the personal data stays readable.
await eraser.EraseSubjectPurposeAsync(customerId, DataClass.PersonalData, "Marketing", cancellationToken: ct);

// A batch: offboard several subjects, or cease a purpose for everyone.
await eraser.EraseManyAsync(new SubjectKeySelector { Purposes = ["Marketing"] }, cancellationToken: ct);
```

A selector that constrains no axis is refused with `ArgumentException`, dry run or not. Erasing is idempotent: keys
already gone are absent from the result. The key destroy is the erasure: from that moment the protected values are
unreadable in every service, every broker copy, replica and backup. What follows clears the copies a service holds
itself.

### The erasure feed {#the-erasure-feed}

The key store keeps an ordered **erasure feed** (`ISubjectKeyStore.GetErasureSequenceAsync` and `ReadErasuresAsync`).
A destroy that removes at least one key appends one `SubjectErasure` (its sequence, the selector, the keys removed and
when, and why it ran: `Selector.Origin`, see [why an erasure ran](#erasure-origin)) in the same transaction that removes them, so the store never holds one without the other. A dry run, and a
destroy that matched nothing, append nothing. Sequences are gap-free and in commit order: a reader that has applied
sequence `n` has seen every erasure at or below it. The key database keeps the feed in `wh_subject_erasures`; the
central service serves the same feed over its API, and every key answer it gives carries the feed's head, which wakes
the service's follower at once ([the central service's erasure feed](central-service#the-erasure-feed)).

Every service follows the feed from a **cursor in its own database** (`wh_subject_erasure_cursor`), so a service that
was down when a subject was erased catches up when it starts, and nothing is lost when a notification is missed.

### The erasure cascade {#the-erasure-cascade}

Every instance runs the **erasure follower**, a worker the key store registration hosts. Its first poll waits until
the key store is ready (the key database creates its tables in a startup step), so a starting service is never
reported as failing to follow a feed that was only not there yet. Each poll drops the keys of
every new erasure from the instance's cache. Then one instance per service, the one that holds the service's claim on
the cursor, cascades each erasure the service has not cascaded yet, ringing the service's other instances first with a
durable `SubjectErasedSignal` (its payload is the feed sequence, never a subject) so they drop the keys before anything
is rebuilt.

```mermaid{caption="The erasure cascade: the key destroy and its feed entry commit together in the key store; every service's follower drops the keys from its cache, and one instance per service clears what the service holds, then records a tombstone and moves its cursor in one transaction." tests=["ErasureCascadeTests.AFullErasure_RebuildsRedacted_ClearsHashesAndSnapshots_InBothServices_AndTheLogStillReplaysAsync", "ErasureCascadeTests.TwoInstancesOfAService_CascadeEachErasureOnce_AndBothDropTheKeysAsync", "SubjectErasureFollowerTests.APoll_CascadesEachErasureOnce_AfterEvicting_RingingTheOtherInstancesFirstAsync"]}
flowchart LR
  E[ISubjectEraser] -->|destroy + append, one transaction| K[(Key store and erasure feed)]
  K -->|poll from the cursor| F1[Follower, service A]
  K -->|poll from the cursor| F2[Follower, service B]
  F1 -->|drop cached keys| C1[Key cache]
  F1 -->|SubjectErasedSignal| I1[Other instances drop keys]
  F1 -->|claim held| X1[Cascade: snapshots, rebuild, purge, hashes]
  X1 -->|tombstone + cursor, one transaction| D1[(Service A database)]
  F2 --> X2[Cascade in service B]
```

The cascade finds the rows that hold an erased subject's data two ways: the streams whose events name the subject,
through the event store's subject index (`wh_event_store.subject_ids`), and the rows whose read model names the subject
itself. Each protected read model is its own erasure locator: its table carries a `subject_ids` column, GIN-indexed like
the event store's, that a trigger fills from the model's `[DataSubjectId]` members on every write, whatever writes the
row, so a row keyed by a stream whose events never name the subject is still found. A subject id that is a physical field
kept out of the document (`FieldStorageMode.Split`) is read from its column. The column, its index and the trigger are
added by the `PerspectiveSubjectIds` startup step, which also fills rows written before it, and a blue-green rebuild's
shadow table gets them as it is created, so the table swapped in records its subjects from its first row. A restored archived stream
names its subjects again: the restore takes them back out of each event's metadata. Then, per perspective:

| What the service holds | What the cascade does |
|---|---|
| Perspective snapshots of those rows | The erased members are removed first, so nothing is rebuilt or rewound from a snapshot that still holds them. A snapshot is never deleted: it may be the only copy of a truncated stream's early history, and what is not the subject's stays |
| A Sourced projection whose model stores a member under an erased key as **plaintext**, or holds one still [converting](#changing-a-members-storage) | Rebuilt from the events, which now read that member as its default. A converting member is erased like a plaintext one: rows written before a change toward ciphertext may still hold the value in the clear, which destroying the key does not erase {verified: SubjectErasureCascadeTests.AMemberConvertingFromPlaintext_IsRebuiltRedacted_ForItsOlderRowsMayStillHoldItInPlaintextAsync} |
| The same, in a row keyed by a stream whose events do not name the subject | No rebuild reaches it, so the erased members are removed in place and read back as their defaults; the row's version moves, so a write prepared from the row before is refused |
| A projection whose model only seals members under an erased key, with **hashed lookups** | The keyed hash is removed from each sealed member under an erased key, so no lookup can match the erased value; the sealed value needs no rewrite |
| A projection of an **ephemeral** stream (state-based, so it cannot be rebuilt) | Its rows are purged |
| The audit record | One row in `wh_subject_erasure_tombstones` per erasure: the selector's shape (a subject count, never which subjects; class and purpose labels), the counts, the times and [why the erasure ran](#erasure-origin) (`origin`). No personal data. |

The tombstone and the cursor's move commit in one transaction under the claim, a row lock the cascading instance
holds for as long as its connection lives: exactly one instance cascades each erasure, and a crashed instance's claim
ends with its connection. A step that fails (a rebuild that fails, the service's database or the key store unreachable)
leaves the cursor where it was, and the next poll cascades the erasure again; every step is idempotent.

### A stalled cascade {#a-stalled-cascade}

A projection whose fold throws on a redacted value holds the service's cascade at that erasure until the perspective is
fixed; the key destroy has already erased the data, so only the service's own copies wait. It is logged at each poll and
shows in the service's health: the `subject-erasure` component reports **Degraded**, naming the erasure, the failure and
since when, until a poll completes. A key store the follower cannot reach is reported the same way, with no erasure
named.

### Unavailable is not erased {#unavailable-is-not-erased}

Only a key the store answered for as destroyed is ever treated as erased. A key store that does not answer (a timeout,
an error) never redacts anything: the follower's poll fails and changes nothing it had not finished, the perspective
drain holds the stream as it holds any transient failure, and a prefix truncate with `Disposition.CryptoShred` aborts.
Each resumes when the store answers.

### CryptoShred for streams {#cryptoshred-for-streams}

A stream's data is shredded by destroying its subjects' keys. `Disposition.CryptoShred` then discards the data, as
`Disposition.Delete` does, **once every key its protected events are sealed under is destroyed**: what is left of it is
unreadable. While any such key is held, or when that cannot be checked (no key store registered, an event of a protected
type that cannot be read), the data is kept. It means the same wherever it runs: a prefix truncate returns
`crypto_shred_keys_live`, the ephemeral reaper holds the batch for its retry backoff, and the whole-stream disposition
defers the stream. A key store that does not answer keeps the data in all three; the reaper never forces such a batch
through its failure path's delete. See [Stream end of life](../events/stream-end-of-life#dispositions).

## Scheduled erasure {#scheduled-erasure}

An erasure does not have to run now. Resolve `ISubjectErasureScheduler` (registered with the key store) to erase a
subject, one of its data classes or one purpose **at a future time**: the end of a notice period, the day a contract's
retention obligation lapses, thirty days after an account is closed.

```csharp{title="Scheduling an erasure" description="Schedule, list, move and cancel an erasure before it fires." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "crypto-shred", "scheduled-erasure", "temporal"] nugetPackages=["Whizbang.Core"] tests=["SubjectErasureSchedulerTests.SchedulingASubject_CreatesOneKeyedOneShot_WhoseOccurrenceNamesTheSubjectAsync", "SubjectErasureSchedulerTests.SchedulingTheSameTargetAgain_MovesIt_AndEachLevelIsATargetOfItsOwnAsync", "SubjectErasureSchedulerTests.Rescheduling_MovesAPendingErasureToTheNewTime_KeepingItsTargetAsync", "SubjectErasureSchedulerTests.Canceling_EndsAPendingErasure_AndNeverTouchesAnotherSchedule_OrOneAlreadyGoneAsync", "ScheduledErasureTests.ACanceledErasure_NeverFires_ARescheduledOneFiresOnlyAtItsNewTime_AndEachLevelErasesItsSliceAsync"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

// Erase everything about the customer in thirty days, running as the operator who approved it.
var pending = await scheduler.ScheduleSubjectAsync(customerId, clock.GetUtcNow().AddDays(30), approverId, ct);

// Or one class, or one purpose of a class.
await scheduler.ScheduleSubjectClassAsync(customerId, DataClass.PersonalData, dueAt, approverId, ct);
await scheduler.ScheduleSubjectPurposeAsync(customerId, DataClass.PersonalData, "Marketing", dueAt, approverId, ct);

// What is pending: for one subject, or for all.
var forCustomer = await scheduler.ListAsync(customerId, ct);

// Move it, or call it off. Both answer "nothing pending" (null, false) once it has fired or been canceled.
var moved = await scheduler.RescheduleAsync(pending.Id, pending.DueAt.AddDays(14), ct);
var canceled = await scheduler.CancelAsync(pending.Id, ct);
```

A scheduled erasure is a **one-shot schedule on the [temporal engine](../temporal/temporal-engine)**, so it has the
engine's guarantees and nothing of its own to get wrong:

| Guarantee | Why it holds |
|---|---|
| It fires once | A one-shot schedule spawns one occurrence and completes |
| It survives a restart | The schedule is a row in the service's database, not a timer in a process; any instance fires it |
| A canceled one never fires | Canceling ends the schedule; the engine claims only active schedules |
| A rescheduled one fires only at its new time | The engine updates the schedule in place, and refuses to update one that already fired |

{verified: ScheduledErasureTests.AScheduledErasure_SurvivesARestart_FiresOnceAtItsTime_AndErasesAsOneAskedForDirectlyDoesAsync, ScheduledErasureTests.ACanceledErasure_NeverFires_ARescheduledOneFiresOnlyAtItsNewTime_AndEachLevelErasesItsSliceAsync}

When it fires, the occurrence (`ScheduledSubjectErasure`, which names the subject by id only) reaches a built-in
receptor that calls `ISubjectEraser`. **There is one erase path**: the feed entry, the cascade in every service and the
tombstone are those of an erasure asked for directly, and the only difference is the recorded
[origin](#erasure-origin), `scheduled`.

```mermaid{caption="A scheduled erasure: the scheduler stores a one-shot schedule; when it comes due the temporal engine spawns one occurrence, the built-in receptor erases through the same ISubjectEraser an erasure asked for directly uses, and the feed, cascade and tombstone follow as for any erasure." tests=["ScheduledErasureTests.AScheduledErasure_SurvivesARestart_FiresOnceAtItsTime_AndErasesAsOneAskedForDirectlyDoesAsync", "ScheduledSubjectErasureRegistrationTests.TheRegistrar_PutsTheReceptorAtTheThreeStages_AndAFiredOccurrenceErasesThroughTheServicesEraserAsync"]}
flowchart LR
  S[ISubjectErasureScheduler] -->|keyed one-shot| T[(wh_schedules)]
  T -->|due: one occurrence| R[ScheduledSubjectErasureReceptor]
  D[Your code, on demand] --> E[ISubjectEraser]
  R -->|origin = scheduled| E
  E -->|destroy + append| K[(Key store and erasure feed)]
  K --> C[Cascade and tombstone in every service]
```

Rules worth knowing:

- **One pending erasure per target.** A target is (subject, class, purpose). Scheduling the same target again moves the
  pending erasure instead of stacking a second, so a retried request cannot erase twice at two times. The three levels
  are separate targets. *Reason:* the question an operator asks is "when is this subject's data erased?", and it should
  have one answer.
- **The time must be in the future**, checked on the service's clock; to erase now, call `ISubjectEraser`.
- **The principal is required.** A schedule fires with no interactive user, so the temporal engine records who the
  occurrence runs as; an empty id is refused.
- **Scheduling needs a storage driver.** The PostgreSQL drivers register the temporal engine and the list of pending
  erasures (read from the engine's own `wh_schedules`, so a listed erasure is exactly one that will fire). Without one,
  every scheduler operation throws `InvalidOperationException` and nothing is scheduled.
- **A fired erasure that fails is tried again** (the key store cannot be reached, for example): unavailable is not
  erased, the occurrence is not completed until its erasure succeeds, and an erasure is idempotent, so a second
  delivery erases nothing more. Retries are bounded by the outbox's attempt limit, after which the occurrence is in
  dead letters for an operator to see. See
  [how an occurrence reaches its receptor](../temporal/temporal-engine#how-an-occurrence-reaches-its-receptor).
- **It runs as the principal you named**, and an `IScheduleFireHook` is asked before it runs, so an application can
  refuse an erasure whose approver has since lost the right to approve it. See
  [the principal an occurrence runs as](../temporal/temporal-engine#the-principal-an-occurrence-runs-as).
- **The service needs a transport.** A scheduled erasure is delivered where the outbox is drained, which runs only in a
  service with a transport registered.

### Why an erasure ran {#erasure-origin}

Every erasure carries its **origin** on its selector (`SubjectKeySelector.Origin`): `OnDemand` (the default),
`Scheduled` or `Retention`. The key store records it in the erasure feed, so every service that cascades the erasure
copies it into its tombstone (`wh_subject_erasure_tombstones.origin`: `on_demand`, `scheduled`, `retention`), and the
[meters](#metrics) tag erasures by it. It says why, never which keys: it is no part of what a selector matches.
*Reason for carrying it on the selector:* the selector is the one thing every key store provider already records with
an erasure and serves in its feed, so the origin reaches every service through the path the erasure itself takes, with
no second channel to keep in step.

{verified: SubjectKeySelectorTests.ASelector_IsOnDemand_UntilItNamesAnotherOriginAsync, PostgresSubjectKeyStoreErasureFeedTests.AnEntry_RecordsWhyItsErasureRan_AndOnDemandWhenNothingSaysOtherwiseAsync, ScheduledErasureTests.AScheduledErasure_SurvivesARestart_FiresOnceAtItsTime_AndErasesAsOneAskedForDirectlyDoesAsync}

## Retention {#retention}

A **retention policy** erases data when it has been kept long enough, without anyone asking. A policy is a
(data class, purpose) and a period: the keys of that class and purpose are erased once they are older than the period,
whichever subject they belong to.

```csharp{title="Retention policies in code" description="Policies added beside any bound from configuration; the sweep is already registered with the key store." framework="NET10" category="Security" difficulty="INTERMEDIATE" tags=["gdpr", "retention", "crypto-shred", "data-protection"] nugetPackages=["Whizbang.Core"] tests=["DataProtectionServiceCollectionExtensionsTests.AKeyStoreRegistration_BringsScheduling_AndRetentionFromConfigurationAndCodeAsync", "SubjectRetentionSweeperTests.ADryRun_ChangesNothing_AndReportsExactlyWhatTheSweepThenErasesAsync"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.DataProtection;

builder.Services.AddWhizbangSubjectRetention(retention => {
  // Marketing consent data is kept for one year.
  retention.Policies.Add(new SubjectRetentionPolicy(DataClass.PersonalData, "Marketing", TimeSpan.FromDays(365)));
  // Health data with no stated purpose is kept for ten years.
  retention.Policies.Add(new SubjectRetentionPolicy(DataClass.Health, purpose: null, TimeSpan.FromDays(3650)));
});

// An operator, or an approval step, looks first: the dry run reports exactly what the next sweep erases.
var preview = await sweeper.SweepAsync(dryRun: true, ct);
```

The same policies can come from [configuration](#configuration); code adds to them. With no policy, nothing is swept.

**What "older" means.** A key's age runs from **its creation**: the first time data of that class and purpose was
written for the subject. That is when the subject's data under the key began to exist, and the key database records it
(`wh_subjects.created_at`, on the store's clock). Erasing the key erases everything sealed under it, the oldest value
and the newest alike. Data written for the subject afterwards gets a new key, whose age starts then. A key exactly as
old as the period is kept; one older is erased. *Reason:* a key is the unit of erasure, so its creation is the only
age that is true of everything the erasure removes; ageing by last write would keep the oldest data for as long as the
subject stays active.

{verified: SubjectRetentionSweeperTests.AKeysAge_RunsFromItsCreation_SoDataWrittenAfterAnErasureStartsANewPeriodAsync, PostgresSubjectKeyStoreErasureFeedTests.AKeysAge_IsDatedOnTheStoresClock_AndAnAgeBoundSelectsOnlyOlderKeysAsync}

**A policy covers exactly its purpose.** A policy that names no purpose covers the class's default key (the members that
name no purpose), not every purpose of the class; a purpose's keys are covered only by a policy that names it. At most
one policy per (data class, purpose): two are refused at startup, since a key has one retention period.

{verified: SubjectRetentionSweeperTests.APolicy_ErasesItsOwnPurposeOnly_AndNoPurposeMeansTheClassesDefaultKeyAsync, SubjectRetentionSweeperTests.TwoPoliciesForOneClassAndPurpose_AreRefused_AndAnEmptyPurposeIsTheDefaultKeyAsync}

### An age bound is honored or refused {#an-age-bound-is-honored-or-refused}

A retention sweep is only as safe as the key store's handling of the age bound: a store that dropped
`CreatedBefore` would answer "every key of this class and purpose", and the sweep would erase all of them. So the bound
**fails closed**. A provider applies it only when it says so (`ISubjectKeyStore.SupportsCreatedBefore`, `false` unless
the provider overrides it). The store a service resolves refuses any selector that carries an age bound for a provider
that does not support it, with `NotSupportedException`, before the provider is asked anything; and the sweep asks the
same question before it reads or locks anything. A provider written before the bound existed therefore erases nothing
under a retention policy, rather than everything. The key database supports the bound; the central service carries it
with the selector and applies it in its own key database.

*Reason for a capability the provider must claim, enforced where every provider is registered:* a check a provider
has to remember to make is a check a new provider can forget. The default answer is "no", and the refusal sits in the
one registration every provider goes through, so forgetting produces a refusal. A provider that claims support proves
it by running the shared contract (`SubjectKeyStoreContractTests` in `Whizbang.Testing`), which also holds a provider
that does not claim it to the refusal.

{verified: SubjectKeyStoreAgeBoundTests.AProviderThatDoesNotSayItSupportsTheBound_IsNeverGivenOne_ByTheStoreAServiceResolvesAsync, SubjectKeyStoreAgeBoundTests.ARetentionSweep_OverAProviderThatCannotApplyTheBound_RefusesToRun_DryRunOrNotAsync, SubjectKeyStoreAgeBoundTests.AProviderThatSupportsTheBound_IsGivenIt_UnchangedAsync, PostgresSubjectKeyStoreContractTests.AnAgeBound_IsHonoredOrRefused_NeverDroppedAsync, AgeBlindSubjectKeyStoreContractTests.AnAgeBound_IsHonoredOrRefused_NeverDroppedAsync}

### The sweep {#the-retention-sweep}

The **retention worker** runs the sweep when the service starts accepting work and then every
`Whizbang:DataProtection:Retention:SweepInterval`. For each policy the sweep asks the key store which keys of that class
and purpose were created before `now - period` (`SubjectKeySelector.CreatedBefore`, which only the store can answer),
and erases them through `ISubjectEraser` in batches of `BatchSize` keys. Each batch is an ordinary erasure with origin
`retention`: one feed entry, cascaded by every service, one tombstone.

| Property | How |
|---|---|
| **The dry run equals the effect** | `SweepAsync(dryRun: true)` asks the store the same question the sweep asks and erases nothing; it takes no lock, so it answers while a sweep runs |
| **Bounded batches** | No erasure of a sweep names more than `BatchSize` subjects, so no cascade in any service is larger than that |
| **Never an open selector** | Every selector a sweep uses names the class and the purpose, and each erasure names its batch of subjects; an age bound alone is not a selection and is refused like any open selector |
| **One instance at a time** | The sweep holds a [named session lock](../locks/session-locks) (`whizbang.subject-retention-sweep`) in the service's database. An instance that finds it held erases nothing and tries again at its next interval; a sweep that loses the lock stops before its next batch |
| **A failed sweep loses nothing** | Every batch is its own erasure. A sweep that fails part way is logged, and the next one finds the keys still held |

{verified: SubjectRetentionSweeperTests.ADryRun_ChangesNothing_AndReportsExactlyWhatTheSweepThenErasesAsync, SubjectRetentionSweeperTests.ASweep_ErasesInBoundedBatches_AndNoSelectorOfItLeavesAnAxisOpenAsync, SubjectRetentionSweeperTests.WhileAnotherInstanceSweeps_ThisOneErasesNothing_AndADryRunStillAnswersAsync, SubjectRetentionSweeperTests.ASweepThatLosesItsLock_StopsBeforeItsNextBatch_AndSaysSoAsync, SubjectRetentionSweeperTests.AFailedErasure_EndsTheSweep_AndReleasesTheLockAsync, SubjectKeySelectorTests.CreatedBefore_NarrowsButIsNeverAnAxis_SoAloneItIsStillOpenAsync, RetentionSweepTests.ADryRun_EqualsTheSweep_WhichErasesOnlyKeysOlderThanThePeriod_InBatches_RecordedAsRetentionAsync, RetentionSweepTests.WhileOneInstanceHoldsTheSweepLock_AnotherInstancesSweepErasesNothing_ThenSweepsOnceItIsFreeAsync, SubjectRetentionWorkerTests.TheWorker_SweepsAtStart_AndAgainOnEachIntervalAsync}

The lock is the service's: it lives in the service's database, so it holds across that service's instances. Configure
retention policies in **one** service of a deployment that shares a key store. Two services that both configure a policy
for the same keys do not corrupt anything (a destroy is idempotent, and the second finds the keys gone), but each does
the work of asking.

## Metrics {#metrics}

Erasures and key activity are measured on the `Whizbang.DataProtection` meter: erasure requests by level and origin,
keys destroyed, what the cascade cleared, how far a service is behind the erasure feed, whether its cascade is stalled,
key cache hits and misses, synchronous key fetches that had to wait, keys re-wrapped, data-key versions made, documents
re-encrypted, and the age of the oldest key encryption key wrap still in use. The instruments are listed in the
[metrics reference](../../operations/observability/metrics#subject-data-protection).

## Registration {#registration}

One call registers the separate-database key store and everything the pipeline resolves keys through: the key cache,
the `ISubjectKeyStore` you erase through, the field cipher, the payload leases, the startup steps, the erasure
follower, the [scheduler](#scheduled-erasure), the [retention sweep](#retention) and its worker, and the
[meters](#metrics). Nothing more is registered by hand.

```csharp{title="Registering the key database" description="Configuration only, or code that wins over configuration." framework="NET10" category="Security" difficulty="BEGINNER" tags=["data-protection", "registration", "key-store"] nugetPackages=["Whizbang.Data.Postgres"] tests=["SubjectKeyDatabaseRegistrationTests", "DataProtectionServiceCollectionExtensionsTests"]}
using Whizbang.Core.Offloads;
using Whizbang.Data.Postgres.DataProtection;

// Everything from configuration (Whizbang:DataProtection:KeyDatabase).
builder.Services.AddWhizbangSubjectKeyDatabase();

// Or set options in code; code wins over configuration.
builder.Services.AddWhizbangSubjectKeyDatabase(options => {
  options.ConnectionString = builder.Configuration.GetConnectionString("subject-keys");
  options.KeyWrapper = new LocalAesKeyWrapper("subject-keys-2026", keyEncryptionKeyFromSecretStore);
});
```

`options.KeyWrapper` takes any `IMessageBodyKeyWrapper`, so a wrapper backed by a vault or a key service keeps the KEK
out of the process entirely. When it is set it is used instead of `KeyEncryptionKey`.

A provider package registers its store through `AddWhizbangSubjectKeyStore(sp => ...)` in `Whizbang.Core`; an
application rarely calls it directly.

**Across services, reach keys through the central service.** Every service that reads the data must read the same keys.
The designed topology is the [central service](central-service): one service holds the key database
(`AddWhizbangCentral()`), and every other service registers `AddWhizbangCentralClient()` as its key store, holding no
key-database credentials. The central service authenticates each service, checks its grants and audits every destroy. Its
key encryption key can live in Azure Key Vault ([key backends](central-service#key-backends)), and keys move between
backends without touching data ([backend migration](central-service#backend-migration)).

**A service that handles protected data must register a key store.** The `SubjectKeyStore` startup step checks it:
when a message type with `[Protected]` members is one the service handles and no `ISubjectKeyStore` is registered, the
step fails start, naming each type and how the service handles it, and the instance never becomes ready. A type counts
when the service:

- **reads it** in a perspective;
- **consumes it**: an inbox or lifecycle receptor, a perspective, the composite fan-out or the collective sink accepts
  it (the consumer registry, `IConsumerRegistry`);
- **writes it**: a receptor returns it, alone or inside a tuple, an array, a collection, a `Routed<T>` or a nullable
  value (the author registry, `IAuthorRegistry`).

```text{title="The startup failure" description="Each protected type the service handles, with how it handles it." category="Security" difficulty="BEGINNER" tags=["data-protection", "startup"] tests=["ProtectedTypeStartupCheckTests.AReceptorConsumingOrWritingAProtectedEvent_WithNoKeyStore_FailsStartAsync", "SubjectKeyStoreStartupStepTests.AProtectedTypeReadConsumedAndWritten_IsNamedOnce_WithEveryRoleAsync"]}
MyApp.PatientAdmitted (consumed), MyApp.InvoiceIssued (written) have protected members, but no subject key store is
registered. ...
```

The check covers this service's own types, never every protected type loaded in the process, so services hosted
together each answer for their own. A write the registries cannot see, such as a message built and dispatched at
runtime, is still refused one by one: a protected message written or received without a key store throws
`ProtectedDataException` and is never stored or read in plaintext.

## Configuration {#configuration}

| Setting | Environment variable | Default | Meaning |
|---|---|---|---|
| `Whizbang:DataProtection:KeyDatabase:ConnectionString` | `Whizbang__DataProtection__KeyDatabase__ConnectionString` | none (required) | The key database's connection string. Must not reach the service's own database. |
| `Whizbang:DataProtection:KeyDatabase:Schema` | `Whizbang__DataProtection__KeyDatabase__Schema` | `public` | The schema `wh_subjects` lives in |
| `Whizbang:DataProtection:KeyDatabase:KeyEncryptionKey` | `Whizbang__DataProtection__KeyDatabase__KeyEncryptionKey` | none | The KEK as 32 bytes in base64, from a secret store, never from source. Required unless `KeyWrapper` is set in code. |
| `Whizbang:DataProtection:KeyDatabase:KeyEncryptionKeyId` | `Whizbang__DataProtection__KeyDatabase__KeyEncryptionKeyId` | `subject-keys-1` | The id recorded with every key wrapped under that KEK |
| `Whizbang:DataProtection:KeyDatabase:RetiredKeyEncryptionKeys:{n}:Id` | `Whizbang__DataProtection__KeyDatabase__RetiredKeyEncryptionKeys__{n}__Id` | none | A key encryption key keys may still be wrapped under, kept until the re-wrap reports none under it; see [Rotating the key encryption key](#rotating-the-key-encryption-key) |
| `Whizbang:DataProtection:KeyDatabase:RetiredKeyEncryptionKeys:{n}:Key` | `Whizbang__DataProtection__KeyDatabase__RetiredKeyEncryptionKeys__{n}__Key` | none | That key encryption key, 32 bytes in base64, from a secret store. A retired id without its key fails when the store is built, naming it. |
| `Whizbang:DataProtection:KeyDatabase:PseudonymizeSubjects` | `Whizbang__DataProtection__KeyDatabase__PseudonymizeSubjects` | `false` | Store a keyed hash of each subject id, with the id sealed beside it; see [Pseudonymized subject ids](#pseudonymized-subject-ids) |
| `Whizbang:DataProtection:KeyDatabase:SubjectPepper` | `Whizbang__DataProtection__KeyDatabase__SubjectPepper` | none | The pepper, at least 32 bytes in base64, from a secret store; never in the key database. Behind the central service with a vault, the vault holds it when this is unset. |
| `Whizbang:DataProtection:KeyDatabase:SubjectPepperId` | `Whizbang__DataProtection__KeyDatabase__SubjectPepperId` | `subject-pepper-1` | The id recorded with every identity hashed under that pepper |
| `Whizbang:DataProtection:KeyDatabase:RetiredSubjectPeppers:{n}:Id` | `Whizbang__DataProtection__KeyDatabase__RetiredSubjectPeppers__{n}__Id` | none | A pepper rows may still be hashed under, kept until a rotation's migration completes |
| `Whizbang:DataProtection:KeyDatabase:RetiredSubjectPeppers:{n}:Pepper` | `Whizbang__DataProtection__KeyDatabase__RetiredSubjectPeppers__{n}__Pepper` | none | That pepper, in base64 |
| `Whizbang:DataProtection:KeyCache:Ttl` | `Whizbang__DataProtection__KeyCache__Ttl` | `00:05:00` | How long a key stays cached once no lease holds it, restarted by every hit |
| `Whizbang:DataProtection:KeyCache:MaxAge` | `Whizbang__DataProtection__KeyCache__MaxAge` | `00:15:00` | How long a key is served from the cache, however often it is used, before it is fetched again: it bounds how long another process seals under a version after a [rotation](#data-key-versions), and how long an eager re-encryption waits before it retires one |
| `Whizbang:DataProtection:KeyFetchTimeout` | `Whizbang__DataProtection__KeyFetchTimeout` | `00:00:10` | How long a synchronous read waits for a key that is not cached before it fails; see [Reading protected projections](#reading-protected-projections) |
| `Whizbang:DataProtection:Erasure:PollInterval` | `Whizbang__DataProtection__Erasure__PollInterval` | `00:00:30` | How often each instance asks the key store for new erasures; a `SubjectErasedSignal` from another instance wakes it at once. It bounds how long a key destroyed elsewhere stays cached here. Not a positive time span fails at startup. |
| `Whizbang:DataProtection:Erasure:BatchSize` | `Whizbang__DataProtection__Erasure__BatchSize` | `100` | How many feed entries one read takes. Not a positive count fails at startup. |
| `Whizbang:DataProtection:Retention:SweepInterval` | `Whizbang__DataProtection__Retention__SweepInterval` | `01:00:00` | How often the [retention sweep](#the-retention-sweep) runs; it bounds how long past its period a key is kept. Not a positive time span fails at startup. |
| `Whizbang:DataProtection:Retention:BatchSize` | `Whizbang__DataProtection__Retention__BatchSize` | `500` | How many keys one bulk erasure of a sweep takes. Not a positive count fails at startup. |
| `Whizbang:DataProtection:Retention:Policies:{n}:DataClass` | `Whizbang__DataProtection__Retention__Policies__{n}__DataClass` | none | The data class of policy `{n}` (required for each policy) |
| `Whizbang:DataProtection:Retention:Policies:{n}:Purpose` | `Whizbang__DataProtection__Retention__Policies__{n}__Purpose` | none | The purpose of policy `{n}`; left out, the policy covers the class's default key |
| `Whizbang:DataProtection:Retention:Policies:{n}:Period` | `Whizbang__DataProtection__Retention__Policies__{n}__Period` | none | How long policy `{n}` keeps a key, as a time span (`30.00:00:00` is 30 days; required, positive) |
| `Whizbang:DataProtection:StorageChange:CheckInterval` | `Whizbang__DataProtection__StorageChange__CheckInterval` | `00:00:30` | How often each instance checks the stored forms of protected members again ([changing a member's storage](#changing-a-members-storage)). Not a positive time span fails at startup, naming the key. |
| `Whizbang:DataProtection:StorageChange:RetryAfter` | `Whizbang__DataProtection__StorageChange__RetryAfter` | `00:05:00` | How long a [storage-change rebuild](#changing-a-members-storage) that ended without settling waits before another is queued, measured on the database clock. Not a positive time span fails at startup, naming the key. |
| `Whizbang:DataProtection:DefaultProjectionStorage` | `Whizbang__DataProtection__DefaultProjectionStorage` | `Ciphertext` | How a protected perspective model member that names no `Storage` is stored: `Ciphertext` or `Plaintext`. Safe to change on a running service; see [Changing the default is safe](#changing-the-projection-default). Any other value fails at startup, naming the key. |

```json{title="appsettings.json" description="Key database and key cache settings." category="Security" difficulty="BEGINNER" tags=["data-protection", "configuration"] unverified="configuration shape; binding is verified by SubjectKeyDatabaseRegistrationTests"}
{
  "Whizbang": {
    "DataProtection": {
      "KeyDatabase": {
        "ConnectionString": "Host=keys-db;Database=subject_keys;Username=svc_keys",
        "Schema": "public",
        "KeyEncryptionKeyId": "subject-keys-1"
      },
      "KeyCache": {
        "Ttl": "00:05:00"
      }
    }
  }
}
```

Supply `KeyEncryptionKey` (and the connection string's password) from your secret store, for example as the
environment variable `Whizbang__DataProtection__KeyDatabase__KeyEncryptionKey`.

## Failure modes {#failure-modes}

Protection fails closed. Nothing ever falls back to writing plaintext.

| Situation | Result |
|---|---|
| A protected member is serialized with no key lease (outside the pipeline, or with a lease that does not hold its key) | `ProtectedDataException`; nothing is written |
| A protected message's subject id is not set | `ProtectedDataException` naming the type and member |
| A protected payload is written or read in a service with no key store registered | `ProtectedDataException` naming the type |
| A service that reads, consumes or writes a protected type starts with no `ISubjectKeyStore` | The `SubjectKeyStore` startup step fails, naming each type; the instance never becomes ready |
| The key database is the service's own database | `SubjectKeyDatabaseRefusedException` from the `SubjectKeyDatabase` startup step; the instance never becomes ready |
| The key database has no connection string, or no KEK and no key wrapper | Building the store fails |
| A destroy or an erasure is given a fully open selector | `ArgumentException`; nothing is destroyed |
| The key store does not answer the erasure follower | The poll fails and is logged; nothing is evicted or cascaded, the cursor stays, and the next poll catches up |
| A cascade step fails (for example a perspective that cannot fold a redacted value) | `SubjectErasureCascadeException`, logged at each poll; the cursor stays at that erasure until the step succeeds |
| A scheduler operation runs in a service with no temporal engine (no storage driver) | `InvalidOperationException`; nothing is scheduled |
| An erasure is scheduled for a time that has passed, or with no principal | `ArgumentOutOfRangeException` / `ArgumentException`; nothing is scheduled |
| A scheduled erasure fires and the key store does not answer | The occurrence fails and is retried like any message; nothing is treated as erased |
| A retention policy names no class or no positive period, or two policies cover the same (class, purpose) | Startup fails, naming the policy |
| A selector with an age bound reaches a key store that does not apply one, or a retention sweep runs over such a store | `NotSupportedException`; nothing is read or erased. See [an age bound is honored or refused](#an-age-bound-is-honored-or-refused) |
| A retention sweep finds another instance sweeping | It erases nothing (`HeldElsewhere`) and runs again at its next interval |
| A retention sweep fails part way | Logged; the batches already erased stay erased, and the next sweep finds the rest |
| A key is destroyed | Reads succeed; the member reads back as its type's default |
| A protected perspective model is serialized outside the perspective pipeline | `ProtectedDataException`; nothing is written |
| A protected perspective model member is a `[PhysicalField]`, a split model's promoted field, a nested object or an unsupported type | [WHIZ153](../../operations/diagnostics/whiz153) at build time; `ProtectedDataException` when the EF Core model is built, naming the member |
| A lens query filters, sorts, groups or joins on a sealed member, or asks an indexed one anything but equality | [WHIZ152](../../operations/diagnostics/whiz152) at build time; `ProtectedDataException` at query translation, naming the model, member and operator |
| A synchronous lens query reads a row whose key is not cached and the key store does not answer in time | `ProtectedDataException` after `Whizbang:DataProtection:KeyFetchTimeout` |
| A model declares hashed lookups and the key store holds no index keys | The `SubjectKeyStore` startup step fails; the instance never becomes ready |
| Keys are wrapped under a key encryption key no longer configured | `SubjectKeyEncryptionKeyRetiredException` from the `SubjectKeyDatabase` startup step (or the central service becoming ready), naming the key encryption key and how many keys it still wraps; the instance never becomes ready |
| A retired key encryption key is configured without its key | `InvalidOperationException` when the store is built, naming its id |
| A key store that keeps one version of each key is asked to rotate or retire | `NotSupportedException` naming the provider; nothing changes |
| A re-encryption runs with no storage driver registered | `InvalidOperationException`; nothing is read or changed |

### Limits in this release {#limits-in-this-release}

These paths do not yet resolve keys. Each fails closed with `ProtectedDataException` rather than reading or writing
plaintext, and each is planned:

- A protected event carried inside a composite (fan-out) message, and refiling a fan-out child.
- A protected event that is also `[Superseding]` and is received from another service: reading its key on receipt
  deserializes the payload.
## Analyzers {#analyzers}

Every rule is an error from the start, so a declaration that would store a value under no subject, under the wrong
subject, or as an identifier no destroy can reach never builds.

| Id | Title | Raised when |
|---|---|---|
| [WHIZ144](../../operations/diagnostics/whiz144) | Data subject id is protected | A member is both `[DataSubjectId]` and `[Protected]` |
| [WHIZ145](../../operations/diagnostics/whiz145) | Protected value used as an identifier or key | A `[Protected]` member is also a `[StreamId]` or a `[SupersedingKey]` |
| [WHIZ146](../../operations/diagnostics/whiz146) | Protected member's subject is ambiguous | The type has more than one `[DataSubjectId]` and the member sets no `Subject`, or `Subject` names a member that is not a subject id |
| [WHIZ147](../../operations/diagnostics/whiz147) | Protected member outside a command, event or perspective model | `[Protected]` is declared on a type that is not a command, an event or a model a perspective names |
| [WHIZ148](../../operations/diagnostics/whiz148) | Data subject id has an unsupported type | A `[DataSubjectId]` member is not a `Guid`, a `Guid?` or a Whizbang id |
| [WHIZ152](../../operations/diagnostics/whiz152) | Query over a protected member the database cannot answer | A lens query filters, sorts, groups or joins on a member stored sealed, or asks an indexed one anything but equality |
| [WHIZ153](../../operations/diagnostics/whiz153) | Protected model member cannot be stored sealed | A protected model member is a `[PhysicalField]` or `[VectorField]`, or not a scalar |
| [WHIZ149](../../operations/diagnostics/whiz149) | Protected member has no data subject | A command, event or perspective model has a `[Protected]` member and no `[DataSubjectId]` member, on itself or a base type |

## What is planned {#what-is-planned}

The rest of the design is in the [subject data protection proposal](../../../proposals/subject-data-protection). Planned,
not in this release:

:::planned
- **More key backends** behind the central service (HashiCorp Vault, AWS KMS). Azure Key Vault and migration between
  backends are available: see [key backends](central-service#key-backends).
:::

## Related

- [Central service](central-service): the shared key store every service reaches its keys through
- [Cryptography and post-quantum readiness](cryptography)
- [Sealing offloaded message bodies](../offloads/message-body-store)
- [Startup pipeline](../../operations/startup/startup-pipeline)
- [Superseding events](../events/superseding-events)
- [Subject data protection proposal](../../../proposals/subject-data-protection)

---
title: Document Keys
pageType: concept
verifiedAgainstCommit: 5a68ade5c
verifiedDate: 2026-12-17
version: 1.0.0
category: Perspectives
order: 12
description: >-
  A perspective document has two writers, Entity Framework and the fast write path, and each names a member its own
  way. Whizbang aligns them by default, refuses what cannot be aligned, honors a nested [JsonPropertyName] by
  convention, and moves documents stored under the old keys once.
tags: >-
  perspectives, jsonb, document keys, JsonPropertyName, HasJsonPropertyName, DocumentKeyAlignment,
  DocumentKeyMismatchException, stored-form rewrite, migration 1395, ToJson
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/DocumentKeyAgreement.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/DocumentKeyAlignment.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/DocumentKeyRewrite.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/DocumentKeyRewriteStep.cs
  - src/Whizbang.Data.EFCore.Postgres/Functions/WhizbangDbContextOptionsExtensions.cs
  - src/Whizbang.Data.EFCore.Postgres/BaseUpsertStrategy.cs
  - src/Whizbang.Data.EFCore.Postgres/PostgresDriverExtensions.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/DbContextSchemaExtensionTemplate.cs
  - src/Whizbang.Data.Postgres/Migrations/1395_DocumentKeysMoveToTheModelsKeys.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/DocumentKeyAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/DocumentKeyAlignmentTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/DocumentKeyWritePathTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/DocumentKeyRewriteIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/DocumentKeyRewriteWiringTests.cs
lastMaintainedCommit: '5a68ade5c'
---

# Document Keys

A perspective row's document (`data`, and the framework's `metadata` and `scope`) is a `jsonb` column mapped with
`ComplexProperty().ToJson()`. Two different pieces of code write it, and each decides for itself which JSON key a C#
member is stored under. When they decide differently, a value one writes is a value the other never finds. This page
explains how the two writers name members, how Whizbang makes them agree, what it still refuses, and what happens to
documents stored before the two agreed.

This applies to the EF Core driver (`Whizbang.Data.EFCore.Postgres`). The Dapper drivers have a single writer.

## Two writers {#two-writers}

| Writer | When it writes | How it names a member |
|---|---|---|
| **Entity Framework** | Reads a row, translates a [containment query](jsonb-containment.md), saves a tracked row | The names in its model: `HasJsonPropertyName` from the context's configuration, `[JsonPropertyName]` on a scalar, and, through Whizbang's convention, `[JsonPropertyName]` on a nested object or collection ([below](#nested-json-property-name)). Anything else is stored under its C# name. |
| **The fast write path** (the atomic upsert) | Every perspective write the [upsert strategy](../../data/efcore-complex-types.md#in-place-updates) can do in one statement | Serializes the model with System.Text.Json's persistence profile, which honors `[JsonPropertyName]` on every member and never sees a fluent `HasJsonPropertyName`. |

So two kinds of rename used to split the writers:

- **A fluent rename.** `HasJsonPropertyName("cty")` in the context renames a member for Entity Framework only. The
  fast write path wrote it under its C# name, Entity Framework read and queried `cty`, and the member read back as
  missing.
- **A `[JsonPropertyName]` on a nested object or collection.** Entity Framework honors the attribute on a scalar but has
  no convention for a complex property, while the serializer honors it everywhere. Whizbang's options extension now adds
  that convention, so this case agrees ([below](#nested-json-property-name)).

A renamed scalar (`[JsonPropertyName("nt")] public string Note`) was always fine: both writers honor the attribute.
{verified: DocumentKeyAgreementTests.EveryRenameOneWriterSeesAndTheOtherDoesNot_IsAMismatch_AtEveryLevelAsync}

## Alignment is the default {#alignment}

A model whose writers disagree on a key is **aligned** unless it says otherwise
(`DocumentKeyAlignment.AlignWithModel`): the fast write path writes Entity Framework's keys. Nothing needs to be
configured. A context that renames a member fluently just works:

```csharp{title="A fluent rename, aligned by default" description="The fast write path stores the member under the model's key with no setting" category="Configuration" difficulty="INTERMEDIATE" tags=["Perspectives", "EF Core", "Document Keys", "HasJsonPropertyName"] tests=["DocumentKeyAlignmentTests.AContextLeftAtTheDefault_BuildsItsModel_AndWritesEntityFrameworksKeysAsync", "DocumentKeyWritePathTests.AnAtomicWrite_OfAModelLeftAtTheDefault_StoresEntityFrameworksKeys_AndReadsAndQueriesFindThemAsync"]}
protected override void OnModelCreating(ModelBuilder modelBuilder) {
  modelBuilder.Entity<PerspectiveRow<CustomerModel>>(entity => {
    entity.ComplexProperty(e => e.Data, d => {
      d.ToJson("data");
      d.ComplexProperty(p => p.Address, a => {
        a.HasJsonPropertyName("adr");
        a.Property(p => p.City).HasJsonPropertyName("cty");
      });
    });
  });
  // No alignment setting: both writers store Address as "adr" and City as "cty".
}
```

How it works: when the model's document options are first built, Whizbang compares, for every member of every
perspective document at every depth (collections included), the key in Entity Framework's model with the key in the
serializer's metadata. When they all agree, the fast write path uses the persistence profile itself. When some differ,
it uses a copy of the profile with one metadata modifier that renames each differing property to the model's key. The
copy is built once per model; a write pays a table lookup, the SQL does not change, and the profile and every other
model's documents are untouched.
{verified: DocumentKeyAlignmentTests.AModelWhoseWritersAgree_IsWrittenWithTheDocumentOptionsThemselvesAsync, DocumentKeyAlignmentTests.AModelWhoseWritersDisagree_IsAligned_ByDefaultAsync, DocumentKeyAlignmentTests.AnAlignedModel_IsWrittenUnderEntityFrameworksKeysAtEveryLevelAsync, DocumentKeyAlignmentTests.AlignmentLeavesThePersistenceProfileItself_AsItWasAsync, DocumentKeyAlignmentTests.AnAlignedModelsOptions_AreBuiltOnce_AndReadBackTheirOwnDocumentAsync}

The same options are used by every path that reads or writes a perspective document with the serializer, including
the [stored-form rewrites](stored-form-migrations.md) and the promoted-field write, so they all name a member the way
the model does. When an assembly registers its JSON contexts late and the persistence profile is rebuilt, each model's
options are rebuilt with it.
{verified: DocumentKeyAlignmentTests.AModelsOptions_AreRebuiltWhenThePersistenceProfileIs_SoALateRegistrationIsSeenAsync}

### Opting out with `Refuse` {#refuse}

A model that prefers to fail rather than have its keys aligned opts out in `OnModelCreating`:

```csharp{title="Opting out of document key alignment" description="Refuse a model whose two writers disagree instead of aligning them" category="Configuration" difficulty="INTERMEDIATE" tags=["Perspectives", "EF Core", "Document Keys", "DocumentKeyAlignment"] tests=["DocumentKeyAlignmentTests.TheSetting_DefaultsToAlignWithModel_AndIsReadBackFromTheModelAsync", "DocumentKeyAlignmentTests.AContextThatOptsOut_AndWhoseWritersDisagree_FailsWhenItsModelIsBuiltAsync"]}
using Whizbang.Data.EFCore.Postgres.Perspectives;

protected override void OnModelCreating(ModelBuilder modelBuilder) {
  // ... HasJsonPropertyName renames inside perspective documents ...
  modelBuilder.UseWhizbangDocumentKeyAlignment(DocumentKeyAlignment.Refuse);
}
```

| `DocumentKeyAlignment` | Meaning |
|---|---|
| `AlignWithModel` (default, also when nothing is set) | The fast write path writes Entity Framework's keys. Documents stored before under the serializer's keys are [moved](#rewrite). |
| `Refuse` | A model whose writers disagree fails when it is built, and the fast write path refuses to write it. Its fluent renames are not moved. |

The setting is stored as a model annotation, so it is part of the model and carries into a compiled model. With `Refuse`, a model whose writers disagree fails as soon as Entity Framework finalizes it, which is
at startup, not at the first write: Whizbang's convention builds the document options when the model is finalized.
The refusal is remembered, so the fast write path refuses on every attempt and writes nothing.
{verified: DocumentKeyAlignmentTests.AModelThatOptsOut_IsRefused_NamingEveryMemberWhoseKeysDifferAsync, DocumentKeyWritePathTests.AnAtomicWrite_OfAModelThatOptsOut_AndWhoseWritersDisagree_IsRefused_AndWritesNothingAsync, DocumentKeyAlignmentTests.AContextThatOptsIntoAlignment_BuildsItsModelAsync}

### What is refused either way {#unalignable}

Alignment renames a property in the serializer's metadata for a type, and the serializer has one name per member of a
type. Two shapes cannot be expressed that way, so they are refused under `AlignWithModel` too:

- **One member the model names two ways.** The same type is used in two places in the model and its member is renamed
  differently in each (`City` as `cty` under one parent and `town` under another).
- **Two members on one key.** After alignment, two members of one type would be written under the same key.

{verified: DocumentKeyAlignmentTests.AMemberEntityFrameworkNamesTwoWays_CannotBeAligned_AndIsRefusedAsync, DocumentKeyAlignmentTests.TwoMembersAlignedOntoOneKey_CannotBeAligned_AndIsRefusedAsync}

Give the member one name in every place it appears, or give the two members different keys.

### The exception {#exception}

Both refusals throw `DocumentKeyMismatchException` (an `InvalidOperationException`) when the model is built. Its
`Mismatches` list holds a `DocumentKeyMismatch` per member (the row type, the column, the member's C# path, its declaring
type and both keys), and its message names every one. For a model that opted out:

```text
A perspective document member is stored under one key by Entity Framework (reads, containment queries, tracked saves)
and under another by the atomic upsert (the serializer), so a value one writes the other never finds, and the model
opts out of aligning them with DocumentKeyAlignment.Refuse. 1 member(s) disagree:
  - PerspectiveRow<CustomerModel>, column data: Address.City (on Address) is 'cty' to Entity Framework and 'City' to the serializer
Give each member one name for both: configure HasJsonPropertyName with the serializer's key, or change the member's
[JsonPropertyName], or stop opting out: without modelBuilder.UseWhizbangDocumentKeyAlignment(DocumentKeyAlignment.Refuse)
the atomic upsert writes Entity Framework's keys. See fundamentals/perspectives/document-keys.
```

For a member alignment cannot serve, the message starts with "The model is aligned with
DocumentKeyAlignment.AlignWithModel (the default), but these perspective document members cannot be aligned" and
lists those members.
{verified: DocumentKeyAgreementTests.TheMessage_NamesTheTypeTheMemberPathAndBothKeys_AndTheWayOutAsync, DocumentKeyAgreementTests.AMismatch_CarriesTheRowTheDeclaringTypeAndTheModelKeysOfItsParentsAsync, DocumentKeyAgreementTests.TheException_RequiresItsMembersAsync}

A row whose model the serializer cannot describe is never written by the fast write path (the upsert strategy falls
back to Entity Framework for it), so it has one writer and is not judged. Neither is a nested type the serializer
describes as a single value, such as one with its own converter.
{verified: DocumentKeyAgreementTests.ATypeTheSerializerCannotDescribe_IsNotJudgedAsync, DocumentKeyAgreementTests.ANestedTypeTheSerializerDescribesAsAValue_OrNotAtAll_IsNotJudgedBelowAsync}

:::note
An earlier design of this change reported a `[JsonPropertyName]` on a nested object as a build error, WHIZ813. The
convention below made it unnecessary before it shipped, so no release ever reported WHIZ813, and the id is retired
and never reused.
:::

## `[JsonPropertyName]` on nested objects and collections {#nested-json-property-name}

The Whizbang options extension adds an Entity Framework convention that gives every nested object and collection in a
perspective document its `[JsonPropertyName]`, so Entity Framework stores, reads and queries it under the key the
serializer writes:

```csharp{title="A nested object renamed by attribute" description="Both writers store the nested object under the attribute's key" category="Configuration" difficulty="BEGINNER" tags=["Perspectives", "EF Core", "Document Keys", "JsonPropertyName"] tests=["DocumentKeyAlignmentTests.ANestedObjectOrCollectionRenamedByAttribute_IsStoredUnderTheAttributesKey_ByConventionAsync", "DocumentKeyAlignmentTests.AnExplicitRename_WinsOverTheAttributeAsync"]}
public class OrderModel {
  [JsonPropertyName("adr")]
  public Address ShippingAddress { get; set; } = new();   // stored as "adr" by both writers

  [JsonPropertyName("lns")]
  public List<OrderLine> Lines { get; set; } = [];         // stored as "lns" by both writers
}
```

- **It works at every depth**, inside nested objects and inside collection elements.
- **A `HasJsonPropertyName` the context configures still wins.** The convention sets the name at the data-annotation
  level, below explicit configuration; a fluent rename that differs from the attribute is then
  [aligned](#alignment) like any other.
- **A member mapped from a field keeps its own name.** The serializer does not write fields, so such a member has one
  writer.
- **Every context gets it from the options extension**, which `UseWhizbangFunctions()` adds. Every generated
  `[WhizbangDbContext]` registration calls it; a context registered by hand calls it where it builds its options:

```csharp{title="A hand-registered context with the options extension" description="UseWhizbangFunctions adds the convention to a context registered by hand" category="Configuration" difficulty="INTERMEDIATE" tags=["Perspectives", "EF Core", "Document Keys", "UseWhizbangFunctions"] unverified="DbContext registration wiring; the convention it adds is verified by DocumentKeyAlignmentTests"}
services.AddDbContextFactory<OrdersDbContext>(options =>
  options.UseNpgsql(dataSource, npgsql => npgsql.UseWhizbangFunctions()));
```

{verified: DocumentKeyAlignmentTests.ANestedObjectMappedFromAField_KeepsItsOwnName_TheSerializerDoesNotWriteFieldsAsync}

### The scope's `ex` key {#scope-extensions-key}

The framework's own scope document is one such case: `PerspectiveScope.Extensions` carries `[JsonPropertyName("ex")]`.
The generated contexts map it with `HasJsonPropertyName("ex")` explicitly. A hand-configured context that maps the scope
with `ToJson("scope")` alone, and carries the options extension, now reads and queries the extensions under `ex` by
convention, without mapping the key itself. Without the options extension, the context's model names the collection
`Extensions` while every writer of the scope wrote `ex`: it is [aligned](#alignment) by default, and refused under
`Refuse`. Configure it as the generated contexts do, or add the options extension.
{verified: DocumentKeyAgreementTests.AModelWhoseWritersAgree_AndTheFrameworkScopeConfiguredAsGenerated_HaveNoMismatchAsync, DocumentKeyAgreementTests.TheFrameworkScopeMappedWithoutItsExtensionsKey_IsAMismatchAsync}

## Documents stored under the old keys {#rewrite}

A document written before this release can hold a key the model no longer reads, in two ways:

- **A fluently renamed member the fast write path stored.** Before alignment, it wrote the serializer's key (the C#
  name, or the `[JsonPropertyName]`); the model reads the `HasJsonPropertyName` key.
- **A nested object or collection renamed only by `[JsonPropertyName]` that Entity Framework stored itself**, on a
  tracked save. Entity Framework wrote the C# name; with the [convention](#nested-json-property-name) the model now
  reads the attribute's key, where the fast write path has always written it.

Entity Framework reads such a member as missing. Whizbang moves those keys once, as a
[stored-form rewrite](stored-form-migrations.md) that needs nothing from you.

**What it moves.** The keys come from the model at startup, never from a hand-written list: every member an aligned
model aligns (from the serializer's key to the model's), and every nested member the convention renamed (from its C#
name to the attribute's key). The second kind moves whatever the alignment setting, because the model reads the
attribute's key either way; with `Refuse`, only those move. A member the context names with `HasJsonPropertyName`
itself, such as the scope's extensions in the generated contexts, is not scanned: Entity Framework always wrote that
name. The moves cover members at any depth and inside every element of a collection, parents before children, so one
update moves a renamed object and the renamed members inside it.
{verified: DocumentKeyRewriteIntegrationTests.TheMoves_AreEveryMismatch_FromTheSerializersKeyToTheModels_ParentsFirstAsync, DocumentKeyRewriteIntegrationTests.ASerializerFormDocument_IsMovedToTheModelsKeys_AndReadsAndContainmentFindItAsync, DocumentKeyRewriteIntegrationTests.ADocumentEntityFrameworkSavedBeforeTheConvention_IsMovedToTheAttributesKeys_AndReadsWholeAsync, DocumentKeyRewriteIntegrationTests.AnAttributeRename_IsMovedEvenWhenTheModelOptsOutOfAlignment_AndAnExplicitNameIsNotAsync}

**It never overwrites a value.** Migration 1395 adds `wh_rename_json_key_at(doc, path, old, new)`, which moves one key
at one path. An object that holds the old key and not the new one gets the value under the new key; an object that
holds both, or neither, is left as it was. A document already in the model's form is not touched, and running the
rewrite again changes nothing.
{verified: DocumentKeyRewriteIntegrationTests.ADocumentAlreadyInTheModelsForm_IsNotTouchedAsync, DocumentKeyRewriteIntegrationTests.ADocumentHoldingBothKeys_IsLeftWhole_NeverOverwritingTheModelsValueAsync, DocumentKeyRewriteIntegrationTests.RunningItTwice_ChangesNothingAsync}

**It runs in batches, at startup and in the maintenance cycle.** Each table is converted 1,000 rows at a time in
primary-key order, each batch in its own transaction under the batched rewrites' own advisory lock, with the key it
reached recorded in the journal's `resume_key`. Startup runs one slice within its budget; the
`document-key-rewrite` maintenance step, registered for every DbContext, carries on from the recorded key each cycle
until every table is settled, then does nothing for the rest of the process. A restart redoes nothing, and a table this
release has not created yet is settled at once.
{verified: DocumentKeyRewriteIntegrationTests.ATableLargerThanOneRun_SettlesAcrossRuns_ResumingFromTheRecordedKeyAsync, DocumentKeyRewriteIntegrationTests.ATableThatDoesNotExistYet_IsSettledAtOnceAsync, DocumentKeyRewriteIntegrationTests.TheMaintenanceStep_FinishesWhatStartupLeft_ThenDoesNothingAsync, DocumentKeyRewriteIntegrationTests.TheMaintenanceStep_OfAContextWithNothingToMove_IsSettledWithoutAConnectionAsync}

**It waits for a mixed fleet.** Before every batch it asks whether an instance of another release is still live. While
one is (during a rolling deploy, the instances still on the earlier release, which write the old keys), it
stops and logs why, and the next maintenance cycle asks again, so nothing writes the old key behind a settled table. A
process that cannot say which instance and release it is holds nothing back.
{verified: DocumentKeyRewriteIntegrationTests.TheFleetHold_WaitsWhileAnotherReleaseIsLive_AndIsAbsentWithoutAnInstanceToAskForAsync, DocumentKeyRewriteIntegrationTests.TheMaintenanceStep_WaitsWhileAnotherReleaseIsLive_ThenSettles_RecordingTheReleaseThatMovedAsync}

**It is journaled.** Each table with keys to move has one row in `wh_stored_form_migrations`, with kind `document-key`
and the name `document-key:<table>:<hash>`, where the hash covers the table's moves, so a model that gains a rename gets
a new row and its table is scanned again. It settles on the first complete pass that moves nothing, like the
framework's other rewrites ([the journal](stored-form-migrations.md#journal-document-keys)). The statements also count
in the stored-form content the rollback gate compares.
{verified: DocumentKeyRewriteIntegrationTests.TheJournalName_ChangesWithTheMoves_SoAModelThatGainsOneIsScannedAgainAsync}

**Until a table settles,** Entity Framework reads a document the rewrite has not reached yet without the moved member,
and a containment query on that member does not find it. Both writers already write the model's key, so a row written
again is correct at once.

## See also

- [Stored-Form Migrations](stored-form-migrations.md): the journal and the other rewrites
- [JSONB Containment](jsonb-containment.md): the queries that read the model's keys
- [EF Core Complex Types](../../data/efcore-complex-types.md): how perspective documents are mapped
- [Upgrade guide](../../upgrading/upgrade-guide.md#document-keys-aligned)

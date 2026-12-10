---
title: "Central Service"
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Security
order: 13
description: >-
  The Whizbang central service: the one place every service in a deployment reaches subject keys through. Hosting it
  (dedicated, or inside an application service), enrolling services with key-pair credentials or cloud identities,
  service tokens, per-operation grants, the destroy audit, why an unavailable central service never reads as an erased
  key, and how it behaves under an operating mode.
tags: 'security, central-service, erasure-feed, subject-keys, key-store, service-tokens, jwt, es256, enrollment, grants, workload-identity, gdpr, crypto-shredding, audit'
codeReferences:
  - src/Whizbang.Central/CentralServiceCollectionExtensions.cs
  - src/Whizbang.Central/CentralEndpoints.cs
  - src/Whizbang.Central/WhizbangCentralOptions.cs
  - src/Whizbang.Central/ICentralEnrollment.cs
  - src/Whizbang.Central/CentralTokenService.cs
  - src/Whizbang.Central/CentralSigningKeys.cs
  - src/Whizbang.Central/CentralTrustedIssuers.cs
  - src/Whizbang.Central/PostgresCentralDirectory.cs
  - src/Whizbang.Central/CentralMetrics.cs
  - src/Whizbang.Central/ICentralKeyDestroyer.cs
  - src/Whizbang.Core/DataProtection/SubjectErasureFollower.cs
  - src/Whizbang.Central.Client/CentralClientServiceCollectionExtensions.cs
  - src/Whizbang.Central.Client/CentralClientOptions.cs
  - src/Whizbang.Central.Client/CentralSubjectKeyStore.cs
  - src/Whizbang.Central.Client/ICentralTokenSource.cs
  - src/Whizbang.Central.Client/CredentialExchangeTokenSource.cs
  - src/Whizbang.Central.Client/TokenCredentialTokenSource.cs
  - src/Whizbang.Central.Client/CentralGrants.cs
  - src/Whizbang.Central.Client/CentralServiceExceptions.cs
  - src/Whizbang.Central.Client/CentralKeyStoreStartupStep.cs
  - src/Whizbang.Central.Client/CentralServiceHealthCheck.cs
  - src/Whizbang.Central.Client/CentralServiceRole.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeHttpMessageHandlerBuilderFilter.cs
  - tools/Whizbang.CLI/Central/CentralCommand.cs
testReferences:
  - tests/Whizbang.Central.Client.Tests/CentralSubjectKeyStoreTests.cs
  - tests/Whizbang.Central.Client.Tests/CentralTokenSourceTests.cs
  - tests/Whizbang.Central.Client.Tests/CentralClientRegistrationTests.cs
  - tests/Whizbang.Central.Client.Tests/CentralGrantsTests.cs
  - tests/Whizbang.Central.Client.Tests/CompactJwtTests.cs
  - tests/Whizbang.Central.Tests/CentralTokenServiceTests.cs
  - tests/Whizbang.Central.Tests/CentralSigningKeysTests.cs
  - tests/Whizbang.Central.Tests/CentralEnrollmentRulesTests.cs
  - tests/Whizbang.Central.Component.Tests/CentralEndpointsTests.cs
  - tests/Whizbang.Central.Component.Tests/CentralErasureFeedTests.cs
  - tests/Whizbang.Central.Integration.Tests/CentralServiceTests.cs
  - tests/Whizbang.Central.Integration.Tests/CentralDirectoryTests.cs
  - tests/Whizbang.CLI.Tests/Central/CentralCommandTests.cs
  - tests/Whizbang.CLI.Component.Tests/Central/CentralCommandFileTests.cs
---

# Central Service

[Subject data protection](subject-data-protection) works only if every service reads the same keys: one destroy must
erase a subject's data in every service and in every broker copy. The central service is where those keys live. It is
the one component that talks to the key backend, so services hold no backend credentials, and authorization, audit and
erasure each have one place.

It is optional. A deployment without it either registers another key store (such as the
[key database](subject-data-protection#the-key-database) directly) or does not use `[Protected]`; nothing else in
Whizbang depends on it.

:::new
This page describes the central service as it stands: hosting, enrollment, tokens, grants, the destroy audit, the
erasure feed every service follows through it, and the client.
:::

## The short version {#the-short-version}

```csharp{title="The central service and a service that calls it" description="One app holds the central role; every other service registers the client." framework="NET10" category="Security" difficulty="BEGINNER" tags=["central-service", "registration"] nugetPackages=["Whizbang.Central", "Whizbang.Central.Client"] tests=["CentralServiceTests.TwoServices_ShareOneKeyStoreThroughTheCentralService_AndAnErasureReachesBoth_AndIsAuditedAsync", "CentralClientRegistrationTests.TheClient_IsTheServicesKeyStore_ReachedWithAnExchangedTokenAsync"]}
// The central service (its own app, or an application service that also holds the role).
builder.Services.AddWhizbangCentral();            // keys in Whizbang:DataProtection:KeyDatabase
app.MapWhizbangCentral();                          // token exchange, signing keys, batched key endpoints

// Every other service.
builder.Services.AddWhizbangCentralClient();      // Whizbang:Central:Client:Address, Service, CredentialId, PrivateKey
```

```mermaid{caption="A service exchanges a signed assertion for a short-lived token, then reaches keys in batches; only the central service talks to the key database." tests=["CentralEndpointsTests.AService_ReachesItsKeysThroughTheCentralService_WithAnExchangedTokenAsync", "CentralTokenSourceTests.TheAssertion_IsAnEs256Jwt_NamingTheServiceCredentialAndCentralService_SignedByThePrivateKeyAsync"]}
sequenceDiagram
    participant S as Service (client)
    participant C as Central service
    participant K as Key database
    S->>C: POST /whizbang/central/token (assertion signed with the service's private key)
    C->>K: credential (public key, grants, revoked?)
    C-->>S: access token (ES256, 15 minutes, grants)
    S->>C: POST /whizbang/central/keys/get-or-create (Bearer token, a batch of refs)
    C->>K: read or create the keys, unwrapped under the KEK
    C-->>S: the keys (over TLS)
```

## Hosting shapes {#hosting-shapes}

Whizbang ships a library, not an application: the deployment hosts the central service in an ASP.NET Core app of its
own choosing, like every Whizbang service.

**Dedicated.** An app whose only job is the central service. The `samples/CentralService` host shows it: register
`AddWhizbangCentral()`, map `MapWhizbangCentral()`, and run as many instances as the load needs. Instances are
stateless over the key database. The tables (`wh_subjects`, `wh_index_keys` and the central tables) are created on
first use, so a dedicated host needs no startup pipeline.

**Inside an application service.** Any Whizbang service can hold the role: it registers `AddWhizbangCentral()` beside
its own work, maps the endpoints, and every other service points its client at it. Its own protected data goes through
the key store **in process**, with no HTTP call to itself: its `ISubjectKeyStore` is the key database.

Either way:

- Keys live in the separate key database, never in the hosting service's own database. The key database's
  [own-database refusal](subject-data-protection#the-key-database) still applies, and the central tables live beside
  the keys, not in the service's database.
- Exactly one service in a deployment holds the role. A service that registers both `AddWhizbangCentral()` and
  `AddWhizbangCentralClient()` fails at registration, whichever comes first, because its own keys would then be fetched
  over HTTP. `CentralServiceRole` in a container says the service holds the role.

{verified: CentralServiceTests.AnApplicationService_CanHoldTheCentralRole_ReachingItsOwnKeysInProcess_WhileOthersCallItAsync, CentralClientRegistrationTests.AServiceHoldingTheCentralRole_CannotRegisterTheClient_AndASecondCallAddsNothingAsync}

## Endpoints {#endpoints}

`MapWhizbangCentral()` maps what every service calls. All are under `/whizbang/central`, exempt from the
[database availability gate](../../resilience/database-availability-middleware) (they serve the key database, not the
host's own), and speak HTTP/2 with JSON through source-generated serializers, so the library stays AOT-safe.

| Route | Needs | Does |
|---|---|---|
| `POST /whizbang/central/token` | a proof of identity | Exchanges an assertion, or a trusted cloud identity's token, for an access token |
| `GET /whizbang/central/jwks` | nothing | The public signing keys (a JSON Web Key Set), so tokens can be verified without a call back |
| `POST /whizbang/central/keys/get-or-create` | `keys:read` and `keys:create` | The keys of a batch of refs, creating each that has none |
| `POST /whizbang/central/keys/get` | `keys:read` | The keys of a batch of refs, or of a selector; a destroyed key is absent |
| `POST /whizbang/central/keys/describe` | `keys:describe` | The refs a selector matches, without key material |
| `POST /whizbang/central/keys/destroy` | `keys:destroy` | Destroys what a selector matches, with dry run; audited |
| `POST /whizbang/central/keys/index-keys` | `keys:read` | The index keys hashed lookups use, created on first use |
| `GET /whizbang/central/keys/erasures/sequence` | `keys:read` | The [erasure feed's](#the-erasure-feed) head: the sequence of the last erasure |
| `GET /whizbang/central/keys/erasures?after=&max=` | `keys:read` | The erasures after a cursor, oldest first, at most `max` (default 100, capped at 1000) |

A fully open selector is refused (`400`) for a get and for a destroy: handing out, or destroying, every key the central
service holds is never what a caller meant. Keys return to authorized callers unwrapped, over TLS; callers encrypt and
decrypt locally, so no field costs a round trip.

{verified: CentralEndpointsTests.AKeyOperation_WithoutAValidToken_IsRefused_AndNoneIsOpenAsync, CentralEndpointsTests.ADestroy_IsAuditedWithItsCallerAndTheKeysRemoved_ADryRunIsNot_AndAnOpenSelectorIsRefusedAsync, CentralSubjectKeyStoreTests.AFullyOpenSelector_IsRefusedBeforeAnyCall_ForAReadOrADestroyAsync}

**Why the key endpoints are never open by default.** The operator endpoints Whizbang maps (operating state, locks,
dead letters) are open until the application adds authorization, because they report. These hand out keys, so they
never run without a validated token carrying the operation's grant.

## Tokens {#tokens}

The central service is the token issuer. It signs short-lived access tokens (JWT, ES256, 15 minutes by default) that
name the calling service and carry its grants, and publishes its public keys at `/whizbang/central/jwks`.

- **Signing keys rotate with an overlap.** One key signs for `Whizbang:Central:SigningKeyRotation` (one day); then the
  next token signed creates a new key, and the retired key stays published until the last token it signed has expired.
  Signing keys are stored wrapped under the key database's key encryption key, like every other key, bound to their
  key id.
- **A service proves its identity with an assertion.** Each service holds a key pair; only the public half is enrolled.
  The client signs a short assertion (`iss` and `sub` the service, `aud` the central service, a `jti`, valid for two
  minutes) with the private key and exchanges it at `/whizbang/central/token`. An assertion is accepted once, only from
  an enrolled credential that is not revoked, and only if it lives at most five minutes.
- **The client refreshes before expiry.** A token is kept until four fifths of its life has passed; a token the central
  service refuses is replaced at once and the call repeated.

{verified: CentralTokenServiceTests.AnAssertion_IsExchangedForAnAccessToken_NamingTheServiceAndItsGrants_ThatValidatesAsync, CentralTokenServiceTests.AnAssertionThatIsNotValid_IsRefused_WithWhyAsync, CentralSigningKeysTests.OneKeySigns_ForTheRotationPeriod_ThenANewOneTakesOver_AndTheOldStaysPublishedUntilItsTokensExpireAsync, CentralTokenSourceTests.TheToken_IsKeptForFourFifthsOfItsLife_ThenExchangedAgain_AndARefreshExchangesAtOnceAsync}

The token source is pluggable: `ICentralTokenSource`. The default is `CredentialExchangeTokenSource` (the key pair
above); `TokenCredentialTokenSource` uses a cloud identity; register your own to take tokens from elsewhere.

### Cloud identity {#cloud-identity}

A service can authenticate with a cloud identity instead of a key pair, for example Entra workload or managed identity
through Azure's `TokenCredential`. The central service is configured with the external issuers it trusts; each external
identity must be **mapped to an enrolled service**, whose grants its tokens then carry. A token from an untrusted
issuer, or for an identity with no mapping, is refused.

```json{title="Trusting an external issuer" description="The issuer, the audience its tokens name, where it publishes its keys, and the claim that names the identity." category="Security" difficulty="INTERMEDIATE" tags=["central-service", "workload-identity"] tests=["CentralEnrollmentRulesTests.TheServersSettings_AreReadFromConfiguration_WithTheirDefaultsAsync", "CentralTokenServiceTests.ATrustedIssuersToken_ForAMappedIdentity_IsExchanged_WithTheMappedServicesGrantsAsync"]}
{
  "Whizbang": {
    "Central": {
      "TrustedIssuers": [
        {
          "Issuer": "https://login.microsoftonline.com/<tenant>/v2.0",
          "Audience": "api://whizbang-central",
          "JwksUri": "https://login.microsoftonline.com/<tenant>/discovery/v2.0/keys",
          "SubjectClaim": "oid"
        }
      ]
    }
  }
}
```

On the calling service, set `Whizbang:Central:Client:TokenScope` (for example `api://whizbang-central/.default`) and
register a `TokenCredential`; the client then exchanges the identity's token instead of an assertion. An issuer's keys
are fetched again when a token names a key not seen yet, at most once a minute per issuer.

{verified: CentralServiceTests.ACloudIdentity_IsAcceptedOnlyOnceMappedToAnEnrolledServiceAsync, CentralTokenServiceTests.AnExternalTokenThatIsNotValid_OrForAnUnmappedIdentity_IsRefusedAsync, CentralTokenServiceTests.AnIssuersKeys_AreFetchedFromItsAddress_AndFetchedAgainForANewKey_AtMostOnceAMinuteAsync}

## Grants {#grants}

Each enrolled service carries grants, set at enrollment and carried in its token. Access is denied by default: an
operation runs only for a caller whose token holds every grant it needs.

| Grant | Allows |
|---|---|
| `keys:read` | Reading existing keys, and the index keys hashed lookups use |
| `keys:create` | Creating the keys a write needs (with `keys:read`, for get-or-create) |
| `keys:destroy` | Destroying keys: erasure |
| `keys:describe` | Listing which keys exist, without their material |

A service is enrolled with `keys:read` and `keys:create` unless more is asked for. Grant `keys:destroy` narrowly, to the
service that handles erasure requests. A call without a grant it needs is refused with `403`, naming the grant, and the
client throws `CentralAccessDeniedException`.

{verified: CentralEndpointsTests.AGrantTheCallerDoesNotHold_IsRefused_ForEveryOperationAsync, CentralGrantsTests.NoGrantsNamed_IsReadAndCreate_AndNamedGrantsAreTakenOnceInOrderAsync}

## Enrollment {#enrollment}

An operator enrolls each service with the public half of its key pair, through the CLI or the enrollment endpoints.

```bash{title="Enrolling a service with the CLI" description="Make the key pair, enroll the public key, configure the service with the credential id." category="Security" difficulty="BEGINNER" tags=["central-service", "enrollment", "cli"] tests=["CentralCommandTests.Keygen_WritesThePrivateKey_AndPrintsOnlyThePublicKey_OfOneP256PairAsync", "CentralCommandTests.Enroll_PostsThePublicKeyAndGrants_WithTheBearer_AndPrintsTheCredentialIdAsync"]}
# The private key stays with the service: keygen creates the file readable by its owner only.
whizbang central keygen --out orders.central.pem > orders.central.pub.pem

# Enroll the public key (default grants: keys:read, keys:create); prints the credential id.
whizbang central enroll --url https://central.internal --service orders --public-key orders.central.pub.pem

# The service that handles erasure requests.
whizbang central enroll --url https://central.internal --service privacy --public-key privacy.pub.pem --grant keys:destroy --grant keys:describe

# Revoke a credential: no new token is issued for it.
whizbang central revoke --url https://central.internal --credential <id>
```

`MapWhizbangCentralEnrollment()` maps the endpoints the CLI calls, under `/whizbang/central/enrollment`:

| Route | Does |
|---|---|
| `POST /whizbang/central/enrollment` | Enrolls a public key (`service`, `publicKey`, `grants`); answers the credential id |
| `DELETE /whizbang/central/enrollment/credentials/{id}` | Revokes a credential |
| `POST /whizbang/central/enrollment/external-identities` | Maps a cloud identity (`issuer`, `subject`) to an enrolled service |
| `DELETE /whizbang/central/enrollment/external-identities?issuer=&subject=` | Removes a mapping |
| `GET /whizbang/central/enrollment/destroys` | The destroy audit, newest first |

These decide who may reach keys, so map them behind the authorization the deployment uses
(`app.MapWhizbangCentralEnrollment().RequireAuthorization("operators")`), or not at all. In code, `ICentralEnrollment`
does the same.

Only a PEM `PUBLIC KEY` (ECDSA P-256) is accepted: a private key sent by mistake is refused, never stored.
Revoking stops new tokens immediately; a token already issued works until it expires (`AccessTokenLifetime`).

{verified: CentralEndpointsTests.Enrollment_EnrollsRevokesAndMapsIdentities_AndARevokedCredentialGetsNoNewTokenAsync, CentralEnrollmentRulesTests.OnlyAPemP256PublicKey_IsEnrolled_AsItsSubjectPublicKeyInfoAsync, CentralServiceTests.ARevokedCredential_StopsNewTokens_AndAMissingGrantIsRefusedAsync}

## The erasure feed {#the-erasure-feed}

Every destroy that removes a key appends an erasure to the key store's [erasure feed](subject-data-protection#the-erasure-feed),
in the same transaction that removes the keys. The central service serves that feed to every service, and each service's
erasure follower reads it through its client exactly as it would read a local key store: it drops the erased keys from
its cache and runs its own [cascade](subject-data-protection#the-erasure-cascade) from the cursor in its own database.

- **The head rides on every answer.** Every key response carries the feed's head (`erasureSequence`). The client hands
  it to the service's follower (`SubjectErasureFollower.SequenceSeen`), and a head above any the follower knows wakes it
  at once, so a service learns of an erasure with its next key call instead of at its next poll. The poll
  (`Whizbang:DataProtection:Erasure:PollInterval`) stays the fallback for a service that makes no key calls.
- **A service that was down catches up.** Its cursor lives in its own database, so when it starts its follower reads
  every erasure after the cursor and cascades each one before the service accepts commands.
- **Unavailable is not erased, for the feed too.** A feed the central service does not answer for is
  `CentralServiceUnavailableException`, never an empty feed: the follower changes nothing, keeps its cursor and tries
  again; the service's health shows the stalled follower as degraded.
- **`keys:read` reads the feed.** Every service that reads protected data must follow the feed to drop and cascade what
  was erased, and the feed holds references, never key material, so it takes the grant those services already hold. A
  revoked credential gets no token, and so no feed.

In the hosted shape, the service that holds the role follows the same feed in process: its key store is the key
database, so its follower reads the feed with no HTTP call.

```mermaid{caption="An erasure through one service reaches every other: the destroy appends to the feed, each key answer carries the head, and each follower pulls and cascades from its own cursor." tests=["CentralErasureFeedTests.AKeyAnswerCarryingAHigherHead_MakesTheFollowerCascadeAtOnce_WithNoPollIntervalPassingAsync", "CentralServiceTests.AnErasureThroughOneService_ReachesAnother_AndAServiceThatWasDownCatchesUpWhenItStartsAsync"]}
sequenceDiagram
    participant P as Privacy service
    participant C as Central service
    participant K as Key database
    participant B as Billing service
    P->>C: POST /keys/destroy (keys:destroy)
    C->>K: delete the keys and append erasure n, naming the audit record (one transaction)
    B->>C: any key call
    C-->>B: the answer, with erasureSequence n
    B->>B: follower woken: n is above its head
    B->>C: GET /keys/erasures?after=cursor
    C-->>B: erasure n
    B->>B: drop the keys, cascade, move the cursor to n
```

{verified: CentralErasureFeedTests.AReader_FollowsTheFeedThroughTheCentralService_AndEveryKeyAnswerCarriesItsHeadAsync, CentralErasureFeedTests.TheFeed_NeedsKeysRead_AndAReadThatIsNotACursorAndACount_IsABadRequestAsync, CentralErasureFeedTests.AKeyAnswerCarryingAHigherHead_MakesTheFollowerCascadeAtOnce_WithNoPollIntervalPassingAsync, CentralServiceTests.AnErasureThroughOneService_ReachesAnother_AndAServiceThatWasDownCatchesUpWhenItStartsAsync, CentralServiceTests.AFollowerThatCannotReachTheCentralService_ChangesNothing_AndARevokedCredentialCannotReadTheFeedAsync, CentralServiceTests.AnApplicationServiceHoldingTheRole_FollowsTheFeedInProcessAsync, CentralSubjectKeyStoreTests.AFeedTheCentralServiceDoesNotAnswerFor_IsUnavailable_NeverNoErasuresAsync}

## The destroy audit {#destroy-audit}

Every destroy is recorded in the key database, before it runs and again when it completes: the calling service, how it
authenticated (`credential:<id>` or `external:<issuer>|<subject>`), the selector, and the keys removed. Dry runs are not
recorded; they change nothing.

**The audit and the feed cannot disagree.** The destroy names its audit record in the erasure it appends, in the same
transaction that removes the keys and appends the erasure. Reading the audit joins each record to that erasure, so a
record whose completion was lost (the process stopped after the destroy committed) still reads the keys it removed, when,
and the erasure's sequence (`ErasureSequence`). A record with no erasure removed nothing, or never ran.
{verified: CentralDirectoryTests.ADestroysErasureNamesItsAuditRecord_SoARecordWhoseCompletionWasLost_StillReadsWhatItRemovedAsync, CentralErasureFeedTests.ADestroy_NamesItsAuditRecordInTheErasureItAppendsAsync}

Key access is counted, not recorded per call: the `Whizbang.Central` meter counts key requests by calling service,
operation and outcome (`whizbang.central.key_requests`), the keys served by service and operation
(`whizbang.central.keys_served`), and token exchanges by outcome (`whizbang.central.token_exchanges`).

{verified: CentralEndpointsTests.KeyAccess_IsCountedPerCallingService_AndTokenExchangesByOutcomeAsync, CentralDirectoryTests.ADestroy_IsRecordedBeforeItRuns_AndCompletedWithTheKeysRemovedAsync}

A destroyed key is deleted. Its row survives in the key database's write-ahead log and backups until they age out, so
the key database's backup retention bounds how long an erased key can be recovered.

## The client {#the-client}

`AddWhizbangCentralClient()` makes the central service the service's `ISubjectKeyStore`, with the key cache over it, so
the whole [data-protection pipeline](subject-data-protection) reaches keys through it. Every call is one batched,
authenticated HTTP/2 request.

### Unavailable is not erased {#unavailable-is-not-erased}

The client tells an **erased** key (the central service answered: it does not exist) from an **unavailable** one (no
answer). Only an answer is an answer. No connection, a timeout, a server error, or a body that is not the protocol
throws `CentralServiceUnavailableException`; it never comes back as an empty result. So:

- a **write** of a protected value while the central service is unavailable fails, and nothing is stored in plaintext;
- a **read** of a key that is not cached fails as a transient error, so the stream is held and retried, never
  projected redacted. Cached keys keep working within the cache's idle expiry.

{verified: CentralSubjectKeyStoreTests.Unreachable_IsUnavailable_NeverAnEmptyAnswerAsync, CentralSubjectKeyStoreTests.ThroughTheKeyCache_AnUnavailableCentralService_NeitherRedactsAReadNorLetsAWriteThroughAsync, CentralServiceTests.ACentralServiceThatDoesNotAnswer_IsUnavailable_NeverAnErasure_ForReadsAndWritesAsync}

### Readiness {#readiness}

The `CentralKeyStore` startup step gets a token before the instance is ready: the central service must answer and
accept the service's credential. A service that cannot reach its key store fails start, naming the address and why,
rather than becoming ready and failing every protected message.

{verified: CentralClientRegistrationTests.TheReadinessStep_CompletesWhenTheCentralServiceAcceptsTheCredential_AndFailsWhenItDoesNotAnswerAsync}

### Health {#health}

The `whizbang-central` health check reports whether the central service answers. It is tagged `whizbang` and
`central`, not `ready`: an outage of the central service does not take every service out of its load balancer, since
cached keys keep working and anything that needs a missing key fails or waits on its own.

{verified: CentralClientRegistrationTests.TheHealthCheck_ReportsReachability_AndIsNotAReadinessCheckAsync}

## Operating mode {#operating-mode}

Keys are needed to read and write protected data in every mode in which a service still processes messages, so the
client's HTTP client is Whizbang [infrastructure](../../operations/operating-mode/app-hooks#infrastructure-clients): no
operating mode holds or suppresses it, where an application's outbound calls default to `whizbang.external`.

A destroy is a write. On the central service it follows the mode's rule for writes: while the mode accepts no new
commands (`ReadOnly`), a destroy is answered `503` with the `X-Whizbang-Operating-Mode` header, and the client throws
`CentralServiceUnavailableException`. Reads, creates and dry runs go on.

{verified: CentralClientRegistrationTests.TheClientsHttpClient_IsInfrastructure_SoAnIsolatedServiceStillReachesItsKeysAsync, CentralEndpointsTests.ADestroy_FollowsTheOperatingModesRuleForWrites_WhileReadsAndDryRunsGoOnAsync}

## Configuration {#configuration}

### Server configuration {#server-configuration}

The key database is configured as for the separate-database store
([`Whizbang:DataProtection:KeyDatabase`](subject-data-protection#configuration)); its key encryption key also wraps the
central service's signing keys.

| Setting | Environment variable | Default | Meaning |
|---|---|---|---|
| `Whizbang:Central:Issuer` | `Whizbang__Central__Issuer` | `whizbang-central` | The issuer every access token names, and the audience a service's assertion must name |
| `Whizbang:Central:AccessTokenLifetime` | `Whizbang__Central__AccessTokenLifetime` | `00:15:00` | How long an access token lives: the longest a revoked credential's last token still works |
| `Whizbang:Central:SigningKeyRotation` | `Whizbang__Central__SigningKeyRotation` | `1.00:00:00` | How long one signing key signs before a new one takes over |
| `Whizbang:Central:ClockSkew` | `Whizbang__Central__ClockSkew` | `00:01:00` | The clock difference tolerated between services |
| `Whizbang:Central:TrustedIssuers:{n}:Issuer` | `Whizbang__Central__TrustedIssuers__0__Issuer` | none | A trusted external issuer, as its tokens' `iss` names it |
| `Whizbang:Central:TrustedIssuers:{n}:Audience` | `Whizbang__Central__TrustedIssuers__0__Audience` | none | The audience its tokens must name |
| `Whizbang:Central:TrustedIssuers:{n}:JwksUri` | `Whizbang__Central__TrustedIssuers__0__JwksUri` | none | Where it publishes its signing keys |
| `Whizbang:Central:TrustedIssuers:{n}:Jwks` | `Whizbang__Central__TrustedIssuers__0__Jwks` | none | Its signing keys inline, instead of `JwksUri` |
| `Whizbang:Central:TrustedIssuers:{n}:SubjectClaim` | `Whizbang__Central__TrustedIssuers__0__SubjectClaim` | `sub` | The claim that names the identity (Entra's object id is `oid`) |

### Client configuration {#client-configuration}

| Setting | Environment variable | Default | Meaning |
|---|---|---|---|
| `Whizbang:Central:Client:Address` | `Whizbang__Central__Client__Address` | none (required) | The central service's address |
| `Whizbang:Central:Client:Service` | `Whizbang__Central__Client__Service` | none | This service's enrolled name |
| `Whizbang:Central:Client:CredentialId` | `Whizbang__Central__Client__CredentialId` | none | The credential id enrollment returned |
| `Whizbang:Central:Client:PrivateKey` | `Whizbang__Central__Client__PrivateKey` | none | The credential's private key (PEM), from a secret store |
| `Whizbang:Central:Client:TokenScope` | `Whizbang__Central__Client__TokenScope` | none | With a registered `TokenCredential`: the scope to ask the cloud identity for |
| `Whizbang:Central:Client:Audience` | `Whizbang__Central__Client__Audience` | `whizbang-central` | The central service's issuer name (`Whizbang:Central:Issuer`) |
| `Whizbang:Central:Client:Timeout` | `Whizbang__Central__Client__Timeout` | `00:00:10` | How long one call may take before it counts as unavailable |

{verified: CentralClientRegistrationTests.Settings_AreReadFromConfiguration_AndCodeWinsAsync, CentralEnrollmentRulesTests.TheServersSettings_AreReadFromConfiguration_WithTheirDefaultsAsync}

## Failure modes {#failure-modes}

| Situation | Result |
|---|---|
| A key call without a valid access token | `401` with `WWW-Authenticate: Bearer`; nothing runs |
| A key call without a grant it needs | `403` naming the grant; `CentralAccessDeniedException` on the client |
| An assertion from a revoked or unknown credential, not signed by it, expired, too long-lived or reused | `401` on the token endpoint, naming why |
| A cloud identity's token from an untrusted issuer, or for an identity mapped to no enrolled service | `401` on the token endpoint, naming why |
| A trusted issuer's keys cannot be fetched | `503` on the token endpoint |
| A get or destroy with a fully open selector | `400`; `ArgumentException` on the client, before any call |
| The central service does not answer | `CentralServiceUnavailableException`: a write fails, a read holds its stream; nothing is redacted |
| A destroy while the operating mode accepts no writes | `503` with `X-Whizbang-Operating-Mode`; nothing is destroyed |
| The central service cannot be reached at startup | The `CentralKeyStore` startup step fails; the instance never becomes ready |
| A service registers both the central service and the client | `InvalidOperationException` at registration |
| The client has no address | `InvalidOperationException` naming `Whizbang:Central:Client:Address` |
| The central service has no key encryption key | `InvalidOperationException` naming the setting; signing keys are never stored unwrapped |
| The feed is read while the central service does not answer | `CentralServiceUnavailableException`; the follower changes nothing and keeps its cursor |
| The feed is read with `?after=` or `?max=` that is not a cursor and a positive count | `400` |

## What is planned {#what-is-planned}

:::planned
- **Push for speed**: an optional broker notification that wakes idle services' followers; the feed stays the record.
- **Key backends** behind the central service, such as Azure Key Vault.
- Later, still optional, the same host carries central operating mode, feature flags and configuration.
:::

## Related

- [Subject data protection](subject-data-protection)
- [Application hooks: infrastructure clients](../../operations/operating-mode/app-hooks#infrastructure-clients)
- [Startup pipeline](../../operations/startup/startup-pipeline)

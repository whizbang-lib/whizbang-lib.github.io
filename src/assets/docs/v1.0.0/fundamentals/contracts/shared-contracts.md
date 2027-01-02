---
title: Shared Contracts Assembly
pageType: concept
version: 1.0.0
category: Fundamentals
order: 1
description: >-
  Whizbang.Contracts holds the names and pure functions that the library and
  the tools that read a running system must agree on. It has no dependencies,
  loads in a browser, and carries its own version, apart from the integrity
  rules.
tags: >-
  shared contracts, Whizbang.Contracts, versions, ledger, fingerprint,
  negotiation, rolling deploy, browser, WebAssembly, AOT
codeReferences:
  - src/Whizbang.Contracts/Whizbang.Contracts.csproj
  - src/Whizbang.Contracts/ContractSemantics.cs
  - src/Whizbang.Contracts/ContractVersions.cs
  - src/Whizbang.Contracts/TransportNames.cs
  - src/Whizbang.Contracts/contract-versions.txt
  - src/Whizbang.Contracts/contract-semantics.golden.txt
  - src/Whizbang.Contracts/contracts-version.txt
testReferences:
  - tests/Whizbang.Contracts.Tests/ContractVersionTests.cs
  - tests/Whizbang.Contracts.Tests/ContractVersionLedgerTests.cs
  - tests/Whizbang.Contracts.Tests/ContractSemanticsGoldenTests.cs
  - tests/Whizbang.Core.Component.Tests/SourceGuards/ContractsAssemblyGuardTests.cs
---

# Shared Contracts Assembly

`Whizbang.Contracts` holds the names and pure functions that the library and the tools that read a running system
must agree on, each at a stated version. A tool that shows a running system uses the library's own function for a
topic name, so it cannot disagree with the library about what the topic is called. A developer changes a rule in one
place, and a test fails when a second copy appears.

It is not where your messages go. Your commands and events live in your own contracts assembly, which your services
share with each other. `Whizbang.Contracts` is the library's own: what Whizbang itself names and computes.

You do not reference it directly in a service. `Whizbang.Core` references it, so it arrives with the library. A tool
that reads a running system references it alone, with no server assembly behind it.

## What is in it today

| Content | Type | Page |
|---|---|---|
| The name of every topic, subscription, queue and exchange | `TransportNames` | [Transport names](transport-names) |
| The version of each kind of shared rule, and how two sides agree on one | `ContractSemantics`, `ContractVersion`, `ContractVersionSupport` | This page |

More moves in over time: type-name forms, identity rules, the shared vocabulary and the telemetry catalog. Each
arrives with its own axis or under an existing one.

## What may go in it {#what-may-go-in-it}

A function belongs here when both the library and a reader must give the same answer from the same inputs, and the
function needs nothing but those inputs.

| In | Out |
|---|---|
| Pure functions over names and values | Dependency injection, hosting, logging, HTTP, health checks |
| Constants both sides spell the same way | A database driver, a broker SDK, the OpenTelemetry SDK |
| Record shapes of data a service reports | Reflection, or a lookup keyed by a `Type` (a function that takes a `Type` gets a sibling here that takes the name) |
| Version constants, ranges and negotiation | Clocks, timers, threads, files, static mutable state |
| | SQL text (it stays in `Whizbang.Rules`) |
| | A tool's own display rules |

The project is held to this by the build and by tests:

- **It loads in a browser.** The project names the browser as a supported platform, so a call to an API the browser
  does not have is a build error (the platform compatibility analyzer, with warnings as errors). It is trimmable and
  AOT compatible with the analyzers on.
- **It references one project and no package.** The one project is `Whizbang.Rules`, for the version range type
  and its negotiation rule. `Whizbang.Rules` itself references nothing.
- **Its source imports only listed namespaces** and uses no reflection, clock or file.

{verified: ContractsAssemblyGuardTests.TheProject_SupportsTheBrowser_AndReferencesOnlyTheRulesAsync, ContractsAssemblyGuardTests.TheSource_UsesOnlyTheListedNamespaces_AndNoReflectionClockOrFileAsync}

## Versions {#versions}

The contracts are versioned the way the [integrity rules](../../resilience/stream-integrity#rule-fingerprint) are.

- **Axes.** Each kind of shared rule is an axis with its own version and floor, a constant in `ContractSemantics`.
  Today there is one: `naming` (`ContractSemantics.NAMING_VERSION`, floor `MIN_NAMING_VERSION`), which covers
  [transport names](transport-names). Version 1 is the naming the library has always used.
- **A ledger.** `contract-versions.txt` records every version of every axis with what the step from the version
  before it costs, and each axis's floor. Lines are appended, never edited.

  | Class | The step | Cost to a deployment still on the version before |
  |---|---|---|
  | A | Adds a name that did not exist | None: every earlier name is unchanged |
  | B | Changes only what a reader shows | None: no broker entity is named differently |
  | C | Renames a stated set of broker entities | Ships with the way a deployment moves from the old name to the new one while both versions run |
  | D | Renames everything | Cannot be kept: the versions before it are dropped, with the owner's approval recorded on the floor line |

- **A golden line per version.** `contract-semantics.golden.txt` records, per released contracts version, the hash
  of what the contracts give for a fixed set of inputs. A change to any shared name fails the build's tests until a
  new version is appended, so a name cannot change silently.
- **A fingerprint.** `ContractVersion.Fingerprint()` is the first 16 hex digits of the SHA-256 of every axis and its
  version. Two sides on the same version of every axis have the same fingerprint. SHA-256 gives the same digits on
  every runtime and CPU.
- **Earlier versions stay callable.** When a rule changes, the version before it is kept beside the new one down to
  the floor, so a reader can compute for a service on the earlier version by that version's rule.

{verified: ContractVersionLedgerTests.EachAxis_RecordsEveryVersion_TheCodesNewest_AndTheCodesFloorAsync, ContractSemanticsGoldenTests.TheContractsSemantics_MatchTheGoldenLineOfTheCurrentContractsVersionAsync, ContractVersionTests.Fingerprint_IsStable_AndDiffersByVersionAsync}

## A reader on another version {#a-reader-on-another-version}

During a rolling deploy a fleet runs services on several library versions, and a tool that reads the fleet is built
against one of them. The two sides work under the highest version both support, axis by axis:

```csharp{title="Agreeing on a contracts version" description="A reader and a service work under the highest version both support" category="Configuration" difficulty="INTERMEDIATE" tags=["Contracts", "Versions", "Negotiation"] tests=["ContractVersionTests.AnOlderAndANewerSide_WorkUnderTheHighestVersionBothSupportAsync", "ContractVersionTests.TwoSidesWithNoVersionInCommon_ShareNone_SoTheReaderComputesNothingAsync"]}
ContractVersionSupport mine = ContractVersionSupport.Current;
ContractVersionSupport theirs = ContractVersionSupport.Exactly(new ContractVersion(Naming: 1));

ContractVersion? shared = mine.HighestSharedWith(theirs);
if (shared is null) {
  // No version in common on some axis: compute nothing for this service on it.
}
```

| Case | What the reader does |
|---|---|
| The service is inside the reader's range on an axis | Computes with the shared version's rule |
| The service advertises no range | Treats it as supporting exactly the version it reports (`ContractVersionSupport.Exactly`) |
| No version in common (`HighestSharedWith` returns null) | Computes nothing on that axis for that service. It shows what the service itself reports and says why the rest is not shown. It never guesses |

For anything about a RUNNING service, what the service's own code reports is preferred over shared code: the report
is right for that service whatever its version, and shared code is right only for the version it was built from. The
shared functions are for the library's own call sites and for a reader that has only the inputs.

{verified: ContractVersionTests.ASideThatAdvertisesNoRange_SupportsExactlyItsVersionAsync}

## Design choices {#design-choices}

| Choice | Why |
|---|---|
| A new assembly, not more of `Whizbang.Core` | `Whizbang.Core` references hosting, HTTP, dependency injection and health checks. A browser client cannot take that, and a tool should not be able to reach for server types |
| Its own ledger and versions, not the integrity rules' | See [below](#why-not-part-of-the-integrity-rules) |
| The version range type comes from `Whizbang.Rules` by reference | One rule for "the highest version both support", written once. `Whizbang.Rules` is dependency-free too, so the contracts stay loadable in a browser. Moving the type would have changed the integrity rules' assembly for no gain |
| Functions take names, never a `Type` | A browser client holds names. A function that needs a `Type` cannot be shared with it |
| A changed name needs a new version | The golden file fails the tests otherwise, so a rename is always a recorded step with a stated cost |

### Why not part of the integrity rules {#why-not-part-of-the-integrity-rules}

A bump of the integrity rules can pause integrity comparison between two services until both run the same rules. A
changed topic name must never read as one. So the contracts have their own ledger with their own axes, no contracts
axis is recorded in the integrity rules' ledger, and the reference between the two assemblies points one way:
`Whizbang.Rules` references nothing, so nothing in the contracts can enter an integrity fingerprint. Adding the
contracts assembly changed no file of `Whizbang.Rules`.

{verified: ContractVersionLedgerTests.TheContractsLedger_AndTheIntegrityRulesLedger_ShareNoAxisAsync, ContractsAssemblyGuardTests.TheRulesProject_ReferencesNothing_SoNoContractCanEnterAnIntegrityFingerprintAsync}

## Related

- [Transport names](transport-names)
- [Stream integrity: the rule fingerprint](../../resilience/stream-integrity#rule-fingerprint)
- [Rolling upgrades](../../operations/startup/rolling-upgrades)

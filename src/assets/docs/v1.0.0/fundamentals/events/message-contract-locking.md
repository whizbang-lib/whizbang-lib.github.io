---
title: Message Contract Locking
pageType: guide
audience: [consumer]
version: 1.0.0
category: Core Concepts
order: 16
description: >-
  Record the shape of every message in a file you commit, so the build stops a change to a released message that has no
  new version: the two ways to lock, what the build and CI check, and how to settle a conflict.
tags: 'versioning, message-contracts, locking, build, ci, events, commands'
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/build/SoftwareExtravaganza.Whizbang.Generators.ContractLocks.targets
  - tools/Whizbang.CLI/Contracts/ContractsCommand.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockCliTests.cs
  - tests/Whizbang.CLI.Tests/Contracts/ContractsCommandTests.cs
---

# Message contract locking

A **message contract lock** records the shape of one version of one message, in a file you commit beside your code. The
build compares every message with its latest lock. Change a released message without a
[new version](message-contract-versions) and the build fails, names what changed, and says what to do.

It works like a package manager's lock file: generated, committed, and never edited by hand.

## Lock your messages {#lock}

{verified: ContractLockBuildTests.TheFirstLock_RecordsEveryMessage_AndOrdinaryBuildsNeverWriteAsync, MessageContractAnalyzerTests.AProjectThatNeverLocked_GetsOneErrorWithBothCommandsAsync}

Use the build, with nothing to install, or the [command line tool](../../tools/cli-contracts). Both write the same files:

```bash{title="Two ways to lock" description="Each new or changed message gets a new lock file." category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts", "locking", "cli"]}
dotnet build -p:WhizbangLockContracts=new
# or
whizbang contracts lock --new
```

The first lock records every message as it is now. Commit `.whizbang/contracts`. An ordinary build never writes a lock.

| Mode | What it does |
|---|---|
| `new` | Locks each new or changed message as a new version |
| `update` | Rewrites the lock of a changed message whose version was never released |

**Released** means the lock file is on the shared branch. An update that would change a released version is refused as a
whole, and nothing is written ([WHIZ224](../../operations/diagnostics/whiz224)).

## The files {#files}

There is one file for each version of each message, in a folder named after the message's [key](message-contract-versions#key):

```text
.whizbang/contracts/
  Domain.Events.CartCreated/
    v1.json
    v2.json
  cart-abandoned/
    v1.json
    removed.json
```

Two branches that change different messages never touch the same file. A lock holds the message's members with their types,
defaults and rules, and the reason for the version. Every operating system writes the same bytes.

## What the build checks {#the-build}

Every build checks, with no setting to turn on:

| The build finds | Diagnostic |
|---|---|
| A released message changed without a new version | [WHIZ210](../../operations/diagnostics/whiz210) |
| A version that isn't locked | [WHIZ211](../../operations/diagnostics/whiz211) |
| A project that was never locked | [WHIZ212](../../operations/diagnostics/whiz212) |
| A version number that skips or goes back | [WHIZ213](../../operations/diagnostics/whiz213) |
| A version without a reason | [WHIZ214](../../operations/diagnostics/whiz214) |
| A lock file that can't be read | [WHIZ215](../../operations/diagnostics/whiz215) |
| An event whose class is gone | [WHIZ221](../../operations/diagnostics/whiz221) |

A change inside a type that messages carry is a change to every message that carries it. Reordering members, comments,
formatting, methods and computed members are no change.

## What CI checks {#ci}

{verified: ContractsCommandTests.Verify_PassesOnlyWhenTheBuildAndTheReleasedLocksDoAsync}

The build can't see that a released lock was edited together with its message. Only Git can, so add one step to CI:

```yaml{title="Verify the locks in CI" description="The whole history is needed to know what was released." category="Messaging" difficulty="BEGINNER" tags=["versioning", "message-contracts", "ci", "github-actions"]}
- uses: actions/checkout@v4
  with:
    fetch-depth: 0
- run: whizbang contracts verify
```

It fails when a released lock was changed, moved or removed, and when it can't see enough history to tell.

## When two branches add the same version {#conflicts}

Git reports a conflict on the file, which is the point: two shapes can't both be version 3. Keep the one that was merged
first, give your change the next number, and lock again. Don't merge the two files by hand. If both branches made the same
change, the files are the same and there is no conflict.

## Libraries and other projects {#libraries}

{verified: RepresentsMessageAnalyzerTests.ALockFromAnotherProjectsFolder_IsTheSenders_AndNotThisProjectsAsync}

A package carries the locks of the messages in it, and a project reference leads to them. Nothing has to be set up. They
are used to check a type that [stands for one of those messages](reading-a-message-as-your-own-type), and are never taken
for your own.

## Settings {#settings}

| MSBuild property | Default | What it does |
|---|---|---|
| `WhizbangLockContracts` | | Set on the command line, to `new` or `update` |
| `WhizbangContractLocks` | `true` | Set to `false` for a project whose messages never leave it |
| `WhizbangRequireContractReason` | `true` | Set to `false` to allow a version without a reason |
| `WhizbangSharedBranch` | The remote's default branch | The branch a version is released by reaching |

## Related

- [Message contract versions](message-contract-versions) - what to write for each kind of change
- [whizbang contracts](../../tools/cli-contracts) - every command and option

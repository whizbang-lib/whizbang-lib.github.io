---
title: Locking Message Contracts
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Tools
order: 11
description: >-
  Lock the shape of every message, check the locks in CI, and remove an event's class or bring it back, with
  `whizbang contracts`.
tags: >-
  message-contracts, versioning, locking, cli, ci, github actions
codeReferences:
  - tools/Whizbang.CLI/Contracts/ContractsCommand.cs
  - tools/Whizbang.CLI/Contracts/ReleasedContracts.cs
  - tools/Whizbang.CLI/Contracts/LockedMessages.cs
testReferences:
  - tests/Whizbang.CLI.Tests/Contracts/ContractsCommandTests.cs
  - tests/Whizbang.CLI.Component.Tests/Contracts/ContractsCommandFileTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockCliTests.cs
---

# Locking message contracts

`whizbang contracts` records the shape of your messages and keeps it honest. See
[message contract locking](../fundamentals/events/message-contract-locking) for what a lock is and when you need a new one.
It ships in the Whizbang CLI tool (package `SoftwareExtravaganza.Whizbang.CLI`, command `whizbang`).

| Command | What it does |
|---|---|
| `contracts lock` | Records each new or changed message |
| `contracts status` | Lists the latest locked version of every message, and what the build check finds |
| `contracts verify` | For CI: fails when a message or a released lock was changed |
| `contracts remove` | Records that an event's class is deleted on purpose |
| `contracts restore` | Writes an event's class back from its lock |

## Lock {#lock}

```bash{title="Lock messages" description="A new version, or a rewrite of one that was never released." category="Tools" difficulty="BEGINNER" tags=["cli", "message-contracts", "locking"]}
whizbang contracts lock --new
whizbang contracts lock --update --project src/Orders.Contracts
```

It builds the project and writes the same files as `dotnet build -p:WhizbangLockContracts=new`. Nothing is written when the
project doesn't build, or when any message needs a change first. Without `--new` or `--update` it asks, and fails where there
is no terminal to ask at.

## Verify in CI {#verify}

```bash{title="Verify the locks" description="Compares them with the shared branch." category="Tools" difficulty="BEGINNER" tags=["cli", "message-contracts", "ci"]}
whizbang contracts verify --shared-branch develop
```

It needs the whole history: with `actions/checkout`, set `fetch-depth: 0`. On a push to the shared branch, add
`--since ${{ github.event.before }}`, which shows what a forced push removed. With `--no-build` it only compares with the
shared branch, after a build that has already checked the messages.

## Remove an event, and restore it {#restore}

{verified: ContractLockCliTests.AnEventRemovedAndRestored_BuildsAtEachStepAsync}

```bash{title="Remove and restore an event" description="The locks stay either way." category="Tools" difficulty="INTERMEDIATE" tags=["cli", "message-contracts", "events"]}
whizbang contracts remove CartAbandoned --reason "Carts no longer expire"
whizbang contracts restore CartAbandoned
whizbang contracts restore CartCreated --version 1
```

`remove` writes `removed.json` beside the event's locks. Delete the class and commit both together. `restore` writes the class
back and takes the record away. With `--version` it writes an earlier version, `CartCreatedV1`, beside the current one, for an
[upcaster](../fundamentals/events/event-upcasting) that reads earlier events. It never writes over a file.

A restored class reads and writes exactly the JSON that was locked. Methods and comments aren't in a lock.

A contracts library brings its locks with it, a deleted event's included. To read such events that you have stored, write the
class into your own project with `--from`, and the folder of the library:

{verified: ContractRestoreCommandTests.ALibrarysEvent_ComesBackInThisProjectAsync}

```bash{title="Restore an event a library deleted" description="The library's files stay as they are." category="Tools" difficulty="INTERMEDIATE" tags=["cli", "message-contracts", "events"]}
whizbang contracts restore GiftSent --from ~/.nuget/packages/sales.contracts/4.0.0
```

## Options {#options}

| Option | For | Meaning |
|---|---|---|
| `--new` | `lock` | Lock each new or changed message as a new version |
| `--update` | `lock` | Rewrite the locks of changed messages whose versions were never released |
| `--project`, `-p <path>` | All | A project, a solution, or a folder with one. Default: the current folder |
| `--shared-branch <name>` | All | The branch a version is released by reaching. Default: the remote's default branch |
| `--since <commit>` | `verify` | Also compare with this commit |
| `--no-build` | `verify` | Compare with the shared branch and nothing else |
| `--reason <text>` | `remove` | Why the event is gone |
| `--version <n>` | `restore` | The version to write. Default: the latest |
| `--output <file>` | `restore` | Where to write it. Default: the class's name |
| `--from <folder>` | `restore` | A library's folder, as a project or an unpacked package, or its contracts folder |

## Exit codes {#exit-codes}

| Code | Meaning |
|---|---|
| `0` | Locked, nothing to lock, or everything verified |
| `1` | Refused or not verified. The output says what to change |
| `2` | Bad arguments, or neither `--new` nor `--update` without a terminal to ask at |

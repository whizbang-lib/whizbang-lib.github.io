---
title: Named Locks
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Core Concepts
order: 1
description: >-
  Locks held across a multi-step operation: a lock is defined once as a type, taken by the commands that start the
  operation, ended by the events that finish it, and enforced on every dispatch path. Kinds, contention, acquire then
  compensate, the grant that travels with the cascade, fencing, leases with passive renewal, and the explicit API.
tags: >-
  locks, named-locks, exclusive, read-write, semaphore, session, contention, reject, wait, fencing, lease,
  passive-renewal, cascade, operation, refusal
codeReferences:
  - src/Whizbang.Core/Locks/LockDefinitions.cs
  - src/Whizbang.Core/Locks/LockUses.cs
  - src/Whizbang.Core/Locks/NamedLocks.cs
  - src/Whizbang.Core/Locks/NamedLocks.Gate.cs
  - src/Whizbang.Core/Locks/LockGrantCarrier.cs
  - src/Whizbang.Core/Locks/LockOptions.cs
  - src/Whizbang.Core/Locks/LockExceptions.cs
  - src/Whizbang.Core/Locks/INamedLockStore.cs
  - src/Whizbang.Core/Locks/InMemoryNamedLockStore.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.NamedLocks.cs
  - src/Whizbang.Generators/LockDiscoveryGenerator.cs
  - src/Whizbang.Data.Postgres/Migrations/882_NamedLocksAreAcquiredWaitedForAndReaped.sql
testReferences:
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
  - tests/Whizbang.Core.Tests/Locks/NamedLocksTests.cs
  - tests/Whizbang.Core.Tests/Locks/LockGateTests.cs
  - tests/Whizbang.Core.Tests/Locks/LockSupportTests.cs
  - tests/Whizbang.Core.Tests/Locks/InMemoryNamedLockStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockSqlTests.cs
  - tests/Whizbang.Generators.Tests/Locks/LockDiscoveryGeneratorTests.cs
---

# Named Locks

Some business operations are several messages across several streams: a command, an event, a record on a parent
entity, a set-based update, a completion signal. Only one of them, or only a bounded number, may be in flight at a time
for a given key. A read-model check races, per-stream ordering does not span streams, and a saga starts after its
triggering command was accepted, so it cannot refuse the second one. Named locks own all of it: atomic acquisition,
release when the operation ends, waiting, deadlock, fencing, and recovery when a holder dies.

A lock is held **by an operation**, not by a process or a transaction. The operation is a GUID the messages share (an
id on the command, or the command's own message id), so a later step on another instance, or a redelivery of the same
command, holds the same lock.

## Declaring a lock {#declaring-a-lock}

Every lock is defined once, as a type, and referenced by that type everywhere. A string name never appears at a use
site, so a typo does not compile, and kind, order, scope and lease are decided in one place.

```csharp{
title: "Four lock definitions"
description: "Each lock is a sealed partial class carrying [LockDefinition]; the generator adds its Definition."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["locks", "lock-definition", "generator", "kinds"]
tests=["LockDiscoveryGeneratorTests.Generator_ADefinition_GetsItsDefinitionAndMarker_AndTheUsesAreRegistered_AndItAllCompilesAsync"]
}
[LockDefinition("family-activation", Order = 20)]
public sealed partial class FamilyActivationLock;

[LockDefinition("catalog", Kind = LockKind.ReadWrite, Order = 10, WaitTimeout = "00:00:30")]
public sealed partial class CatalogLock;

[LockDefinition("bulk-import-slots", Kind = LockKind.Semaphore, Permits = 4, Order = 30)]
public sealed partial class BulkImportSlots;

[LockDefinition("tenant-rollup", Kind = LockKind.Session, Order = 40, Lease = "00:00:30")]
public sealed partial class TenantRollupLock;
```

- **Name** is the stored identity, explicit so a class rename never orphans a holding. Two definitions with one name do
  not build ([WHIZ185](../../operations/diagnostics/whiz185)).
- **Kind**: `Exclusive` (the default), `ReadWrite`, `Semaphore` (with `Permits`) or `Session`.
- **Order** is the global acquisition order (see [prevention by order](waiting#prevention-by-order)). Every lock has
  its own; a tie does not build ([WHIZ186](../../operations/diagnostics/whiz186)).
- **Scope**: `Tenant` (the default: each tenant has its own keys) or `Global` (one set of keys for the service
  database). A tenant-scoped lock used with no tenant in scope **fails closed**: the acquire throws
  `InvalidOperationException` rather than share one key across tenants.
- **Lease**: how long a holding lives without its operation ending; the service default (5 minutes, 30 seconds for a
  session lock) when unset. See [leases and passive renewal](#leases-and-passive-renewal).
- **OnContention** and **WaitTimeout**: the lock's default contention, overridable on each use (see
  [contention](#contention)).

The generator writes the class's static `Definition` and makes it an `IOperationLock` (or an `ISessionLock` for a
session lock), and registers it when the assembly loads. Nothing is found by reflection. A definition that is not a
top-level partial class ([WHIZ183](../../operations/diagnostics/whiz183)) or whose values do not make sense
([WHIZ184](../../operations/diagnostics/whiz184)) does not build.

## Kinds {#kinds}

| Kind | Holders per key | Holder | Declared on |
|---|---|---|---|
| `Exclusive` | 1 | an operation | commands, the explicit API |
| `ReadWrite` | any number `Shared`, or 1 `Exclusive` | an operation | commands, the explicit API |
| `Semaphore` | holdings whose permits fit `Permits` | an operation | commands, the explicit API |
| `Session` | 1 | this process | the explicit API only ([session locks](session-locks)) |

{verified: LockStoreContractTests.Exclusive_GrantsOneHolderPerKey_AndRefusesTheSecond_NamingTheBlockerAsync, LockStoreContractTests.ReadWrite_SharedHoldersCoexist_AndExclusiveExcludesBothWaysAsync, LockStoreContractTests.Semaphore_GrantsWhileTheWeightsFitThePermitsAsync}

- **Re-entry.** Every operation-bound kind is reentrant by operation: a redelivered command, a retry, or a later step
  of the same operation asking for the same key gets the same holding and token back, with its lease extended. There
  is no re-entry count: the operation holds the key until it ends.
- **Weighted permits.** A semaphore use may take more than one permit (`Permits = 2`); its holding counts that many
  against the lock's `Permits`.
- **No upgrade.** An operation holding a read-write key `Shared` that asks for it `Exclusive` is refused: two readers
  upgrading is the textbook deadlock. A command that takes one lock both ways does not build
  ([WHIZ190](../../operations/diagnostics/whiz190)); at run time the explicit API throws
  `LockOrderViolationException`. An operation holding a key exclusively that asks for it shared re-enters its
  exclusive holding.

## Contention {#contention}

What a requester does when the key is held, or when anyone waits on it ahead of it, is one of two outcomes:

- **Reject**: refuse at once.
- **Wait**: queue behind the holder up to a timeout (see [waiting](waiting)).

The policy is resolved in this order, the first that says wins:

1. the use (`[TakesLock<T>(OnContention = ...)]`, or `LockAcquireOptions.OnContention`);
2. the definition (`[LockDefinition(OnContention = ...)]`);
3. the service default, `Whizbang:Locks:DefaultContention`;
4. `Reject`.

{verified: LockOptionsTests.Resolve_TheUseThenTheDefinitionThenTheServiceDefault_ThenRejectAsync}

The same lock can therefore behave differently per use: an interactive command fails fast and tells the user, while a
background job on the same key queues behind it. A `Wait` use needs a timeout from the use or the definition
([WHIZ188](../../operations/diagnostics/whiz188)); every wait is cut to `Whizbang:Locks:MaxWait`. A command taking
several locks takes them in one call with one policy: it waits only when every lock resolves to `Wait`, otherwise it is
refused at once ([WHIZ189](../../operations/diagnostics/whiz189) warns about the mix).

**A refusal is a command refusal.** It throws `LockContendedException`, a `CommandRefusedException` whose refusal
event is `LockRequestRefused` (the lock, the key, the code `lock-contended`, `lock-timeout`, `lock-deadlock`,
`lock-canceled` or `lock-lost`, the operations that blocked it, and the policy it used). On every dispatch path the
command completes without running its receptor, is not retried (contention is not a transient fault) and is not
dead-lettered (it is not a failure); the sender hears `LockRequestRefused` as it hears any refusal.

{verified: NamedLocksTests.Acquire_GrantsTheKey_AndASecondOperationIsRefusedWithTheRefusalEventAsync, LockGateTests.Enter_AContendedKey_IsACommandRefusal_AndWhatAnEarlierGroupAcquiredIsGivenBackAsync}

## Taking a lock {#taking-a-lock}

A command declares the locks its receptor runs under. The key is a property of the command, or the tenant itself; the
operation is a `Guid` property of the command, or the command's own message id when none is named, so a redelivery
re-enters its holding.

```csharp{
title: "A command that takes a lock and the events that end it"
description: "The activation holds the family's lock from its command until its completed or failed event."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["locks", "takes-lock", "releases-lock", "operation"]
tests=["LockGateTests.Enter_TakesTheLock_ByTheOperationProperty_AndReentersOnRedeliveryAsync", "LockGateTests.End_ReleasesByTheDeclaredOperation_OrByWhatTheCascadeCarries_AndIsIdempotentAsync"]
}
[TakesLock<FamilyActivationLock>(Key = nameof(FamilyId), OperationId = nameof(ActivationId))]
public sealed record MakeItemActive(Guid ActivationId, Guid ItemId, Guid FamilyId) : ICommand;

[ReleasesLock<FamilyActivationLock>(OperationId = nameof(ActivationId))]
public sealed record ItemActivationCompleted([property: StreamId] Guid ActivationId, Guid ItemId) : IEvent;

[ReleasesLock<FamilyActivationLock>]
public sealed record ItemActivationFailed([property: StreamId] Guid ItemId, string Reason) : IEvent;
```

| Property | Meaning |
|---|---|
| `Key` | The property whose value is the key (its invariant text; a `Guid` in its `D` form). |
| `KeyIsScope` | The tenant is the key (one key per tenant), in place of `Key`. |
| `OperationId` | The `Guid` property naming the operation; unset for the command's message id. |
| `Mode` | `Shared` or `Exclusive` (read-write locks only). |
| `Permits` | The permits taken of a semaphore. |
| `OnContention`, `WaitTimeout` | This use's [contention](#contention). |

The generator registers each use with its key and operation readers when the assembly loads, and every misuse it can
see does not build ([WHIZ187](../../operations/diagnostics/whiz187)): a key or operation property that does not
exist, an operation property that is not a `Guid`, a session lock taken declaratively, or an event taking a lock (an
event already happened and cannot be refused or parked: take the lock on the command that causes it).

## Acquire {#acquire}

The locks are acquired after the receptor interceptors admit the receptor (a denied command never acquires) and
before the receptor runs, in the receptor's own scope. That one place covers a local send or invoke, a cascade, and
inbox delivery. Several locks on one command are taken **all or nothing** in one statement: either every key is held
or none is, so a refused command holds nothing. Keys are locked in one order by every statement, so two acquires never
wait on each other's keys.

{verified: LockStoreContractTests.MultiAcquire_IsAllOrNothingAsync, PgNamedLockSqlTests.TwoConcurrentAcquires_OfOneExclusiveKey_GrantExactlyOneAsync}

A key is granted to a new request only when it fits **and** nobody waits on it: a requester never passes the queue,
whatever its policy. A holding whose lease ran out (and that no live work still carries) is taken over on the way, and
reported as `LockExpired` and `LockLost`.

## Acquire, then compensate {#acquire-then-compensate}

Acquiring commits in its own statement; it cannot share the transaction of the outbox write the receptor's events
end in. So a receptor that throws gives back every holding its invocation acquired (reason `compensated`), never one
it re-entered (that belongs to an earlier step). On the inbox path, where the receptor and the cascade of what it
returns run together, a failed emission gives them back too. The residual window, a process dying between the acquire
and its outbox commit, costs at most one lease, which then ends as `LockExpired`; on the inbox path the redelivery
re-enters the holding instead.

{verified: LockGateTests.Compensate_GivesBackWhatTheInvocationAcquired_NeverWhatItReenteredAsync, LockGateTests.ReceptorLockScope_KeepsWhatACompletedBodyAcquired_AndGivesBackWhatAFailedOneDidAsync}

**Why compensate rather than hold until commit.** No transaction spans the receptor and the outbox write, and holding a
database transaction open across a receptor's body would block every other request for the key behind an idle
connection. Releasing on failure gives the same outcome for the common case with no long transaction.

## Release {#release}

An event carrying `[ReleasesLock<T>]` releases the operation's holding of `T` at the event's `PostLifecycle` stage
(after the perspectives there applied it), in the service that owns the holding. The operation is the event's
`OperationId` property when it names one, otherwise every operation whose grant the event's cascade carries (see
below). Release is idempotent: a late or repeated ending holds nothing and releases nothing. Releasing hands the key to
its waiters in the same statement (see [hand-off](waiting#hand-off)).

## The grant travels with the cascade {#the-grant-travels-with-the-cascade}

A receptor's grants (the ones it acquired, and the ones its own message carried) ride every message it causes, in the
hop metadata under the key `whizbang.locks`, as `[{"t": token, "l": lock, "o": operation}]`. An ending therefore
needs no operation property when it is caused by the operation it ends: it releases what its cascade carries. A
declared `OperationId` stays available for an ending that comes from outside the cascade (another service's event that
names the operation, a scheduled message).

{verified: LockGrantCarrierTests.Stamp_AddsTheGrantsToAHop_AndFromHopsReadsTheLatestHopThatCarriesAnyAsync, LockGrantCarrierTests.GrantsOf_JoinsTheBodysTheAttachedAndTheHopsGrants_WithoutRepeatsAsync}

The same metadata is what [passive renewal](#leases-and-passive-renewal) looks for.

## Fenced steps {#fenced-steps}

A later step of an operation can declare that it runs only while the operation still holds the lock:

```csharp{
title: "A step that runs only while its operation holds the lock"
description: "The family record is written only while the activation still holds the family's lock."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["locks", "requires-lock", "fencing", "steps"]
tests=["LockGateTests.Enter_AFencedStep_RunsWhileItsOperationHolds_AndIsRefusedOnceItDoesNotAsync"]
}
[RequiresLock<FamilyActivationLock>(OperationId = nameof(ActivationId))]
public sealed record WriteFamilyRecord(Guid ActivationId, Guid FamilyId) : ICommand;
```

Before the receptor runs, the operation's holding is checked and its lease renewed. A holding that is gone (expired,
forced, a deadlock's victim) refuses the step with code `lock-lost`. With no `OperationId`, the operation is the one
whose grant the step's cascade carries. A fenced step that also takes a lock must take one with a higher `Order` than
the one it requires ([WHIZ191](../../operations/diagnostics/whiz191)).

## Fencing {#fencing}

Every holding has a fencing token from one database sequence, so tokens only grow, per key and across holders, and a
purge never lets one repeat. A write that must not land after its holding was lost carries the token and checks it in
its own transaction:

```sql{
title: "Fence a write with the holding's token"
description: "wh_lock_assert raises SQLSTATE WHL01 unless the token is a current, valid holding."
category: "Core Concepts"
difficulty: "ADVANCED"
tags: ["locks", "fencing", "sql", "whl01"]
tests=["PgNamedLockSqlTests.Assert_RaisesWhl01_ForAStaleOrLapsedToken_AndPassesAValidOneAsync"]
}
BEGIN;
SELECT wh_lock_assert(@token);   -- SQLSTATE WHL01 when the holding is gone or its lease ran out
UPDATE family_records SET status = 'active' WHERE family_id = @family_id;
COMMIT;
```

`ILocks.IsHeldAsync(token)` answers the same question without raising. The grants a receptor runs under are on
`LockGrantCarrier.Current` while its body runs.

## Leases and passive renewal {#leases-and-passive-renewal}

A holding has a lease, so a lock an operation never ends is not held forever. A long operation is not penalized for
being long, though: **live work that carries a grant renews it**, with no write per message. When the reaper (or a
takeover) finds a holding whose lease ran out, it first looks for work that still carries the grant in its hop
metadata: a pending inbox row, a pending outbox row, or an event stored since the holding was acquired. If it finds
one, the lease is renewed instead; only a holding nothing carries any longer is vacated as `expired`.

{verified: PgNamedLockSqlTests.AnExpiredHolding_CarriedByAPendingInboxRow_IsRenewed_NotExpiredAsync, PgNamedLockSqlTests.AnExpiredHolding_CarriedByAPendingOutboxRow_OrAStoredEvent_IsRenewedAsync, LockStoreContractTests.AnExpiredHolding_LiveWorkCarries_IsRenewed_NotTakenOverAsync}

**What it costs.** The lookup runs only for a holding whose lease ran out, never on the claim path, and each probe is
bounded to rows that arrived since the holding was acquired, through indexes the tables already have
(`wh_inbox.received_at`, `wh_outbox (status, created_at)`, and the time-ordered primary key of `wh_event_body`), and
stops at the first match. No index was added for it.

A session holding is different: it lives while its holder keeps it alive (see [session locks](session-locks)), and
dies with its instance.

## Definition changes {#definition-changes}

A definition that changes (more permits, another kind) applies **at once** to new acquires. Holdings granted under the
old rules keep them until they end, so for a while more holders than the new permits allow can coexist. At start a
service compares its definitions with the keys stored (`wh_lock_definition_drift`) and reports each lock whose stored
kind or permits differ, with its number of holdings.

{verified: LockStoreContractTests.DefinitionChange_AppliesToNewAcquires_AndKeepsTheGrantedHoldingsAsync}

**Why not refuse.** Refusing every acquire until the old holdings drain would stop a deployment's new rules at the
moment they are needed; the old holdings end on their own, and the report names the change.

## The explicit API {#the-explicit-api}

For keys known only after loading state, `ILocks` takes and releases locks with the same engine, the same rules and
the same refusal. It is the exception: declare locks on commands where you can.

```csharp{
title: "Acquire a lock whose key is known only after loading state"
description: "ILocks.AcquireAsync takes the key for the operation; ReleaseAsync ends it."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["locks", "ilocks", "explicit-api", "wait"]
tests=["NamedLocksTests.Acquire_BySameOperation_ReentersAsync", "NamedLocksTests.Wait_IsGrantedWhenTheHolderReleases_AndTheGrantIsTheCallersOwnAsync"]
}
public sealed class RepriceReceptor(ILocks locks, ICatalogs catalogs) : IReceptor<Reprice> {
  public async ValueTask HandleAsync(Reprice command, CancellationToken cancellationToken) {
    var catalog = await catalogs.FindAsync(command.ProductId, cancellationToken);
    var grant = await locks.AcquireAsync<CatalogLock>(catalog.Id.ToString(), command.RunId, new LockAcquireOptions {
      Mode = LockMode.Shared, OnContention = LockContention.Wait, WaitTimeout = TimeSpan.FromSeconds(30) }, cancellationToken);
    await catalogs.RepriceAsync(catalog, grant.Token, cancellationToken);
  }
}
```

| Member | Does |
|---|---|
| `AcquireAsync<TLock>(key, operationId, options)` | Acquires one key (re-entry returns the holding). |
| `AcquireAsync(uses, operationId, options)` | Acquires several keys, all or nothing. |
| `ReleaseAsync<TLock>(operationId)` | Releases the operation's holding of one lock. |
| `ReleaseOperationAsync(operationId)` | Releases every holding of the operation. |
| `IsHeldAsync(token)` | Whether a token is a current holding. |
| `AcquireSessionAsync<TLock>(key, options)` | Acquires a [session lock](session-locks). |
| `CancelWaitAsync(operationId)` | Cancels the operation's waits (a parked command is refused, `lock-canceled`). |

An explicit acquire for an operation that already holds a lock with a higher `Order` throws
`LockOrderViolationException` before it can wait (see [prevention by order](waiting#prevention-by-order)).

## Configuration {#configuration}

Settings under `Whizbang:Locks`:

| Key | Default | Meaning |
|---|---|---|
| `DefaultContention` | `Reject` | The service's default contention (`Reject` or `Wait`). |
| `DefaultLease` | `00:05:00` | The lease of an operation-bound holding whose definition names none. |
| `SessionLease` | `00:00:30` | The lease of a session holding whose definition names none. |
| `MaxWait` | `00:15:00` | The longest any wait may last. |
| `PickupWindow` | `00:00:30` | How long a local waiter has to pick up a hand-off. |
| `WaitPollInterval` | `00:00:02` | How often a local waiter polls, besides being woken by a release. |
| `ReapBatch` | `500` | The most rows each part of one reaper sweep handles. |
| `HistoryRetention` | `7.00:00:00` | How long a vacated holding's history row is kept. |
| `DeadlockScanLimit` | `10` | The most deadlock cycles one scan breaks. |
| `FailoverSuspectWindow` | `00:01:00` | How far back a grant is suspect after a failover. |
| `FailoverTokenGap` | `1000000` | How far the token sequence jumps after a failover. |
| `PublishAcquired`, `PublishReleased`, `PublishWaitStarted` | `false` | Publish the opt-in [events](../../operations/locks/lock-operations#events). |

{verified: LockOptionsTests.Bind_ReadsEverySettingUnderWhizbangLocks_AndKeepsTheDefaultsForTheRestAsync}

Every host has the engine (`AddWhizbang` registers it); it runs in process until a Postgres driver registers the
database engine, which every instance of the service shares.

## Related {#related}

- [Waiting and deadlocks](waiting)
- [Session locks](session-locks)
- [Saga locks](sagas)
- [Lock operations: events, reaper, operator API, metrics, failover](../../operations/locks/lock-operations)
- [Command refusal](../receptors/command-refusal)

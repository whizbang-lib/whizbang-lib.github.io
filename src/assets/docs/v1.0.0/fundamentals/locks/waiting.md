---
title: Waiting and Deadlocks
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Core Concepts
order: 2
description: >-
  How a lock request waits: FIFO with no barging, the hand-off a release makes, local waits with a timeout and
  cancellation, inbox commands parked on their lock, and how deadlocks are prevented by order and detected and broken
  when they form anyway.
tags: >-
  locks, wait, fifo, hand-off, pickup, parked-commands, timeout, cancellation, deadlock, victim, order, weighted-permits
codeReferences:
  - src/Whizbang.Core/Locks/NamedLocks.cs
  - src/Whizbang.Core/Locks/NamedLocks.Gate.cs
  - src/Whizbang.Core/Locks/InMemoryNamedLockStore.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.NamedLocks.cs
  - src/Whizbang.Data.Postgres/Migrations/882_NamedLocksAreAcquiredWaitedForAndReaped.sql
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
testReferences:
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
  - tests/Whizbang.Core.Tests/Locks/NamedLocksTests.cs
  - tests/Whizbang.Core.Tests/Locks/LockGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockSqlTests.cs
---

# Waiting and Deadlocks

A request whose [contention](named-locks#contention) resolves to `Wait` queues behind the key's holders instead of
being refused. Waiting is fair, bounded, and safe against deadlock.

## Fairness

Waiters are ordered by a request number from a database sequence, not by timestamps, so the order is exact and needs
no clock. A key is granted to a new request only when it fits **and** nobody waits on it, so:

- **Nobody barges.** A newcomer that would fit is still queued behind an earlier waiter, whether it would wait or be
  refused. With weighted semaphore permits this means a light request never passes a heavy one waiting for enough
  permits to free.
- **Writers are not starved.** Once an exclusive request waits on a read-write key, new shared requests queue behind
  it, so a stream of readers cannot hold a writer off forever.

{verified: LockStoreContractTests.Waiting_AQueuedWaiterBlocksANewcomer_EvenWhenTheNewcomerFitsAsync, LockStoreContractTests.Waiting_AHeavyWaiterIsNotPassed_ByALighterOneThatWouldFitAsync, LockStoreContractTests.Waiting_WriterPreference_SharedRequestsQueueBehindAWaitingWriterAsync}

## Hand-off {#hand-off}

A release grants the key to the head of its queue **in the same statement**: each waiter that fits, in request
order, is given a holding of its own for its operation, until the first one that does not fit. The release then
announces itself, and every instance wakes its waiters.

A local waiter has a pickup window (`Whizbang:Locks:PickupWindow`, 30 seconds) to take its holding up. One that never
does (its process died) is reaped as `stuck_waiter`, its holding released, and the next waiter granted, so a key is
never held for longer than the window by a waiter that is not using it.

{verified: LockStoreContractTests.Waiting_IsFifo_ANewcomerIsQueuedBehindAWaiter_AndReleaseHandsOffAsync, LockStoreContractTests.Waiting_AHandOffNeverPickedUp_LapsesAsAStuckWaiter_AndTheNextIsGrantedAsync}

## Local waits {#local-waits}

A local dispatch or an explicit `ILocks.AcquireAsync` that waits awaits its grant in process: it is woken by any
release, and polls (`Whizbang:Locks:WaitPollInterval`) in case a wake was missed.

- **Timeout.** At its timeout (the use's, else the definition's, cut to `Whizbang:Locks:MaxWait`) the waiter gives up
  its place and the request is refused with code `lock-timeout`.
- **Cancellation.** A canceled `CancellationToken` gives up the place and throws `OperationCanceledException`.
- **Several keys.** A call that waits for several keys waits for them one at a time, the first blocked key first, and
  then tries the whole set again (re-entering what it was handed). If it fails after waiting for some of them, it gives
  back every key it waited for, so a refused call holds nothing.

{verified: NamedLocksTests.Wait_IsGrantedWhenTheHolderReleases_AndTheGrantIsTheCallersOwnAsync, NamedLocksTests.Wait_TimesOut_GivingUpItsPlace_WithReasonTimeoutAsync, NamedLocksTests.Wait_Canceled_GivesUpItsPlace_AndThrowsCancellationAsync, NamedLocksTests.Wait_ForSeveralKeys_WaitsKeyByKey_AndGivesBackWhatItWaitedForWhenItFailsAsync}

## Parked commands {#parked-commands}

On inbox delivery a command whose locks resolve to `Wait` is **parked** when they are not free: its inbox row moves
onto the waiter of the first blocked key, whole, in the same statement, so the claim's attempt is refunded and nothing
is dead-lettered. When the key is handed to it, its operation holds the key and the row returns to the inbox as it
was; the command is then processed normally, re-entering its holding by its operation id. A key that is free when the
command arrives is acquired at once and re-entered by its receptor.

{verified: LockGateTests.Park_OnlyAWaitCommandWhoseKeyIsNotFree_IsParkedAsync, PgNamedLockSqlTests.AParkedCommand_IsGrantedOnRelease_AndReturnsToTheInboxHoldingItsKeyAsync}

Named-lock waits and the operating mode's [parked messages](../../operations/operating-mode/app-hooks#parked-messages)
share the lock tables and the re-dispatcher that returns granted messages to the inbox.

**Why park instead of deferring the inbox row.** A deferred row stays at the head of its stream and blocks the
stream's later messages; if the holder's ending is queued behind it on the same stream, the wait never ends, a deadlock
no lock graph can see. Parking takes the command out of its stream, so parked commands are ordered by their lock's
queue, not by their stream.

A parked command past its timeout is dropped and refused with `LockRequestRefused` (code `lock-timeout`).

## Cancellation {#cancellation}

`ILocks.CancelWaitAsync(operationId)`, or the operator's `ILockAdmin.CancelWaitAsync`, cancels every pending wait of an
operation. A local waiter is refused; a parked command is dropped and refused with code `lock-canceled`.

{verified: NamedLocksTests.CancelWait_RefusesEachWait_AndPublishesItsRefusalAsync}

## Deadlock {#deadlock}

A **deadlock** is a cycle of operations each waiting for a key another holds. Because a multi-key acquire is all or
nothing, a cycle can only form when an operation holds a key from an earlier step and waits for another in a later one.

- **On enqueue**, each new waiter walks the wait-for graph from itself (an edge from a waiting operation to each other
  operation holding its key or queued ahead of it), depth-bounded. Enqueues are serialized against each other, never
  against grants and releases, so two cycles cannot form unseen between them.
- **Periodically**, the reaper runs the same search over every waiting operation as a backstop.

When a cycle is found, its **victim** is chosen deterministically: the least urgent operation (`Idle`, then
`Background`, then `Standard`, then `Interactive`, by the priority of the message that acquired or waits), then the
youngest. The victim's waits are refused (`LockDeadlockException`, code `lock-deadlock`; a parked command is dropped and
refused) and its holdings on the keys the cycle waits for are released with reason `deadlock_victim`, so the others
proceed. `LockDeadlockDetected` names the cycle and the victim, and the victim is told through `LockLost`.

{verified: LockStoreContractTests.Deadlock_OnEnqueue_TheLeastUrgentOperationIsTheVictim_AndTheOtherIsGrantedAsync, LockStoreContractTests.Deadlock_InOneBucket_TheYoungestOperationIsTheVictimAsync, NamedLocksTests.Wait_InADeadlock_TheYoungerOperationIsRefused_AndTheOtherIsGrantedAsync, PgNamedLockSqlTests.TheScan_BreaksACycleTheEnqueueCheckNeverSaw_AndAVictimsParkedWaitIsReportedAsync}

## Prevention by order {#prevention-by-order}

Every lock has an `Order`, unique in the service. The rule: **a later step may only acquire a lock with a higher
`Order` than every lock its operation already holds.** An operation that follows it cannot be in a cycle.

- At build time a fenced step that takes a lock not above the one it requires does not build
  ([WHIZ191](../../operations/diagnostics/whiz191)), and two locks with one `Order` do not build
  ([WHIZ186](../../operations/diagnostics/whiz186)).
- At run time an acquire for an operation that holds a higher-ordered lock is refused with
  `LockOrderViolationException` before it can wait, which catches flows the build cannot see (a step in another
  service, the explicit API). A single all-or-nothing call may take locks of any order.

{verified: LockStoreContractTests.OrderRule_ALaterStepMayOnlyTakeAHigherOrder_AsAMultiAcquireMayTakeAnyAsync, NamedLocksTests.Acquire_ALowerOrderAfterAHigherOne_AndAnUpgrade_AreProgrammingErrorsAsync}

## Related {#related}

- [Named locks](named-locks)
- [Lock operations](../../operations/locks/lock-operations)

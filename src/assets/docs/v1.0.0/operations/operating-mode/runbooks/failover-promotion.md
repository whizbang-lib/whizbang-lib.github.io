---
title: Failover and Promotion
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 3
description: >-
  Promote a recovered copy to production after a real disaster: start it isolated, fence the old primary first (scale it
  to zero, revoke its broker access), then set Normal and rebind the environment once, with every step audited.
tags: >-
  operating-mode, runbook, failover, promotion, fencing, rebind, split-brain, disaster-recovery
codeReferences:
  - src/Whizbang.Core/OperatingMode/IOperatingState.cs
  - src/Whizbang.Core/OperatingMode/EnvironmentFence.cs
---

# Failover and Promotion

In a real failover, the recovered copy must become production. The danger now is the opposite of a drill's: not that
the copy reaches production's world, but that **two** productions run at once. The old primary may come back (a network
partition heals, a region recovers) and resume relaying, consuming and firing schedules against the same broker and
partners. That is split brain, and it duplicates every effect.

The rule is the one distributed systems use for leases: **fence the old holder before the new one acts.**

## Steps {#steps}

1. **Start the recovered copy isolated.** Its deployment configuration says `Whizbang__OperatingMode=Isolated`, and in
   any case the [fence](../environment-fence#decision-table) isolates it, because its database is restored somewhere
   new. Verify the copy works: reads serve, internal flows complete.
2. **Fence the old primary.** Before the copy may act as production, make it impossible for the old primary to act:
   - scale every old-primary service to zero, and keep the orchestrator from scaling it back;
   - revoke the old primary's access to the broker (rotate the shared access keys or remove its identity's role
     assignments), so a revived instance cannot publish or consume even if it starts;
   - revoke its access to partners that hold credentials of their own, where that can be done quickly.
3. **Point the copy at production's broker**, if it is to take over production's namespace, and update
   `ProtectedNamespaces` so the namespace's `Owner` is the recovered environment's id.
4. **Promote, once:**

   ```bash{title="Promote the recovered copy" description="Set for one start, then remove RebindEnvironment; the rebind is audited and emits EnvironmentRebound" category="Operations" difficulty="ADVANCED" tags=["OperatingMode","Runbook","Failover"] tests=["OperatingStateEngineTests.RebindEnvironment_RebindsOnce_Audited_AndWarnsWhileTheSettingRemainsAsync"]}
   Whizbang__OperatingMode=Normal
   Whizbang__EnvironmentFence__RebindEnvironment=true
   ```

   The rebind records the new place with a new binding id, writes the broker marker (when `Whizbang:EnvironmentId` is
   set, which every deployment should do), appends an audit row, logs the rebind at Warning and emits
   [`EnvironmentRebound`](../system-commands-and-events#events). Held outbox rows and schedules are released, once
   each, and messages parked on a held capability return to the inbox in order.
5. **Remove `RebindEnvironment`** from the configuration. Every start logs a warning while it remains.
6. **Verify**: the startup lines show `Operating mode from environment fence: nothing (Match)` and
   `Operating state resolved: mode Normal`, `whizbang.operating_mode.restricted` is 0, and the held backlog drains.

**Why the old primary is fenced before the rebind.** The rebind rewrites the broker marker, so a revived old primary
that still had broker access would now find a marker naming another binding and hold its messaging. That is a useful
second line, but it depends on the old primary running a release with the fence. Scaling it to zero and revoking its
keys do not depend on anything the old primary runs.
{verified: EnvironmentFenceTests.Fence_BrokerOwnedByAnotherBinding_HoldsMessagingAsync}

**Why a new binding id on rebind.** The new id is a fencing token: every later check compares against it, so the old
primary's binding, which still names the old id, can never again pass as the current one.
{verified: EnvironmentFenceTests.RebindEnvironment_GeneratesANewBindingId_SoALaterRestoreIsStillDetectedAsync}

## Failing back {#failing-back}

Failing back to the original region is the same procedure in reverse: start the original isolated, fence the recovered
copy, promote the original with one rebind.

## References {#references}

- Martin Kleppmann,
  [How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html):
  fencing tokens, and why a lease alone does not stop an old holder.
- AWS Well-Architected Framework, Reliability pillar,
  [REL13: Plan for disaster recovery](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html).
- Azure Well-Architected Framework,
  [Design for disaster recovery](https://learn.microsoft.com/azure/well-architected/reliability/disaster-recovery).

## Related {#related}

- [Changing the mode: RebindEnvironment](../changing-the-mode#rebind-environment)
- [The environment fence](../environment-fence)
- [Disaster-recovery drill](dr-drill)

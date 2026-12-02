---
title: Production Data in a Lower Environment
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 2
description: >-
  Load a copy of production data into a lower environment for debugging or testing, keep it isolated while it carries
  production data, and decide deliberately whether and when it becomes that environment's own data.
tags: >-
  operating-mode, runbook, restore, lower-environment, isolated, production-data, rebind, defense-in-depth
codeReferences:
  - src/Whizbang.Core/OperatingMode/OperatingModes.cs
  - src/Whizbang.Core/OperatingMode/EnvironmentFence.cs
---

# Production Data in a Lower Environment

Reproducing a production problem often needs production's data. The lower environment that receives it is usually wired
to sandboxes, but not always to all of them, and its configuration may have drifted toward production's over time. While
it holds production data, treat it as a [drill](dr-drill): isolated, with every edge fenced.

## Steps {#steps}

1. **Isolate the environment first**, in its deployment configuration, before the restore:

   ```bash{title="Isolate before the restore" description="The lower environment's deployment settings while it holds a copy of production data" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","Runbook"] tests=["OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync"]}
   Whizbang__OperatingMode=Isolated
   ```

   Setting the mode first means the services that are already running stop relaying, consuming from any broker that
   is not their own, and reaching the outside world before the production rows arrive.
2. **Restore the data.** If services stay running through the restore, they detect it at their next start; restart
   them so the [fence](../environment-fence#decision-table) reads the restored binding.
3. **Verify the seal**: the startup lines show `Operating state resolved: mode Isolated` and the fence's line
   `Operating mode from environment fence: Isolated (RestoredCopy)` ([startup lines](../observability#startup-report)).
4. **Work.** External effects that go through the [application hooks](../app-hooks) are suppressed and counted by
   capability; the [dry-run ledger](../modes-and-capabilities#dry-run-ledger) shows what would have been sent.
5. **Leave, one of two ways:**
   - **Discard the copy** (the usual case): restore the environment's own data, then set the mode back to `Normal`.
     The environment's own database still carries its own binding, so the fence proposes nothing.
   - **Keep the data as this environment's own**: scrub what must not live in a lower environment (personal data,
     secrets stored in tables), rotate anything that works outside it, then set `Normal` and
     [`RebindEnvironment`](../changing-the-mode#rebind-environment) once. From then on the database belongs here.

**Why isolate before the restore, not after.** Between the restore and a restart, a running service could relay rows
that just arrived. Isolating first leaves no such window.
{verified: OperatingStateEngineTests.ConfigReload_TightensAtOnce_WithoutARestartAsync}

**Why keeping the data needs a rebind.** Setting `Normal` alone on a restored copy leaves it isolated, by design: a
copy becomes an environment's own data only by a deliberate, audited act.
{verified: OperatingStatePrecedenceTests.SettingNormalOnARestoredCopy_StaysIsolated_UntilRebindAsync}

## Checklist {#checklist}

The [drill's defense-in-depth checklist](dr-drill#defense-in-depth) applies unchanged. Two items matter most in a lower
environment, because they are the ones most often shared with production for convenience:

- [ ] The lower environment's identity provider registration does not accept production users, and production's does
  not list the lower environment's redirect URIs.
- [ ] No production secret is present in the lower environment's secret store.

## Related {#related}

- [Disaster-recovery drill](dr-drill)
- [The environment fence](../environment-fence)

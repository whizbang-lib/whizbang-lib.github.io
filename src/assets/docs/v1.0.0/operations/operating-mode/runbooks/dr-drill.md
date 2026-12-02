---
title: Disaster-Recovery Drill
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 1
description: >-
  Run a disaster-recovery drill that restores production data into another environment and starts every service with
  production settings, without anything leaving the drill: the operating mode, the environment fence, and the
  defense-in-depth checklist around them.
tags: >-
  operating-mode, runbook, disaster-recovery, dr-drill, isolated, restore, defense-in-depth, network-policy, secrets
codeReferences:
  - src/Whizbang.Core/OperatingMode/OperatingModes.cs
  - src/Whizbang.Core/OperatingMode/EnvironmentFence.cs
---

# Disaster-Recovery Drill

A drill proves that production can be rebuilt from its backups. Done well it is as close to the real thing as
possible: production's data, production's settings, the whole stack running. That is exactly what makes it dangerous:
a faithful copy of production behaves like production.

The approach is the one the major cloud reliability frameworks recommend: run the whole stack inside an isolated bubble,
and fence every edge, in more than one layer.

## Before the drill {#before}

1. **Prepare the bubble.** The drill environment has its own network, its own broker namespace, its own storage
   account, its own identity and secret store. See [Defense in depth](#defense-in-depth) for each item.
2. **Set the mode in the drill's deployment configuration**, not in a configuration service the restore might
   overwrite:

   ```bash{title="The drill's deployment settings" description="Set before the first start: the mode, the drill's own environment id, and the protected production namespace" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","Runbook","DisasterRecovery"] tests=["OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync","OperatingModeOptionsTests.ProtectedNamespace_OwnerConnectsInAnyMode_OtherEnvironmentsAndRestoredCopiesNeverConnectAsync"]}
   Whizbang__OperatingMode=Isolated
   Whizbang__EnvironmentId=dr-drill
   Whizbang__EnvironmentFence__ProtectedNamespaces__0__Namespace=production-bus.servicebus.windows.net
   Whizbang__EnvironmentFence__ProtectedNamespaces__0__Owner=production
   ```

3. **Decide which application capabilities stay on.** Telemetry to the drill's own collector, a model endpoint the
   drill owns: set those to `Allow` for `Isolated` in the drill's configuration
   ([overriding the matrix](../modes-and-capabilities#overriding-in-config)). Everything else stays suppressed.
4. **Decide whether schedules fire.** By default they are held. If the drill should exercise them, set
   `whizbang.schedules` to `Allow`, knowing that every overdue schedule fires once under its misfire policy.

## During the drill {#during}

1. **Restore** the database (and copy the archive objects, if the drill reads archived streams; see
   [repointing an archive location](../../../fundamentals/events/archive-store#repointing-an-environment)).
2. **Start the services.**
3. **Verify the seal before anything else.** For each service:
   - the startup log shows `Operating state resolved: mode Isolated` and, because the database was restored, the fence
     line `Operating mode from environment fence: Isolated (RestoredCopy)`, with the WHIZ704 diagnostic naming the
     recorded place and the current one ([startup lines](../observability#startup-report));
   - its Whizbang spans carry `whizbang.operating_mode` = `Isolated` (and so does its resource, when the host sets it
     from `OperatingModeTelemetry.ResourceAttributes`; see [the telemetry tag](../observability#telemetry-tag));
   - the application's banner, if it shows one from the [operating-state endpoint](../observability#endpoint), says
     the environment is isolated;
   - if the application exposes the [fleet-state view](../system-commands-and-events#fleet-state), every instance of
     every service reports `Isolated`.
4. **Exercise the system.** Run the flows the drill is meant to prove. Internal flows complete; external effects
   that go through the [application hooks](../app-hooks) (every `IHttpClientFactory` client among them) are
   suppressed and counted, and a receptor marked `[RequiresCapability]` is skipped (or, for a capability the drill sets
   to `Hold`, its message is [parked](../app-hooks#parked-messages) until the capability returns).
5. **Read the dry-run ledger and the counters**: `wh_operating_dry_run_ledger` ([the dry-run
   ledger](../modes-and-capabilities#dry-run-ledger)) and `whizbang.operating_mode.suppressed` by capability. They
   answer "what would this copy have sent?" and are the drill's evidence that the edges held, beside the
   operating-state endpoint and health showing `Isolated` for the whole drill.

## After the drill {#after}

1. Stop the services, then delete or quarantine the drill's database, broker namespace and storage: they hold
   production data.
2. Rotate any secret that was present in the drill environment, if production secrets were used to start it
   (see the checklist below; the goal is that none were).
3. Record the drill: time to restore, time to a working system, the ledger summary, anything that leaked or nearly
   did.

## Defense in depth {#defense-in-depth}

The operating mode is the application's layer. It is one of several, because any single layer can be misconfigured:

- [ ] **Default-deny egress** on the drill's network: a network policy that allows only the drill's own database,
  broker, storage and telemetry endpoints. A forgotten integration then fails to connect instead of succeeding.
- [ ] **A separate identity and secret store.** The drill's services authenticate with identities that have no rights
  in production, and read secrets from a store of their own. A production credential copied into the drill is a path
  around every other layer.
- [ ] **Its own broker namespace**, never production's, with production's namespace listed under
  `ProtectedNamespaces` so a mistaken connection string is refused at the connection.
- [ ] **Login redirect URIs are not registered for the drill's hostnames** in the production identity provider, so a
  drill front end cannot complete a production sign-in.
- [ ] **Outbound email, SMS and partner APIs** point at nothing, or at sandboxes, in the drill's settings, in addition
  to being suppressed.
- [ ] **Post-restore secret rotation** for anything the restored data contains that works outside the drill (API keys
  stored in tables, webhook secrets).

**Why more than one layer.** Every layer above has failed someone in practice: a network policy with a wildcard, a
secret copied for convenience, a settings file cloned from production. The operating mode catches what the network
lets through, the network catches what the code forgot, and the separate identity makes a leaked call fail. A drill is
safe when two layers have to fail at once for anything to leave.

## References {#references}

- AWS Well-Architected Framework, Reliability pillar,
  [REL13: Plan for disaster recovery](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html),
  including regular testing of the recovery implementation.
- Azure Well-Architected Framework,
  [Design for disaster recovery](https://learn.microsoft.com/azure/well-architected/reliability/disaster-recovery),
  and Azure Site Recovery's
  [test failover (DR drill)](https://learn.microsoft.com/azure/site-recovery/azure-to-azure-tutorial-dr-drill), which
  runs the drill in an isolated network so it cannot affect production.
- Kripa Krishnan, [Weathering the Unexpected](https://queue.acm.org/detail.cfm?id=2371516) (ACM Queue, 2012):
  Google's Disaster Recovery Testing (DiRT) program.
- Pete Hodgson, [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html): ops toggles as a category
  separate from release and experiment toggles.

## Related {#related}

- [Production data in a lower environment](prod-data-in-lower-env)
- [Failover and promotion](failover-promotion)
- [The environment fence](../environment-fence)

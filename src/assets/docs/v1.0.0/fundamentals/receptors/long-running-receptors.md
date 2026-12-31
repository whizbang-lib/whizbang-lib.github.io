---
title: Long-Running Receptors
pageType: concept
version: 1.0.0
category: Core Concepts
order: 4
description: >-
  A receptor that does long work inline declares the longest it may run with [LongRunning]. Its message's inbox row
  stays leased for that long, its token is canceled at the maximum and the attempt is retried. Covers what the
  declaration governs, what it does not, and which of the framework's own receptors are declared.
tags: >-
  receptors, long-running, LongRunning, MaxDuration, lease, lease renewal, inbox, cancellation, retry, WHIZ904,
  built-in receptors
codeReferences:
  - src/Whizbang.Core/Messaging/LongRunningAttribute.cs
  - src/Whizbang.Core/Messaging/LongRunningExecution.cs
  - src/Whizbang.Core/Messaging/LongRunningDeclaration.cs
  - src/Whizbang.Core/Messaging/BuiltInReceptorOptions.cs
  - src/Whizbang.Core/Messaging/InlineRunAllowance.cs
  - src/Whizbang.Core/Messaging/IReceptorRegistry.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/LeaseHandle.cs
  - src/Whizbang.Generators/ReceptorDiscoveryGenerator.cs
  - src/Whizbang.Data.Postgres/RebuildCommandReceptorRegistrar.cs
  - src/Whizbang.Sagas/SagaOptions.cs
  - src/Whizbang.Sagas/Services/SagaWatchdogTickRouterRegistrar.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LongRunningDeclarationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerLongRunningTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorRegistryLongRunningRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/BuiltInReceptorOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/LeaseHandleRunAllowanceTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerLongHandlerLeaseTests.cs
  - tests/Whizbang.Generators.Tests/ReceptorDiscoveryGeneratorLongRunningTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BuiltInLongRunningReceptorTests.cs
  - tests/Whizbang.Sagas.Component.Tests/Services/SagaWatchdogTickRoutingTests.cs
  - tests/Whizbang.Sagas.Tests/SagaReclaimTests.cs
---

# Long-Running Receptors

A received message's inbox row stays leased to the instance that is handling it while its inline receptors run. The
lease is renewed a limited number of times (`LeaseHandleOptions.MaxRenewalsPerWork`, 6 by default, which is about 20
minutes with the default 5-minute lease). Past that cap the handler's cancellation token is canceled, the attempt
fails, and the message is retried. The cap exists so that a handler that never returns is found and stopped.

A receptor that legitimately needs longer says so with `[LongRunning]`, and states the longest it may run.

## Declaring a maximum {#declaring-a-maximum}

```csharp{title="Declare how long a receptor may run" description="The receptor's inbox row keeps its lease for up to two hours, and the handler's token is canceled when that is reached." framework="NET10" category="Receptors" difficulty="INTERMEDIATE" tags=["Receptors", "LongRunning", "Lease", "Cancellation"] tests=["ReceptorDiscoveryGeneratorLongRunningTests.Generator_WithLongRunning_CarriesTheDeclaration_OnEveryReceptorShapeAsync", "InboxDispatchWorkerLongHandlerLeaseTests.ADeclaredHandlerHeldOpenPastTheDefaultCap_KeepsItsRowLeasedToThisInstance_AndCompletesItOnceAsync"]}
using Whizbang.Core;
using Whizbang.Core.Messaging;

[LongRunning(LongRunningExecution.Inline, MaxDuration = "02:00:00")]
public sealed class RebuildCatalogReceptor : IReceptor<RebuildCatalog> {
  public async ValueTask HandleAsync(RebuildCatalog message, CancellationToken cancellationToken = default) {
    // Long work. Honor cancellationToken: it is canceled two hours after the stage started.
  }
}
```

The declaration has two parts, and both are required:

| Part | What it says |
|---|---|
| `LongRunningExecution.Inline` | How the receptor is run: where it is registered, in its message's turn on its stream. The mode is always written out so that a declaration keeps its meaning when another mode is added. `Inline` is the only mode today |
| `MaxDuration` | The longest the receptor may run inline while its message's row stays leased, as `TimeSpan` text (`"hh:mm:ss"`, or `"d.hh:mm:ss"` for more than a day) |

The attribute goes on the receptor class, once, and is not inherited.

**There is no unbounded option.** A maximum of zero, a negative one, text that is not a `TimeSpan`, and a declaration
with no `MaxDuration` at all are refused when the project is built, by [WHIZ904](../../operations/diagnostics/whiz904).
A receptor registered at runtime is refused the same way when the declaration is created:
`LongRunningDeclaration` throws `ArgumentOutOfRangeException` for a maximum that is not positive, and for a mode this
version does not know. A handler that never returns is therefore always stopped and retried, however long its maximum.

{verified: ReceptorDiscoveryGeneratorLongRunningTests.Generator_AnInvalidDeclaration_IsReportedAtTheAttribute_WithItsProblemAsync, LongRunningDeclarationTests.AMaximumThatIsNotPositive_IsRefusedAsync, LongRunningDeclarationTests.AnExecutionModeThatDoesNotExist_IsRefusedAsync}

## What the declaration does {#what-the-declaration-does}

When an inbox stage is about to run its receptors, the largest maximum declared among them is given to the dispatch
that holds the row's lease, once, before the first receptor starts. From that moment:

- The row's lease is renewed for up to the stated maximum, in place of the default renewal cap. The renewal cadence
  does not change: the lease is still renewed once half of it is spent.
- The handler's cancellation token is canceled when the maximum is reached, however far the next renewal would have
  moved the deadline.
- At the maximum the attempt fails exactly as it does at the default cap: the row is released, offered again after its
  backoff, and dead-lettered once it is past `InboxDispatchWorkerOptions.MaxInboxAttempts`. The retry runs the receptor
  again from the start, so the work must be safe to run again, as any receptor's must.

| Case | Result |
|---|---|
| Several declared receptors handle one message | The largest maximum governs |
| A declared maximum is shorter than the default cap | It is honored: the deadline is brought in, and the token is canceled at the stated maximum |
| No receptor of the message is declared | Nothing changes. The default cap applies, and the dispatch pays one null check per stage and no lookup |
| The host has no lease registry | Nothing keeps a dispatch's deadline moving, so there is nothing for the declaration to extend |

{verified: InboxDispatchWorkerLongHandlerLeaseTests.AtItsStatedMaximum_ADeclaredHandlersTokenIsCanceled_AndTheAttemptFailsAsync, InboxDispatchWorkerLongHandlerLeaseTests.WithSeveralDeclarationsInOneDispatch_TheLargestMaximumGovernsAsync, InboxDispatchWorkerLongHandlerLeaseTests.WithoutALeaseRegistry_ADeclarationChangesNothingAsync, InboxDispatchWorkerLongHandlerLeaseTests.TheRenewalsAStatedMaximumNeeds_AreOnePerHalfLease_RoundedUpAsync, LeaseHandleRunAllowanceTests.TheToken_IsCanceledAtTheStatedMaximum_HoweverFarARenewalWouldReachAsync, LeaseHandleRunAllowanceTests.AStatedMaximumBeforeTheCurrentDeadline_BringsTheDeadlineInAsync, InboxDispatchWorkerLongHandlerLeaseTests.AStatedMaximumShorterThanTheDefaultCap_IsHonored_TheHandlerIsCanceledAtItAsync, LeaseHandleRunAllowanceTests.TheLargestAllowanceStands_WhenASmallerOneFollowsAsync, ReceptorInvokerLongRunningTests.AStageWithADeclaredReceptor_AllowsItsMaximum_BeforeAnyReceptorRunsAsync, ReceptorInvokerLongRunningTests.AStageWithNoDeclaredReceptor_AllowsNothingAsync}

## What it governs, and what it does not {#what-it-governs}

The declaration governs the **inbox path only**: a message received from another service, handled by the inbox's
inline stages. Those are `PreInboxInline`, `PostInboxInline` (where a receptor with no `[FireAt]` also runs for a
received message), and the step a composite message runs before it is split.

| Path | Does the declaration apply? |
|---|---|
| A message received through the inbox | Yes |
| A message dispatched in the same service (`LocalImmediateInline`) | No. A local dispatch holds no lease, so there is nothing to extend. The caller's own token and timeout apply |
| A scheduled occurrence delivered on the instance that fired it | No. It is delivered by the outbox drain, which has no per-row maximum and does not renew the row's lease while the receptor runs, so the lease can lapse while the receptor is still running ([#3437](https://github.com/whizbang-lib/whizbang/issues/3437)) |
| A detached stage | No. A detached stage holds no row |

The second limit matters for scheduled work: a schedule whose receptor is declared long-running gets the declared
maximum when its occurrence arrives over the inbox, and does not get it when the occurrence is delivered by the outbox
drain of the service that fired it. See
[how an occurrence reaches its receptor](../temporal/temporal-engine#how-an-occurrence-reaches-its-receptor).

{verified: ReceptorInvokerLongRunningTests.AnInvocationThatCarriesNoAllowance_RunsADeclaredReceptorAsAnyOtherAsync}

## Registering at runtime {#registering-at-runtime}

A receptor registered through `IReceptorRegistry` states the same fact with a `LongRunningDeclaration`:

```csharp{title="Register a long-running receptor at runtime" description="A runtime registration states the receptor's maximum with LongRunningDeclaration.Inline." framework="NET10" category="Receptors" difficulty="ADVANCED" tags=["Receptors", "LongRunning", "IReceptorRegistry", "Runtime Registration"] tests=["ReceptorRegistryLongRunningRegistrationTests.AVoidReceptorRegisteredWithADeclaration_CarriesItAsync", "ReceptorRegistryLongRunningRegistrationTests.AResponseReceptorRegisteredWithADeclaration_CarriesItAsync"]}
registry.Register<RebuildCatalog>(
  receptor,
  LifecycleStage.PostInboxInline,
  LongRunningDeclaration.Inline(TimeSpan.FromHours(2)));
```

The source-generated registry and the registry that spans several assemblies carry the declaration on the receptor's
entry (`ReceptorInfo.LongRunning`).

**A custom receptor registry written before this feature ignores the declaration.** The declaring overloads of
`Register` are default interface methods that register the receptor without it, so such a registry still compiles and
still runs the receptor, under the default renewal cap. Implement both overloads, and return the declaration on the
entries `GetReceptorsFor` hands out, to honor it.

{verified: ReceptorRegistryLongRunningRegistrationTests.ARegistryWrittenBeforeTheDeclaration_RegistersTheReceptorWithoutItAsync, ReceptorRegistryLongRunningRegistrationTests.TheRegistryOverSeveralAssemblies_HandsTheDeclarationToItsRuntimeHomeAsync, ReceptorRegistryLongRunningRegistrationTests.AReceptorRegisteredWithoutADeclaration_CarriesNoneAsync}

## The framework's own receptors {#the-frameworks-own-receptors}

The framework's receptors that do long work inline are registered with a declaration, at every stage they are
registered at. Each has a default maximum, and a host changes it through the options property named below. A value is
read once, when the receptor is registered at startup.

| Built-in receptor | Options property | Default maximum | Why it is long |
|---|---|---|---|
| Offloaded-body key re-wrap (`RewrapOffloadedBodyKeysCommand`) | `BuiltInReceptorOptions.OffloadedBodyKeyRewrapMaxDuration` | 24 hours | The run walks every body the store holds. A run that is stopped starts again from the first body and skips those already on the current key |
| Scheduled stream-integrity check (`ScheduledIntegritySweep`) | `BuiltInReceptorOptions.ScheduledIntegritySweepMaxDuration` | 4 hours | The full-history comparison walks the service's stored streams |
| Scheduled prefix truncate (`ScheduledPrefixTruncate`) | `BuiltInReceptorOptions.ScheduledPrefixTruncateMaxDuration` | 1 hour | A truncate that archives uploads the stream's whole prefix, and the destruction hooks run with it |
| Perspective rebuild command (`RebuildPerspectiveCommand`) | `BuiltInReceptorOptions.PerspectiveRebuildMaxDuration` | 24 hours | On a host with no background rebuild queue and no multi-stream store, the rebuild runs where the command is handled and replays the whole store. A run that is stopped starts again from the beginning. A rebuild that is queued, or routed to the streams' owners, returns at once and never comes near the maximum |
| Saga reclaim router (`SagaReclaimRouter`, for `SagaReclaimDueEvent`) | `SagaOptions.ClosedRunReclaimMaxDuration` | 4 hours | One delivery of a closed run's reclaim trigger removes every item stream of the run, `SagaOptions.ReclaimBatchSize` streams per call. Each batch commits on its own, so a retry finds the batches already removed and goes on from there. See [reclaiming progress](../sagas/closing-the-books#reclaiming-progress) |

Every value must be positive, because a built-in receptor's maximum cannot be turned off either. Where the refusal
happens depends on the options class:

| Options class | A value of zero or less |
|---|---|
| `BuiltInReceptorOptions` | Stops the host at startup, when the receptor is registered, with an `InvalidOperationException` that names the setting |
| `SagaOptions` | The property's setter throws `ArgumentOutOfRangeException`, naming the setting, so a configured value is refused when the saga options are first read. A refused value changes nothing |

The saga reclaim router is the receptor for sagas whose service is written by hand and registered as a watchdog
participant, and it is registered at `PreInboxInline`. The receptor generated for a `[Saga]` type receives its own
reclaim triggers and is **not** declared: a generated saga's reclaim is one call, which fits the default cap. The
saga package's other routers (watchdog tick, abandon deadline, cancel) do bounded work and are not declared either.

The built-in receptors whose work is bounded are registered **without** a declaration and keep the default cap:

| Built-in receptor | Why it needs no declaration |
|---|---|
| Archive replica backfill (`ArchiveReplicaBackfillCommand`) | It runs one budgeted repair |
| Scheduled subject erasure (`ScheduledSubjectErasure`) | It is one statement and one lookup |
| Audit rebuild request (`RequestAuditRebuildCommand`) | It pages a capped selection |
| Redelivery request and backfill window answer | They are deferred at every stage to the maintainer's integrity delivery drain, so the receptor itself does no long work inline |

A test holds both lists, so a built-in receptor does not move from one to the other without a decision.

{verified: BuiltInLongRunningReceptorTests.TheOffloadedBodyKeyRewrap_IsDeclaredInline_ForADayByDefaultAsync, BuiltInLongRunningReceptorTests.TheScheduledPrefixTruncate_IsDeclaredInline_ForAnHourByDefaultAsync, BuiltInLongRunningReceptorTests.TheScheduledIntegritySweep_IsDeclaredInline_ForFourHoursByDefaultAsync, BuiltInLongRunningReceptorTests.ThePerspectiveRebuildCommand_IsDeclaredInline_ForADayByDefaultAsync, SagaWatchdogTickRoutingTests.Registrar_DeclaresTheReclaimRouterLongRunning_AndNoOtherAsync, SagaReclaimTests.Options_ClosedRunReclaimMaxDuration_DefaultsToFourHours_AndMustBePositiveAsync, SagaReclaimTests.Configuration_ClosedRunReclaimMaxDurationOfZero_IsRefusedNamingItsKeyAsync, SagaReclaimTests.Reclaim_GeneratedSaga_IsOneCallCarryingTheSagaStreamAsync, BuiltInLongRunningReceptorTests.AHostsConfiguredMaximum_IsTheOneEachBuiltInDeclaresAsync, BuiltInLongRunningReceptorTests.AConfiguredMaximumOfZero_StopsTheHostAtStartup_NamingItsKeyAsync, BuiltInLongRunningReceptorTests.ABuiltInWhoseWorkIsBounded_IsRegisteredWithoutADeclarationAsync}

The same limit applies to these as to any receptor: the declared maximum governs a command that arrives over the
inbox. The scheduled integrity check and the scheduled prefix truncate are usually delivered as schedule occurrences
by the outbox drain of the service that fired them, which the declaration does not cover
([what it governs](#what-it-governs)).

## Design choices {#design-choices}

| Choice | Why |
|---|---|
| The maximum is required and positive | The renewal cap is what finds a handler that never returns. A way to declare "no maximum" would remove that for exactly the receptors most likely to hang |
| The mode is always written out | A declaration written today must not change meaning when a second mode exists |
| The maximum is declared on the receptor, not set per message | How long the work may take is a property of the code that does it |
| The largest maximum governs a message | The row's lease is one lease, shared by every receptor of the stage |
| Nothing is added for an undeclared message | The declaration is read from the registry entries the invocation already holds |

## Related

- [WHIZ904: a receptor's long-running declaration is invalid](../../operations/diagnostics/whiz904)
- [Lifecycle receptors](lifecycle-receptors)
- [Inbox dispatch: held rows](../work-coordinator/inbox-dispatch#held-rows)
- [Inbox pattern: when a receptor throws](../../messaging/inbox-pattern#when-a-receptor-throws)
- [Temporal engine](../temporal/temporal-engine)

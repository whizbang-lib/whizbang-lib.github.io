---
title: Perspectives with Actions
pageType: concept
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: Core Concepts
order: 5
description: >-
  Framework-owned soft delete, undelete, new lives and purge for perspectives, chosen from pure Apply methods
  through IPerspectiveWithActionsFor, ApplyResult and ModelAction
tags: >-
  perspectives, delete, purge, soft-delete, undelete, ApplyResult, ModelAction,
  row-removal, resurrect, purge-marker, lives, deleted-records
codeReferences:
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveWithActionsFor.cs
  - src/Whizbang.Core/Perspectives/ApplyResult.cs
  - src/Whizbang.Core/Perspectives/ModelAction.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveStore.cs
  - src/Whizbang.Core/Perspectives/IPerspectivePurgeMarkerStore.cs
  - src/Whizbang.Data.Postgres/PostgresPerspectivePurgeMarkerStore.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowWriteGuard.cs
  - src/Whizbang.Core/Perspectives/ApplyContext.cs
  - src/Whizbang.Generators/PerspectiveCurrentModelAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveContractAnalyzer.cs
  - src/Whizbang.Data.Postgres/Migrations/264_DrainSaysWhichEventIsFirstInItsStream.sql
  - src/Whizbang.Core/Workers/PurgeMarkerBackfillStep.cs
  - src/Whizbang.Data.Postgres/Migrations/533_RowsPurgedBeforeMarkersGetTheirMarker.sql
  - src/Whizbang.Core/Perspectives/PerspectiveLives.cs
  - src/Whizbang.Core/Perspectives/PerspectiveLifeLedger.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Lenses/PerspectiveRow.cs
  - src/Whizbang.Transports.HotChocolate/Types/PerspectiveRowStorageKeyTypeInterceptor.cs
  - src/Whizbang.Core/Lenses/IScopedLensAccess.cs
  - src/Whizbang.Core/Perspectives/PerspectiveSoftDeleteOptions.cs
  - src/Whizbang.Core/Attributes/SoftDeleteMarkerAttribute.cs
  - src/Whizbang.Core/Observability/PerspectiveMetrics.cs
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveLifeSql.cs
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveDeletedLivesArchive.cs
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveLifeKeyMigration.cs
  - src/Whizbang.Data.Postgres/Migrations/1350_APerspectiveRecordHasLives.sql
  - src/Whizbang.Data.Postgres/Migrations/1351_ADeletedRecordIsArchivedApartFromItsStream.sql
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IPerspectiveWithActionsForTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ApplyResultTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ModelActionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PurgeStaysPurgedTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectivePurgeMarkerStoreTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/DeclinedStreamLeavesNoRowTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowWriteGuardTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowStorageKeyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRowStorageKeyMappingTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/PerspectiveRowStorageKeySchemaTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerTemplateInvariantTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ApplyContextTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/FirstEventInStreamTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FirstEventInStreamReadTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveCurrentModelAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveWithActionsArityTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveApplyReturnShapeTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveDuplicateApplyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PurgeMarkerBackfillStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PurgeMarkerBackfillSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PurgeMarkerBackfillSqlTests.Pages.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/SoftDeleteRunnerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveLivesTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/SoftDeleteRetentionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Lenses/SoftDeleteLensDefaultsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SoftDeleteLensTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SoftDeleteStoreSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchivedLivesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchivedLivesStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/SoftDeleteConvergenceTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperSoftDeleteStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperArchivedLivesTests.cs
lastMaintainedCommit: 'df5b9701c'
---

# Perspectives with Actions

**IPerspectiveWithActionsFor** extends the standard perspective pattern with support for **soft delete**, **undelete**, **new lives** and **hard delete (purge)**. While `IPerspectiveFor` always returns an updated model, `IPerspectiveWithActionsFor` returns an `ApplyResult<TModel>` that can express deletion semantics alongside normal updates.

## Overview

Standard perspectives (`IPerspectiveFor`) assume every event produces a model update. But real-world systems need to remove read models too:

- **Soft delete**: Move the stream's record aside as a deleted record, kept for audit reads, and stop applying events
  to it until it is undeleted ([soft delete](#soft-delete), owned by Whizbang)
- **Hard delete (purge)**: Remove the row from the database entirely when data retention is not required

`IPerspectiveWithActionsFor` solves this by changing the `Apply` return type from `TModel` to `ApplyResult<TModel>`, giving the perspective control over the model's lifecycle.

**When to use**:
- Use `IPerspectiveFor` when events only create or update models
- Use `IPerspectiveWithActionsFor` when events may delete or purge models

---

## IPerspectiveWithActionsFor Interface

```csharp{title="IPerspectiveWithActionsFor Interface" description="Perspective interface that returns ApplyResult for delete/purge support" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IPerspectiveWithActionsFor", "Interface"] tests=["IPerspectiveWithActionsForTests.Interface_EnforcesApplyResultReturnTypeAsync"]}
namespace Whizbang.Core.Perspectives;

public interface IPerspectiveWithActionsFor<TModel, TEvent> : IPerspectiveWithActionsFor<TModel>
    where TModel : class
    where TEvent : IEvent {

    ApplyResult<TModel> Apply(TModel currentData, TEvent eventData);
}
```

**Type Parameters**:
- `TModel`: The read model type (must be a reference type)
- `TEvent`: The event type this perspective handles

**Key Difference from IPerspectiveFor**: The return type is `ApplyResult<TModel>` instead of `TModel`, enabling the perspective to signal deletion operations.

### Up to 50 events per implementation {#arity}

:::updated
`IPerspectiveWithActionsFor` takes up to **50** events per implementation, the same as `IPerspectiveFor` (it stopped at
10), so moving an event that may delete or purge into it never meets a smaller cap.
:::

`IPerspectiveWithActionsFor<TModel, TEvent1, ..., TEvent50>` declares one `ApplyResult<TModel> Apply` per event, and a
perspective may implement it any number of times, beside any number of `IPerspectiveFor` implementations. See
[the interfaces are the contract](perspectives.md#strongly-typed-contract).

{verified: PerspectiveWithActionsArityTests.BothFamilies_TakeUpToFiftyEvents_AndNoMoreAsync}

---

## ApplyResult Struct

`ApplyResult<TModel>` is a readonly struct that pairs an optional model with a `ModelAction`. It provides seven static factory methods and three implicit conversions for ergonomic usage.

```csharp{title="ApplyResult Factory Methods" description="Static factory methods for creating ApplyResult instances" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ApplyResult", "Factory"] tests=["ApplyResultTests.ApplyResult_None_ReturnsNullModelWithNoneActionAsync", "ApplyResultTests.ApplyResult_Delete_ReturnsNullModelWithDeleteActionAsync", "ApplyResultTests.ApplyResult_Purge_ReturnsNullModelWithPurgeActionAsync", "ApplyResultTests.ApplyResult_Update_ReturnsModelWithNoneActionAsync", "ApplyResultTests.ApplyResult_Resurrect_ReturnsModelWithResurrectActionAsync", "ApplyResultTests.ApplyResult_Undelete_ReturnsNullModelWithUndeleteActionAsync", "ApplyResultTests.ApplyResult_UndeleteWithModel_ReturnsModelWithUndeleteActionAsync"]}
namespace Whizbang.Core.Perspectives;

public readonly struct ApplyResult<TModel> where TModel : class {
    public TModel? Model { get; }
    public ModelAction Action { get; }

    // Factory methods
    public static ApplyResult<TModel> None();           // No change (skip update)
    public static ApplyResult<TModel> Delete();         // Soft delete (the record becomes a deleted record)
    public static ApplyResult<TModel> Purge();          // Hard delete (remove every record of the stream)
    public static ApplyResult<TModel> Update(TModel model);  // Update model
    public static ApplyResult<TModel> Resurrect(TModel model);  // Recreate a purged row, or start a new life
    public static ApplyResult<TModel> Undelete();       // Make the most recent deleted record live again
    public static ApplyResult<TModel> Undelete(TModel model);  // ...holding this model

    // Implicit conversions
    public static implicit operator ApplyResult<TModel>(TModel model);              // Model -> Update
    public static implicit operator ApplyResult<TModel>(ModelAction action);        // Action -> ApplyResult
    public static implicit operator ApplyResult<TModel>((TModel?, ModelAction) tuple); // Tuple -> ApplyResult
}
```

### Return Type Semantics

| Factory Method | Model | Action | Runner Behavior |
|---|---|---|---|
| `Update(model)` | The updated model | `None` | Upserts the model |
| `None()` | `null` | `None` | Skips update |
| `Delete()` | `null` | `Delete` | [Soft delete](#soft-delete): the live record becomes a deleted record holding the current model; later events are skipped. On a stream with no row it is a no-op |
| `(model, ModelAction.Delete)` | The final model | `Delete` | The same, with the deleted record holding this model |
| `Undelete()` | `null` | `Undelete` | The most recent deleted record becomes live again and folding continues from it; on a live stream, a reported conflict that changes nothing |
| `Undelete(model)` | The model to restore | `Undelete` | The same, the restored record holding this model |
| `Purge()` | `null` | `Purge` | Hard delete: removes every record of the stream; later events on the stream are skipped |
| `Resurrect(model)` | The new model | `Resurrect` | Recreates a purged row and forgets the purge; on a deleted stream, starts a new life beside the deleted records; an ordinary update on a live stream |

### Implicit Conversions

The implicit conversions let you write concise Apply methods without explicitly constructing `ApplyResult`:

```csharp{title="ApplyResult Implicit Conversions" description="Three implicit conversions for ergonomic ApplyResult usage" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ApplyResult", "ImplicitConversion"] tests=["IPerspectiveWithActionsForTests.Apply_ReturningModel_HasImplicitConversionToApplyResultAsync", "IPerspectiveWithActionsForTests.Apply_ModelActionImplicitConversion_WorksAsync", "ApplyResultTests.ApplyResult_ImplicitConversion_FromModel_WorksAsync", "ApplyResultTests.ApplyResult_ImplicitConversion_FromModelAction_WorksAsync"]}
using Whizbang.Core.Perspectives;

public class OrderPerspective : IPerspectiveWithActionsFor<OrderView, OrderUpdated>,
    IPerspectiveWithActionsFor<OrderView, OrderCancelled> {

    // Implicit conversion from TModel -> ApplyResult with None action
    public ApplyResult<OrderView> Apply(OrderView current, OrderUpdated @event) {
        return current with { UpdatedAt = @event.UpdatedAt };
    }

    // Implicit conversion from ModelAction -> ApplyResult with null model
    public ApplyResult<OrderView> Apply(OrderView current, OrderCancelled @event) {
        return ModelAction.Delete;
    }
}
```

---

## ModelAction Enum

`ModelAction` specifies the lifecycle action for a perspective model after an Apply method executes.

```csharp{title="ModelAction Enum" description="Enum controlling perspective model lifecycle: None, Delete (soft), Purge (hard)" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "ModelAction", "Enum"] tests=["ModelActionTests.ModelAction_None_HasValueZeroAsync", "ModelActionTests.ModelAction_Delete_HasValueOneAsync", "ModelActionTests.ModelAction_Purge_HasValueTwoAsync", "ModelActionTests.ModelAction_Resurrect_HasValueThreeAsync", "ModelActionTests.ModelAction_HasFiveValuesAsync"]}
namespace Whizbang.Core.Perspectives;

public enum ModelAction {
    None = 0,      // Keep the model as-is or use the returned model
    Delete = 1,    // Soft delete: the live record becomes a deleted record, keyed by this event
    Purge = 2,     // Hard delete: remove every record of the stream; it stays removed
    Resurrect = 3, // Recreate a purged row, or start a new life on a deleted stream
    Undelete = 4   // Make the most recent deleted record live again
}
```

### Delete vs Purge

| | Delete (Soft) | Purge (Hard) |
|---|---|---|
| **Row in database** | Kept as a deleted record, keyed by the deleting event's id and dated at its time | Removed entirely, every record of the stream |
| **Reads** | Not returned by default; [`IncludeDeleted()`, `OnlyDeleted()` or `GetByIdAsync(id, deletedId)`](#reading-deleted-records) read it | Gone forever |
| **Model requirement** | None: Whizbang keeps the deleted state, not the model | None |
| **Later events** | Skipped, logged and counted, until an Apply returns `Undelete` or `Resurrect` | Skipped until an Apply returns `Resurrect` |
| **Use case** | Orders, users, anything needing history | Temporary data, GDPR right-to-erasure |
| **Reversible** | Yes: an event whose Apply returns `Undelete` | Only by an event whose Apply returns `Resurrect` (see [Purge stays purged](#purge-stays-purged)) |

---

## Mixing IPerspectiveFor and IPerspectiveWithActionsFor

A single perspective class can implement **both** `IPerspectiveFor` and `IPerspectiveWithActionsFor` for different event types. This is the recommended pattern: use `IPerspectiveFor` for events that only update, and `IPerspectiveWithActionsFor` for events that may delete.

```csharp{title="Mixed Perspective" description="Perspective mixing IPerspectiveFor (updates) with IPerspectiveWithActionsFor (deletes)" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Mixed", "IPerspectiveFor", "IPerspectiveWithActionsFor"] tests=["IPerspectiveWithActionsForTests.MixedPerspective_BothInterfaceTypes_WorkTogetherAsync", "IPerspectiveWithActionsForTests.MixedPerspective_IPerspectiveFor_ReturnsTModelAsync", "IPerspectiveWithActionsForTests.MixedPerspective_IPerspectiveWithActionsFor_ReturnsApplyResultAsync"]}
using Whizbang.Core;
using Whizbang.Core.Perspectives;

// Events
public record OrderCreatedEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
    public string CustomerName { get; init; } = string.Empty;
    public decimal Total { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record OrderUpdatedEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
    public decimal? Total { get; init; }
    public DateTime UpdatedAt { get; init; }
}

public record OrderCancelledEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
    public DateTimeOffset CancelledAt { get; init; }
}

public record OrderPurgedEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
}

// Read model
public record OrderView {
    [StreamId]
    public Guid OrderId { get; init; }
    public string CustomerName { get; init; } = string.Empty;
    public decimal Total { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }
    public DateTimeOffset? DeletedAt { get; init; }
}

// Perspective: IPerspectiveFor for updates, IPerspectiveWithActionsFor for deletes
public class OrderPerspective :
    IPerspectiveFor<OrderView, OrderCreatedEvent>,               // Update only
    IPerspectiveFor<OrderView, OrderUpdatedEvent>,               // Update only
    IPerspectiveWithActionsFor<OrderView, OrderCancelledEvent>,  // May soft-delete
    IPerspectiveWithActionsFor<OrderView, OrderPurgedEvent> {    // May hard-delete

    // IPerspectiveFor: returns TModel directly
    public OrderView Apply(OrderView currentData, OrderCreatedEvent @event) {
        return new OrderView {
            OrderId = @event.OrderId,
            CustomerName = @event.CustomerName,
            Total = @event.Total,
            CreatedAt = @event.CreatedAt
        };
    }

    public OrderView Apply(OrderView currentData, OrderUpdatedEvent @event) {
        return currentData with {
            Total = @event.Total ?? currentData.Total,
            UpdatedAt = @event.UpdatedAt
        };
    }

    // IPerspectiveWithActionsFor: returns ApplyResult<TModel>
    public ApplyResult<OrderView> Apply(OrderView currentData, OrderCancelledEvent @event) {
        // Soft delete - mark as deleted, preserve the row
        return ApplyResult<OrderView>.Delete();
    }

    public ApplyResult<OrderView> Apply(OrderView currentData, OrderPurgedEvent @event) {
        // Hard delete - remove the row entirely
        return ApplyResult<OrderView>.Purge();
    }
}
```

**Pattern**: Use `IPerspectiveFor` for create/update events where the model always survives. Switch to `IPerspectiveWithActionsFor` only for events that might remove the model.

### Purging from a perspective that also returns models {#purge-beside-models}

A perspective whose events mostly return the model, and one or two of which must purge or delete the row, implements
**both** families: `IPerspectiveFor` for the events that return the model, and `IPerspectiveWithActionsFor` for the ones
that may purge or delete. Each event's `Apply` returns what the interface listing it declares. The purge itself stays one
line, because `ApplyResult<TModel>` converts implicitly from `ModelAction` (and from the model, and from the
`(TModel?, ModelAction)` tuple):

```csharp{title="Purge beside model-returning events" description="OrderPlaced returns the model through IPerspectiveFor; OrderStatusChanged returns ApplyResult through IPerspectiveWithActionsFor, and ModelAction.Purge converts implicitly" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Purge", "ApplyResult", "ModelAction"] tests=["PerspectiveRunnerInterfaceDispatchTests.EachEvent_IsAppliedThroughTheInterfaceThatListsItAsync", "IPerspectiveWithActionsForTests.Apply_ModelActionImplicitConversion_WorksAsync"]}
public class OrderProjection :
    IPerspectiveFor<Order, OrderPlaced>,
    IPerspectiveWithActionsFor<Order, OrderStatusChanged> {
  public Order Apply(Order current, OrderPlaced @event) => current with { Id = @event.OrderId };

  public ApplyResult<Order> Apply(Order current, OrderStatusChanged @event) => ModelAction.Purge;
}
```

Do **not** return a bare `ModelAction`, or the tuple, from an `Apply` for an event `IPerspectiveFor` lists. That method is
not the interface's `Apply`, so it compiles only beside an explicit `Order Apply` implementation, and the explicit one is
what the runner calls: the row is kept. The build reports both methods
([WHIZ115](../../operations/diagnostics/whiz115), [WHIZ114](../../operations/diagnostics/whiz114)).

{verified: PerspectiveApplyReturnShapeTests.ABareModelActionReturn_ForAnIPerspectiveForEvent_IsAnErrorNamingTheFixAsync, PerspectiveApplyReturnShapeTests.AShapeOnlyASuppressedWhiz115Allows_IsNeverWhatTheRunnerCallsAsync, PerspectiveDuplicateApplyTests.TheApplyBesideAnExplicitInterfaceApply_IsAnErrorAtTheOneThatNeverRunsAsync}

### Upgrading to the contract {#upgrading-to-the-contract}

:::updated
**Upgrading:** code that returns a shape no interface declares for its event (a bare `ModelAction`, the
`(TModel?, ModelAction)` tuple, or `ApplyResult<TModel>` for an event only `IPerspectiveFor` lists), or that keeps an
explicit `Apply` beside another `Apply` for the same event, now fails to build with [WHIZ115](../../operations/diagnostics/whiz115)
and [WHIZ114](../../operations/diagnostics/whiz114). An event listed only through a custom `IPerspectiveBase` marker fails
with [WHIZ117](../../operations/diagnostics/whiz117). To migrate:

1. List each such event under `IPerspectiveWithActionsFor<TModel, ...>` (beside the class's `IPerspectiveFor`
   implementations; one class may implement both, each any number of times).
2. Change its `Apply` to return `ApplyResult<TModel>`. The body usually does not change: `return ModelAction.Purge;`
   and `return (current, ModelAction.Delete);` convert implicitly.
3. Delete the explicit implementation that existed only so the class compiled.
:::

```csharp{title="Before: two Apply methods for one event, which no longer builds" description="A ModelAction Apply for an IPerspectiveFor event, compiled only beside an explicit Order Apply that the runner calls instead" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Upgrade", "WHIZ115", "WHIZ114"] tests=["PerspectiveApplyReturnShapeTests.ABareModelActionReturn_ForAnIPerspectiveForEvent_IsAnErrorNamingTheFixAsync", "PerspectiveDuplicateApplyTests.TheApplyBesideAnExplicitInterfaceApply_IsAnErrorAtTheOneThatNeverRunsAsync"]}
public class OrderProjection : IPerspectiveFor<Order, OrderPlaced, OrderStatusChanged> {
  public Order Apply(Order current, OrderPlaced @event) => current;

  // WHIZ115 and WHIZ114: never runs, because the runner calls the explicit implementation below
  public ModelAction Apply(Order current, OrderStatusChanged @event) => ModelAction.Purge;

  // The interface's implementation: the Apply the runner calls, and it keeps the row
  Order IPerspectiveFor<Order, OrderPlaced, OrderStatusChanged>.Apply(Order current, OrderStatusChanged @event) =>
    current;
}
```

```csharp{title="After: the event listed under IPerspectiveWithActionsFor" description="The purging event moves to IPerspectiveWithActionsFor, its Apply returns ApplyResult, and the explicit implementation is gone" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Upgrade", "ApplyResult"] tests=["PerspectiveRunnerInterfaceDispatchTests.EachEvent_IsAppliedThroughTheInterfaceThatListsItAsync"]}
public class OrderProjection :
    IPerspectiveFor<Order, OrderPlaced>,
    IPerspectiveWithActionsFor<Order, OrderStatusChanged> {
  public Order Apply(Order current, OrderPlaced @event) => current;

  public ApplyResult<Order> Apply(Order current, OrderStatusChanged @event) => ModelAction.Purge;
}
```

The runner and the typed appliers from
[`GetPerspectiveAssociations`](typed-associations.md#apply-through-the-interface) call `Apply` through the interface, so
the interface's implementation is the one that runs, and the build errors keep a second `Apply` for the same event from
looking like the handler.

---

## Conditional Actions

An Apply method can choose different actions based on event data. This is useful when the same event type might update or delete depending on context.

```csharp{title="Conditional Action" description="Apply method choosing between update and purge based on event data" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Conditional", "ApplyResult"] unverified="domain ArchivePerspective illustrating conditional purge-or-update branching, no dedicated test"}
using Whizbang.Core;
using Whizbang.Core.Perspectives;

public record OrderArchivedEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
    public bool ShouldPurge { get; init; }
    public DateTimeOffset ArchivedAt { get; init; }
}

public class ArchivePerspective : IPerspectiveWithActionsFor<OrderView, OrderArchivedEvent> {
    public ApplyResult<OrderView> Apply(OrderView currentData, OrderArchivedEvent @event) {
        if (@event.ShouldPurge) {
            // GDPR erasure request - remove entirely
            return ApplyResult<OrderView>.Purge();
        }

        // Normal archive - update the model with archive timestamp
        return ApplyResult<OrderView>.Update(currentData with {
            DeletedAt = @event.ArchivedAt
        });
    }
}
```

---

## How the Generated Runner Handles Actions

The source-generated `PerspectiveRunner` inspects the `ModelAction` returned by each Apply call and takes the appropriate action at the end of the unit of work.

```
Event Stream:  [Created] → [Updated] → [Cancelled]
                  ↓            ↓            ↓
Apply Result:  model₁       model₂       Delete()
                  ↓            ↓            ↓
Runner State:  track        track        live record becomes a deleted record
                                              ↓
Unit of Work:              Save the records + checkpoint ONCE
```

:::updated
Soft delete is Whizbang's ([#3063](https://github.com/whizbang-lib/whizbang/issues/3063)). `ModelAction.Delete` used to
keep the row as it was and leave marking it deleted to the model (a `DeletedAt` its `Apply` set, filtered by hand). It
now moves the record aside as a deleted record that default reads do not return, and skips the stream's later events
until one undeletes it. See [soft delete](#soft-delete), and
[upgrading a model that marked itself deleted](#upgrading-a-model-that-marked-itself-deleted).
:::

**Runner behavior per action**:

1. **`ModelAction.None`** (update): The runner keeps the returned model and continues applying events. At the end of the batch, it upserts the final model and saves the checkpoint atomically.

2. **`ModelAction.Delete`** (soft delete): The runner moves the stream's live record aside as a deleted record, keyed by the deleting event's id and dated at that event's business time, holding the model returned with the action or else the current one. Later events on the stream are skipped until an Apply returns `Undelete` or `Resurrect` ([soft delete](#soft-delete)). A `Delete()` that returns no model on a stream with no row is a no-op: there is nothing to delete, so no record is created (see [A declined stream gets no row](#declined-stream-no-row)).

3. **`ModelAction.Purge`** (hard delete): The runner marks the stream purged for this perspective and nulls the model. Every later event on the stream, in this batch or any later one, advances the checkpoint and is skipped unless its Apply returns `Resurrect`. At save time, the runner records the purge and then calls `IPerspectiveStore.PurgeAsync()` to remove the row entirely.

4. **`ModelAction.Resurrect`**: On a purged stream, the runner recreates the row with the returned model and forgets the purge; the events after it apply to the new row as usual. A `Resurrect` with no model on a purged stream is skipped like any other event there. On a soft-deleted stream it starts a [new life](#a-new-life-beside-the-deleted-records) beside the deleted records. On a live stream it is an ordinary update.

5. **`ModelAction.Undelete`**: On a soft-deleted stream, the most recent deleted record becomes live again and folding continues from it ([undelete](#undelete)). On a live stream it is a reported conflict that changes nothing.

**Important**: a purged row stays purged. See the next section.

---

## Soft delete {#soft-delete}

{verified: SoftDeleteRunnerTests.Delete_MovesTheLiveRecordAside_KeyedByTheDeletingEvent_AndDatedAtItsTimeAsync, SoftDeleteRunnerTests.LaterBatch_AfterDelete_IsSkipped_AndCountedAsync, SoftDeleteRunnerTests.Undelete_RestoresTheDeletedRecord_AndKeepsFoldingFromItAsync, SoftDeleteRunnerTests.Resurrect_AfterDelete_StartsANewLife_BesideTheDeletedRecordAsync, SoftDeleteRunnerTests.Purge_AfterSeveralLives_RemovesEveryLifeAsync, SoftDeleteRunnerTests.Rebuild_ReproducesTheRecordsLiveProducedAsync}

Soft delete belongs to Whizbang, not to the model ([#3063](https://github.com/whizbang-lib/whizbang/issues/3063)). An
`Apply` says *that* the record is deleted by returning `ModelAction.Delete`; Whizbang keeps the deleted state, keeps
the deleted record out of default reads, and keeps the stream's later events from changing it. The model needs no
`DeletedAt` or `IsDeleted` of its own.

### A perspective record has lives {#a-perspective-record-has-lives}

A stream's record in a perspective table has **lives**. The **live record** is the one reads return and events fold
into. A delete ends the life: the record stays in the table as a **deleted record**, and a later
[`Resurrect`](#a-new-life-beside-the-deleted-records) starts a new life beside it. Each record is told apart by two
columns:

| Column | Live record | Deleted record |
|---|---|---|
| `deleted_id` | `00000000-0000-0000-0000-000000000000` (the all-zero id) | The id of the event that deleted it |
| `deleted_at` | `NULL` | That event's business time |

A perspective table is keyed by `(id, deleted_id)`, so a stream has at most one live record and any number of deleted
ones. Two checks keep the columns in agreement: `wh_live_has_no_deleted_at` (a live record has no `deleted_at`) and
`wh_deleted_has_deleted_at` (a deleted record has one). The all-zero id can never be an event's id, since every event
id is a UUIDv7. Each record's metadata also carries `LifeId`, the id of the event that started its life (the stream's
first event, or a `Resurrect`); it is the same before a delete and after an undelete, and is empty on a record written
before life ids existed.
{verified: PerspectiveLivesTests.ToDeletedId_AndToKey_RoundTrip_AndTheSentinelIsNeverADeletedIdAsync, SoftDeleteStoreSqlTests.TheTable_IsKeyedByTheStreamAndItsLife_AndItsChecksKeepTheColumnsInAgreementAsync, SoftDeleteStoreSqlTests.TheUpsert_LandsOnTheLiveRecord_AndNeverTouchesADeletedOneAsync}

#### The key on the row is storage only {#storage-only-life-key}

{verified: PerspectiveRowStorageKeyTests.TheKey_IsHiddenFromIntelliSenseAsync, PerspectiveRowStorageKeyTests.TheKey_IsAlwaysIgnoredBySystemTextJsonAsync, PerspectiveRowStorageKeyTests.TheKey_IsNotMappedByConvention_SoAHandConfiguredContextGainsNoColumnAsync, PerspectiveRowStorageKeyTests.DeletedId_AndTheKey_AreOneValue_TheSentinelShownAsNoDeletedIdAsync, PerspectiveRowStorageKeyMappingTests.TheGeneratedConfiguration_MapsTheKeyProperty_AsTheDeletedIdKeyColumnAsync, PerspectiveRowStorageKeyMappingTests.AHandConfiguredContext_MapsNoKeyProperty_AndItsTableHasNoDeletedIdColumnAsync, PerspectiveRowStorageKeySchemaTests.TheSchema_NamesNoStorageKey_InAnyOutputFilterOrSortTypeAsync, PerspectiveRowStorageKeySchemaTests.AQueryResult_CarriesNoSentinel_ALiveRowShowsNoDeletedIdAsync}

On `PerspectiveRow<TModel>`, the `deleted_id` key is held by `StorageOnlyLifeKey`: the all-zero id on a live record, the
deleting event's id on a deleted one. **Application code must not read or set it.** Read `DeletedId`, `DeletedAt` and
`IsDeleted`, which behave exactly as before: `DeletedId` is `null` on a live record and the deleting event's id on a
deleted one.

The key is a public settable property only so EF Core can reach it through its accessor, which a native AOT build needs
([dotnet/efcore#40022](https://github.com/dotnet/efcore/issues/40022); see
[Native AOT: models and queries](../../operations/deployment/native-aot-models-and-queries#limitations)). Otherwise it
never surfaces:

- it is hidden from IntelliSense;
- System.Text.Json never writes or reads it, so a serialized row carries no sentinel, and a key in incoming JSON is
  ignored;
- it is not mapped by convention: only the generated EF Core configuration maps it, as the same `deleted_id` key
  column, so a hand-configured context's model is unchanged;
- no GraphQL object, filter or sort type offers a field for it.

It was a private field before, mapped to the same column, so there is no migration, and instances of the previous release
and this one read each other's rows.

```mermaid{caption="The lives of one stream's record: a delete moves the live record aside, an undelete brings the most recent deleted record back, a resurrect starts a new life beside the deleted ones, and a purge removes every life." tests=["SoftDeleteRunnerTests.Delete_MovesTheLiveRecordAside_KeyedByTheDeletingEvent_AndDatedAtItsTimeAsync", "SoftDeleteRunnerTests.Undelete_RestoresTheDeletedRecord_AndKeepsFoldingFromItAsync", "SoftDeleteRunnerTests.Resurrect_AfterDelete_StartsANewLife_BesideTheDeletedRecordAsync", "SoftDeleteRunnerTests.Undelete_OnALiveStream_IsAReportedConflict_AndChangesNothingAsync", "SoftDeleteRunnerTests.Purge_AfterSeveralLives_RemovesEveryLifeAsync"]}
stateDiagram-v2
    [*] --> Live: first event
    Live --> Live: event applied
    Live --> Live: Undelete (reported conflict, nothing changes)
    Live --> Deleted: Delete (record keyed by the deleting event)
    Deleted --> Deleted: event skipped, logged and counted
    Deleted --> Live: Undelete (most recent deleted record is live again)
    Deleted --> NewLife: Resurrect (new live record, deleted ones kept)
    NewLife --> Deleted: Delete
    Live --> Purged: Purge (every life removed)
    Deleted --> Purged: Purge
    Purged --> Live: Resurrect with a model
```

A perspective that deletes, undeletes and starts new lives returns the actions from its `Apply` methods, as any
action:

```csharp{title="A perspective whose events delete, undelete and start new lives" description="Delete keeps the current model as the deleted record, or a model of its own; Undelete brings the most recent deleted record back; Resurrect starts a new life." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "soft-delete", "undelete", "resurrect", "lives"] tests=["SoftDeleteRunnerTests.Delete_MovesTheLiveRecordAside_KeyedByTheDeletingEvent_AndDatedAtItsTimeAsync", "SoftDeleteRunnerTests.Delete_WithAModel_KeepsThatModelAsTheDeletedRecordsFinalStateAsync", "SoftDeleteRunnerTests.Undelete_RestoresTheDeletedRecord_AndKeepsFoldingFromItAsync", "SoftDeleteRunnerTests.Undelete_WithAModel_RestoresThatModelAsync", "SoftDeleteRunnerTests.Resurrect_AfterDelete_StartsANewLife_BesideTheDeletedRecordAsync", "SoftDeleteRunnerTests.Resurrect_WithNoModel_AfterDelete_StartsTheNewLifeFromAnEmptyModelAsync"]}
public sealed class LivesPerspective :
    IPerspectiveFor<LivesModel, LivesCreated>,
    IPerspectiveWithActionsFor<LivesModel, LivesDeleted>,
    IPerspectiveWithActionsFor<LivesModel, LivesDeletedAs>,
    IPerspectiveWithActionsFor<LivesModel, LivesRestored>,
    IPerspectiveWithActionsFor<LivesModel, LivesRestoredAs>,
    IPerspectiveWithActionsFor<LivesModel, LivesReopened>,
    IPerspectiveWithActionsFor<LivesModel, LivesReopenedBare> {
  public LivesModel Apply(LivesModel currentData, LivesCreated @event) =>
    new() { Id = @event.StreamId, Name = @event.Name, Changes = 1 };

  // The deleted record holds the current model.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesDeleted @event) => ModelAction.Delete;

  // The deleted record holds this model.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesDeletedAs @event) =>
    (new LivesModel { Id = @event.StreamId, Name = @event.Name, Changes = currentData.Changes + 1 }, ModelAction.Delete);

  // The most recent deleted record is live again, and folding continues from its state.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesRestored @event) => ApplyResult<LivesModel>.Undelete();

  // The same, holding this model.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesRestoredAs @event) =>
    ApplyResult<LivesModel>.Undelete(new LivesModel { Id = @event.StreamId, Name = @event.Name, Changes = currentData.Changes + 1 });

  // A new life beside the deleted records, from this model.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesReopened @event) =>
    ApplyResult<LivesModel>.Resurrect(new LivesModel { Id = @event.StreamId, Name = @event.Name, Changes = 100 });

  // A new life from an empty model.
  public ApplyResult<LivesModel> Apply(LivesModel currentData, LivesReopenedBare @event) => ModelAction.Resurrect;
}
```

| Behavior | Why | Verified |
|---|---|---|
| `Delete` moves the live record aside as a deleted record, keyed by the deleting event's id and dated at that event's business time. It holds the model returned with the action, or else the current model. | The deleting event names the life it ended, so several deleted records of one stream never collide, and a replay keys them the same way. | {verified: SoftDeleteRunnerTests.Delete_MovesTheLiveRecordAside_KeyedByTheDeletingEvent_AndDatedAtItsTimeAsync, SoftDeleteRunnerTests.Delete_WithAModel_KeepsThatModelAsTheDeletedRecordsFinalStateAsync} |
| A `Delete` with no model on a stream with no record writes nothing. | There is no record to delete. | {verified: SoftDeleteRunnerTests.Delete_WithNoModel_OnANewStream_WritesNothingAsync} |
| A purge removes every life of the stream, live and deleted. | A purge says the stream's data must go; a deleted record is still its data. | {verified: SoftDeleteRunnerTests.Purge_AfterSeveralLives_RemovesEveryLifeAsync, SoftDeleteRunnerTests.PurgeThenResurrect_InOneBatch_LeavesOnlyTheNewLiveRecordAsync} |
| Live application, a rewind and a rebuild produce the same records, live and deleted. | Each life is keyed by an event, so a replay of the same events writes the same keys. | {verified: SoftDeleteRunnerTests.Rebuild_ReproducesTheRecordsLiveProducedAsync, SoftDeleteRunnerTests.Rewind_ReproducesTheLivesItsEventsCloseAsync, SoftDeleteConvergenceTests.UndeleteConflict_ChangesNothing_AndConvergesAsync} |
| The set-based write path hands a stream with a deleted record and no live one, or a batch that moves a record between lives, back to the per-stream path; it asks the store which streams have a deleted record in one query per batch. | Moving a record between lives is a key change, which the set-based batch's upsert does not make. See [write modes](write-modes#prepare-and-commit). | {verified: SoftDeleteRunnerTests.APreparedPair_TheBatchFoundADeletedRecordFor_RunsPerPairAsync, SoftDeleteRunnerTests.APreparedPair_TheBatchFoundNoDeletedRecordFor_IsNeverReadForOneAsync, SoftDeleteStoreSqlTests.DeletedAmong_NamesTheStreamsWithADeletedRecord_InOneQueryAsync} |

### Events after a delete {#events-after-a-delete}

An event on a stream whose record is deleted is **skipped**: its cursor advances, nothing is applied, and the deleted
record keeps the state it was deleted with. This mirrors [purge stays purged](#purge-stays-purged): a delayed
follow-up event, such as an update that lands after the delete, must not quietly bring the record back. Only an event
whose `Apply` returns `Undelete` or `Resurrect` does.

Each batch that skips events on a stream logs once, at Information, and adds the count to
`whizbang.perspective.deleted_events_skipped` (tag `perspective_name`):

```text{title="Events skipped on a deleted stream" description="One Information line per stream and batch that skipped events after a soft delete." tests=["SoftDeleteRunnerTests.LaterBatch_AfterDelete_IsSkipped_AndCountedAsync"]}
Skipped {SkippedCount} event(s) for {PerspectiveName} stream {StreamId}: its record was soft-deleted and no Apply undeleted it or started a new life
```

An `Apply` that throws on a deleted stream is a skip too, logged at Debug, not an error.
{verified: SoftDeleteRunnerTests.LaterBatch_AfterDelete_IsSkipped_AndCountedAsync, SoftDeleteRunnerTests.SameBatch_DeleteThenFollowUp_SkipsTheFollowUpAsync, SoftDeleteRunnerTests.FailingApply_OnADeletedStream_IsSkipped_NotAnErrorAsync}

### Undelete {#undelete}

`ModelAction.Undelete` (`ApplyResult<TModel>.Undelete()`) makes the stream's **most recent** deleted record (the
latest `deleted_at`, then the highest `deleted_id`) its live record again, and the stream keeps folding from that
record's state, or from the model returned with the action (`Undelete(model)`). A deleted record that was
[archived on its own](#retention-of-deleted-records) is put back from the archive first, so the undelete gives the
same record live and on a rebuild.

An undelete is allowed only while the stream has no live record. On a live stream, including one whose new life is
live beside deleted records, it is a **reported conflict**: nothing changes, the returned model is ignored, the cursor
moves past the event, and the runner logs at Warning and counts it in `whizbang.perspective.undelete_conflicts` (tag
`perspective_name`):

```text{title="An undelete on a live stream" description="The Warning a refused undelete logs; nothing changes." tests=["SoftDeleteRunnerTests.Undelete_OnALiveStream_IsAReportedConflict_AndChangesNothingAsync"]}
Undelete of {PerspectiveName} stream {StreamId} by event {EventId} refused: the stream has a live record, so nothing changed
```

{verified: SoftDeleteRunnerTests.Undelete_RestoresTheDeletedRecord_AndKeepsFoldingFromItAsync, SoftDeleteRunnerTests.Undelete_WithAModel_RestoresThatModelAsync, SoftDeleteRunnerTests.SeveralLives_EachDeleteKeepsItsRecord_AndUndeleteRestoresTheMostRecentAsync, SoftDeleteRunnerTests.Undelete_OnALiveStream_IsAReportedConflict_AndChangesNothingAsync, SoftDeleteRunnerTests.Undelete_WhileANewLifeIsLive_IsAReportedConflict_AndKeepsTheDeletedRecordAsync, SoftDeleteRunnerTests.DeleteThenUndelete_InOneBatch_LeavesOneLiveRecordAsync, SoftDeleteRunnerTests.Undelete_OfAnArchivedRecord_PutsItBack_AndKeepsFoldingFromItAsync}

### A new life beside the deleted records {#a-new-life-beside-the-deleted-records}

`ModelAction.Resurrect` on a deleted stream starts a **new life**: a new live record from the returned model (an empty
model, built as for a [new stream](#no-row-contract), when none is returned), with every deleted record kept beside it.
The new life's `LifeId` is the resurrecting event's id. One action serves both a deleted stream and a
[purged](#purge-stays-purged) one; on a purged stream, a `Resurrect` with no model is skipped as before.
{verified: SoftDeleteRunnerTests.Resurrect_AfterDelete_StartsANewLife_BesideTheDeletedRecordAsync, SoftDeleteRunnerTests.Resurrect_WithNoModel_AfterDelete_StartsTheNewLifeFromAnEmptyModelAsync, SoftDeleteRunnerTests.Resurrect_OnALiveStream_IsAnOrdinaryUpdateAsync, PurgeStaysPurgedTests.Resurrect_OnPurgedStream_RecreatesRow_AndClearsMarkerAsync}

On a database an earlier release migrated, a delete waits until every live instance keeps lives, and a new life beside
a deleted record waits until the table's key is swapped to `(id, deleted_id)`. Both are held, not lost: see
[perspective record lives](../../operations/infrastructure/migrations#perspective-record-lives).

### Reading deleted records {#reading-deleted-records}

A lens reads **live records only** by default, through `Query` and `GetByIdAsync(id)` alike. Three members of
[`IScopedLensAccess<TModel>`](../lenses/scoped-queries#scoped-lens-access) read the deleted ones:

| Member | Reads |
|---|---|
| `IncludeDeleted()` | Live and deleted records. `GetByIdAsync(id)` through it still reads the live record |
| `OnlyDeleted()` | Deleted records only. `GetByIdAsync(id)` through it reads the most recently deleted record |
| `GetByIdAsync(id, deletedId)` | The one record of that life: the deleted record keyed by `deletedId`, or `null` |

`PerspectiveRow<TModel>` shows which record a row is: `DeletedId` (`null` on the live record), `DeletedAt` and
`IsDeleted`.

```csharp{title="Reading deleted records through a lens" description="The default scope reads live records; IncludeDeleted and OnlyDeleted widen or narrow it, and GetByIdAsync with a deleted id reads one life." framework="NET10" category="Lenses" difficulty="BEGINNER" tags=["lenses", "soft-delete", "IncludeDeleted", "OnlyDeleted"] tests=["SoftDeleteLensTests.ByDefault_ALensReadsLiveRecordsOnlyAsync", "SoftDeleteLensTests.IncludeDeleted_ReadsLiveAndDeletedRecordsAsync", "SoftDeleteLensTests.OnlyDeleted_ReadsDeletedRecordsOnlyAsync", "SoftDeleteLensTests.GetByIdAsync_WithADeletedId_ReadsThatLifeAsync"]}
// Live records only (the default).
var rows = await lens.DefaultScope.Query.ToListAsync();

// Live and deleted records; each row says which it is.
var everyLife = await lens.DefaultScope.IncludeDeleted().Query.ToListAsync();
var deletedCount = everyLife.Count(r => r.IsDeleted);

// Deleted records only.
var deleted = await lens.DefaultScope.OnlyDeleted().Query.ToListAsync();

// One life, by the id of the event that deleted it.
var life = await lens.DefaultScope.GetByIdAsync(streamId, deletedId);
```

A store that keeps no deleted records answers the new members with defaults: `IncludeDeleted()` is the same access,
`OnlyDeleted()` reads nothing and `GetByIdAsync(id, deletedId)` returns `null`. A record
[archived on its own](#retention-of-deleted-records) is out of the table, so neither `IncludeDeleted()` nor
`OnlyDeleted()` reads it; `IPerspectiveStore<TModel>.ReadArchivedLivesAsync` does.
{verified: SoftDeleteLensDefaultsTests.AStoreWithoutDeletedRecords_IncludeDeleted_IsTheSameAccessAsync, SoftDeleteLensDefaultsTests.AStoreWithoutDeletedRecords_OnlyDeleted_ReadsNothingAsync, SoftDeleteLensDefaultsTests.AStoreWithoutDeletedRecords_ReadsNoDeletedLifeAsync, ArchivedLivesStoreTests.ALensWithIncludeDeleted_DoesNotReadAnArchivedRecordAsync, PerspectiveLivesTests.PerspectiveRow_DeletedRecord_ExposesItsDeletingEventAsync}

### Retention of deleted records {#retention-of-deleted-records}

By default a deleted record stays in its table **until the stream is archived**, and is archived with it
([perspective rows](../events/archive-store#perspective-rows)). A model whose deleted records should leave the table
sooner archives them on their own:

| `DeletedLivesRetention` | What happens to a deleted record |
|---|---|
| `KeepUntilStreamArchived` (0, the default) | Stays in the table until the stream is archived whole, and goes with it |
| `ArchiveSeparately` (1) | Moved out of the table once it has been deleted longer than its window (30 days by default), into `wh_perspective_archived_lives` |

A perspective declares it with `[DeletedLives]` on its class; configuration sets the consumer's default for every
other model. The attribute outranks the configuration, field by field.

```csharp{title="Archive a perspective's deleted records on their own" description="Deleted records of this model leave the table seven days after their delete; another perspective keeps the consumer's default window." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "soft-delete", "retention", "DeletedLives"] tests=["SoftDeleteRetentionTests.APerspectivesAttribute_OutranksTheConsumersDefault_FieldByFieldAsync", "SoftDeleteRetentionTests.AModelWithNoAttribute_TakesTheConsumersDefault_OrTheBuiltInOneAsync"]}
[DeletedLives(DeletedLivesRetention.ArchiveSeparately, ArchiveAfterDays = 7)]
public sealed class RetainedLivesPerspective : IPerspectiveFor<RetainedLivesModel, RetainedLivesTouched> {
  public RetainedLivesModel Apply(RetainedLivesModel currentData, RetainedLivesTouched @event) => currentData;
}

[DeletedLives(DeletedLivesRetention.ArchiveSeparately)]
public sealed class RetainedLivesDefaultTimePerspective : IPerspectiveFor<RetainedLivesDefaultTimeModel, RetainedLivesTouched> {
  public RetainedLivesDefaultTimeModel Apply(RetainedLivesDefaultTimeModel currentData, RetainedLivesTouched @event) => currentData;
}
```

| Key | Default | Environment variable | Purpose |
|---|---|---|---|
| `Whizbang:Perspectives:SoftDelete:DeletedLives` | `KeepUntilStreamArchived` | `Whizbang__Perspectives__SoftDelete__DeletedLives` | Where every model without a `[DeletedLives]` keeps its deleted records |
| `Whizbang:Perspectives:SoftDelete:ArchiveDeletedLivesAfter` | `30.00:00:00` | `Whizbang__Perspectives__SoftDelete__ArchiveDeletedLivesAfter` | How long a deleted record stays in the table under `ArchiveSeparately`, unless its perspective's `ArchiveAfterDays` says otherwise |

{verified: ProcessWideOptionsBindingTests.PerspectiveSoftDeleteOptions_EveryKeyBinds_AndUnconfiguredKeepsDeletedRecordsWithTheStreamAsync, SoftDeleteRetentionTests.ADeclaration_IsFoundByTheModelsStoredTypeName_AndAnyOtherNameTakesTheConsumersAsync}

The `perspective-deleted-lives-archive` [maintenance step](../workers/maintenance-steps) does the moving, for this
service's perspective tables only:

- It moves at most **5,000** deleted records a cycle, across all tables, so a backlog drains over several cycles.
- Before it first scans a table it builds a partial index of the table's deleted records (`<table>_deleted_at`)
  concurrently, so its scan never reads the live records.
- It never moves a live record, and a deleted record under an active [row hold](pre-destruction-holds) stays.
- `wh_perspective_archived_lives` (migration 1351) is keyed by `(stream_id, table_name, deleted_id)` and keeps the
  whole record as `row_data`, with `deleted_at` and `archived_at`.

{verified: ArchivedLivesSqlTests.TheMover_MovesOnlyDeletedRecordsOlderThanTheWindow_AndNeverALiveOneAsync, ArchivedLivesSqlTests.TheMover_MovesNoMoreThanItsLimit_AndARecordUnderAHoldStaysAsync, ArchivedLivesSqlTests.TheStep_UnderArchiveSeparately_MovesWithinItsBudget_AndSaysWhenItIsDrainingAsync, ArchivedLivesSqlTests.TheStep_UnderKeepUntilStreamArchived_MovesNothing_AndAnotherServicesTablesAreNotItsAsync, ArchivedLivesSqlTests.TheStep_APerspectivesDeclaration_OutranksTheConsumersDefaultAsync, ArchivedLivesSqlTests.TheStep_BuildsThePartialIndexOfDeletedRecords_AndTheMoversScanReadsIt_NeverTheLiveRecordsAsync}

An archived deleted record:

| | |
|---|---|
| Lens reads (`IncludeDeleted()`, `OnlyDeleted()`) | Do not return it |
| `IPerspectiveStore<TModel>.ReadArchivedLivesAsync(streamId)` | Returns the stream's archived records, newest deletion first (`PerspectiveArchivedLife<TModel>`: `DeletedId`, `DeletedAt`, `ArchivedAt`, `Model`) |
| An undelete of it | Puts it back from the archive, then makes it live |
| A replay, rewind or rebuild that reproduces it | Leaves it archived |
| A purge of the stream | Removes it |
| A whole-stream archive | Follows the table's [archived-stream policy](../events/archive-store#perspective-rows) |

{verified: ArchivedLivesStoreTests.ReadArchivedLives_ReadsTheStreamsArchivedRecords_NewestDeletionFirstAsync, ArchivedLivesStoreTests.AMoveFromAnArchivedRecord_PutsItBackFirst_AsAnUndeleteDoesAsync, SoftDeleteRunnerTests.Rebuild_OfAStreamThatEndsDeleted_LeavesItsArchivedRecordArchived_AndWritesNothingAsync, SoftDeleteRunnerTests.Rewind_AcrossAnArchivedLife_LeavesItArchived_AndKeepsTheLaterLifeLiveAsync, ArchivedLivesStoreTests.APurge_RemovesTheStreamsArchivedRecordsTooAsync, ArchivedLivesStreamPathsSqlTests.APurge_RemovesTheStreamsArchivedDeletedRecords_AndADryRunOnlyCountsThemAsync, SoftDeleteConvergenceTests.UndeleteOfAnArchivedLife_PutsItBack_AndConvergesAsync}

`IPerspectiveStore<TModel>` gained `ReadArchivedLivesAsync`, `ArchivedLivesAmongAsync` and `RemoveArchivedLivesAsync`
with defaults that archive nothing, so a custom store that keeps no deleted records needs no change.
{verified: IPerspectiveStoreDefaultsTests.TheArchiveMembers_Default_ArchiveNothingAsync}

### Upgrading a model that marked itself deleted {#upgrading-a-model-that-marked-itself-deleted}

Before Whizbang owned soft delete, a model marked itself deleted (a `DateTimeOffset? DeletedAt` or a `bool IsDeleted`
its `Apply` set) and every read filtered by hand. After the upgrade:

1. **Return `ModelAction.Delete`** from the event that deletes, instead of setting the field. Keep the field if the
   model still wants it; it is an ordinary field now.
2. **Declare `[SoftDeleteMarker]`** on that member, so the records deleted before the upgrade become deleted records
   too. Once, per table, the `perspective-soft-delete-backfill` maintenance step moves every live record whose marker
   says deleted (a `bool` that is true, or any other member that is set) aside as a deleted record, keyed by the last
   event the record applied and dated at the record's `updated_at`. A record with no event id in its metadata stays
   live. The backfill is recorded in `wh_soft_delete_backfills` and never runs again for that table, and it waits until
   [lives are in force](../../operations/infrastructure/migrations#perspective-record-lives). A model declares at most
   one marker ([WHIZ049](../../operations/diagnostics/whiz049)).
3. **Read deleted records on purpose.** A deleted record is no longer returned by default, so a read that must see one
   uses [`IncludeDeleted()`, `OnlyDeleted()` or `GetByIdAsync(id, deletedId)`](#reading-deleted-records), and a hand
   filter on the old field can go.
4. **Return `Undelete` or `Resurrect`** from the event that brings a record back. An event after a delete is
   [skipped](#events-after-a-delete), where it used to be applied to the row.

```csharp{title="Declaring the pre-upgrade deletion marker" description="The member the model used to mark itself deleted; the backfill moves the records it marks aside once." framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "soft-delete", "upgrade", "SoftDeleteMarker"] tests=["SoftDeleteMarkerAnalyzerTests.OneMarker_OrNone_IsNotReported_AndAFieldCountsAsAMemberAsync", "SoftDeleteConvergenceTests.BackfillMarker_MovesThePreUpgradeDeletedRowsAside_AndConvergesWithARebuildAsync"]}
using System;
using Whizbang.Core.Attributes;
namespace Shop;
public class Order { [SoftDeleteMarker] public DateTimeOffset? DeletedAt { get; init; } }
```

{verified: SoftDeleteConvergenceTests.BackfillMarker_MovesThePreUpgradeDeletedRowsAside_AndConvergesWithARebuildAsync}

### SQL you wrote against a perspective table {#hand-written-sql}

Hand-written SQL that touches a perspective table (a script, a seeder, a test fixture, a query, a trigger) sees the new
key:

- **An upsert that names `ON CONFLICT (id)` fails with `42P10`** once the table's key is swapped, whether or not the
  perspective ever deletes. Write `ON CONFLICT (id, deleted_id)`, which updates the live record (an insert that leaves
  `deleted_id` out takes the all-zero default) and works as soon as the `perspective-life-keys` step has built the
  table's unique index, or drop the target from an `ON CONFLICT DO NOTHING`. A copy made with
  `CREATE TABLE ... (LIKE ... INCLUDING ALL)` takes the new key with it.
- **A read, update or mirror by `id`** sees every record of the stream once the perspective deletes. Add
  `deleted_id = '00000000-0000-0000-0000-000000000000'` to keep to the live record. A delete is now an `UPDATE` of
  `deleted_id`, not a `DELETE`.
- **The [read contract](read-contract#deleted-records)** already shows only the live record, and its `__lives` view
  reads every record.

```sql{title="Upsert the live record of a perspective table" description="The conflict target is the table's key, the stream and its life; leaving deleted_id out writes the live record." category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "soft-delete", "sql", "upgrade"] unverified="your own SQL against the table; the key it targets is verified in SoftDeleteStoreSqlTests"}
INSERT INTO wh_per_order (id, data, metadata, scope)
VALUES (@id, @data, @metadata, @scope)
ON CONFLICT (id, deleted_id) DO UPDATE
  SET data = EXCLUDED.data, metadata = EXCLUDED.metadata, scope = EXCLUDED.scope;

-- Only the live record of each stream.
SELECT data FROM wh_per_order WHERE deleted_id = '00000000-0000-0000-0000-000000000000';
```

### Collectives over deleted records {#collectives-over-deleted-records}

By default (`SoftDeletedRows = Apply`) a [collective apply](../messaging/collective-events#soft-deleted-records)
reaches deleted records in place, as it did before lives, and stamps each record by its life. A handler or the
consumer's defaults can choose otherwise ([coverage](../messaging/collective-events#coverage),
[#3028](https://github.com/whizbang-lib/whizbang/issues/3028)):

- **`Defer`** leaves deleted records out of the batch and records each one's [absence](../messaging/collective-events#absences);
  an `Undelete` brings the record back and the apply is caught up right after the undelete event.
- **`Skip`** leaves them out for good: an undelete has nothing pending.

A `Purge` removes the record's stamps and absences with every life, so a `Resurrect` after it starts a life no apply
reached.
{verified: CollectiveCoverageSoftDeleteTests.H39_SoftDeletedRow_Apply_IsReachedInPlace_AndStampedByItsLifeAsync, CollectiveCoverageSoftDeleteTests.H40_SoftDeletedRow_Skip_ThenUndeleted_NothingPendingAsync, CollectiveCoverageSoftDeleteTests.H41_SoftDeletedRow_Defer_UndeletedLater_CaughtUpAfterTheUndeleteEventAsync, CollectiveCoverageAbsenceTests.H48_PurgeThenResurrect_NoCatchUp_AndThePurgeRemovesTheStampsAsync}

### Soft-delete metrics {#soft-delete-metrics}

| Metric | Type | Tags | Counts |
|---|---|---|---|
| `whizbang.perspective.deleted_events_skipped` | Counter\<long\> | `perspective_name` | Events skipped because their stream's record was soft-deleted |
| `whizbang.perspective.undelete_conflicts` | Counter\<long\> | `perspective_name` | Undeletes refused because the stream already had a live record |

See the [metrics reference](../../operations/observability/metrics#perspectives).
{verified: SoftDeleteRunnerTests.LaterBatch_AfterDelete_IsSkipped_AndCountedAsync, SoftDeleteRunnerTests.Undelete_OnALiveStream_IsAReportedConflict_AndChangesNothingAsync}

---

## Purge Stays Purged {#purge-stays-purged}

A purge used to leave nothing behind. The next event on the stream found no row, the runner applied it to an empty model, and an Apply written as create-or-update rebuilt a row with mostly default values. A delayed follow-up, such as a version bump from a save point that lands thirty seconds after the delete, then put an empty row back into grids and counts.

### What Apply receives when there is no row {#no-row-contract}

The runner **never passes `Apply` a null model**. When a stream has no row (a new stream, or a purged one), it builds an empty model and passes that:

- the `[StreamId]` property is set to the stream id (a `Guid`, `Guid?`, `string`, or a strongly-typed id with a static `From(Guid)` factory);
- every `required` member is set to `default!`;
- every other property keeps the value of the model's own initializer, or its default.

The runner saves a row only when an `Apply` returns a model (or the row already existed); a batch of `ApplyResult.None()` on a new stream writes nothing. This has a consequence that surprises people: a guard written as `current ??= new OrderView { ... }` **never runs**, because `current` is never null. A create-or-update `Apply` therefore cannot tell "no row yet" from "a row with default values" by checking for null, and on a missing row it builds a row out of the empty model. Test for a missing row explicitly (for example, the stream key is set but a field every created row has, such as `CreatedAt`, is still its default) if an event must not create one, and rely on the purge marker below for a row that was purged.

The analyzer reports a null test of the current model (`current is null`, `current is not null`, `current == null`, `current != null`, with `null` on either side) as [WHIZ107](../../operations/diagnostics/whiz107): the test is never true, so the branch it guards is dead code.

{verified: PerspectiveCurrentModelAnalyzerTests.EveryFormOfTheNullCheck_IsWarnedAsync, PerspectiveCurrentModelAnalyzerTests.ANullCheckOfAPropertyOrOfTheEvent_IsNotWarnedAsync}

#### Detecting a stream's first event {#first-event-in-stream}

:::new
`ApplyContext.Current.IsFirstEventInStream` tells an `Apply` whether it is applying the first event of its stream, decided by the event's position and reproduced by every replay.
:::

An `Apply` that needs to know whether it is applying the **first event of its stream** (to set a `CreatedAt`, a first-seen value or an opening status) reads `ApplyContext.Current.IsFirstEventInStream`:

```csharp{title="Set a first-seen value from the stream's first event" description="ApplyContext.Current.IsFirstEventInStream is true only for the event at the stream's first position, so the value is set once and every replay sets it the same way" framework="NET10" category="Core Concepts" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ApplyContext", "First Event"] tests=["FirstEventInStreamTests.TheEventThatOpensAStream_IsTheFirstEventInStreamAsync", "FirstEventInStreamTests.ALaterEventOnAStreamWithNoRow_IsNotTheFirstEventInStreamAsync"]}
using Whizbang.Core.Perspectives;

public class OrderViewPerspective : IPerspectiveFor<OrderView, OrderPlaced> {
  public OrderView Apply(OrderView current, OrderPlaced @event) =>
    ApplyContext.Current.IsFirstEventInStream
      ? current with { CreatedAt = @event.PlacedAt, Status = "Placed" }
      : current with { Status = "Placed" };
}
```

The fact is decided by the **event's own position in its stream**, never by the row the perspective holds. Row state is the wrong signal: a purge, an eviction, a rebuild or a replay changes it, so "no row yet" is true for many events that are not first, and false for a first event that is applied again in a rewind. The position does not change, so a live apply, a rewind, a rebuild and a replay of the stream all reach the same answer.

- A stream's first event is the one at **version 1**, or at **version 0** for a stream whose numbering began there (a stream created by a direct append before new streams started at 1; see [Stream versions](../events/event-store#stream-versions)). A version-1 event of a stream that also holds a version 0 is not first.
- The generated runner sets the fact around every `Apply` (and every resurrection check) on the thread the `Apply` runs on; an `Apply` is synchronous. Outside an `Apply` the context is empty and `IsFirstEventInStream` is `false`.
- An event read from a store that does not record stream positions is never first.

{verified: FirstEventInStreamTests.TheEventThatOpensAStream_IsTheFirstEventInStreamAsync, FirstEventInStreamTests.ALaterEventOnAStreamWithNoRow_IsNotTheFirstEventInStreamAsync, FirstEventInStreamTests.ARewind_ReproducesTheFirstEventFactAsync, FirstEventInStreamTests.AfterTheRun_TheFactIsNoLongerCurrentAsync, ApplyContextTests.OutsideAnApply_NoEventIsTheFirstInItsStreamAsync}

**Where the fact comes from.** Every read a perspective folds from carries it on the envelope as `MessageEnvelope.IsFirstInLocalStream` (not serialized; derived from the local rows at read time): the polymorphic read on the EF Core and Dapper drivers and the in-memory store, and the live drain. For the drain, migration 264 adds an `out_first_in_stream` column to `get_stream_events`, which reaches the envelope through `StreamEventData.IsFirstInStream`. The check is one unique-index probe per stream, made only for a version-1 row. A reader running against a database that has not applied 264 reports no event as first.

{verified: FirstEventInStreamReadTests.GetStreamEvents_ReturnsWhetherEachEventIsTheFirstInItsStreamAsync, FirstEventInStreamReadTests.DeserializeStreamEvents_CarriesTheFirstInStreamFactOntoTheEnvelopeAsync, FirstEventInStreamReadTests.ReadPolymorphicAsync_MarksOnlyTheEventAtTheStreamsFirstPositionAsFirstAsync, FirstEventInStreamTests.TheInMemoryStore_MarksOnlyTheStreamsFirstEventAsync}

**Unit-testing an `Apply`.** A test that calls an `Apply` directly sets the fact with `ApplyContext.Enter`, which returns a scope that restores the previous facts when it is disposed:

```csharp{title="Drive an Apply as the stream's first event in a unit test" description="ApplyContext.Enter makes the fact current until the scope is disposed" framework="NET10" category="Testing" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "ApplyContext", "Testing"] tests=["ApplyContextTests.Enter_MakesTheFactCurrentUntilTheScopeIsDisposedAsync", "ApplyContextTests.ANestedScope_RestoresTheEnclosingFactOnDisposeAsync"]}
[Test]
public async Task FirstOrderPlaced_SetsCreatedAtAsync() {
  var perspective = new OrderViewPerspective();
  var placed = new OrderPlaced { OrderId = orderId, PlacedAt = placedAt };

  OrderView view;
  using (ApplyContext.Enter(isFirstEventInStream: true)) {
    view = perspective.Apply(new OrderView { OrderId = orderId }, placed);
  }

  await Assert.That(view.CreatedAt).IsEqualTo(placedAt);
}
```

Keep the call inside the `using` block synchronous, as an `Apply` is: the facts belong to the thread.

:::updated
**Upgrading:** code that used `current is null` (or `== null`, `??=`) to detect a stream's first event never detected it, because the runner has always passed an empty model. Replace the check with `ApplyContext.Current.IsFirstEventInStream`; the build now reports the old form as [WHIZ107](../../operations/diagnostics/whiz107). Tests that called such an `Apply` with `null` should pass an empty model inside `ApplyContext.Enter(isFirstEventInStream: true)` instead.
:::

### A declined stream gets no row {#declined-stream-no-row}

A perspective can decline a stream: every `Apply` for the stream's events returns `ApplyResult<TModel>.None()`, for example because the events belong to a different workflow that shares the event types. Such a stream **gets no row**, however its events reach the runner. The live drain writes nothing, and so does a rewind, whether it comes from a late event behind the cursor, events of one stream split across concurrent claims, a startup rewind or a resurrection. A rewind writes, and snapshots, only a model an `Apply` produced or a snapshot it restored; the empty model the runner builds as `Apply` input is never stored. The cursor still moves past the declined events, so they are not claimed again.

{verified: DeclinedStreamLeavesNoRowTests.LiveBatch_FirstEventDeclined_AndALaterEventDeclined_LeavesNoRowAsync, DeclinedStreamLeavesNoRowTests.Rewind_OfAStreamWhoseEventsAreAllDeclined_LeavesNoRowAsync, DeclinedStreamLeavesNoRowTests.ConcurrentClaims_TheLaterEventFirst_ThenTheEarlierOneRewound_LeavesNoRowAsync, DeclinedStreamLeavesNoRowTests.Rewind_WithSnapshotsOn_OfAStreamWhoseEventsAreAllDeclined_SnapshotsNothingAsync, DeclinedStreamLeavesNoRowTests.Rewind_OfAStreamWithAnAcceptedEvent_WritesTheRowItFoldsAsync, DeclinedStreamLeavesNoRowTests.Rewind_FromASnapshot_WithEveryLaterEventDeclined_KeepsWritingTheSnapshotsModelAsync, DeclinedStreamLeavesNoRowTests.Rewind_WhereADeclinedEventPrecedesAnAcceptedOne_WritesOnlyWhatTheAcceptedOneFoldsAsync}

The same holds for a soft delete with no model. `ApplyResult<TModel>.Delete()` on a stream with no row is a no-op, live or in a rewind. On a stream an `Apply` already produced a model for, it keeps that model, as described above.

{verified: DeclinedStreamLeavesNoRowTests.LiveBatch_ASoftDeleteWithNoModel_OnAStreamWithNoRow_LeavesNoRowAsync, DeclinedStreamLeavesNoRowTests.Rewind_ASoftDeleteWithNoModel_OnAStreamWithNoRow_LeavesNoRowAsync, DeclinedStreamLeavesNoRowTests.LiveBatch_ASoftDeleteWithNoModel_OnALiveRow_KeepsTheRowAsync}

Earlier versions stored the empty model on a rewind of a declined stream, which left a row of defaults (empty strings, zero counts, the earliest timestamps) that read as a real one. Rows already written that way stay in place: the fix stops new ones, it does not remove old ones.

**The write guard.** Every row write in the generated runner passes through `PerspectiveRowWriteGuard.AllowsWrite` first. The runner tells it whether the model came from an `Apply`, a stored row or a snapshot; when it did not, the guard refuses the write and logs a warning:

```text
[diag.write.unproduced] {PerspectiveName} stream {StreamId}: refused to write a row no Apply produced; ...
```

Every write path in the runner already declines such a batch before it reaches the write, so this warning should never appear. If you see it, nothing was lost and no blank row was stored, but it means a write path is missing the check: report it as a defect on the [Whizbang issue tracker](https://github.com/whizbang-lib/whizbang/issues), with the perspective name, the stream id and the surrounding log lines.

{verified: PerspectiveRowWriteGuardTests.AllowsWrite_AModelAnApplyProduced_IsWrittenAndNothingIsLoggedAsync, PerspectiveRowWriteGuardTests.AllowsWrite_AModelNoApplyProduced_IsRefusedWithAWarningNamingTheRowAsync, PerspectiveRunnerTemplateInvariantTests.SaveModelAndCheckpoint_AsksTheWriteGuardBeforeItWritesAsync}

The runner now remembers the purge, and checks it **before** any `Apply` runs:

- **The purge is recorded.** When an Apply returns `Purge`, the runner writes a purge marker for the stream and perspective (`wh_stream_purge_markers`) *before* it removes the row, so a crash between the two leaves a marker on a live row, never a missing row without one.
- **Later events are skipped.** When the row is missing and the stream carries a marker, the batch is skipped before anything is applied to the stream's row: the checkpoint moves past each event, nothing is written, and the skip is logged and counted in `whizbang.perspective.purged_events_skipped` (tagged with `perspective_name`). An Apply that throws on a purged stream is a skip too, not a failure: the row it would change is gone.
- **Resurrect is the only way back.** To find out whether an event opts back in, the runner still calls its `Apply` on a fresh empty model, and throws the result away unless it is `ApplyResult<TModel>.Resurrect(model)`, which recreates the row and clears the marker; events after it apply normally. Nothing a create-or-update `Apply` returns can recreate the row.
- **New streams are never affected.** The marker is consulted only when the row is missing, and a marker exists only after a purge, so a new stream, or any stream that was never purged, never pays for or meets it.
- **Live, rewind and rebuild agree.** A rebuild or a full rewind of a purged stream starts purged when the stream carries a marker, so replaying "created, deleted, bumped" leaves no row, exactly as the live drain did. A straggler written before the delete but delivered after it stays out too: the live drain finds the marker, and a rewind replays it in order before the purge.
- **Replay restores the origin's order before the purge applies (#2257).** A receiver stores events in arrival order, which delivery across topics and partitions, and integrity redelivery, do not keep: an update the origin committed before a delete can arrive after it. A rebuild or rewind deals each origin's received events back into [origin order](rewind#replay-ordering), also in a stream that holds events of several origins or local events too, so that update replays before the purge. The marker remains the backstop for what replay cannot reorder: once a row is purged, a later event whose `Apply` does not return `Resurrect` is skipped, logged and counted (#1027).
- **An operator purge marks every perspective.** [Purging streams](../../operations/infrastructure/purging-streams.md) removes a stream entirely and marks it for every perspective at once, so a later event cannot recreate any of its rows.

```csharp{title="Opting back in with Resurrect" description="A follow-up written as create-or-update stays out of a purged stream; only the reopen recreates the row" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ApplyResult", "Purge", "Resurrect"] tests=["PurgeStaysPurgedTests.LaterBatch_AfterPurge_IsSkipped_AndNoRowIsRecreatedAsync", "PurgeStaysPurgedTests.Resurrect_OnPurgedStream_RecreatesRow_AndClearsMarkerAsync", "PurgeStaysPurgedTests.Rebuild_OfDeletedThenBumpedStream_LeavesNoRowAsync"]}
using Whizbang.Core.Perspectives;

public class OrderPerspective :
    IPerspectiveFor<OrderView, OrderSaved>,
    IPerspectiveWithActionsFor<OrderView, OrderDeleted>,
    IPerspectiveWithActionsFor<OrderView, OrderReopened> {

    // Create-or-update: on a purged stream this event is skipped, not applied to an empty model.
    public OrderView Apply(OrderView current, OrderSaved @event) =>
        current with { Version = current.Version + 1 };

    public ApplyResult<OrderView> Apply(OrderView current, OrderDeleted @event) =>
        ApplyResult<OrderView>.Purge();

    // The explicit opt-in: this event starts the order over.
    public ApplyResult<OrderView> Apply(OrderView current, OrderReopened @event) =>
        ApplyResult<OrderView>.Resurrect(new OrderView { OrderId = @event.OrderId, Version = 1 });
}
```

**Why a return value, not an attribute.** `Resurrect` sits beside `Purge` in the vocabulary Apply already uses for a row's lifecycle, so the decision lives in the same pure function as the purge and can depend on the event's content (reopen only when the reason allows it). Replay and rebuild fold the same results, so they reach the same answer with nothing else to consult. An Apply that returns a plain `TModel` cannot resurrect; return `ApplyResult<TModel>` from the events that should.

The markers are written by both Postgres drivers. A store without them (a custom driver that registers no `IPerspectivePurgeMarkerStore`) still honors a purge within its batch, as before.

### Rows purged before purge markers existed {#purge-marker-backfill}
{verified: PurgeMarkerBackfillSqlTests.Backfill_AMissingRowWhoseLastEventCanOnlyPurge_IsMarkedWithThatEvent_AndItsCompanionsThenGoAsync, PurgeMarkerBackfillSqlTests.Backfill_ALastEventThatPurgesOnlyConditionally_IsNotMarkedAsync, PurgeMarkerBackfillSqlTests.Backfill_ARowThatWasNeverCreated_IsNotMarkedAsync, PurgeMarkerBackfillSqlTests.Backfill_ALiveRow_APendingStream_AndAnUnregisteredPerspective_AreNotMarkedAsync, PurgeMarkerBackfillSqlTests.Backfill_AnExistingMarker_AndAnOperatorMarker_AreLeftAsTheyAreAsync, PurgeMarkerBackfillSqlTests.Backfill_ExaminesAtMostTheBatchSize_AndTheRestOnALaterCallAsync, PurgeMarkerBackfillSqlTests.CountUnmarked_CountsOnlyTheMissingRowsTheBackfillCannotProve_UpToTheCapAsync, PurgeMarkerBackfillStepTests.Run_PassesOnlyTheEventTypesThatCanOnlyPurge_PerPerspective_AndReportsTheMarkersWrittenAsync, PerspectiveRegistryUnconditionalPurgeTests.Registry_AnApplyThatCanOnlyPurge_ListsItsEventTypeAsync, PerspectiveRegistryUnconditionalPurgeTests.Registry_AConditionalPurge_IsNotListedAsync}

The maintenance cycle removes a purged row's cursor and snapshots only for a pair that carries a purge marker (see
[snapshots of a purged row](snapshots#purged-row)). A row purged before markers were written has none, so it kept its
cursor and snapshots for good. A maintenance step, `purge-marker-backfill`, writes the missing markers, but only where
the purge is proven:

- **The row is missing** from the table the perspective writes, and the pair carries no marker.
- **No work is pending** for the stream and perspective.
- **The cursor's last event can only purge.** Its type is one whose `Apply` on that perspective is an unconditional
  purge, by the same build-time rule as [streams that end in a purge](rebuild#terminal-purges). The generated registry
  lists those types per perspective (`PerspectiveRegistrationInfo.UnconditionalPurgeEventTypes`).

The marker it writes names that last event, and the next cycle then removes the pair's cursor and snapshots.

**The backfill runs once per store**
([#3396](https://github.com/whizbang-lib/whizbang/issues/3396)). It reads the perspective cursors 5,000 at a time, and a
cycle starts no new page after 30 seconds. The store keeps the last cursor read, in the `wh_settings` row
`purge_marker_backfill`, so the next cycle goes on from there, on this instance or another. Once every cursor has been
read, the same row records that the backfill finished, and a restart does not read them again. It starts again from the
first cursor only when the event types that can only purge, or the tables they purge from, change.

{verified: PurgeMarkerBackfillSqlTests.Step_AfterARestart_ReadsNoCursorAgain_OnceTheBackfillFinishedAsync, PurgeMarkerBackfillSqlTests.Page_GoesOnFromTheLastCursorRead_WhicheverProcessAsksAsync, PurgeMarkerBackfillSqlTests.Page_WhenThePurgingTypesChange_StartsAgainAsync, PurgeMarkerBackfillSqlTests.Page_OnALargeStore_ReadsItsPage_NotEveryCursorAsync, PurgeMarkerBackfillStepTests.Run_OutOfTime_StopsBetweenPages_AndTheNextCycleGoesOnAsync}

**Conditional purges are not backfilled.** A missing row can also be a row never created, a row an older build
evicted, or a row a conditional `Apply` purged, and a marker on the wrong pair would make the runner skip the stream's
later events. So a pair whose last event can leave a row in place gets no marker: it keeps its cursor and snapshots, as
before. When the backfill finishes, the step logs once, at Information, how many missing rows it left unmarked:

```text
Purge-marker backfill done: {Unmarked} missing row(s) keep their cursor and snapshots, because their last event can leave a row in place (a conditional purge, or a row never created), so a marker could skip later events
```

Existing markers, including those an [operator purge](../../operations/infrastructure/purging-streams.md) wrote, are
left as they are. Migrations 533 and 1970 add the backfill; nothing needs to be run by hand.

---

## Read Model Requirements

### For Soft Delete

None. Whizbang keeps the deleted state beside the record (`deleted_id`, `deleted_at`), so the model needs no
`DeletedAt` or `IsDeleted` of its own. A model that kept one before the upgrade can keep it as an ordinary field and
declare it with [`[SoftDeleteMarker]`](#upgrading-a-model-that-marked-itself-deleted) so the records deleted before the
upgrade are moved aside too.

### For Purge

No special model properties are required for purge. The row is removed entirely by `IPerspectiveStore.PurgeAsync()`.

---

## Testing Perspectives with Actions

Testing follows the same pure-function pattern as standard perspectives. No database mocking needed.

```csharp{title="Testing Perspectives with Actions" description="Unit tests for perspectives returning ApplyResult with delete and purge actions" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Testing", "ApplyResult"] tests=["IPerspectiveWithActionsForTests.Apply_ReturningDelete_HasCorrectActionAsync", "IPerspectiveWithActionsForTests.Apply_ReturningPurge_HasCorrectActionAsync", "IPerspectiveWithActionsForTests.MixedPerspective_BothInterfaceTypes_WorkTogetherAsync", "IPerspectiveWithActionsForTests.Apply_IsPureFunction_OriginalModelUnchangedAsync"]}
using Whizbang.Core.Perspectives;

public class OrderPerspectiveTests {
    [Test]
    public async Task Apply_OrderCancelled_ReturnsSoftDeleteAsync() {
        // Arrange
        var perspective = new OrderPerspective();
        var model = new OrderView {
            OrderId = TrackedGuid.New(),
            CustomerName = "Alice",
            Total = 99.99m
        };
        var @event = new OrderCancelledEvent {
            OrderId = model.OrderId,
            CancelledAt = DateTimeOffset.UtcNow
        };

        // Act
        ApplyResult<OrderView> result = perspective.Apply(model, @event);

        // Assert - soft delete returns null model with Delete action
        await Assert.That(result.Model).IsNull();
        await Assert.That(result.Action).IsEqualTo(ModelAction.Delete);
    }

    [Test]
    public async Task Apply_OrderPurged_ReturnsHardDeleteAsync() {
        // Arrange
        var perspective = new OrderPerspective();
        var model = new OrderView {
            OrderId = TrackedGuid.New(),
            CustomerName = "Bob",
            Total = 50.00m
        };
        var @event = new OrderPurgedEvent { OrderId = model.OrderId };

        // Act
        ApplyResult<OrderView> result = perspective.Apply(model, @event);

        // Assert - hard delete returns null model with Purge action
        await Assert.That(result.Model).IsNull();
        await Assert.That(result.Action).IsEqualTo(ModelAction.Purge);
    }

    [Test]
    public async Task Apply_MixedInterfaces_ChainCorrectlyAsync() {
        // Arrange
        var perspective = new OrderPerspective();
        var empty = new OrderView();

        // Act - chain create, update, then delete
        var afterCreate = perspective.Apply(empty, new OrderCreatedEvent {
            OrderId = TrackedGuid.New(),
            CustomerName = "Carol",
            Total = 75.00m,
            CreatedAt = DateTime.UtcNow
        });

        var afterUpdate = perspective.Apply(afterCreate, new OrderUpdatedEvent {
            OrderId = afterCreate.OrderId,
            Total = 80.00m,
            UpdatedAt = DateTime.UtcNow
        });

        ApplyResult<OrderView> afterCancel = perspective.Apply(afterUpdate, new OrderCancelledEvent {
            OrderId = afterUpdate.OrderId,
            CancelledAt = DateTimeOffset.UtcNow
        });

        // Assert
        await Assert.That(afterCreate.CustomerName).IsEqualTo("Carol");
        await Assert.That(afterUpdate.Total).IsEqualTo(80.00m);
        await Assert.That(afterCancel.Action).IsEqualTo(ModelAction.Delete);
    }

    [Test]
    public async Task Apply_IsPureFunction_OriginalModelUnchangedAsync() {
        // Arrange
        var perspective = new OrderPerspective();
        var original = new OrderView {
            OrderId = TrackedGuid.New(),
            CustomerName = "Dave",
            Total = 100.00m
        };

        // Act
        var result = perspective.Apply(original, new OrderUpdatedEvent {
            OrderId = original.OrderId,
            Total = 200.00m,
            UpdatedAt = DateTime.UtcNow
        });

        // Assert - original not mutated
        await Assert.That(original.Total).IsEqualTo(100.00m);
        await Assert.That(result.Total).IsEqualTo(200.00m);
    }
}
```

---

## Best Practices

### DO

- Use `IPerspectiveFor` for events that always produce a model update
- Use `IPerspectiveWithActionsFor` only for events that may delete
- Return `ModelAction.Delete` to soft-delete, and let Whizbang keep the deleted state; read deleted records with `IncludeDeleted()` or `OnlyDeleted()`
- Return `Undelete` or `Resurrect` from the event that brings a deleted record back
- Prefer `Delete()` over `Purge()` unless data retention is explicitly not required
- Use implicit conversions for clean, readable Apply methods (`return ModelAction.Purge;` from an `ApplyResult<TModel>` Apply)
- Implement `IPerspectiveFor` and `IPerspectiveWithActionsFor` side by side, each as many times as you like
- Test each action type (update, delete, purge) independently

### DON'T

- Don't use `IPerspectiveWithActionsFor` for every event type when only one or two need deletion
- Don't return a bare `ModelAction` or a tuple from an `IPerspectiveFor` event's `Apply`, or add an explicit `Apply` to make one compile ([WHIZ115](../../operations/diagnostics/whiz115), [WHIZ114](../../operations/diagnostics/whiz114))
- Don't perform I/O in Apply methods (they remain pure functions)
- Don't expect a later event to bring a purged row back: return `Resurrect` from the event that should
- Don't write a create-or-update Apply as a way to undo a purge; it is skipped on a purged stream
- Don't rely on `Purge` for soft-delete scenarios (use `Delete` to preserve the row)
- Don't mark a model deleted with a field of its own and filter by hand: a later event would still apply to it, and a rebuild could not tell its lives apart
- Don't write `ON CONFLICT (id)` against a perspective table; its key is `(id, deleted_id)`

---

## Further Reading

**Perspectives**:
- [Perspectives Guide](perspectives.md) - Core perspective concepts, IPerspectiveFor, pure functions, and testing
- [Temporal Queries](temporal.md) - Querying a model's history through temporal lenses
- [The read contract](read-contract.md#deleted-records) - Deleted records in the contract and its `__lives` view

**Related Concepts**:
- [Lenses](../lenses/lenses.md) - Query interfaces for read models
- [Scoped lens queries](../lenses/scoped-queries.md#scoped-lens-access) - `IncludeDeleted()`, `OnlyDeleted()` and `GetByIdAsync(id, deletedId)`
- [Perspective record lives](../../operations/infrastructure/migrations.md#perspective-record-lives) - Upgrading a database to lives
- [Receptors](../receptors/receptors.md) - Command handlers that produce events leading to deletes
- [Dispatcher](../dispatcher/dispatcher.md) - How to publish delete/purge events

**Source Generators**:
- [Perspective Discovery](../../extending/source-generators/perspective-discovery.md) - How runners are generated for action perspectives

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-12-14*

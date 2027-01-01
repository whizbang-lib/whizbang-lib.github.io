---
title: Keyed Perspectives
pageType: concept
version: 1.0.0
category: Core Concepts
order: 2
description: >-
  Keyed perspectives project one stream into many rows: the model declares its stream plus one or more row-key
  parts, each event routes to one row (IRouteOne) or to a set of the stream's rows (IRouteMany), and the table gets a
  composite primary key.
tags: >-
  perspectives, keyed-perspectives, row-key, composite-key, one-stream-many-rows, IRouteOne, IRouteMany, RowsChange
codeReferences:
  - src/Whizbang.Core/Perspectives/RowKeyAttribute.cs
  - src/Whizbang.Core/Perspectives/IKeyedPerspective.cs
  - src/Whizbang.Core/Perspectives/IRouteOne.cs
  - src/Whizbang.Core/Perspectives/IRouteMany.cs
  - src/Whizbang.Core/Perspectives/RowsChange.cs
  - src/Whizbang.Core/Perspectives/KeyedRowKey.cs
  - src/Whizbang.Core/Perspectives/IKeyedPerspectiveStore.cs
  - src/Whizbang.Core/Perspectives/KeyedPerspectiveRunnerBase.cs
  - src/Whizbang.Generators/KeyedPerspectiveRunnerGenerator.cs
  - src/Whizbang.Generators.Shared/Models/KeyedModelDiscovery.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCorePerspectiveConfigurationGenerator.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresKeyedPerspectiveStore.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Keyed/KeyedRowKeyTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Keyed/RowsChangeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Keyed/KeyedPerspectiveRunnerBaseTests.cs
  - tests/Whizbang.Generators.Tests/KeyedPerspectiveRunnerGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/KeyedPerspectiveSchemaGenerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/KeyedPerspectiveIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/EFCorePerspectiveConfigurationGeneratorCoverageTests.cs
---

# Keyed Perspectives

A perspective keeps **one row per stream**: the row's key is the stream id. That stops working when one stream owns a
lot of row-shaped data, for example an aggregate that holds tens of thousands of per-item assignments, or a grid of
cells keyed by two ids. The choices used to be one huge document per stream, a separate stream per item, or snapshot
events that carry whole collections. A **keyed perspective** is the fourth choice: one stream projects into **many
rows**, and each row is addressed by the stream plus one or more **row-key parts** the model declares.

Events stay plain `IEvent`s, each carrying the owning stream's `[StreamId]` as every event does. All of the routing
lives in the perspective.

## Where it fits {#where-it-fits}

| Rows gather events from | Use |
|---|---|
| One stream, one row | [`IPerspectiveFor`](perspectives.md) |
| One stream, many rows | **Keyed perspective** (this page) |
| Many streams, one row per key | [`IGlobalPerspectiveFor`](multi-stream.md) |
| A foreign stream's event, many rows | [`IPerspectiveFanOutFor`](multi-stream.md#fan-out-from-another-stream) |
| A scope, uniform change | [Collective event](../messaging/collective-events.md) |

## The model declares its identity {#model}

The model names the stream it belongs to with `[StreamId]`, and its row-key parts with `[RowKey(Order = n)]`. The
stream is always the first key part; the row-key parts follow in their declared order.

```csharp{title="A model keyed by its stream and two ids" description="One row per (owner, level, criterion): the stream plus two row-key parts" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Keyed", "RowKey"] tests=["KeyedPerspectiveSchemaGenerationTests.Schema_AKeyedModel_HasTheStreamThenTheRowKeyPartsAsItsPrimaryKeyAsync"]}
public sealed record LevelCell {
  [StreamId]          public Guid OwnerId { get; init; }      // always the first key part
  [RowKey(Order = 1)] public Guid LevelId { get; init; }
  [RowKey(Order = 2)] public Guid CriterionId { get; init; }
  public string Content { get; init; } = "";
}
// generated: PRIMARY KEY (id, level_id, criterion_id), where id holds the stream id
```

The generator turns the declaration into the table:

- **The key parts are real columns.** Each `[RowKey]` property is a `NOT NULL` column named in snake_case
  (`level_id`, `criterion_id`), kept in the document as well. A filter on a key part reads the column.
- **A composite primary key, in the declared order.** The row's `id` column holds the stream id, as it does for every
  perspective table, and it leads the key: `PRIMARY KEY (id, level_id, criterion_id)`. The leading parts give
  index-backed filters for free: `id` alone serves every per-stream read, `(id, level_id)` serves "every cell of this
  level".
- **The Entity Framework mapping matches it** (`HasKey` over the stream and the key parts).
- **The key fields are the framework's.** After `Apply`, the framework writes the stream id and the routed key into the
  row, so a row can never disagree with its own key.

A key part is a `Guid`, a `string`, an `int` or a `long`, not nullable. The `[RowKey]` orders run from 1 with no gap.

:::note
The table's stream column is `id`, the column every perspective table keys its stream by. Keeping that name means every
per-stream statement the framework already runs (a purge, a rebuild of one stream) reaches a keyed table's rows
unchanged.
:::

### Key part types {#key-part-types}

A row-key part is a `Guid`, `string`, `int` or `long`, an enumeration, or a strongly typed id over one of those
scalars. An enumeration's column holds its underlying number; a strongly typed id's column holds the value it wraps, and
Entity Framework converts through its `Value` and `From`. A `[WhizbangId]` is a strongly typed id over a `Guid`.

```csharp{title="Strongly typed id and enumeration key parts" description="The column holds the scalar; the model and the lookups keep the types" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Keyed"] tests=["KeyedPerspectiveKeyTypesIntegrationTests.AStronglyTypedIdAndAnEnumPart_AreStoredAsTheirScalars_AndKeyTheRowAsync"]}
[WhizbangId]
public readonly partial struct SeatId;

public enum SlotKind { Morning = 1, Evening = 2 }

public sealed record Seat {
  [StreamId]          public Guid OwnerId { get; init; }
  [RowKey(Order = 1)] public SeatId SeatId { get; init; }   // uuid column
  [RowKey(Order = 2)] public SlotKind Kind { get; init; }   // integer column
  public int Uses { get; init; }
}

// The typed lookups take the part types:
Seat? seat = await store.GetAsync(ownerId, seatId, SlotKind.Morning);
```

## Routing an event {#routing}

A keyed perspective implements one interface per event, the way `IPerspectiveFor` and `[CollectiveApplyFor]` are
declared, and the generator discovers them without reflection.

| | `IRouteOne<TModel, TEvent>` | `IRouteMany<TModel, TEvent>` |
|---|---|---|
| Members | `RowKey(TEvent)` returns the key parts (a bare type for one part, or a tuple of the parts in `[RowKey]` order) + `TModel Apply(TModel, TEvent)` | `RowsChange<TModel> Change(TEvent)`: an update with setters and a predicate, or a delete with a predicate |
| Runtime | Loads the row (stream id, key), or a new one with defaults; runs `Apply`; upserts | One `UPDATE` or `DELETE ... WHERE id = @stream AND <predicate>`. No rows are loaded. |
| Rules | Same as today's `Apply`: pure | Same as `ICollectiveSpec`: the setters and the predicate translate to SQL |

Both interfaces extend `IKeyedPerspective<TModel>`, so implementing a route makes the perspective keyed; listing
`IKeyedPerspective<TModel>` as well is allowed and changes nothing.

```csharp{title="One-row and many-row routes on one perspective" description="AssignmentProposed and AssignmentApproved each change one row; LevelRemoved clears the level from every row of the stream in one statement" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Keyed", "IRouteOne", "IRouteMany"] tests=["KeyedPerspectiveRunnerGeneratorTests.Generator_ARouteOneAndARouteMany_RouteEachEventAsync", "KeyedPerspectiveIntegrationTests.ARouteOneEvent_CreatesThenUpdatesExactlyOneRowAsync", "KeyedPerspectiveIntegrationTests.ARouteManyUpdate_ChangesTheMatchingRowsOfItsStreamOnlyAsync"]}
public sealed record AssignmentRow {
  [StreamId]          public Guid OwnerId { get; init; }
  [RowKey(Order = 1)] public Guid ItemId { get; init; }
  public Guid? ProposedLevelId { get; init; }
  public bool IsApproved { get; init; }
}

public sealed class AssignmentRows :
  IRouteOne<AssignmentRow, AssignmentProposed>,
  IRouteOne<AssignmentRow, AssignmentApproved>,
  IRouteMany<AssignmentRow, LevelRemoved>,
  IRouteMany<AssignmentRow, AssignmentsReset> {

  // One row: pick the row, then a normal pure Apply.
  // On a new row, `current` arrives with defaults and the key fields already set by the framework.
  public Guid RowKey(AssignmentProposed e) => e.ItemId;
  public AssignmentRow Apply(AssignmentRow current, AssignmentProposed e) =>
    current with { ProposedLevelId = e.LevelId };

  public Guid RowKey(AssignmentApproved e) => e.ItemId;
  public AssignmentRow Apply(AssignmentRow current, AssignmentApproved e) =>
    current with { IsApproved = true };

  // Many rows: no C# Apply. One set-based UPDATE that the framework limits to this stream:
  //   UPDATE ... SET ... WHERE id = @stream AND (<predicate>)
  public RowsChange<AssignmentRow> Change(LevelRemoved e) =>
    RowsChange.Update<AssignmentRow>(
      where:   r => r.ProposedLevelId == e.LevelId,
      setters: s => s.SetProperty(r => r.ProposedLevelId, (Guid?)null));

  // Many rows removed: DELETE ... WHERE id = @stream AND (<predicate>)
  public RowsChange<AssignmentRow> Change(AssignmentsReset e) =>
    RowsChange.Delete<AssignmentRow>(where: r => r.IsApproved == e.Approved);
}
```

A two-part key returns a tuple of the parts, in `[RowKey]` order:

```csharp{title="A route to a two-part key" description="RowKey returns a tuple of the key parts in their declared order" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Keyed", "RowKey"] tests=["KeyedPerspectiveRunnerGeneratorTests.Generator_ATwoPartKey_PassesBothPartsInOrderAsync", "KeyedPerspectiveIntegrationTests.ATwoPartKey_IsReadBackByTheFullKeyAsync"]}
public sealed class LevelCells : IRouteOne<LevelCell, CellWritten> {
  public (Guid LevelId, Guid CriterionId) RowKey(CellWritten e) => (e.LevelId, e.CriterionId);
  public LevelCell Apply(LevelCell current, CellWritten e) => current with { Content = e.Content };
}
```

`RowKey` is found by name, beside the interface rather than on it, because no generic interface can declare a return
type that is "the model's key". The generator reads it at build time and checks that it returns the key parts' types
in order, so the call is typed and nothing is looked up at run time. `RowKey` reads only the event, so it may be `static`;
the runner calls an instance or a static `RowKey` alike.

A single `Route(e)` returning either one key or a predicate, sharing one C# `Apply`, was rejected: a many-row route would
then have to load and fold every matching row in memory.

### In stream order {#stream-order}

The perspective worker hands a keyed perspective's runner the stream's events in stream order, as it does for any
perspective, and the runner applies them in that order inside one transaction:

1. A **one-row** event loads its row (or makes a new one with the key fields set), runs `Apply`, writes the key fields
   back, and holds the row as pending. A second event for the same row in the batch starts from the pending row.
2. A **many-row** event first writes every pending one-row upsert of the stream, then runs its one statement, so it
   sees every earlier event of the stream. A later one-row event reads the row back after the statement.
3. At the end of the batch the remaining pending rows are written, and the cursor moves past the last event.

```mermaid{caption="A batch of a keyed perspective: one-row events fold into pending rows; a many-row event flushes them, then runs its one statement limited to the stream." tests=["KeyedPerspectiveIntegrationTests.OneRowThenManyRowThenOneRow_InOneBatch_ApplyInStreamOrderAsync"]}
flowchart LR
  A["AssignmentProposed item-1"] -->|"load or create, Apply"| P["pending rows"]
  B["AssignmentProposed item-2"] -->|"load or create, Apply"| P
  C["LevelRemoved"] -->|"flush pending first"| F[("assignment_row")]
  C -->|"UPDATE ... WHERE id = @stream AND ..."| F
  D["AssignmentApproved item-1"] -->|"reads the row after the UPDATE"| P
  P -->|"end of batch: upsert"| F
```

### Exactly once {#exactly-once}

The cursor moves in a transaction of its own after the rows commit, so a worker that stops between the two claims the
same events again. Each row records the last event that changed it, and the runner reads it before applying a one-row
event, by the same rule an ordinary perspective row is read with:

- An event the row already records is skipped.
- When a row records an event **after** one of the batch's (an inversion, or the batch replayed after a crash), the
  batch writes nothing and the stream's rows are derived again from its start, as an ordinary perspective rewinds.
- A many-row change skips every row that already records its event or a later one, so replaying it neither changes a
  row twice nor reaches a row that a later event changed.

A batch also runs under the write fences an ordinary row write carries: the stream's partition is held at the epoch its
work was claimed under, and a perspective that [never shows a stale order](rewind.md#order-guarantee) holds its cursor at
the generation the worker read. Both are taken at the start of the batch's transaction and held until it commits, so a
batch whose partition or cursor moved on writes nothing.

## Rebuild and rewind {#rebuild-and-rewind}

Rebuilding or rewinding one stream of a keyed perspective is one transaction: `DELETE ... WHERE id = @stream`, then the
stream replayed from its first event. Readers see the old rows or the new ones, never a mix, and every event that ever
touched a row is on the stream, so the result is exactly what live application wrote.

- **Rebuild** (in place, of named streams, or of every stream) replaces each stream's rows this way. A blue-green rebuild
  of a keyed perspective runs in place too, and the log says so; its streams are never written through the set-based
  batch, which writes one row per stream.
- **Rewind** for a late event replays the stream from its start. A keyed perspective keeps no snapshots, so there is no
  later point to start from; the triggering event only says why. When the stream holds no event the perspective reads,
  a rewind [has nothing to apply](rewind.md#a-replay-with-nothing-to-apply) and keeps the rows as they are. A rebuild
  still replaces them, so it removes the rows of such a stream.
- A stream archived through a prefix has no snapshot to start from, so a rebuild skips it unless it may read the
  archive, as it does for any perspective without a snapshot.

```csharp{title="Rebuilding a keyed perspective's stream" description="The stream's rows are deleted and the stream replayed from its start, in one transaction" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Keyed", "Rebuild"] tests=["KeyedPerspectiveRebuildIntegrationTests.RebuildingOneStream_ReproducesTheLiveRows_AndLeavesOtherStreamsAloneAsync"]}
// One stream, or every stream of the perspective: each stream's rows are replaced whole.
await rebuilder.RebuildStreamsAsync("MyApp.AssignmentRows", [ownerId]);
await rebuilder.RebuildInPlaceAsync("MyApp.AssignmentRows");
```

## Deleted rows {#deleted-rows}

{verified: KeyedPerspectiveSchemaGenerationTests.Schema_AKeyedModel_KeepsNoLives_ItsTableHasNoLifeColumnsAsync, EFCorePerspectiveConfigurationGeneratorCoverageTests.Generator_UniquePhysicalField_OfAKeyedModel_HasNoLiveFilterAsync}

A keyed model keeps **no lives**. An ordinary perspective's record has a live record and
[deleted records](perspectives-with-actions.md#soft-delete) beside it, keyed by `(id, deleted_id)`; a keyed model's
rows are the items of a collection its stream holds, keyed by the stream and the row-key parts. `RowsChange.Delete`
removes an item from that collection: the row is gone, as an item removed from a list is gone, and that is not deleting
the stream's record. So a keyed table has no `deleted_id` or `deleted_at` column, a
`[PhysicalField(Unique = true)]` value is unique across all its rows (no live-record filter), and its
[read contract](read-contract.md#deleted-records) has no `__lives` view.

## The reach catalog {#reach-catalog}

Each generated keyed runner registers, for every event type its perspective routes, how far the route reaches: **one
row** (`IRouteOne`) or **stream-wide** (`IRouteMany`, the whole stream's rows are touched). Events declare nothing; the
catalog (`KeyedReachCatalog`) is built from the perspectives of the service.

Maintenance reads it. An event type that a keyed perspective routes stream-wide is kept whole: it is stored without the
superseding and ephemeral flags, so neither reaper deletes it, and the superseding history walk leaves the type alone. A
perspective marked `[DangerouslyAllowManyRowRoutesOfReapedEvents]` opts its routes out, and the build refuses such a route
without it ([WHIZ203](../../operations/diagnostics/whiz203)).

## Reading the rows {#reading}

For each keyed model the generator emits typed lookups, by stream and by full key, on the keyed store and on a lens:

```csharp{title="Typed lookups of a keyed model" description="By stream, or by the stream and every row-key part" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Keyed", "Lenses"] tests=["KeyedPerspectiveIntegrationTests.TheTypedLookups_ReadByStreamAndByFullKeyAsync"]}
// The keyed store (IKeyedPerspectiveStore<LevelCell>)
LevelCell? cell = await store.GetAsync(ownerId, levelId, criterionId);
IReadOnlyList<LevelCell> cells = await store.ListAsync(ownerId);

// A lens (ILensQuery<LevelCell>), with the scope it applies
LevelCell? same = await lens.DefaultScope.GetAsync(ownerId, levelId, criterionId);
IReadOnlyList<LevelCell> all = await lens.DefaultScope.ListAsync(ownerId);
```

The lookups are extension methods generated beside the model, in its namespace, so they are typed by the model's own
key parts. The lens lookups filter on the key columns, which the primary key serves.

## Why it is safe for the rest of the framework {#why-it-is-safe}

Every row belongs to exactly one stream, and only that stream's events can reach it: the framework supplies the stream
id, and the route only picks the row-key parts. So:

- **Event store:** nothing changes. A routed event is an ordinary per-stream event, with no flag, sink or special
  handling.
- **Rebuild and rewind:** `DELETE ... WHERE id = @stream`, then replay the stream. Every event that ever touched those
  rows is on it.
- **Cursors** stay per (stream, perspective). Archiving, gap detection and redelivery are unchanged.
- **One-row versus many-row:** a many-row event means "the whole stream's rows were touched". Which events route to one
  row and which to many is known at build time from the perspective, not from the event.
- **Key order:** the primary key's leading parts give index-backed filters for free. `id` alone serves rebuild and
  per-stream reads; `(id, level_id)` serves "remove a level".

## What the build checks {#build-checks}

The generator refuses a keyed perspective it could not run as written, with [WHIZ194](../../operations/diagnostics/whiz194),
and generates no runner for it:

| Rule | Why |
|---|---|
| The model has a `[StreamId]` of type `Guid` and at least one `[RowKey]` | The table's key is the stream plus the row-key parts |
| `[RowKey]` orders run 1, 2, 3 ... with no gap or repeat | The order is the primary key's column order |
| A key part is a `Guid`, `string`, `int`, `long`, an enumeration, or a strongly typed id over one of them (a `[WhizbangId]`, or a type with a public `Value` and a static `From`), not nullable | A primary key column is never null and holds a scalar: an enumeration is stored as its number and a strongly typed id as the value it wraps |
| Each `IRouteOne` event has a `RowKey(TEvent)` returning the key part, or a tuple whose elements are named after the parts and typed as them, in `[RowKey]` order | The runner calls it to pick the row; the names make two swapped parts of one type visible |
| The key properties can be set on a copy: the model is a record, or the properties are settable | The framework writes the key fields after `Apply` |
| The model has an accessible parameterless constructor | A new row is created with defaults and its key fields |
| The model declares no other `[PhysicalField]` or `[VectorField]` | Promoted fields beside the key parts are not written by the keyed store yet |
| The perspective keys one model, and does not also implement `IPerspectiveFor`, `IPerspectiveWithActionsFor` or `IGlobalPerspectiveFor` | Every event of a keyed perspective has a route |

An analyzer checks what the routes do:

| Diagnostic | Rule |
|---|---|
| [WHIZ199](../../operations/diagnostics/whiz199) (error) | An `Apply` or a many-row setter never assigns a `[StreamId]` or `[RowKey]` property: the framework writes them |
| [WHIZ203](../../operations/diagnostics/whiz203) (error) | An `IRouteMany` event is not `[Superseding]` or ephemeral, unless the perspective is marked `[DangerouslyAllowManyRowRoutesOfReapedEvents]` |
| [WHIZ204](../../operations/diagnostics/whiz204) (info) | A many-row predicate that does not filter the leading key part, with no `[Indexed]` field, reads every row of the stream |

## Current limits {#limits}

- **The integrity engine** does not read the reach catalog yet: a stream-wide event is checked as any other event of
  its stream.
- **EF Core Postgres only.** The keyed store, its table and its typed lookups are provided by the EF Core Postgres driver;
  a project that uses a Dapper driver is refused at build time ([WHIZ205](../../operations/diagnostics/whiz205)).
- **No other promoted fields.** A keyed model's only columns besides the document are its key parts.
- A many-row change follows the [collective rules](../messaging/collective-events.md). Its setters are a constant, or a
  comparison of a property with a value; a computed value such as a conditional is not translated. Its predicate is
  equality and ordering comparisons joined by `&&`, and `Contains`; a negation such as `!r.IsApproved` is not
  translated, so compare the field with a value instead.

## Further Reading

- [Perspectives](perspectives.md): single-stream perspectives (`IPerspectiveFor`)
- [Multi-Stream Perspectives](multi-stream.md): global perspectives and fan-out
- [Physical Fields](physical-fields.md): promoted columns, which the key parts are
- [Collective Events](../messaging/collective-events.md): the setter and predicate rules a many-row change follows

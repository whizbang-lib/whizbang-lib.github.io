---
title: EF Core Under Native AOT - Generated, Precompiled Queries
category: Architecture & Design
order: 41
tags: native-aot, aot, efcore, precompiled-queries, compiled-model, source-generation, lenses, graphql, subject-data-protection
---

# EF Core Under Native AOT: Generated, Precompiled Queries

A service on Whizbang's EF Core stores cannot run as a native AOT executable today. EF Core 10 runs under native AOT
only with a **compiled model** and with **every query precompiled at build time**; any other query throws when it runs.
Whizbang's queries live in its own assemblies and are composed at run time, so EF Core never precompiles them. This
proposal moves the queries Whizbang owns to places EF Core can precompile, decides what happens to the query surfaces
consumers compose themselves (lenses, REST, GraphQL), and keeps the protected-member guard unbypassable when queries
stop passing through Whizbang's run-time query compiler.

:::planned
Unreleased design proposal for [whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), option A
(native AOT ready), implementation route A2: generate Whizbang's queries into the consumer's project, where EF Core's
query precompiler can intercept them. Nothing here is built yet. The current state is on the
[Native AOT](../v1.0.0/operations/deployment/native-aot#efcore) page.
:::

## Where this starts {#context}

The owner chose option A on #3105: the EF Core path becomes native AOT ready. The first wave of that work (branch
`aot/3105`) made the **compiled model** work: the jsonb containment markers moved from `HasDbFunction(...).HasTranslation(...)`
to a method-call translator plugin, framework documents stopped needing Npgsql dynamic JSON, and value converters a
compiled model re-creates call public members. `dotnet ef dbcontext optimize` now produces a compiled model for a
generated Whizbang context.

That wave also established why **precompiled queries** are not a mechanical fix. This proposal starts from there and
from a spike that re-verified each constraint end to end (below).

## What EF Core can precompile {#constraints}

Verified against the EF Core 10 sources (`QueryLocator`, `PrecompiledQueryCodeGenerator`, `QueryCompiler`,
`DbContextOperations`) and by the spike:

1. **A query is precompiled only when it is one fluent LINQ chain, rooted at a local, field, property or method
   result typed as a `DbContext`, ending in a terminal operator** (`ToListAsync`, `FirstOrDefaultAsync`,
   `ExecuteDeleteAsync`, ...), **in a syntax tree of the project the optimize step loads.** A query in a referenced
   assembly is never seen. A chain that starts from an `IQueryable` a method returned
   (`lens.Query.Where(...).ToListAsync()`) is reported as `DynamicQueryNotSupported`. So is a chain rooted at a
   **method parameter**, even one typed as the context: `QueryLocator.IsDbContext` accepts local, property, field and
   method symbols, not parameters. **Every value the chain reads must be a local that flows into it**: EF's
   `CSharpToLinqTranslator` accepts lambda parameters, type names, the context and captured locals, and throws
   `UnreachableException: IdentifierName of type ParameterSymbol` on a method parameter anywhere in the chain, the
   `CancellationToken` passed to the terminal operator included. The spike hit both; a generated method copies its
   context and every argument into locals and writes the chain over them.
2. **A query EF cannot precompile in the consumer's own project fails the whole optimize step**, and with it the
   build. Precompilation errors are collected and thrown together (`DbContextOperations.PrecompileQueries`). So a
   consumer's existing lens code does not merely stay JIT-only: until it changes, it stops the consumer from
   precompiling anything.
3. **Under native AOT, a query that was not precompiled throws** (`QueryNotPrecompiled`, from
   `QueryCompiler.ExecuteCore`). There is no fallback. `EF.CompileAsyncQuery` skips the guard but is not supported
   under native AOT and is not a route.
4. **The compiled query is produced by the context's own `IQueryCompiler.PrecompileQuery`, at build time.** EF resolves
   `IQueryCompiler` from the design-time context and calls `PrecompileQuery` for each located query. It does not call
   `ExtractParameters`, which is where Whizbang's `ProtectedQueryCompiler` applies the protected-member guard today, and
   it never calls the run-time compiler again once the interceptor exists.
5. **Parameter extraction is generated from the source lambda, not from the compiled query.** The interceptor's code
   that reads captured variables is derived from the query as written (`ExpressionTreeFuncletizer.CalculatePathsToEvaluatableRoots`
   over the original operator call). A build-time rewrite that adds a new client-evaluated value (as the hashed-lookup
   rewrite does) would leave the compiled query asking for a parameter the interceptor never supplies. Rewrites at
   precompile time can **refuse**, never **add parameters**.
6. **Query-time state is frozen at build time.** Expression interceptors, translation preprocessors and the method
   translator plugins run inside `PrecompileQuery`, so whatever static switch or registry they read is read once, in
   the design-time process. `JsonbContainmentSwitch` is such a switch.
7. **The optimize step sees source generator output only when the generator can be found without the build's
   settings.** It opens the project in an MSBuild workspace created with a single global property
   (`_EFGenerationStage`): no `Configuration` (so Debug) and none of the publish's `-p:` properties, although
   environment variables do reach it. A generator referenced as a project is looked for at its Debug output, which a
   Release publish never built, and the optimize step fails with the consumer's own code not compiling (`CS0103` on
   every generated name). A generator delivered as a NuGet package (an `Analyzer` item at a fixed path) is found. The
   spike reproduced both. Whizbang's generators reach consumers as packages; its own samples and test hosts reference
   them as projects and need the package-shaped reference (or a Debug build of the generators) to precompile.
   **The generated file must also have the same path in both compilations.** EF writes path-based interceptors
   (`[InterceptsLocation(@"<path>", line, column)]`), and the workspace places generated files under
   `obj/Debug/<tfm>/generated/...` while the publish compiles them under `obj/Release/<tfm>/<rid>/...`, so every
   interceptor on a generated file fails with `CS9139: compilation does not contain a file with path`. Setting
   `CompilerGeneratedFilesOutputPath` to one configuration- and RID-independent directory (outside the project's
   `Compile` glob) makes the paths agree; the spike confirmed both outcomes.
8. **EF Core 10 cannot precompile a query over a generic entity type.** For `PerspectiveRow<OrderView>` its code
   generator writes the CLR name into identifiers: `UnsafeAccessor_..._PerspectiveRow`1_Id_Set(instance) = ...` and
   `var ...PerspectiveRow<...OrderView>PrimaryKeyProperties = ...`, which do not compile, so the consumer's publish
   fails. The compiled model for the same type compiles; only the query interceptors break. Every Whizbang perspective
   row is `PerspectiveRow<TModel>`. A row class deriving from `PerspectiveRow<TModel>` fails the same way (the
   accessors are named after the declaring type); a non-generic row class declaring its own members works. **And a
   no-tracking query fails even over a non-generic entity**: with `AsNoTracking()`, EF names a variable after the
   entity's full CLR name (`var spikeConsumer.OrderViewRowPrimaryKeyProperties = ...`). Whizbang's lens reads are
   all no-tracking. And **a tracking query over a sealed entity class does not compile**: EF emits
   `((IInjectableService)instance).Injected(...)`, which is `CS0030` when the class is sealed. `PerspectiveRow<TModel>`
   is not sealed; `EventStoreRecord` and `EventBodyRecord` are. **A `List<string>` inside a JSON complex type** gets
   a field `UnsafeAccessor` declared to return by value, which the runtime rejects with `BadImageFormatException`
   when the query first runs (`PerspectiveScope.AllowedPrincipals` is such a list; an array works). **And a
   precompiled query can return wrong rows**: a predicate that switches itself off on a null captured value
   (`o == null || r.X == o`) is precompiled as `r.X IS NULL` for a null `o`, so it returns fewer rows than the same
   query on the JIT, with no error. The spike hit all six. Related EF fixes for precompiled code generation (dotnet/efcore#39062 identifier sanitizing,
   #39174 and #39236 value-converter shapers) are milestoned for EF Core 12.0, not serviced into 10.0; whether #39062
   also covers accessor names of generic types is unverified. See decision D12, which lists every defect the spike found.
9. **EF Core 10 writes the path-based interceptor form, which the .NET 11 compiler reports as unsupported**
   (`CS9270: 'InterceptsLocationAttribute(string, int, int)' is not supported. Move to 'InterceptableLocation'`).
   Today it is a warning and the interceptors still bind. A compiler that turns it into an error would stop every
   precompiled query until EF moves to the checksum-based form, which would also remove the path problem above.
10. **Every located query is precompiled against every context optimized.** The locator does not check which context
   type a chain is rooted at (EF's own TODO, dotnet/efcore#33866). A project with two contexts would try to precompile
   each context's queries against the other.

## The spike {#spike}

A throwaway spike on branch `aot2/3105-a2` (`spikes/3105-precompiled-queries`, commit `1d6e688fc`) proves the
core idea, and it is where constraints 1, 2, 7 and 8 were found; the others come from reading EF Core's sources. It has a source generator standing
in for Whizbang's (`QueryGen`: for each model marked `[GenerateQueries]` it emits fixed chains rooted at the
consumer's context, with a tenant guard written into each chain), a library standing in for the EF Core driver with a
generic library-owned query as the negative control, and a consumer-shaped service that publishes with `PublishAot`
through EF Core's MSBuild tasks. It was published on a Linux build server and run as a native executable against
PostgreSQL 17.

The native run (spike runs 12 and 13, SDK 11.0.100, EF Core 10.0.16, Npgsql EF Core 10.0.0, `AllowedPrincipals` as
`string[]`, see the table below):

```text{title: "Native run of the spike consumer" description: "Generator-emitted queries precompiled at publish and run in a native AOT executable; the library-owned query refuses to run; one precompiled filter returns wrong rows." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "precompiled-queries", "spike"]}
SpikeConsumer: ELF 64-bit LSB pie executable, x86-64, ... stripped
RuntimeFeature.IsDynamicCodeSupported = False
PASS: running as native AOT (no dynamic code)
PASS: SaveChanges inserted two rows through the compiled model
PASS: generated GetByIdAsync (precompiled) returns the tenant's own row
PASS: generated GetByIdAsync applies the guard: tenant A cannot read tenant B's row
PASS: generated ByCustomerAsync filters on a jsonb member and the guard
  library query threw InvalidOperationException: Query wasn't precompiled and dynamic code isn't supported with NativeAOT.
PASS: library-owned generic query is NOT precompiled and refuses to run natively (negative control)
FAIL: fixed-chain scope filter with a null organization switches that predicate off (got 1, want 2)
PASS: fixed-chain scope filter with an organization applies it (got 1, want 1)
PASS: principal filter (jsonb array Any/Contains) precompiled (got 1, want 1)
PASS: in-chain client-evaluated call is evaluated natively (got 1, want 1)
PASS: projection to a named record (got 3, want 3)
PASS: projection to an anonymous type (got 7, want 7)
PASS: ExecuteDeleteAsync precompiled (deleted 1, want 1)
SPIKE RESULT: FAIL (1)
```

The interceptors EF wrote bind to the generator's file (`[InterceptsLocation(@".../artifacts/sg/QueryGen/QueryGen.QueryGenerator/OrderViewQueries.g.cs", 14, 62)]`)
and carry the guard in their SQL (`WHERE w.id = @key AND (w.scope ->> 'TenantId') = @tenant`).

One check fails natively, and it matters more than the passes: `Where(r => r.Scope.TenantId == t && (o == null ||
r.Scope.OrganizationId == o))` with `o` null returns 1 row natively and 2 on the JIT. The precompiled SQL for a null
`o` is `WHERE (w.scope ->> 'TenantId') = @t AND (w.scope ->> 'OrganizationId') IS NULL`: EF Core 10's precompiler
dropped the `o == null ||` switch. A precompiled query can return different rows from the same query on the JIT, with
no error. This changes the lens design ([scope filters](#lenses)) and is why every generated query needs a native
acceptance test, not only a JIT one.

```text{title: "Same program, JIT, no interceptors (spike run 14)" description: "The null-switched scope filter returns the correct rows on the JIT; the first two lines fail because this run is not native." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "precompiled-queries", "spike"]}
RuntimeFeature.IsDynamicCodeSupported = True
FAIL: running as native AOT (no dynamic code)
FAIL: library-owned generic query should not run natively, but returned a row
PASS: fixed-chain scope filter with a null organization switches that predicate off (got 2, want 2)
```

To get there, the spike had to work around each of these, in order; each is a constraint above with the evidence:

| Run | Failure | Cause | Spike workaround | For Whizbang |
|---|---|---|---|---|
| 1-3 | `CS0103` on every generated name inside the optimize step | Workspace evaluates Debug without the publish's properties; project-referenced generator not found (constraint 7) | Generator referenced as a plain `Analyzer` item | Packages are fine; repo samples and test hosts need the package-shaped reference |
| 3 | `Dynamic LINQ queries are not supported` on every chain | Chain rooted at a method parameter (constraint 1) | Root at a local | Generator copies the context into a local |
| 4 | `UnreachableException: IdentifierName of type ParameterSymbol` | Any method parameter in the chain, `CancellationToken` included (constraint 1) | Every input copied into a local | Same, in every generated method |
| 5-6 | Backticks in generated identifiers | Generic entity type `PerspectiveRow<TModel>` (constraint 8) | Non-generic row class per model | Decision D12 |
| 8 | Same, with a derived row class | Accessors named after the generic declaring type | Row class declaring its own members | Decision D12 |
| 8 | `var spikeConsumer.OrderViewRowPrimaryKeyProperties` | `AsNoTracking()` (constraint 8) | Tracking queries in the probes | Decision D12; lens reads are no-tracking |
| 9 | `CS9139: compilation does not contain a file with path` | Generated-file path differs between workspace and publish (constraint 7) | `CompilerGeneratedFilesOutputPath` pinned | The Whizbang package sets it |
| 9 | `CS0030` casting to `IInjectableService` | Sealed entity class in a tracking query (constraint 8) | Unsealed row class | `EventStoreRecord`/`EventBodyRecord` are sealed (D2 avoids it) |
| 10 | `BadImageFormatException` at run time | EF emits a by-value field `UnsafeAccessor` getter for a `List<string>` inside a JSON complex type | `string[]` instead of `List<string>` | `PerspectiveScope.AllowedPrincipals` is `List<string> { get; set; }`: change its type, or wait for an EF fix |
| 11 | `KeyNotFoundException` in `RelationalParameterProcessor.VisitFromSql` | `Database.SqlQuery<long>($"...")` in the consumer's project | none | Supports D2: raw SQL goes through Npgsql, not `SqlQuery` |
| 11 | `Dynamic LINQ queries are not supported` on `LensLike(context).Where(...).ToListAsync()` | Lens-shaped composition (constraint 2) | expected | Every consumer lens composition must change before precompiling |
| 12-14 | 1 row natively, 2 on the JIT | Null-switched predicate precompiled as `IS NULL` (constraint 8) | none: recorded | One chain per scope filter combination; native acceptance tests |

Every one of these is a defect or limit of EF Core 10's precompiler, found with a model a fraction of the size of a
generated Whizbang context. Phase 0 repeats the spike against a real generated Whizbang context before any phase that
depends on precompilation starts.

## Design overview {#overview}

Every query Whizbang runs through EF Core today goes to one of three homes:

| Home | For | Why |
|---|---|---|
| **SQL in the library, over the context's Npgsql connection** | Infrastructure queries over fixed tables: the event store, the work coordinator, the collective adapter, snapshots | Their shape never depends on a consumer type. The SQL already exists for the Dapper driver in `Whizbang.Data.Postgres`, and most of the coordinator already runs raw Npgsql. Nothing to generate, nothing to precompile, and every test stays in the library. |
| **Generated into the consumer's project as fixed chains** | Queries typed by a consumer's perspective model: perspective store reads, upsert reads, purges, keyed lookups, declared lens queries, generated REST endpoints | They are generic over the model today, so they can only be closed in the consumer's compilation, where the model type and the context type are known. That is where EF Core's locator looks. |
| **JIT-only** | Queries whose shape is decided per request: `ILensQuery<T>.Query` composition, HotChocolate filtering and sorting, the filterable event store query, `LensQueryConnectionExtensions.ExecuteSqlAsync` | No finite set of chains exists to precompile. They keep working on the JIT and are refused at build time under native AOT, with a diagnostic naming the replacement. |

The library keeps one rule for the generated home: **a store in the library never builds a query; it calls a
generated query object the consumer's registration hands it.** The generic stores stay generic; what they need from a
model is an interface (`IPerspectiveRowQueries<TModel>`) whose implementation is generated, closed over the model and
the context, and registered without reflection, the same way the generated registration already wires every other
per-model service.

## Inventory of library query sites {#inventory}

Mechanically derived: a scan of the compiled IL of `Whizbang.Data.EFCore.Postgres.dll` for every call into
`System.Linq.Queryable`, EF Core's queryable extensions, `DbSet<T>.Find*`, `DbContext.Set<T>` and
`Database.SqlQuery*`, with lambdas and async state machines attributed back to the method that declared them
(`spikes/3105-precompiled-queries/QueryInventory` on branch `aot2/3105-a2`). Then sanity-checked against the source,
and extended by hand with the query code Whizbang's generators already emit into consumer projects, which no library
scan can see.

The scan finds **61 methods** in `Whizbang.Data.EFCore.Postgres` that call a query API (the same 61 on two runs).
Checked against a source search of the driver for query roots and terminal operators, file by file: every source
site falls inside one of the 61, and the scan also finds the composing helpers (scope filters, expiry, vector and
discriminator operators) that a search for terminal operators misses. `Whizbang.Data.EFCore.Custom` has no query
sites.

| Component (methods) | Methods | Shape today | Home under AOT | Generated or replacement shape |
|---|---|---|---|---|
| `EFCorePostgresPerspectiveStore<TModel>` (7) | `_readRowAsync`, `_loadAsync`, `_loadManyAsync`, `GetMetadataByStreamIdAsync`, `_deleteHeldAsync`, `PurgeAsync`, `PurgeByPartitionKeyAsync` | Generic over the model; `FirstOrDefaultAsync` by id, `Contains` over ids, `ExecuteDeleteAsync` | Generated | `IPerspectiveRowQueries<TModel>`: `FindAsync`, `FindTrackedAsync`, `FindManyAsync`, `FindMetadataAsync`, `DeleteAsync`, one chain each |
| `BaseUpsertStrategy` (1) | `_upsertCoreInnerAsync` | Generic; tracked read before update | Generated | `FindTrackedAsync` (same interface) |
| `EFCorePostgresKeyedPerspectiveStore<TModel>` (4) | `_rows`, `_readRowAsync`, `_readAsync`, `ListAsync` | Generic; a key predicate built as an expression per key part (`_overRow`) and composed on `_rows()` | Generated | `IKeyedPerspectiveRowQueries<TModel>`: `GetAsync(stream, key parts)`, `ListAsync(stream)`, with the key parts written as parameters |
| `EFCorePostgresLensQuery` scope access: `ScopedAccessHelper` (1), `FilteredScopedAccess<T>` (2), `UnfilteredScopedAccess<T>` (2), `PrincipalFilterExtensions` (2), `LensExpiryFilter` (1) | `get_Query`, `GetByIdAsync`, `ApplyFilterInfo`, `FilterByPrincipals`, `FilterByUserOrPrincipals`, `Apply` | Composes scope and expiry filters per caller onto an `IQueryable` | `GetByIdAsync`: generated. `Query`: JIT-only | Lens `GetByIdAsync` per model with the scope chain written in; composition replaced by declared `[LensQuery]` methods |
| `EFCoreFilterableLensQuery<T>` (7) | `get_Query`, `GetByIdAsync`, `_applyFilterInfo`, and the same on its nested scoped accesses | Same as above, for the filterable lens | Same as above | Same as above |
| `MultiModelScopeHelper` (2) | `GetQuery`, `GetByIdAsync` | Multi-model lenses; `Set<PerspectiveRow<T>>` by type | `GetByIdAsync`: generated per model. Joins: JIT-only | Declared joins in a later phase |
| `VectorSearchExtensions` (7), `SharedVectorSearch` (1), `PolymorphicQueryExtensions` (2) | `OrderByCosineDistance`, `WithinL2Distance`, `TryOrder`, `WhereDiscriminatorIn`, ... | Operators a consumer composes into a lens query | JIT-only as free composition | Options on a declared query (`[LensQuery(OrderByVector = ...)]`, a discriminator parameter) |
| `EFCoreEventStore<TDbContext>` (12) | `ReadAsync`, `ReadPolymorphicAsync`, `ReadPolymorphicManyAsync`, `GetEventsBetweenAsync`, `GetCommitSequenceAsync`, `GetCommitSequencesAsync`, `_bodyAwareRows`, `_afterInStream`, `_betweenInStream`, `_readManyAfterAnchorsAsync`, `_readManyIntoAsync`, `_getEventsBetweenPolymorphicCoreAsync` | Fixed types; composed helpers; `select new EventRow`, anonymous projections, `GroupJoin`/`SelectMany` | Library SQL (D2) | Npgsql commands with hand-written readers; SQL shared with the Dapper driver where it exists |
| `EFCoreFilterableEventStoreQuery` (3) | `get_Query`, `GetStreamEvents`, `GetEventsByType` | Consumer-facing `IQueryable` over events with scope filters | JIT-only | Fixed operations (by stream, by type) can move to library SQL if wanted |
| `EFCoreWorkCoordinator<TDbContext>` (4) | `GatherStatisticsAsync`, `GetOrphanedLifecycleEventsAsync`, `GetPerspectiveCursorAsync`, `_logCheckpointDiagnosticAsync` | `Database.SqlQueryRaw<T>` with SQL built at run time, unmapped result types | Library SQL | Npgsql commands and readers, like the rest of the coordinator |
| `EFCoreCollectiveAdapter<T>` (1), `EFCoreCollectiveQuery` (1) | `_executeOneBatchAsync`, `Of<TOther>` | `SqlQueryRaw<CollectiveApplyBatchRow>`; `Of<T>()` hands a consumer an `IQueryable` | Adapter: library SQL. `Of<T>()`: JIT-only | Npgsql reader; cohort queries as declared queries later |
| `LensQueryConnectionExtensions` (1) | `_executeWithContextAsync` | `Database.SqlQuery<TResult>` into a consumer type | JIT-only | `GetConnectionAsync` plus an Npgsql command |

Emitted into consumer projects by Whizbang's generators today (not in the library assembly, found by searching the
generators for query operators):

| Generator | Emitted code | Today | Under AOT |
|---|---|---|---|
| `EFCoreServiceRegistrationGenerator` | `{Model}KeyedLookups.GetAsync` / `ListAsync` over `IScopedLensAccess<T>` | `FirstOrDefaultAsync(Queryable.Where(lens.Query, ...))`: rooted at a returned `IQueryable`, in static-call syntax | Rewritten as a rooted chain through the generated keyed query class; as emitted today it would fail a consumer's precompilation |
| `RestLensEndpointGenerator` | REST lens endpoints | Filters, ordering, `CountAsync`, `Skip`/`Take` composed on `_lens.DefaultScope.Query` per request | Declared request shapes, each a rooted chain (D6); as emitted today it would fail a consumer's precompilation |

Outside the EF Core driver, `Whizbang.Transports.HotChocolate` hands lens `IQueryable`s to HotChocolate, which applies
filtering, sorting and paging and executes them; see [GraphQL filters](#graphql). Change tracking (`Add`, `Update`,
`Remove`, `Set<T>().Local`) and `SaveChangesAsync` are not queries and are not listed.

## Perspective stores {#perspective-stores}

`EFCorePostgresPerspectiveStore<TModel>`, `EFCorePostgresKeyedPerspectiveStore<TModel>` and `BaseUpsertStrategy`
read and delete `PerspectiveRow<TModel>` through `context.Set<PerspectiveRow<TModel>>()`. For each perspective model
the EF generator already knows (it emits the model's table mapping), it emits a query class in the consumer's project:

```csharp{title: "Generated per perspective model (sketch)" description: "Fixed chains closed over the model and the consumer's context; the library store calls them through an interface." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "precompiled-queries", "source-generation", "perspectives"]}
// <auto-generated/> by Whizbang.Data.EFCore.Postgres.Generators
internal sealed class OrderViewRowQueries : IPerspectiveRowQueries<OrderView> {
  public Task<PerspectiveRow<OrderView>?> FindAsync(DbContext db, Guid id, CancellationToken ct) {
    var context = (OrderDbContext)db;
    var key = id;
    var token = ct;
    return context.Set<PerspectiveRow<OrderView>>().AsNoTracking()
      .Where(r => r.Id == key)
      .FirstOrDefaultAsync(token);
  }

  public Task<PerspectiveRow<OrderView>?> FindTrackedAsync(DbContext db, Guid id, CancellationToken ct) {
    var context = (OrderDbContext)db;
    var key = id;
    var token = ct;
    return context.Set<PerspectiveRow<OrderView>>()
      .Where(r => r.Id == key)
      .FirstOrDefaultAsync(token);
  }

  public Task<List<PerspectiveRow<OrderView>>> FindManyAsync(DbContext db, Guid[] ids, CancellationToken ct) {
    var context = (OrderDbContext)db;
    var keys = ids;
    var token = ct;
    return context.Set<PerspectiveRow<OrderView>>().AsNoTracking()
      .Where(r => keys.Contains(r.Id))
      .ToListAsync(token);
  }

  public Task<int> DeleteAsync(DbContext db, Guid id, CancellationToken ct) {
    var context = (OrderDbContext)db;
    var key = id;
    var token = ct;
    return context.Set<PerspectiveRow<OrderView>>()
      .Where(r => r.Id == key)
      .ExecuteDeleteAsync(token);
  }
}
```

The sketch, like the lens and guard sketches below, uses today's row type and `AsNoTracking()`. Under EF Core 10
neither precompiles (constraint 8); what the generated code maps and how it reads without tracking follows decision
D12.

Rules the generator follows, each from a constraint above:

- **Root at a local of the concrete context type, and read every input from a local.** The library store passes its
  `DbContext`; the generated method copies it into a local typed as the consumer's context, copies each argument
  (the cancellation token included) into a local, and writes the chain over those locals. A parameter anywhere in the
  chain fails precompilation (constraint 1), and so does a cast written inline (`((OrderDbContext)db).Set<...>()` has
  no symbol). The locals cost nothing at run time; they exist for EF's translator.
- **One chain per method, no helpers.** Today's stores compose shared helpers (`LensExpiryFilter.Apply`, `_rows()`,
  `_bodyAwareRows`); each generated method writes the composed chain out in full.
- **No anonymous types and no `Expression.New`/`Expression.Bind` built in code.** Projections are to scalars or to
  public named records the library defines.
- **Hoist client-side computation out of the chain** into a local before the query, so the chain captures only
  variables. EF can evaluate an in-chain call natively (it emits an interpreted `Expression.Compile`), but a hoisted
  local is cheaper, trim-safe, and the shape the guard needs (below).
- **Deterministic output.** The interceptors EF writes locate call sites by file path and position. Generated output
  that differs between the optimize step's compilation and the real build would leave a stale interceptor.

`Set<T>().Local` lookups and `Add`/`Update`/`Remove` stay in the library: they are change tracking, not queries, and run
natively on a compiled model (the spike inserts through `SaveChangesAsync`).

## Lens queries {#lenses}

### What survives under AOT

`ILensQuery<TModel>` hands consumers an `IQueryable` (`DefaultScope.Query`, `Scope(QueryScope.X).Query`) and lets them
compose anything. That surface cannot be precompiled: the chain starts from a returned `IQueryable` (constraint 1), and
the library applies scope filters by composing different `Where` calls per caller (tenant, organization, customer,
user, principals, or the user-or-principal combination). Under native AOT the consumer-facing query API becomes
**generated lens query methods from declared query shapes**:

```csharp{title: "Declaring lens queries (sketch)" description: "A consumer declares the shapes it needs; the generator emits one fixed, precompilable chain per shape with the scope and expiry filters written in." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "lenses", "source-generation"]}
public partial interface IOrderLensQueries : ILensQueries<OrderView> {
  [LensQuery]
  Task<IReadOnlyList<OrderView>> ByCustomerAsync(string customer, CancellationToken ct);

  [LensQuery(OrderBy = nameof(OrderView.PlacedAt), Descending = true)]
  Task<IReadOnlyList<OrderView>> RecentByStatusAsync(OrderStatus status, int take, CancellationToken ct);
}

// Used like any lens; the scope comes from the lens, as today.
var recent = await lens.DefaultScope.Queries<IOrderLensQueries>().RecentByStatusAsync(OrderStatus.Open, 20, ct);
```

The parameter names bind to model members (`customer` to `OrderView.Customer`), with `[LensQuery]` options for
ordering, paging and comparison operators. The generator reports a diagnostic for a parameter that binds to no member,
an operator EF cannot translate on that member's mapping, or a protected member the query may not filter on.

### Scope filters: one chain per filter combination

The obvious shape, one chain holding every scope predicate with each switched off by a null value
(`organization == null || r.Scope.OrganizationId == organization`), **returns wrong rows when precompiled by EF Core
10.** The spike ran exactly that predicate natively: with `organization` null it returned 1 row instead of 2, and the
interceptor shows why. EF emitted two SQL variants, and the one for a null `organization` is
`... AND (w.scope ->> 'OrganizationId') IS NULL`: the `organization == null ||` switch was dropped and the comparison
became an `IS NULL` test. The same program on the JIT, without interceptors, returns the correct 2 rows (spike run 14),
so this is EF's precompiled path disagreeing with its own run-time path. A scope filter that silently changes meaning is not acceptable
for an access filter, so the generator does not use the switch-off pattern.

Instead the generator emits **one chain per scope filter combination** and selects one with a `switch` on the
combination `ScopeFilterBuilder` computes (which filters apply, given the `QueryScope` and which values the caller's
context has):

```csharp{title: "Scope filters as a switch over fixed chains" description: "Each reachable combination of scope filters is its own precompiled chain; no predicate depends on a null check of a parameter." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "lenses", "scope"]}
// context, now, tenant, organization, user, value and token are locals (constraint 1).
return filters switch {
  ScopeFilters.None => context.Set<PerspectiveRow<OrderView>>()
    .Where(r => r.ExpiresAt == null || r.ExpiresAt > now)
    .Where(r => r.Data.Customer == value)
    .ToListAsync(token),
  ScopeFilters.Tenant => context.Set<PerspectiveRow<OrderView>>()
    .Where(r => r.ExpiresAt == null || r.ExpiresAt > now)
    .Where(r => r.Scope.TenantId == tenant)
    .Where(r => r.Data.Customer == value)
    .ToListAsync(token),
  ScopeFilters.Tenant | ScopeFilters.Organization => context.Set<PerspectiveRow<OrderView>>()
    .Where(r => r.ExpiresAt == null || r.ExpiresAt > now)
    .Where(r => r.Scope.TenantId == tenant && r.Scope.OrganizationId == organization)
    .Where(r => r.Data.Customer == value)
    .ToListAsync(token),
  // ... one arm per reachable combination; the generator enumerates them from QueryScope
  _ => throw new UnreachableException(),
};
```

The reachable combinations are bounded (seven `QueryScope` values, each filter applied only when the caller's
context has its value), so the generator enumerates them, and a generator test fails when a combination
`ScopeFilterBuilder` can produce has no arm. `r.ExpiresAt == null` compares a column, not a parameter, and is
unaffected. "No principals means no access" stays a dedicated arm that returns no rows without querying.

### What happens to `ILensQuery<T>.Query`

It stays, on the JIT. Under native AOT it would throw at run time, and composing on it in the consumer's project would
fail precompilation at build time, so the library adds a Whizbang analyzer diagnostic on any terminal operator over a
lens `IQueryable` in a project that publishes with `PublishAot`, pointing at `[LensQuery]`. The obsolete
`ILensQuery<T>.Query` and multi-model `Query<T>()` members go away with this change rather than being carried into a
second query model.

### Multi-model lenses and joins

`ILensQuery<T1, ..., T10>` exists for joins across perspectives on one context. A declared shape can name a join
(`[LensQuery(Join = typeof(CustomerView), On = ...)]`), but joins multiply the generator's surface. The proposal
recommends shipping single-model declared queries first and treating declared joins as a later phase, with
multi-model composition JIT-only until then.

## Generated REST endpoints {#rest}

`RestLensEndpointGenerator` already emits endpoint code into the consumer's project, composed on
`_lens.DefaultScope.Query` with per-request filters, ordering and `CountAsync`/`Skip`/`Take`. As emitted today it would
fail a consumer's precompilation (constraint 2). Its filter set is known at generation time, but each filter is
optional per request, so a request selects one of 2^n filter combinations (times the sort keys), and switching an
absent filter off inside one chain is exactly the pattern EF Core 10 precompiles wrongly (see
[scope filters](#lenses)). `Skip`/`Take` are plain parameters and are fine. Under native AOT the endpoint therefore
needs declared request shapes, each a fixed chain (decision D6), or stays JIT-only.

## GraphQL filters {#graphql}

**JIT-only.** HotChocolate's `UseFiltering` and `UseSorting` build a LINQ expression from the request's filter input at
run time: arbitrary nesting of `and`/`or`, any operator on any member. There is no finite set of chains to generate,
and a precompiled query cannot accept an expression tree as a parameter. Even with every Whizbang query precompiled,
a GraphQL filter would throw `QueryNotPrecompiled` under native AOT.

What would make GraphQL possible under AOT is a different feature, not a variant of this one: either generated
resolvers with fixed, typed arguments (the REST approach above, giving up HotChocolate's filter language), or a
Whizbang filter-to-SQL translator that reads rows over Npgsql without EF's query pipeline (an expression visitor that
emits parameterized SQL, interpreted rather than compiled, plus the source-generated JSON reader for the model). Both
are larger than this proposal and neither is needed for 1.0. HotChocolate's own native AOT support is a separate
question this proposal does not depend on.

## The protected-member guard {#guard}

Today `ProtectedQueryCompiler` overrides `ExtractParameters`, which every JIT query passes through, and
`ProtectedQueryRewriter` (#2918) does two things there: it **refuses** a filter, sort, group or join over a member
stored sealed, and it **rewrites** an equality or `Contains` on an indexed sealed member to compare the stored hash
with the value's hash (`ProtectedIndex.Stored(member) == ProtectedIndex.Hash(...)`). A precompiled query never calls
`ExtractParameters` (constraint 4). Left as is, every precompiled query would run without the guard.

The guard is kept at three points so that no precompiled path can skip it:

1. **At generation time, in the Whizbang generator.** A declared lens query that filters, sorts or groups on a sealed
   member is a generator error (the existing WHIZ152 rule, reported at the declaration). An equality on an indexed
   sealed member is generated in its rewritten form, with the hash hoisted out of the chain:

   ```csharp{title: "Generated hashed lookup" description: "The generator writes the rewrite the guard would have made; the hash is a captured local, so the interceptor extracts it like any parameter." category: "Design" difficulty: "ADVANCED" tags: ["native-aot", "subject-data-protection", "precompiled-queries"]}
   var context = (CustomerDbContext)db;
   var emailHash = ProtectedIndex.Hash("contact", null, email, typeof(string));
   var token = ct;
   return context.Set<PerspectiveRow<CustomerView>>().AsNoTracking()
     .Where(r => ProtectedIndex.Stored(r.Data.Email) == emailHash)
     .FirstOrDefaultAsync(token);
   ```

2. **At precompile time, in `ProtectedQueryCompiler.PrecompileQuery`.** `PrecompileQuery` is virtual and is called for
   every query EF precompiles against the context, including queries a consumer writes by hand in its own project.
   The override runs the rewriter in **check-only** mode: a sealed use, or an indexed lookup still written in its raw
   form (which would need a rewrite that adds a parameter, constraint 5), throws `ProtectedDataException`, which EF
   reports as a precompilation error, which fails the consumer's build. A hand-written query cannot reach a sealed
   member by being precompiled.
3. **At run time, nothing new is needed.** Under native AOT a query that was not precompiled throws; on the JIT the
   existing `ExtractParameters` path still runs. There is no third path.

The precompile-time check is only as good as the design-time context: if it is created without the Whizbang options
extension, `IQueryCompiler` is EF's own and the check never runs. So the generator emits the design-time context
factory (`IDesignTimeDbContextFactory<TContext>`) itself, configured exactly as the generated registration configures
the run-time context, and a consumer never writes one.

**The tests that fail if a precompiled path skips the guard:**

- `PrecompileQuery_SealedMemberFilter_FailsPrecompilation`: runs EF's precompiler in-process (the way
  `CompiledModelGenerationTests` runs the compiled-model generator) over a compilation containing a hand-written
  filter on a sealed member, and asserts a precompilation error naming the member and WHIZ152. Removing the
  `PrecompileQuery` override, or creating the design-time context without the extension, turns it red.
- `PrecompileQuery_RawIndexedLookup_FailsPrecompilation`: the same for `r.Data.Email == email` on an indexed member.
- `GeneratedDesignTimeFactory_ResolvesProtectedQueryCompiler`: the generated factory's context resolves
  `IQueryCompiler` as `ProtectedQueryCompiler`.
- A native AOT acceptance test (in `Whizbang.NativeAot.Integration.Tests`) with a protected model: a generated
  hashed lookup finds the row natively, and the plaintext value never appears in the SQL the interceptor holds.

One input is decided at run time today and must move: a member with no `Storage` of its own resolves against the
service's default (`ProtectedDocuments.Current?.DefaultProjectionStorage`), which does not exist in the design-time
process. At build time the check would treat every such member as sealed. See decision D4.

## Other query-time state {#query-time-state}

Constraint 6 applies to every rewrite that runs inside EF's query pipeline:

- **Containment mode** (`JsonbContainmentSwitch`, set from `PerspectiveQueryTranslationOptions` at startup) is read at
  translation. Under precompilation it is read once, at build time. It becomes a build-time setting (a model
  annotation, as the first wave already did for the containment opt-in), and startup fails when the run-time
  configuration disagrees with the one the queries were compiled with.
- **Physical fields, stream-id keys, split documents, vector ordering, grouped rows** read static registries the
  generated module initializers fill. In the design-time process those initializers run when the design tool first
  touches the consumer's assembly, before the factory creates the context, so the registries are populated. A
  compiled-model test asserts each rewrite is present in the precompiled SQL.
- **Command interceptors** (`SharedVectorCommandInterceptor`) run at execution, not compilation, and are unaffected.

## Event store, coordinator and collective SQL {#infrastructure}

`EFCoreEventStore<TDbContext>` queries `EventStoreRecord` and `EventBodyRecord`, fixed types the library owns, through
helpers that compose (`_bodyAwareRows`, `_afterInStream`, `_betweenInStream`) and projections built as
`select new EventRow { ... }` and `Select(e => new { ... })`. The work coordinator and the collective adapter run
`Database.SqlQueryRaw<T>` with SQL built at run time into unmapped result types.

Two routes:

- **Generate them into the consumer** like the perspective queries: one generated event store query class per
  Whizbang context, with the helpers inlined and the projections to named records.
- **Run them as SQL in the library over the context's Npgsql connection**, with hand-written readers, sharing SQL text
  with the Dapper driver through `Whizbang.Data.Postgres` where it already exists.

The proposal recommends the second (decision D2). These queries do not depend on a consumer type, so generating them
buys nothing but a second copy per context and tests that can only run in a consumer-shaped project. The coordinator
already does most of its work in raw Npgsql, and `SqlQueryRaw<T>` with run-time SQL and unmapped types is the least
likely shape to precompile at all.

## Build integration {#build}

EF Core 10 ships the MSBuild side: `Microsoft.EntityFrameworkCore.Tasks` runs the optimize step during build or
publish.

```xml{title: "Consumer project (what the Whizbang package sets)" description: "EF Core's MSBuild tasks generate the compiled model and the precompiled queries at publish." category: "Design" difficulty: "INTERMEDIATE" tags: ["native-aot", "msbuild", "efcore"]}
<PropertyGroup>
  <PublishAot>true</PublishAot>
  <EFOptimizeContext>true</EFOptimizeContext>
  <EFScaffoldModelStage>publish</EFScaffoldModelStage>
  <EFPrecompileQueriesStage>publish</EFPrecompileQueriesStage>
  <InterceptorsNamespaces>$(InterceptorsNamespaces);Microsoft.EntityFrameworkCore.GeneratedInterceptors</InterceptorsNamespaces>
  <!-- One path for generated files in every configuration and RID (constraint 7). The SDK's default item globs skip
       dot-folders, so the files are not compiled twice. -->
  <EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>
  <CompilerGeneratedFilesOutputPath>$(MSBuildProjectDirectory)/.whizbang/cache/generated</CompilerGeneratedFilesOutputPath>
</PropertyGroup>
```

Whizbang's EF package carries a `buildTransitive` props file that sets these when `PublishAot` is true and the
consumer has not set them, adds `Microsoft.EntityFrameworkCore.Tasks` and `Microsoft.EntityFrameworkCore.Design` as
private build-only references, and emits the design-time factory through the generator. A consumer that publishes
with `PublishAot` gets the compiled model and the precompiled queries without writing a command or a factory.

The optimize step loads the project through an MSBuild workspace and runs the source generators it can find, so the
queries the Whizbang generator emits are in the compilation EF searches, provided the generator arrives as a package
`Analyzer` item (constraint 7). Because the workspace never sees the publish's `-p:` properties, everything the
Whizbang props file sets must come from the project and its imports, never from the command line. The step also runs
a design-time build of the project, which adds publish time; phase 0 measures it on a real context.

Two limits to state in the consumer docs: one Whizbang context per precompiled project (constraint 10) until it is
verified otherwise, and the generated interceptors are invalidated by any source change, so they are produced at
publish, never committed.

## Migration path for consumers {#migration}

1. **Nothing changes on the JIT.** Every existing API keeps working for services that do not publish with
   `PublishAot`. The generated perspective query classes are used on the JIT too, so both runtimes run the same
   queries and the JIT test suites cover them.
2. **To publish natively**, a service:
   - replaces each composition on `ILensQuery<T>.Query` / `Scope(...).Query` with a declared `[LensQuery]` method
     (the analyzer lists every site, and refuses the build until they are gone, which is what EF would do anyway);
   - replaces raw SQL through `LensQueryConnectionExtensions.ExecuteSqlAsync` with an Npgsql command on
     `GetConnectionAsync`, or a declared query;
   - moves GraphQL filtering and sorting to a JIT host, or to generated resolvers;
   - sets `PublishAot`; the package does the rest.
3. **The obsolete lens members** are removed in the release that ships declared queries (pre-1.0: a breaking change
   with a better design is allowed), with a migration page listing each old shape and its declared equivalent.

## What stays JIT-only {#jit-only}

- Composing on `ILensQuery<T>.Query`, `IScopedLensAccess<T>.Query`, multi-model `Query<T>()`, and
  `ICollectiveQuery.Of<T>()`.
- HotChocolate `UseFiltering`/`UseSorting`/`UseProjection` over lens queries.
- `IFilterableEventStoreQuery.Query` composition.
- `LensQueryConnectionExtensions.ExecuteSqlAsync<TModel, TResult>` (`Database.SqlQuery<T>` into an unmapped type).
- Generated REST endpoints that declare no request shapes (D6).
- Schema creation through `GenerateCreateScript` (already justified as deployment-time; unchanged by this proposal).

## Phases {#phases}

| Phase | Scope | Size |
|---|---|---|
| **0. Prove the build path** | Done in the spike for the mechanism. Remaining: the same with Whizbang's real generated context, its translator plugins and value converters on a compiled model (needs the first wave merged); which D12 defects a real context hits beyond the three listed; the upstream reports; multiple contexts per project; publish-time cost. | M (3-5 days) |
| **1. Infrastructure SQL** | Event store, coordinator `SqlQueryRaw`, collective adapter, snapshot reads move to Npgsql readers in the library; `EventRow` projections go away. Library-only, fully testable on the JIT. | L (8-10 days) |
| **2. Generated perspective queries** | `IPerspectiveRowQueries<TModel>` and its generated implementation; stores, keyed stores and upserts call it; generated keyed lookups rewritten as rooted chains; design-time factory generated. | L (8-10 days) |
| **3. Guard at precompile time** | `PrecompileQuery` override (check-only), build-time service default storage (D4), containment mode as a build-time setting with a startup mismatch check, in-process precompiler tests. | M (4-5 days) |
| **4. Declared lens queries** | `[LensQuery]` declarations, generator, diagnostics, one chain per scope filter combination, analyzer for composition under `PublishAot`, docs and migration page; removal of the obsolete lens members. | XL (12-15 days) |
| **5. Build integration and native acceptance** | `buildTransitive` props, turn on `WhizbangNativeAotEFCore` in the native AOT test host and its CI job, sample service published natively. | M (4-5 days) |
| **6. REST endpoints** | Declared request shapes (filters and sort key per shape) as rooted chains, per D6. | M (3-5 days) |
| **Later** | Declared joins across models; GraphQL generated resolvers or a filter-to-SQL reader (post-1.0). | not sized |

Phases 1 and 2 are independent and can run in parallel, and both improve the JIT path on their own. Phase 3 depends
on 2; phase 5 depends on 1 to 4 and on D12 being resolved (upstream fixes shipped, or the workaround built).

## Decisions for the owner {#decisions}

Each has options and a recommendation. Phase 0 needs none of them; phase 1 needs D2; phase 2 needs D10; a native
EF Core service at all needs D12.

**Decided 2026-12-16:** every recommendation below is accepted, D1 to D4 and D6 to D12. D5 (GraphQL filtering and
sorting under native AOT) stays open until the inventory of what HotChocolate 16 and the other third-party libraries
cannot do natively, and why, is reviewed (whizbang#3142).

**D1. The consumer-facing lens query API under native AOT.**
- (a) Declared `[LensQuery]` methods, generated as fixed chains with scope, expiry and the guard written in.
- (b) Consumers write their own chains rooted at the context, with Whizbang supplying the scope values. The
  scope predicates would then be written by every author, and a forgotten tenant filter is a data leak.
- (c) A Whizbang lens reader over Npgsql (no EF query pipeline), with filters interpreted to SQL.
- **Recommendation: (a).** It is the gravity path: the scope and the guard are in the generated chain, not in the
  author's memory. (c) is the GraphQL route below and can follow later.

**D2. Where infrastructure queries go** (event store, coordinator `SqlQueryRaw`, collective adapter, snapshots).
- (a) SQL in the library over the context's Npgsql connection, sharing SQL with the Dapper driver.
- (b) Generated into the consumer per context, like the perspective queries.
- **Recommendation: (a).** No consumer type is involved, the coordinator is already mostly raw Npgsql, and
  `SqlQueryRaw<T>` with run-time SQL is the shape least likely to precompile.

**D3. The obsolete `IQueryable` lens members** (`ILensQuery<T>.Query`, `GetByIdAsync`, multi-model `Query<T>()`).
- (a) Remove them in the release that ships declared lens queries.
- (b) Keep them, JIT-only, indefinitely.
- **Recommendation: (a)**, pre-1.0 breaking change with a migration page. `Scope(...).Query` stays for JIT hosts.

**D4. The protected-member service default at build time.** A member with no `Storage` of its own resolves against
the service default at run time; the precompile-time check has no service.
- (a) Declare the service default at build time (an MSBuild property the generator turns into an assembly
  attribute), and fail startup when the run-time configuration disagrees.
- (b) Under `PublishAot`, require an explicit `Storage` on every protected member (a generator error otherwise).
- (c) Treat an unspecified member as sealed at build time. Safe, but refuses queries that are valid when the
  service default is plaintext.
- **Recommendation: (a).** One declaration per service, checked twice, and the check fails closed.

**D5. GraphQL filtering and sorting under native AOT.**
- (a) JIT-only, documented.
- (b) Generated resolvers with fixed, typed arguments (the REST approach), giving up HotChocolate's filter language.
- (c) A filter-to-SQL lens reader over Npgsql.
- **Recommendation: (a) for this proposal**, with (b) or (c) as a separate post-1.0 proposal if a native GraphQL
  service is wanted.

**D6. Generated REST endpoints under native AOT.** Optional per-request filters and sort keys multiply into 2^n
chains, and the one-chain switch-off shape precompiles wrongly.
- (a) Declared request shapes: the endpoint declares the filter and sort combinations it serves, each generated as a
  chain; any other request is rejected with 400.
- (b) Generate every combination of the declared filters and one sort key (2^n times the keys); practical only for a
  few filters.
- (c) Generated REST endpoints stay JIT-only.
- **Recommendation: (a)**, with (c) as the default for an endpoint that declares no shapes.

**D7. Query-time switches** (`JsonbContainmentSwitch` and any other run-time setting read during translation).
- (a) Fixed at build time as a model annotation; startup fails on a mismatch with the run-time configuration.
- (b) Remove the run-time setting for every host, JIT included, so there is one way to configure it.
- **Recommendation: (a) now, (b) once no host needs to flip it at run time.**

**D8. Several Whizbang contexts in one precompiled project.**
- (a) Support one Whizbang context per project that publishes with `PublishAot`, refused at build time otherwise,
  until EF Core scopes located queries by context type (dotnet/efcore#33866).
- (b) Investigate and work around it now (phase 0), for example by optimizing each context from a separate project.
- **Recommendation: (a), with phase 0 measuring whether (b) is needed** (whether any consumer runs two contexts in one
  service).

**D9. How consumers turn it on.**
- (a) The Whizbang EF package sets EF Core's MSBuild properties and generates the design-time factory when
  `PublishAot` is true.
- (b) Documented opt-in: the consumer sets the properties and writes the factory.
- **Recommendation: (a).** Turnkey: a consumer who sets `PublishAot` should not have to know EF Core's optimize step.

**D10. Whether JIT hosts run the generated perspective queries too.**
- (a) Yes: one code path; the JIT suites test what native hosts run.
- (b) No: JIT hosts keep the library's LINQ, native hosts use the generated queries.
- **Recommendation: (a).** Two paths would mean the native path is tested only by the native AOT suite.

**D11. Release placement.**
- (a) All phases are 1.0 scope.
- (b) Phases 1 and 2 are 1.0 (they also simplify the JIT path and remove the reflection-shaped projections); native
  AOT for the EF Core stores (phases 3 to 6) ships post-1.0.
- (c) The whole proposal is post-1.0.
- **Recommendation: (b)**, unless a consumer needs a native EF Core service for 1.0.

**D12. EF Core 10 precompiler defects.** The spike found seven. Four the generator avoids by construction and they
need no decision: inputs as locals, one chain per scope filter combination (no null switches), unsealed entity
classes, and no `Database.SqlQuery` (D2). Three cannot be avoided cheaply, and each would stop or break a real
Whizbang context:

1. a generic entity type (`PerspectiveRow<TModel>`, also through a derived class) produces uncompilable interceptors;
2. `AsNoTracking()` produces an uncompilable variable name (every lens read is no-tracking);
3. a `List<string>` inside a JSON complex type gets an invalid `UnsafeAccessor` that throws `BadImageFormatException`
   at run time (`PerspectiveScope.AllowedPrincipals`).

- (a) Fix them upstream in EF Core and wait for a release that carries the fixes (12.0 at the earliest, unless
  serviced into 10.0.x). Native AOT for the EF Core stores waits on it.
- (b) Work around them in Whizbang: a non-generic row class per perspective model declaring its own members (a
  derived class is not enough), tracking queries with the change tracker cleared after each lens read, and
  `AllowedPrincipals` as an array. The row class is a library-wide change (XL): every store, the upsert strategy, the
  lens API (`IQueryable<PerspectiveRow<TModel>>`), split-mode hydration and the EF configuration generator are built
  on `PerspectiveRow<TModel>`, and the lens API consumers see changes with it.
- (c) Both: (b) now, retired once a fixed EF Core is the minimum.
- **Recommendation: (a), without making phases 1 and 2 wait on it**, and file the null-switch wrong-results defect
  upstream as well, since it is silent. Take (b) only if a native EF Core service is needed before a fixed EF Core
  ships: it reshapes the type the whole EF Core driver is built on to work around code generator defects. The upstream
  work is EF Core work, tracked there and not on Whizbang's boards.

## Related {#related}

- [whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105): the decision this implements.
- [Native AOT](../v1.0.0/operations/deployment/native-aot): what runs natively today.
- [Subject data protection](../v1.0.0/fundamentals/security/subject-data-protection): the protected-member guard.
- [EF Core: native AOT and precompiled queries](https://learn.microsoft.com/ef/core/performance/nativeaot-and-precompiled-queries).

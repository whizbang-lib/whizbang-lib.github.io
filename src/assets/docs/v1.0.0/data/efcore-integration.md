---
title: EF Core Integration
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Data Access
order: 2
description: >-
  Full-featured ORM with EF Core (EF Core 10 on net10.0, EF Core 11 on net11.0) for complex domain models - JSONB
  support, UUIDv7, migrations, and advanced querying
tags: 'ef-core, entity-framework, postgresql, orm, jsonb, uuidv7'
codeReferences:
  - src/Whizbang.Data.EFCore.Custom/WhizbangDbContextAttribute.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
  - samples/ECommerce/ECommerce.OrderService.API/OrderDbContext.cs
  - src/Whizbang.Data.EFCore.Postgres/Whizbang.Data.EFCore.Postgres.csproj
  - Directory.Packages.props
  - src/Whizbang.Data.EFCore.Postgres/EntityFrameworkCoreLines/IEntityFrameworkCoreLine.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreEventStoreTests.cs
  - tests/Whizbang.Generators.Tests/EFCoreServiceRegistrationGeneratorTests.cs
  - tests/Whizbang.Core.Tests/ValueObjects/TrackedGuidTests.cs
  - tests/Whizbang.Data.Schema.Tests/PostgresSchemaBuilderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.CompiledModel.Tests/CompiledModelGenerationTests.cs
  - tests/Whizbang.Generators.Tests/EFCoreNativeAotDataSourceGenerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/RenamedNestedObjectStorageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EntityFrameworkCoreLines/EFCore10/EntityFrameworkCore10LineTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EntityFrameworkCoreLines/EFCore11/EntityFrameworkCore11LineTests.cs
lastMaintainedCommit: 'a6a498c01'
---

# EF Core Integration

**EF Core** is a full-featured Object-Relational Mapper (ORM) for .NET, recommended for **complex domain models** and **write operations** in Whizbang applications. While Dapper excels at read models, EF Core provides rich modeling capabilities, change tracking, and migrations.

## EF Core vs Dapper

| Feature | EF Core | Dapper |
|---------|---------|--------|
| **Best for** | Write models, complex domain logic | Read models, simple queries |
| **Performance** | Slower (change tracking overhead) | ~20x faster for reads |
| **Learning curve** | Complex (LINQ, migrations, tracking) | Simple (just SQL) |
| **Features** | Migrations, change tracking, navigation properties | Direct SQL execution |
| **Type safety** | Full LINQ type safety | SQL string-based |
| **Use in Whizbang** | ✅ Framework driver (inbox/outbox/event store/perspectives), domain writes | ✅ Optional hand-tuned SQL reads |

**Whizbang Philosophy**: The **EF Core Postgres driver** (`.WithEFCore<T>().WithDriver.Postgres`) runs all framework storage — inbox, outbox, event store, and perspective tables. Use EF Core for domain writes, `ILensQuery<TModel>` for LINQ reads over perspectives, and Dapper where you want hand-tuned SQL.

---

## Installation

```bash{title="Installation" description="Installation" category="Implementation" difficulty="BEGINNER" tags=["Data", "Installation"]}
dotnet add package SoftwareExtravaganza.Whizbang.Data.EFCore.Postgres
```

**Includes**:
- `[WhizbangDbContext]` attribute support - mark your partial `DbContext` and source generators add the Inbox/Outbox/EventStore `DbSet`s, model configuration, and the `EnsureWhizbangDatabaseInitializedAsync()` extension
- EF Core 10 on `net10.0` and EF Core 11 on `net11.0`, each with its own Npgsql provider ([EF Core version](#efcore-version))
- Npgsql.EntityFrameworkCore.PostgreSQL (PostgreSQL provider) + pgvector support
- Whizbang infrastructure implementations (`EFCoreEventStore`, work coordinator, perspective store, lens queries)

### EF Core version {#efcore-version}

:::updated
The EF Core line follows the target framework: EF Core 10 on `net10.0`, EF Core 11 on `net11.0`
([whizbang#3167](https://github.com/whizbang-lib/whizbang/issues/3167)). `Whizbang.Data.EFCore.Postgres` references
`Microsoft.EntityFrameworkCore.Relational` directly on each, pinned to that line's patch
([whizbang#3139](https://github.com/whizbang-lib/whizbang/issues/3139)).
:::

{verified: EntityFrameworkCore10LineTests.LoadedPackages_AreTheEfCore10LineAsync, EntityFrameworkCore11LineTests.LoadedPackages_AreTheEfCore11LineAsync}

Each framework's build of the package carries its own dependency floors, so a service on `net10.0` is never moved to EF
Core 11 by a Whizbang upgrade, and a service on `net11.0` gets EF Core 11 and the provider that matches it:

| Dependency | `net10.0` | `net11.0` |
|---|---|---|
| `Microsoft.EntityFrameworkCore`, `Microsoft.EntityFrameworkCore.Relational` | 10.0.16 | 11.0.1 |
| `Npgsql` | 10.0.1 | 11.0.0 |
| `Npgsql.EntityFrameworkCore.PostgreSQL` | 10.0.0 | 11.0.0 |
| `Pgvector.EntityFrameworkCore` | 0.3.0 | 0.3.0 |
| `Microsoft.Extensions.*` | 10.0.16 | 11.0.1 |

A version in a package is a minimum: a service that references a newer patch of the same line gets the newer one, as
NuGet always resolves it. Moving a service from EF Core 10 to EF Core 11 means moving it to `net11.0`
([Moving from .NET 10 to .NET 11](../upgrading/dotnet-10-to-11.md)).

**What differs between the lines.** The library is compiled once per line, against that line's packages, and the EF
Core suites run on both frameworks. The public API is the same. What a service can see:

- **SQL.** EF Core 11 drops the redundant `::uuid` cast where a strongly typed id is matched with the row id (the same
  column and the same index), and the provider 11 sets a nullable value inside a document with `jsonb_set_lax` where
  the provider 10 uses `jsonb_set`.
- **Npgsql's own JSON functions.** The provider 11 translates `EF.Functions.JsonContains` and `EF.Functions.JsonExists`
  over a perspective's mapped `data` column (`data @> ...`, `data ? ...`); the provider 10 does not translate them over
  a complex property. Whizbang's own [containment rewrite](../fundamentals/perspectives/jsonb-containment#provider-versions)
  runs on both lines.
- **Exception types.** Binding a `DateTimeOffset` with a non-UTC offset as a parameter throws `ArgumentException` on
  Npgsql 10 and `InvalidCastException` (naming the parameter) on Npgsql 11.

Native AOT is no further along on EF Core 11: 11.0.1 carries none of the query precompiler fixes Whizbang works around
([Native AOT: models and queries](../operations/deployment/native-aot-models-and-queries#limitations)).

#### The EF Core 10 Relational pin {#efcore-relational-pin}

On `net10.0` the package pins EF Core Relational 10.0.16, so every service resolves the same patch, and a service that
resolved an older one (through the Npgsql provider's floor, 10.0.0) is lifted to 10.0.16. The patch matters for perspective
documents: on 10.0.0 a complex property nested inside a JSON-mapped document and renamed with `HasJsonPropertyName`
was written under its declared name but read and queried under its C# name, so it read back empty (a collection as
null) and a containment query for it matched nothing. 10.0.16 reads and queries the name it writes, so renamed nested
members use the same JSON keys on every path and for every consumer. The framework's own scope document is one such
case: its extensions are stored as `ex` ([Complex Types](efcore-complex-types)).
{verified: RenamedNestedObjectStorageTests.AWrite_StoresEveryRenamedNestedObjectUnderItsDeclaredNameAsync, RenamedNestedObjectStorageTests.ARead_ReadsEveryRenamedNestedObjectBackAsync, RenamedNestedObjectStorageTests.AQuery_NamesTheDeclaredKeyAtEveryLevel_AndFindsTheRowAsync}

Rows written on 10.0.0 already hold the declared names, so nothing stored is rewritten. A service that pins
`Microsoft.EntityFrameworkCore.Relational` below 10.0.16 must lift the pin; one that pins a later 10.0 patch keeps it.

**Additional Tools** (for migrations):
```bash{title="Installation (2)" description="Additional Tools (for migrations):" category="Implementation" difficulty="BEGINNER" tags=["Data", "Installation"]}
dotnet tool install --global dotnet-ef
```

---

## EF Core 10 Features

### JSONB Column Support

EF Core 10 has native **JSONB** support for PostgreSQL via `ComplexProperty().ToJson()`:

```csharp{title="JSONB Column Support" description="EF Core 10 has native JSONB support for PostgreSQL:" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "JSONB", "Column", "Support"] unverified="EF Core ComplexProperty().ToJson() mapping config — EF Core API, not Whizbang framework behavior"}
public class Product {
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;

    // Native JSONB column
    public ProductMetadata Metadata { get; set; } = default!;
}

public class ProductMetadata {
    public string Category { get; set; } = default!;
    public string[] Tags { get; set; } = Array.Empty<string>();
    // Note: in an entity you map yourself, Dictionary<K,V> is NOT supported by ComplexProperty().ToJson().
    // Use List<T> with Key/Value properties instead (a perspective model's dictionary is mapped for you):
    public List<AttributeEntry> Attributes { get; set; } = [];
}

public class AttributeEntry {
    public string Key { get; set; } = default!;
    public string Value { get; set; } = default!;
}

// DbContext configuration
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Product>(entity => {
        entity.ToTable("products");

        // JSONB column - EF Core 10 ComplexProperty().ToJson() for full LINQ support
        entity.ComplexProperty(p => p.Metadata, cp => {
            cp.ToJson("metadata");  // Stores as JSONB
        });
    });
}
```

**Query JSONB**:
```csharp{title="JSONB Column Support (2)" description="Query JSONB:" category="Implementation" difficulty="BEGINNER" tags=["Data", "C#", "JSONB", "Column", "Support"] unverified="EF Core LINQ query over JSONB — EF Core provider behavior, not Whizbang framework behavior"}
// Query nested JSONB properties
var products = await context.Products
    .Where(p => p.Metadata.Category == "Electronics")
    .ToListAsync();

// Query JSONB array contains
var products = await context.Products
    .Where(p => p.Metadata.Tags.Contains("featured"))
    .ToListAsync();
```

### UUIDv7 Support

Whizbang standardizes on **UUIDv7** (time-ordered GUIDs), generated client-side via `TrackedGuid.New()`:

```csharp{title="UUIDv7 Support" description="Whizbang standardizes on UUIDv7 (time-ordered GUIDs):" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "UUIDv7", "Support"] tests=["TrackedGuidTests.TrackedGuid_New_Version_Returns7Async", "TrackedGuidTests.TrackedGuid_New_IsTimeOrdered_ReturnsTrueAsync", "TrackedGuidTests.TrackedGuid_ImplicitToGuid_ReturnsUnderlyingValueAsync", "TrackedGuidTests.TrackedGuid_New_HasSourceWhizbangMetadataAsync"]}
using Whizbang.Core.ValueObjects;

public class Order {
    public Guid Id { get; set; }  // UUIDv7, assigned in code
    public Guid CustomerId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

// Assign time-ordered IDs when creating entities
var order = new Order {
    Id = TrackedGuid.New(),  // UUIDv7 - implicit conversion to Guid
    CustomerId = customerId,
    CreatedAt = DateTimeOffset.UtcNow
};
```

**Benefits**:
- Time-ordered: Natural chronological sorting
- Database-friendly: Sequential inserts, no index fragmentation
- Timestamp embedded: Extract creation time from ID
- `TrackedGuid` also records which generator produced the value, which Whizbang's analyzers use to enforce UUIDv7 usage

### Complex Types

EF Core 10 supports **complex types** (value objects without separate tables):

```csharp{title="Complex Types" description="EF Core 10 supports complex types (value objects without separate tables):" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Complex", "Types"] unverified="EF Core [ComplexType]/ComplexProperty mapping — EF Core API, not Whizbang framework behavior"}
public class Order {
    public Guid Id { get; set; }
    public Money Total { get; set; }  // Complex type
    public Address ShippingAddress { get; set; }  // Complex type
}

[ComplexType]
public record Money(decimal Amount, string Currency);

[ComplexType]
public record Address(
    string Street,
    string City,
    string State,
    string PostalCode
);

// DbContext configuration
protected override void OnModelCreating(ModelBuilder modelBuilder) {
    modelBuilder.Entity<Order>(entity => {
        // Complex types map to columns: total_amount, total_currency
        entity.ComplexProperty(e => e.Total);

        // Maps to: address_street, address_city, address_state, address_postal_code
        entity.ComplexProperty(e => e.ShippingAddress);
    });
}
```

---

## DbContext Setup

### Basic Configuration

```csharp{title="Basic Configuration" description="Basic Configuration" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Configuration"] unverified="EF Core DbContext/OnModelCreating setup — EF Core API, not Whizbang framework behavior"}
public class ECommerceDbContext : DbContext {
    public ECommerceDbContext(DbContextOptions<ECommerceDbContext> options)
        : base(options) {
    }

    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Product> Products => Set<Product>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) {
        base.OnModelCreating(modelBuilder);

        // Apply configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ECommerceDbContext).Assembly);
    }
}
```

### Entity Type Configuration

```csharp{title="Entity Type Configuration" description="Entity Type Configuration" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Entity", "Type", "Configuration"] unverified="EF Core IEntityTypeConfiguration mapping — EF Core API, not Whizbang framework behavior"}
public class OrderConfiguration : IEntityTypeConfiguration<Order> {
    public void Configure(EntityTypeBuilder<Order> builder) {
        builder.ToTable("orders");

        builder.HasKey(e => e.Id);

        // Id is assigned client-side via TrackedGuid.New() (UUIDv7)

        builder.Property(e => e.CustomerId)
            .IsRequired();

        builder.Property(e => e.Status)
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(e => e.Total)
            .HasPrecision(18, 2)  // decimal(18,2)
            .IsRequired();

        builder.Property(e => e.CreatedAt)
            .HasDefaultValueSql("NOW()")
            .ValueGeneratedOnAdd();

        // Navigation properties
        builder.HasOne(e => e.Customer)
            .WithMany(c => c.Orders)
            .HasForeignKey(e => e.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(e => e.Items)
            .WithOne()
            .HasForeignKey("OrderId")
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

### Registration (Program.cs)

```csharp{title="Registration (Program.cs)" description="Registration (Program.cs)" category="Implementation" difficulty="BEGINNER" tags=["Data", "C#", "Registration", "Program.cs"] unverified="EF Core AddDbContext/UseNpgsql DI config — not Whizbang framework behavior"}
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")!;

builder.Services.AddDbContext<ECommerceDbContext>(options => {
    options.UseNpgsql(connectionString, npgsqlOptions => {
        npgsqlOptions.MigrationsAssembly("ECommerce.Infrastructure");
        npgsqlOptions.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery);
    });

    // Development settings
    if (builder.Environment.IsDevelopment()) {
        options.EnableSensitiveDataLogging();
        options.EnableDetailedErrors();
    }
});
```

---

## Migrations

### Creating Migrations

```bash{title="Creating Migrations" description="Creating Migrations" category="Implementation" difficulty="BEGINNER" tags=["Data", "Bash", "Creating", "Migrations"]}
# Add new migration
dotnet ef migrations add InitialCreate --project src/ECommerce.Infrastructure --startup-project src/ECommerce.API

# Apply migrations to database
dotnet ef database update --project src/ECommerce.Infrastructure --startup-project src/ECommerce.API

# Remove last migration (if not applied)
dotnet ef migrations remove --project src/ECommerce.Infrastructure --startup-project src/ECommerce.API

# List all migrations
dotnet ef migrations list --project src/ECommerce.Infrastructure --startup-project src/ECommerce.API
```

### Migration Example

```csharp{title="Migration Example" description="Migration Example" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Migration"] unverified="EF Core MigrationBuilder DDL — EF Core migrations API, not Whizbang framework behavior"}
public partial class InitialCreate : Migration {
    protected override void Up(MigrationBuilder migrationBuilder) {
        migrationBuilder.CreateTable(
            name: "orders",
            columns: table => new {
                id = table.Column<Guid>(nullable: false),  // UUIDv7 assigned client-side
                customer_id = table.Column<Guid>(nullable: false),
                total = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                status = table.Column<string>(maxLength: 50, nullable: false),
                created_at = table.Column<DateTimeOffset>(nullable: false, defaultValueSql: "NOW()")
            },
            constraints: table => {
                table.PrimaryKey("pk_orders", x => x.id);
            }
        );

        migrationBuilder.CreateIndex(
            name: "ix_orders_customer_id",
            table: "orders",
            column: "customer_id"
        );

        migrationBuilder.CreateIndex(
            name: "ix_orders_created_at",
            table: "orders",
            column: "created_at"
        );
    }

    protected override void Down(MigrationBuilder migrationBuilder) {
        migrationBuilder.DropTable(name: "orders");
    }
}
```

### Apply Migrations at Startup

```csharp{title="Apply Migrations at Startup" description="Apply Migrations at Startup" category="Implementation" difficulty="BEGINNER" tags=["Data", "C#", "Apply", "Migrations", "Startup"] unverified="EF Core Database.MigrateAsync — EF Core API, not Whizbang framework behavior"}
// Program.cs - Apply migrations on startup (Development only)
if (app.Environment.IsDevelopment()) {
    using var scope = app.Services.CreateScope();
    var context = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();
    await context.Database.MigrateAsync();  // Apply pending migrations
}
```

---

## Basic Usage

### Insert

```csharp{title="Insert" description="Insert" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Insert"] unverified="EF Core insert (Add/SaveChangesAsync) — EF Core API, not Whizbang framework behavior"}
public class OrderService {
    private readonly ECommerceDbContext _context;

    public async Task<Order> CreateOrderAsync(
        Guid customerId,
        OrderItem[] items,
        CancellationToken ct = default) {

        var order = new Order {
            CustomerId = customerId,
            Status = "Created",
            Total = items.Sum(i => i.UnitPrice * i.Quantity),
            CreatedAt = DateTimeOffset.UtcNow
        };

        // Add order items
        foreach (var item in items) {
            order.Items.Add(new OrderItem {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice
            });
        }

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(ct);

        return order;
    }
}
```

### Query

```csharp{title="Query" description="Query" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Query"] unverified="EF Core query (Include/FirstOrDefaultAsync) — EF Core API, not Whizbang framework behavior"}
public async Task<Order?> GetOrderAsync(
    Guid orderId,
    CancellationToken ct = default) {

    return await _context.Orders
        .Include(o => o.Items)  // Eager load items
        .Include(o => o.Customer)  // Eager load customer
        .FirstOrDefaultAsync(o => o.Id == orderId, ct);
}

public async Task<Order[]> GetOrdersByCustomerAsync(
    Guid customerId,
    CancellationToken ct = default) {

    return await _context.Orders
        .Where(o => o.CustomerId == customerId)
        .OrderByDescending(o => o.CreatedAt)
        .ToArrayAsync(ct);
}
```

### Update

```csharp{title="Update" description="Update" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Update"] unverified="EF Core update (change tracking + SaveChangesAsync) — EF Core API, not Whizbang framework behavior"}
public async Task UpdateOrderStatusAsync(
    Guid orderId,
    string newStatus,
    CancellationToken ct = default) {

    var order = await _context.Orders
        .FirstOrDefaultAsync(o => o.Id == orderId, ct);

    if (order is null) {
        throw new NotFoundException($"Order {orderId} not found");
    }

    order.Status = newStatus;
    order.UpdatedAt = DateTimeOffset.UtcNow;

    await _context.SaveChangesAsync(ct);
}
```

### Delete

```csharp{title="Delete" description="Delete" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Delete"] unverified="EF Core delete (Remove/SaveChangesAsync) — EF Core API, not Whizbang framework behavior"}
public async Task DeleteOrderAsync(
    Guid orderId,
    CancellationToken ct = default) {

    var order = await _context.Orders
        .FirstOrDefaultAsync(o => o.Id == orderId, ct);

    if (order is not null) {
        _context.Orders.Remove(order);
        await _context.SaveChangesAsync(ct);
    }
}
```

---

## Advanced Querying

### Pagination

```csharp{title="Pagination" description="Pagination" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Pagination"] unverified="EF Core pagination (Skip/Take/CountAsync) — EF Core API, not Whizbang framework behavior"}
public async Task<PagedResult<Order>> GetOrdersPagedAsync(
    int pageNumber,
    int pageSize,
    CancellationToken ct = default) {

    var query = _context.Orders
        .OrderByDescending(o => o.CreatedAt);

    var total = await query.CountAsync(ct);

    var orders = await query
        .Skip((pageNumber - 1) * pageSize)
        .Take(pageSize)
        .ToArrayAsync(ct);

    return new PagedResult<Order> {
        Items = orders,
        TotalCount = total,
        PageNumber = pageNumber,
        PageSize = pageSize
    };
}
```

### Search

```csharp{title="Search" description="Search" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Search"] unverified="EF Core filtering (Where/Contains) — EF Core API, not Whizbang framework behavior"}
public async Task<Order[]> SearchOrdersAsync(
    string searchTerm,
    CancellationToken ct = default) {

    return await _context.Orders
        .Include(o => o.Customer)
        .Where(o =>
            o.Id.ToString().Contains(searchTerm) ||
            o.Customer.Name.Contains(searchTerm) ||
            o.Customer.Email.Contains(searchTerm)
        )
        .OrderByDescending(o => o.CreatedAt)
        .Take(100)
        .ToArrayAsync(ct);
}
```

### Aggregations

```csharp{title="Aggregations" description="Aggregations" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Aggregations"] unverified="EF Core aggregation (GroupBy/Sum/Average) — EF Core API, not Whizbang framework behavior"}
public async Task<OrderStatistics> GetOrderStatisticsAsync(
    Guid customerId,
    CancellationToken ct = default) {

    var stats = await _context.Orders
        .Where(o => o.CustomerId == customerId)
        .GroupBy(o => o.CustomerId)
        .Select(g => new OrderStatistics {
            TotalOrders = g.Count(),
            TotalSpent = g.Sum(o => o.Total),
            AverageOrderValue = g.Average(o => o.Total),
            LastOrderDate = g.Max(o => o.CreatedAt)
        })
        .FirstOrDefaultAsync(ct);

    return stats ?? new OrderStatistics();
}
```

### Raw SQL Queries

```csharp{title="Raw SQL Queries" description="Raw SQL Queries" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Raw", "SQL", "Queries"] unverified="EF Core Database.SqlQuery raw SQL — EF Core API, not Whizbang framework behavior"}
public async Task<OrderSummary[]> GetTopCustomersAsync(
    int limit,
    CancellationToken ct = default) {

    return await _context.Database
        .SqlQuery<OrderSummary>($"""
            SELECT
                customer_id AS CustomerId,
                COUNT(*) AS TotalOrders,
                SUM(total) AS TotalSpent
            FROM orders
            GROUP BY customer_id
            ORDER BY SUM(total) DESC
            LIMIT {limit}
        """)
        .ToArrayAsync(ct);
}
```

---

## Transactions

### Explicit Transactions

```csharp{title="Explicit Transactions" description="Explicit Transactions" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Explicit", "Transactions"] unverified="EF Core BeginTransactionAsync/CommitAsync — EF Core API, not Whizbang framework behavior"}
public async Task TransferInventoryAsync(
    Guid fromWarehouseId,
    Guid toWarehouseId,
    Guid productId,
    int quantity,
    CancellationToken ct = default) {

    await using var transaction = await _context.Database.BeginTransactionAsync(ct);

    try {
        // Deduct from source warehouse
        var fromInventory = await _context.Inventory
            .FirstAsync(i => i.WarehouseId == fromWarehouseId && i.ProductId == productId, ct);

        fromInventory.Available -= quantity;

        // Add to destination warehouse
        var toInventory = await _context.Inventory
            .FirstAsync(i => i.WarehouseId == toWarehouseId && i.ProductId == productId, ct);

        toInventory.Available += quantity;

        await _context.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

    } catch {
        await transaction.RollbackAsync(ct);
        throw;
    }
}
```

### Implicit Transactions

```csharp{title="Implicit Transactions" description="Implicit Transactions" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Implicit", "Transactions"] unverified="EF Core implicit SaveChangesAsync transaction — EF Core API, not Whizbang framework behavior"}
// SaveChangesAsync wraps all changes in a transaction automatically
public async Task CreateOrderWithItemsAsync(
    Order order,
    OrderItem[] items,
    CancellationToken ct = default) {

    _context.Orders.Add(order);

    foreach (var item in items) {
        order.Items.Add(item);  // EF tracks relationship
    }

    await _context.SaveChangesAsync(ct);  // ← Atomic transaction
}
```

---

## Change Tracking

### No-Tracking Queries

Use `.AsNoTracking()` for read-only queries (better performance):

```csharp{title="No-Tracking Queries" description="No-Tracking Queries" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "No-Tracking", "Queries"] unverified="EF Core AsNoTracking — EF Core API, not Whizbang framework behavior"}
// ✅ Read-only query (no change tracking overhead)
public async Task<Order[]> GetOrdersForDisplayAsync(CancellationToken ct = default) {
    return await _context.Orders
        .AsNoTracking()  // ← No change tracking!
        .Include(o => o.Items)
        .ToArrayAsync(ct);
}

// ❌ Change tracking enabled (slower)
public async Task<Order[]> GetOrdersAsync(CancellationToken ct = default) {
    return await _context.Orders
        .Include(o => o.Items)
        .ToArrayAsync(ct);  // EF tracks all entities for changes
}
```

### Tracking State

```csharp{title="Tracking State" description="Tracking State" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Tracking", "State"] unverified="EF Core change-tracking EntityState demo — EF Core API, not Whizbang framework behavior"}
public void DemoTrackingStates() {
    var order = new Order { /* ... */ };

    // EntityState.Detached (not tracked)
    Console.WriteLine(_context.Entry(order).State);  // Detached

    _context.Orders.Add(order);
    // EntityState.Added (will INSERT on SaveChanges)
    Console.WriteLine(_context.Entry(order).State);  // Added

    _context.SaveChanges();
    // EntityState.Unchanged (no pending changes)
    Console.WriteLine(_context.Entry(order).State);  // Unchanged

    order.Status = "Shipped";
    // EntityState.Modified (will UPDATE on SaveChanges)
    Console.WriteLine(_context.Entry(order).State);  // Modified

    _context.Orders.Remove(order);
    // EntityState.Deleted (will DELETE on SaveChanges)
    Console.WriteLine(_context.Entry(order).State);  // Deleted
}
```

---

## Performance Patterns

### Split Queries

```csharp{title="Split Queries" description="Split Queries" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Split", "Queries"] unverified="EF Core AsSplitQuery/AsSingleQuery — EF Core API, not Whizbang framework behavior"}
// ✅ Split query (multiple queries, better for large data)
var orders = await _context.Orders
    .Include(o => o.Items)
    .Include(o => o.Customer)
    .AsSplitQuery()  // ← Executes 3 queries (orders, items, customers)
    .ToListAsync();

// ❌ Single query (cartesian explosion for large data)
var orders = await _context.Orders
    .Include(o => o.Items)
    .Include(o => o.Customer)
    .AsSingleQuery()  // ← Executes 1 query with JOINs
    .ToListAsync();
```

**When to use**:
- **Split Query**: Multiple includes, large result sets
- **Single Query**: Few includes, small result sets

### Batch Operations

```csharp{title="Batch Operations" description="Batch Operations" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Batch", "Operations"] unverified="EF Core AddRange batching — EF Core API, not Whizbang framework behavior"}
// ✅ Batch insert (single SaveChanges)
public async Task BulkInsertOrdersAsync(Order[] orders, CancellationToken ct = default) {
    _context.Orders.AddRange(orders);
    await _context.SaveChangesAsync(ct);  // Single database roundtrip
}

// ❌ Loop insert (multiple SaveChanges)
public async Task SlowInsertOrdersAsync(Order[] orders, CancellationToken ct = default) {
    foreach (var order in orders) {
        _context.Orders.Add(order);
        await _context.SaveChangesAsync(ct);  // N database roundtrips!
    }
}
```

### Compiled Queries

```csharp{title="Compiled Queries" description="Compiled Queries" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Compiled", "Queries"] unverified="EF Core EF.CompileAsyncQuery — EF Core API, not Whizbang framework behavior"}
// Compiled query (cached expression tree)
private static readonly Func<ECommerceDbContext, Guid, Task<Order?>> GetOrderByIdQuery =
    EF.CompileAsyncQuery(
        (ECommerceDbContext context, Guid orderId) =>
            context.Orders
                .Include(o => o.Items)
                .FirstOrDefault(o => o.Id == orderId)
    );

public async Task<Order?> GetOrderFastAsync(Guid orderId) {
    return await GetOrderByIdQuery(_context, orderId);
}
```

**Benefit**: Expression tree compiled once, reused on every call.

---

## Testing

### In-Memory Provider

```csharp{title="In-Memory Provider" description="In-Memory Provider" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "In-Memory", "Provider"] unverified="EF Core InMemory test provider setup — EF Core API, not Whizbang framework behavior"}
public class OrderServiceTests {
    private ECommerceDbContext CreateInMemoryContext() {
        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new ECommerceDbContext(options);
    }

    [Test]
    public async Task CreateOrderAsync_ValidOrder_CreatesOrderAsync() {
        // Arrange
        await using var context = CreateInMemoryContext();
        var service = new OrderService(context);

        var items = new[] {
            new OrderItem { ProductId = Guid.NewGuid(), Quantity = 2, UnitPrice = 10.00m }
        };

        // Act
        var order = await service.CreateOrderAsync(Guid.NewGuid(), items);

        // Assert
        await Assert.That(order.Id).IsNotEqualTo(Guid.Empty);
        await Assert.That(order.Items).HasCount().EqualTo(1);
        await Assert.That(context.Orders).HasCount().EqualTo(1);
    }
}
```

### SQLite Provider (Better for Testing)

```csharp{title="SQLite Provider (Better for Testing)" description="SQLite Provider (Better for Testing)" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "SQLite", "Provider", "Better"] unverified="EF Core SQLite test provider setup — EF Core API, not Whizbang framework behavior"}
public class OrderServiceTests {
    private ECommerceDbContext CreateSqliteContext() {
        var connection = new SqliteConnection("DataSource=:memory:");
        connection.Open();

        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseSqlite(connection)
            .Options;

        var context = new ECommerceDbContext(options);
        context.Database.EnsureCreated();  // Create schema

        return context;
    }

    [Test]
    public async Task GetOrderAsync_ExistingOrder_ReturnsOrderAsync() {
        // Arrange
        await using var context = CreateSqliteContext();

        var order = new Order {
            Id = Guid.NewGuid(),
            CustomerId = Guid.NewGuid(),
            Status = "Created",
            Total = 100.00m,
            CreatedAt = DateTimeOffset.UtcNow
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.GetOrderAsync(order.Id);

        // Assert
        await Assert.That(result).IsNotNull();
        await Assert.That(result!.Id).IsEqualTo(order.Id);
    }
}
```

**Why SQLite?** More accurate for testing (real SQL, constraints, indexes).

### Integration Tests with PostgreSQL

```csharp{title="Integration Tests with PostgreSQL" description="Integration Tests with PostgreSQL" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Integration", "Tests", "PostgreSQL"] unverified="EF Core Npgsql/EnsureCreated test setup — EF Core API, not Whizbang framework behavior"}
public class OrderServiceIntegrationTests {
    private ECommerceDbContext _context = default!;

    [Before(Test)]
    public async Task SetupAsync() {
        var connectionString = "Host=localhost;Database=whizbang_test;Username=postgres;Password=test";

        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        _context = new ECommerceDbContext(options);

        // Recreate database for clean slate
        await _context.Database.EnsureDeletedAsync();
        await _context.Database.EnsureCreatedAsync();
    }

    [After(Test)]
    public async Task TeardownAsync() {
        await _context.DisposeAsync();
    }

    [Test]
    public async Task CreateOrderAsync_WithRealDatabase_PersistsOrderAsync() {
        // Arrange
        var service = new OrderService(_context);

        var items = new[] {
            new OrderItem { ProductId = Guid.NewGuid(), Quantity = 2, UnitPrice = 10.00m }
        };

        // Act
        var order = await service.CreateOrderAsync(Guid.NewGuid(), items);

        // Assert
        await Assert.That(order.Id).IsNotEqualTo(Guid.Empty);

        // Verify in database
        var savedOrder = await _context.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == order.Id);

        await Assert.That(savedOrder).IsNotNull();
        await Assert.That(savedOrder!.Items).HasCount().EqualTo(1);
    }
}
```

---

## Trimming and Native AOT {#trimming-and-aot}

Whizbang's EF Core schema setup needs no reflection: source generators emit all of its SQL at build time.

| Publish mode | EF Core stores |
|---|---|
| JIT | Supported |
| Trimmed (`PublishTrimmed=true`) | Supported. The query and migration services Whizbang swaps into EF Core keep their constructors through the trimmer {verified: ReplaceServiceTrimRootsTests.ReplaceServiceCallers_EveryReplacement_KeepsItsConstructorsForTheTrimmerAsync} |
| Native AOT (`PublishAot=true`) | **Not yet.** The compiled model compiles and loads, and perspective rows are shaped for the query precompiler and stored in a form a native executable can read; Whizbang's queries can't be precompiled yet (below) |

Native AOT under EF Core needs a compiled model and precompiled queries. Without a compiled model the service stops at
startup with `Model building is not supported when publishing with NativeAOT. Use a compiled model.`

- **Compiled model: works.** `dotnet ef dbcontext optimize` turns a generated Whizbang context into a compiled model
  that compiles and loads (steps below). {verified: CompiledModelGenerationTests.GeneratedContext_CompiledModel_GeneratesAsync, CompiledModelCompilationTests.GeneratedContext_CompiledModel_CompilesAsync, CompiledModelLoadTests.GeneratedContext_CompiledModel_LoadsInAProcessOfItsOwnAsync}
- **Models and rows: ready for the precompiler.** Perspective rows are settable and the generated configuration
  avoids two precompiler defects; a collection in a perspective model needs a public setter
  ([WHIZ206](../operations/diagnostics/whiz206)). See [Native AOT: models and queries](../operations/deployment/native-aot-models-and-queries).
- **The scope: readable natively.** A perspective row's scope is mapped as one converted `jsonb` value on every build,
  because EF Core before 12 cannot read a JSON complex collection natively. The stored document and query results are
  unchanged. See [the converted scope](../operations/deployment/native-aot#converted-scope).
- **Precompiled queries: not yet.** EF Core precompiles only the LINQ queries written in the project it optimizes.
  The queries inside Whizbang's own assemblies are outside your project, so they are never precompiled, and under
  native AOT a query that was not precompiled throws. Lens queries are composed on an `IQueryable` returned from a
  method and GraphQL filters build their expressions at run time, and EF Core can precompile neither. Whizbang will
  generate its queries into your project as code EF Core can precompile
  ([whizbang#3105](https://github.com/whizbang-lib/whizbang/issues/3105), in design).

Until then, publish a service on the EF Core stores trimmed rather than native.

### Generating a compiled model {#compiled-model}

A compiled model also shortens startup on the JIT, so it is worth generating before native AOT is in reach. Add the
design-time package to the project that holds your `[WhizbangDbContext]`, then run `optimize` for each context:

```bash{title="Generating a compiled model" description="Turn a generated Whizbang context into an EF Core compiled model" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Bash", "Compiled Model", "AOT"]}
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design

dotnet ef dbcontext optimize \
  --context OrderDbContext \
  --output-dir CompiledModels \
  --namespace MyService.CompiledModels
```

EF Core uses a compiled model generated into the context's own assembly automatically; see EF Core's
[compiled models](https://learn.microsoft.com/ef/core/performance/advanced-performance-topics#compiled-models) guide.
Regenerate it after any change to the model: a new perspective, a changed perspective model or physical field, or a
Whizbang upgrade that changes the infrastructure tables. A stale compiled model does not match the schema Whizbang
creates.

A compiled model generated before the release that made it compile and load (the canonical temporal reader/writers
became top-level types, and the event body's `EventData` gained a sentinel the provider can render) does not compile or
crashes while it initializes: regenerate it. See [compiled models compile and load](../operations/deployment/native-aot#compiled-model).

The jsonb containment rewrite ([JSONB containment](../fundamentals/perspectives/jsonb-containment)) keeps working
under a compiled model. The generated `OnModelCreating` opts the model in with `modelBuilder.UseWhizbangJsonbContainment()`,
which now sets a model annotation rather than registering functions with custom
translations, which `optimize` refuses; an annotation is carried into the compiled model. The SQL translation is a
service that `UseWhizbangFunctions()` and `UseWhizbangPhysicalFields()` add to the context options, which the generated
registration calls. The SQL is unchanged.
{verified: CompiledModelGenerationTests.GeneratedContext_CompiledModel_KeepsTheContainmentOptInAsync, CompiledModelGenerationTests.GeneratedContext_Model_RegistersNoContainmentFunctionAsync}

### No dynamic JSON {#no-dynamic-json}

The generated registration no longer calls `NpgsqlDataSourceBuilder.EnableDynamicJson()`, which raised `IL2026` and
`IL3050` in every trimmed or native AOT publish and cannot run under native AOT. Whizbang's own `jsonb` columns
(envelope metadata, inbox and outbox message data, service instance metadata) are written and read through value
converters over the same source-generated options. The scope column of the event store, inbox and outbox is a
converted value too, and so is a perspective row's ([the converted scope](../operations/deployment/native-aot#converted-scope)).
What is stored does not change.
{verified: EFCoreNativeAotDataSourceGenerationTests.GeneratedRegistration_NeverEnablesDynamicJsonAsync}

:::breaking
**Upgrading a context that maps its own `jsonb` property.** An entity property of your own mapped to `jsonb` as a plain object, with no value converter and no `ComplexProperty(...).ToJson()`, relied on the dynamic JSON the generated registration used to enable. It now fails with `Type 'X' required dynamic JSON serialization`. Either give the property a value converter or map it with `ComplexProperty(...).ToJson()`, or call `EnableDynamicJson()` on a data source you build yourself and stay off native AOT.
:::

```csharp{title="Mapping your own jsonb property" description="A jsonb property needs a converter or complex JSON mapping now that dynamic JSON is off" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "JSONB", "AOT"] unverified="consumer EF Core model configuration; standard EF Core mapping APIs, not a Whizbang behavior under test"}
protected override void OnModelCreating(ModelBuilder modelBuilder) {
  // Complex JSON: EF Core reads and writes the members itself, and queries can reach them
  modelBuilder.Entity<Customer>()
    .ComplexProperty(c => c.Preferences, p => p.ToJson());

  // Or a value converter over your own source-generated JsonSerializerContext
  modelBuilder.Entity<Customer>()
    .Property(c => c.Settings)
    .HasColumnType("jsonb")
    .HasConversion(
      v => JsonSerializer.Serialize(v, MyAppJsonContext.Default.CustomerSettings),
      v => JsonSerializer.Deserialize(v, MyAppJsonContext.Default.CustomerSettings)!);
}
```

### How It Works

When you build your application, the **EF Core source generator** runs automatically and:

1. **Bundles Core Infrastructure Schema** - Generates the DDL for the `wh_*` infrastructure tables from C# schema definitions (`wh_service_instances`, `wh_active_streams`, `wh_message_deduplication`, `wh_inbox`, `wh_outbox`, `wh_event_store`, `wh_perspective_cursors`, `wh_perspective_snapshots`, `wh_message_associations`, `wh_perspective_registry`, `wh_message_type_registry`, `wh_request_response`, `wh_sequences`)

2. **Discovers Perspective Tables** - Finds every discovered perspective model and generates one `wh_per_*` table DDL at build time

3. **Bundles Migration Scripts** - Embeds all PostgreSQL functions and migration SQL (e.g., `claim_work` and `store_outbox_messages`) as string constants

4. **Generates Extension Methods** - Creates `EnsureWhizbangDatabaseInitializedAsync()` for each `[WhizbangDbContext]`-attributed DbContext, using only raw SQL execution (AOT-safe), with per-object hash tracking and an advisory lock so concurrent startups are safe

### Schema Initialization

Initialize your database schema with a single call:

```csharp{title="Schema Initialization" description="Initialize your database schema with a single call:" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Schema", "Initialization"] tests=["EFCoreServiceRegistrationGeneratorTests.Generator_WithWhizbangDbContextAttribute_DiscoversDbContextAsync", "EFCoreServiceRegistrationGeneratorTests.Generator_WithDiscoveredDbContext_GeneratesSchemaExtensionsAsync"]}
using Whizbang.Data.EFCore.Custom;

[WhizbangDbContext]  // Triggers source generation
public partial class OrderDbContext(DbContextOptions<OrderDbContext> options)
    : DbContext(options) {
    // DbSet properties and OnModelCreating are auto-generated in a partial class
}

// Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<OrderDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services
    .AddWhizbang()
    .WithEFCore<OrderDbContext>()
    .WithDriver.Postgres;

var app = builder.Build();

// Initialize Whizbang database schema (AOT-compatible!)
using (var scope = app.Services.CreateScope()) {
    var dbContext = scope.ServiceProvider.GetRequiredService<OrderDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    await dbContext.EnsureWhizbangDatabaseInitializedAsync(logger);
}

app.Run();
```

**What `EnsureWhizbangDatabaseInitializedAsync()` does**:
1. Fast path: compares stored per-object schema hashes — if nothing changed, returns without taking any lock
2. Creates core infrastructure tables (`wh_*`) generated from C# schema definitions
3. Applies PostgreSQL functions and migrations (with hash tracking)
4. Creates perspective tables (one `wh_per_*` table per discovered perspective model) and registers perspective associations
5. All operations are **idempotent** (safe to call multiple times) and guarded by a transaction-level advisory lock (PgBouncer-compatible)

Optional parameters: `logger`, `initConnectionString` (a direct PostgreSQL connection that bypasses PgBouncer), `serviceProvider` (enables message-type-registry reconciliation), and `cancellationToken`.

### Generated Code Example

When you build your project, the source generator creates this extension method:

```csharp{title="Generated Code Example" description="When you build your project, the source generator creates this extension method (simplified):" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Generated", "Code"] tests=["EFCoreServiceRegistrationGeneratorTests.Generator_WithDiscoveredDbContext_GeneratesSchemaExtensionsAsync", "EFCoreServiceRegistrationGeneratorTests.Generator_SchemaExtensions_ContainsAllFiveStepsAsync", "EFCoreServiceRegistrationGeneratorTests.Generator_SchemaExtensions_IncludesCoreInfrastructureSchemaAsync", "EFCoreServiceRegistrationGeneratorTests.Generator_SchemaExtensions_UsesXactLockWithTransactionAndRetryAsync"]}
// Auto-generated schema extension for OrderDbContext (simplified)
public static partial class OrderDbContextSchemaExtensions {
    public static async Task EnsureWhizbangDatabaseInitializedAsync(
        this OrderDbContext dbContext,
        ILogger? logger = null,
        string? initConnectionString = null,
        IServiceProvider? serviceProvider = null,
        CancellationToken cancellationToken = default) {

        // Fast path: bulk-query stored schema hashes; skip everything if unchanged.
        // Slow path: acquire transaction-level advisory lock, then run only changed phases:
        //   1. Core infrastructure tables (generated from C# schema definitions)
        //      CREATE TABLE IF NOT EXISTS wh_inbox (...);
        //      CREATE TABLE IF NOT EXISTS wh_outbox (...);
        //      CREATE TABLE IF NOT EXISTS wh_event_store (...);
        //      -- ... remaining wh_* tables
        //   2. PostgreSQL migrations/functions (claim_work, store_outbox_messages, etc.)
        //   3. Perspective tables - one per discovered model:
        //      CREATE TABLE IF NOT EXISTS wh_per_order_summary (
        //          id UUID NOT NULL PRIMARY KEY,
        //          data JSONB NOT NULL,
        //          metadata JSONB NOT NULL,
        //          scope JSONB NOT NULL,
        //          created_at TIMESTAMPTZ NOT NULL,
        //          updated_at TIMESTAMPTZ NOT NULL,
        //          expires_at TIMESTAMPTZ,
        //          version INTEGER NOT NULL
        //      );
        //   4. Perspective associations + registry reconciliation
    }
}
```

### Publishing trimmed

Enable trimming in your `.csproj`:

```xml{title="Publishing trimmed" description="Enable trimming in your .csproj" category="Implementation" difficulty="BEGINNER" tags=["Data", "Xml", "Publishing", "Trimming"]}
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <PublishTrimmed>true</PublishTrimmed>
  </PropertyGroup>
</Project>
```

Build and publish:

```bash{title="Publishing trimmed (2)" description="Build and publish:" category="Implementation" difficulty="BEGINNER" tags=["Data", "Bash", "Publishing", "Trimming"]}
dotnet publish -c Release -r linux-x64
```

### Benefits of Build-Time Schema Generation

| Benefit | Description |
|---------|-------------|
| **Zero Reflection** | No `GenerateCreateScript()` calls - all SQL pre-generated |
| **Fast Startup** | No runtime schema inspection or compilation |
| **Predictable** | Schema SQL version-controlled and visible in generated code |
| **Debuggable** | View exact SQL being executed in `*.g.cs` files |
| **Portable** | No .NET SDK required in production |

---

## EF Core vs Dapper: When to Use What

### Use EF Core When:

- ✅ **Write operations** (commands, domain logic)
- ✅ **Complex domain models** with rich relationships
- ✅ **Change tracking** needed (detecting modifications)
- ✅ **Navigation properties** simplify code
- ✅ **Migrations** for schema evolution
- ✅ **Type-safe queries** via LINQ

### Use Dapper When:

- ✅ **Hand-tuned SQL reads** (custom reporting, aggregation queries)
- ✅ **High performance** required (~20x faster than EF Core)
- ✅ **Simple queries** without complex relationships
- ✅ **SQL control** needed (optimization, PostgreSQL-specific features)
- ✅ **Denormalized read models** (no navigation properties)

### Hybrid Approach (Recommended)

```csharp{title="Hybrid Approach (Recommended)" description="Hybrid Approach (Recommended)" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Hybrid", "Approach", "Recommended"] unverified="user-domain illustration composing an EF Core write model with an ILensQuery read — application wiring, not a single framework API surface under test"}
// ✅ EF Core for write model (domain aggregates)
public class OrderService {
    private readonly ECommerceDbContext _context;

    public async Task<Order> CreateOrderAsync(CreateOrderCommand cmd) {
        var order = new Order(cmd.CustomerId, cmd.Items);
        _context.Orders.Add(order);
        await _context.SaveChangesAsync();
        return order;
    }
}

// ✅ Framework lens for the read model (registered automatically per perspective model)
public class OrderQueryService(ILensQuery<OrderSummary> lens) {
    public async Task<OrderSummary[]> GetRecentOrdersAsync(int limit, CancellationToken ct = default) {
        var orders = await lens.DefaultScope.Query
            .OrderByDescending(row => row.UpdatedAt)
            .Take(limit)
            .Select(row => row.Data)
            .ToListAsync(ct);

        return orders.ToArray();
    }
}
```

---

## Best Practices

### DO ✅

- ✅ Use **DbContext per request** (scoped lifetime)
- ✅ Use **AsNoTracking()** for read-only queries
- ✅ Use **AsSplitQuery()** for multiple includes
- ✅ Use **migrations** for schema changes
- ✅ Use **IEntityTypeConfiguration** for entity config
- ✅ Use **UUIDv7** for primary keys
- ✅ Use **JSONB** for complex nested data
- ✅ Use **complex types** for value objects
- ✅ Use **compiled queries** for hot paths
- ✅ Use **batch operations** (AddRange, RemoveRange)

### DON'T ❌

- ❌ Reuse DbContext across requests (not thread-safe)
- ❌ Use change tracking for read-only queries
- ❌ Use EF Core for high-performance read models (use Dapper)
- ❌ Manually write SQL migrations (use `dotnet ef migrations add`)
- ❌ Use `Guid.NewGuid()` for primary keys (use `TrackedGuid.New()` for UUIDv7)
- ❌ Call SaveChanges() in loops (batch instead)
- ❌ Use Include() for every query (consider projections)
- ❌ Ignore N+1 query problems (use Include or SplitQuery)

---

## Common Patterns

### Pattern 1: Command Handler with EF Core

```csharp{title="Pattern 1: Command Handler with EF Core" description="Pattern 1: Command Handler with EF Core" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Pattern", "Command", "Handler"] unverified="user-domain illustration — a receptor handler persisting via EF Core, not a framework API surface under test"}
public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    private readonly ECommerceDbContext _context;

    public async ValueTask<OrderCreated> HandleAsync(
        CreateOrder message,
        CancellationToken ct = default) {

        var order = new Order {
            CustomerId = message.CustomerId,
            Status = "Created",
            Total = message.Items.Sum(i => i.UnitPrice * i.Quantity),
            CreatedAt = DateTimeOffset.UtcNow
        };

        foreach (var item in message.Items) {
            order.Items.Add(new OrderItem {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice
            });
        }

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(ct);

        return new OrderCreated(
            OrderId: order.Id,
            CustomerId: order.CustomerId,
            Total: order.Total,
            CreatedAt: order.CreatedAt
        );
    }
}
```

### Pattern 2: Query with Projection

```csharp{title="Pattern 2: Query with Projection" description="Pattern 2: Query with Projection" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Pattern", "Query", "Projection"] unverified="EF Core projection (Select) — EF Core API, not Whizbang framework behavior"}
public async Task<OrderListItem[]> GetOrderListAsync(
    Guid customerId,
    CancellationToken ct = default) {

    return await _context.Orders
        .Where(o => o.CustomerId == customerId)
        .OrderByDescending(o => o.CreatedAt)
        .Select(o => new OrderListItem {
            OrderId = o.Id,
            Total = o.Total,
            Status = o.Status,
            CreatedAt = o.CreatedAt,
            ItemCount = o.Items.Count
        })
        .ToArrayAsync(ct);
}
```

**Benefit**: Projection avoids loading full entities (faster, less memory).

### Pattern 3: Optimistic Concurrency

```csharp{title="Pattern 3: Optimistic Concurrency" description="Pattern 3: Optimistic Concurrency" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Pattern", "Optimistic", "Concurrency"] unverified="EF Core [Timestamp]/DbUpdateConcurrencyException — EF Core API, not Whizbang framework behavior"}
public class Order {
    public Guid Id { get; set; }
    public string Status { get; set; } = default!;

    [Timestamp]
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();  // Concurrency token
}

public async Task UpdateOrderStatusAsync(Guid orderId, string newStatus) {
    var order = await _context.Orders.FirstAsync(o => o.Id == orderId);

    order.Status = newStatus;

    try {
        await _context.SaveChangesAsync();
    } catch (DbUpdateConcurrencyException) {
        // Row was modified by another process
        throw new ConcurrencyException("Order was modified by another user");
    }
}
```

---

## Further Reading

**Core Concepts**:
- [Perspectives](../fundamentals/perspectives/perspectives.md) - Event-driven read models
- [Lenses](../fundamentals/lenses/lenses.md) - Query repositories
- [Receptors](../fundamentals/receptors/receptors.md) - Message handlers

**Data Access**:
- [Dapper Integration](dapper-integration.md) - Lightweight data access
- [Perspectives Storage](perspectives-storage.md) - Read model schema design
- [Event Store](event-store.md) - Event storage and replay

**Examples**:
- ECommerce: Order Service - EF Core in practice

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

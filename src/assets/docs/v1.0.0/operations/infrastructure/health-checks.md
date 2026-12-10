---
title: Health Checks
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Infrastructure
order: 2
description: >-
  Application health monitoring with built-in health checks for transports,
  databases, and custom components
tags: >-
  health-checks, monitoring, readiness, liveness, aspire-dashboard,
  observability
codeReferences:
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusHealthCheck.cs
  - src/Whizbang.Data.Dapper.Postgres/PostgresHealthCheck.cs
  - src/Whizbang.Hosting.Azure.ServiceBus/ServiceBusReadinessCheck.cs
  - src/Whizbang.Core/Transports/ITransportReadinessCheck.cs
  - src/Whizbang.Core/HealthChecks/BrokerFilteringHealthCheck.cs
testReferences:
  - tests/Whizbang.Transports.Tests/AzureServiceBusHealthCheckTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/ServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Hosting.Azure.ServiceBus.Tests/ServiceBusReadinessCheckTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/BrokerFilteringTests.cs
lastMaintainedCommit: '01f07906'
---

# Health Checks

**Health checks** provide real-time monitoring of application health and dependency availability. Whizbang includes built-in health checks for transports, databases, and infrastructure components with seamless integration into .NET Aspire dashboards and Kubernetes readiness probes.

## Why Health Checks?

**Health checks prevent cascading failures** in distributed systems:

| Use Case | Description | Benefit |
|----------|-------------|---------|
| **Kubernetes Readiness** | Prevent routing traffic to unhealthy instances | Zero-downtime deployments |
| **Load Balancer Health** | Remove unhealthy instances from pool | High availability |
| **Circuit Breakers** | Detect downstream failures early | Fault isolation |
| **Aspire Dashboard** | Real-time health visualization | Faster troubleshooting |
| **Startup Validation** | Verify dependencies before accepting traffic | Fail-fast on misconfiguration |
| **Monitoring Alerts** | Trigger alerts when dependencies fail | Proactive incident response |

**Whizbang Health Checks**:
- ✅ **Transport Connectivity** - Azure Service Bus, RabbitMQ
- ✅ **Database Connectivity** - PostgreSQL
- ✅ **Custom Checks** - Extensible `IHealthCheck` pattern
- ✅ **Caching** - Avoid excessive health check overhead
- ✅ **Aspire Integration** - Auto-wired dashboard monitoring

:::new
**Managed-resource health**: beyond the `IHealthCheck` probes on this page, Whizbang ships a managed-resource health model. `AddWhizbangManagedHealth()` registers a `WhizbangHealthAggregator` that folds per-subsystem `IWhizbangHealthSource` contributions (`SchemaHealthSource`, `WorkerHealthSource`, `ConnectivityHealthSource`) into readiness/liveness statuses through a configurable `HealthPolicy`. The default is `HealthPolicy.Lenient`: intentional states (Starting, Connecting, Migrating, PausedByDesign, Draining) report **Degraded** for readiness (HTTP 200: bounded-timeout rollouts complete and the pod stays in rotation, while the state stays visible on dashboards), and liveness never fails on an intentional state or dependency fault, so pods aren't restarted mid-migration. A dependency failure every instance observes at once (a slow or unreachable database) reads Degraded for `Whizbang:Health:FaultAfter` (30 seconds by default) before readiness fails, so a brief slowdown does not take the whole fleet out of rotation; see [the fault window](../../resilience/managed-resource-health.md#the-fault-window). Health endpoints (`/alive`, `/health`, `/version`) are exempt from database-availability request gating by default. See [Managed-Resource Health](../../resilience/managed-resource-health.md).
:::

---

## Architecture

### Health Check Flow

```mermaid{caption="Health-check request flow — a GET /health hits the ASP.NET Core health-check middleware, which runs every registered check (AzureServiceBusHealthCheck, PostgresHealthCheck, custom checks) in parallel and aggregates them into a single response."}
flowchart TD
    Endpoint["Health Check Endpoint: /health<br/>(Kubernetes readiness, load balancer, monitoring)"]
    HealthChecks["Microsoft.Extensions.Diagnostics.HealthChecks<br/>(Built into ASP.NET Core)<br/>Executes all registered health checks in parallel:<br/>- AzureServiceBusHealthCheck<br/>- PostgresHealthCheck<br/>- CustomHealthCheck<br/>- ..."]
    Response["Health Check Response"]

    Endpoint -->|"HTTP GET /health"| HealthChecks
    HealthChecks -->|"Aggregate results"| Response
```

Example health check response:

```json{
title: "Health check response"
description: "Aggregated /health endpoint payload with per-check status"
category: "Operations"
difficulty: "BEGINNER"
tags: ["Operations", "Health-Checks", "Response"]
}
{
  "status": "Healthy",           // or Degraded, Unhealthy
  "results": {
    "azure_servicebus": {
      "status": "Healthy",
      "description": "Azure Service Bus transport is available"
    },
    "whizbang_postgres": {
      "status": "Healthy",
      "description": "PostgreSQL database is accessible"
    }
  }
}
```

---

## Built-In Health Checks

### 1. Azure Service Bus Health Check

**Purpose**: Verify transport is available and connected.

**Usage**:
```csharp{title="Azure Service Bus Health Check" description="Azure Service Bus Health Check" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Azure", "Service"] tests=["ServiceCollectionExtensionsTests.AddAzureServiceBusHealthChecks_RegistersHealthCheckAsync"]}
using Whizbang.Transports.AzureServiceBus;

builder.Services.AddAzureServiceBusTransport(connectionString);
builder.Services.AddAzureServiceBusHealthChecks();  // ⭐ Register health check

// Expose health endpoint
app.MapHealthChecks("/health");
```

**Implementation**:
```csharp{title="Azure Service Bus Health Check - AzureServiceBusHealthCheck" description="Implementation:" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Azure", "Service"] tests=["AzureServiceBusHealthCheckTests.CheckHealthAsync_WithAzureServiceBusTransport_ReturnsHealthyAsync", "AzureServiceBusHealthCheckTests.CheckHealthAsync_WithNonAzureServiceBusTransport_ReturnsDegradedAsync"]}
public class AzureServiceBusHealthCheck(ITransport transport) : IHealthCheck {
  public Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken
  ) {
    // Verify transport is Azure Service Bus
    if (transport is not AzureServiceBusTransport) {
      return Task.FromResult(
        HealthCheckResult.Degraded("Transport is not Azure Service Bus")
      );
    }

    // Transport is instantiated and not disposed
    return Task.FromResult(
      HealthCheckResult.Healthy("Azure Service Bus transport is available")
    );
  }
}
```

**Status Levels**:
- **Healthy**: Transport instantiated and available
- **Degraded**: Wrong transport type registered
- **Unhealthy**: Transport disposed or unavailable

### 2. PostgreSQL Health Check

**Purpose**: Verify database connectivity and query execution.

**Usage**:
```csharp{title="PostgreSQL Health Check" description="PostgreSQL Health Check" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "PostgreSQL", "Health"] tests=["ServiceCollectionExtensionsTests.AddWhizbangPostgresHealthChecks_RegistersHealthCheckAsync"]}
using Whizbang.Data.Dapper.Postgres;

builder.Services.AddWhizbangPostgres(connectionString, jsonOptions);
builder.Services.AddWhizbangPostgresHealthChecks();  // ⭐ Registers "whizbang_postgres" check

app.MapHealthChecks("/health");
```

**Implementation**:
```csharp{title="PostgreSQL Health Check - PostgresHealthCheck" description="Implementation:" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "PostgreSQL", "Health"]}
public class PostgresHealthCheck(IDbConnectionFactory connectionFactory) : IHealthCheck {
  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken
  ) {
    try {
      using var connection = await connectionFactory.CreateConnectionAsync(cancellationToken);

      // Execute simple query to verify database is accessible
      _ = await connection.ExecuteScalarAsync("SELECT 1");

      return HealthCheckResult.Healthy("PostgreSQL database is accessible");
    } catch (Exception ex) {
      return HealthCheckResult.Unhealthy("PostgreSQL database is not accessible", ex);
    }
  }
}
```

**What It Checks**:
- ✅ Connection factory can create connections
- ✅ Database accepts queries
- ✅ Network connectivity to database

**Status Levels**:
- **Healthy**: Database accessible and responsive
- **Unhealthy**: Connection failed or query timed out

### 3. Service Bus Readiness Check

**Purpose**: Cached transport readiness check with initialization verification.

**Usage**:
```csharp{title="Service Bus Readiness Check" description="Service Bus Readiness Check" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Service", "Bus"] tests=["ServiceBusReadinessCheckTests.IsReadyAsync_WithValidClient_ReturnsTrueAsync"]}
using Whizbang.Hosting.Azure.ServiceBus;

builder.Services.AddSingleton<ITransportReadinessCheck, ServiceBusReadinessCheck>();

// Use in startup validation
var readinessCheck = app.Services.GetRequiredService<ITransportReadinessCheck>();
if (!await readinessCheck.IsReadyAsync()) {
  throw new InvalidOperationException("Service Bus is not ready");
}
```

**Implementation**:
```csharp{title="Service Bus Readiness Check - ServiceBusReadinessCheck" description="Implementation:" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Service", "Bus"] tests=["ServiceBusReadinessCheckTests.IsReadyAsync_WithValidClient_ReturnsTrueAsync", "ServiceBusReadinessCheckTests.IsReadyAsync_WithClosedClient_ReturnsFalseAsync", "ServiceBusReadinessCheckTests.IsReadyAsync_CachesResult_ForSuccessfulChecksAsync"]}
public class ServiceBusReadinessCheck : ITransportReadinessCheck {
  private DateTimeOffset? _lastSuccessfulCheck;
  private readonly TimeSpan _cacheDuration = TimeSpan.FromSeconds(30);

  public async Task<bool> IsReadyAsync(CancellationToken cancellationToken) {
    // 1. Check if transport initialized
    if (!_transport.IsInitialized) {
      return false;
    }

    // 2. Check cache (30-second TTL)
    if (_lastSuccessfulCheck.HasValue &&
        DateTimeOffset.UtcNow - _lastSuccessfulCheck.Value < _cacheDuration) {
      return true;  // Cached result
    }

    // 3. Verify ServiceBusClient is open
    if (_client.IsClosed) {
      return false;
    }

    // 4. Cache successful check
    _lastSuccessfulCheck = DateTimeOffset.UtcNow;
    return true;
  }
}
```

**Benefits**:
- 30-second cache reduces health check overhead
- Verifies transport initialization (not just registration)
- Thread-safe with double-checked locking

---

### Capabilities

`AddWhizbangCapabilities()`, which every Postgres driver calls, registers `whizbang_capabilities`: unhealthy while
an explicitly configured feature lacks the capability it requires, degraded while a required capability warns
or degrades. See [Capabilities: Health](capabilities.md#health).

### Broker filtering

`AddTransportConsumer` registers `whizbang_broker_filtering` (tagged `transport`): **Degraded** while an event
subscription's excluded event types cannot be applied at the broker and it receives every event instead (an Azure
Service Bus filter over 1,024 characters, or an absorbed namespace on a transport that excludes at the broker), naming each topic, subscription and reason;
**Healthy** otherwise, with a transport that has no broker exclusion (RabbitMQ) listed in the data, absorbed namespaces included. See
[Broker filtering](../../messaging/transports/transport-consumer.md#broker-filtering-health).
{verified: BrokerFilteringTests.Health_ExclusionFellBack_IsDegradedNamingTopicSubscriptionAndReasonAsync, BrokerFilteringTests.Health_TransportWithoutBrokerExclusion_IsHealthyAndListsItAsync, BrokerFilteringTests.AddTransportConsumer_RegistersTheBrokerFilteringHealthCheckOnceAsync}

## Registration Patterns

### Basic Registration

```csharp{title="Basic Registration" description="Basic Registration" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Basic", "Registration"] unverified="ASP.NET Core AddHealthChecks().AddCheck<T>() framework API, not a Whizbang extension method"}
builder.Services.AddHealthChecks()
  .AddCheck<AzureServiceBusHealthCheck>("azure_servicebus")
  .AddCheck<PostgresHealthCheck>("postgres");

app.MapHealthChecks("/health");
```

**Endpoint Output**:
```json{title="Basic Registration (2)" description="Endpoint Output:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Basic", "Registration"]}
{
  "status": "Healthy",
  "results": {
    "azure_servicebus": {
      "status": "Healthy",
      "description": "Azure Service Bus transport is available"
    },
    "postgres": {
      "status": "Healthy",
      "description": "PostgreSQL database is accessible"
    }
  }
}
```

### Detailed Health Checks

```csharp{title="Detailed Health Checks" description="Detailed Health Checks" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Detailed", "Health"] unverified="ASP.NET Core AddHealthChecks/MapHealthChecks configuration (tags, predicates), not Whizbang library behavior"}
builder.Services.AddHealthChecks()
  .AddCheck<AzureServiceBusHealthCheck>(
    name: "azure_servicebus",
    failureStatus: HealthStatus.Degraded,  // Degraded instead of Unhealthy
    tags: ["ready", "live"]  // Kubernetes readiness and liveness
  )
  .AddCheck<PostgresHealthCheck>(
    name: "postgres",
    failureStatus: HealthStatus.Unhealthy,
    tags: ["ready"]  // Required for readiness, not liveness
  );

// Readiness endpoint (includes postgres)
app.MapHealthChecks("/health/ready", new HealthCheckOptions {
  Predicate = check => check.Tags.Contains("ready")
});

// Liveness endpoint (excludes postgres)
app.MapHealthChecks("/health/live", new HealthCheckOptions {
  Predicate = check => check.Tags.Contains("live")
});
```

**Kubernetes Usage**:
```yaml{title="Detailed Health Checks (2)" description="Kubernetes Usage:" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Detailed", "Health"]}
# deployment.yaml
livenessProbe:
  httpGet:
    path: /health/live
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /health/ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```

The readiness probe's `failureThreshold` (default 3) times `periodSeconds` adds to Whizbang's fault window: with the
values above and the default `FaultAfter` of 30 seconds, an instance whose database stays down leaves rotation after
about 45 seconds. Keep the probe's `timeoutSeconds` above `Whizbang:Health:SourceTimeout` (2 seconds), so the probe
always gets Whizbang's answer.

---

## Custom Health Checks

### Implementing IHealthCheck

```csharp{title="Implementing IHealthCheck" description="Implementing IHealthCheck" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Implementing", "IHealthCheck"] unverified="user-code example — custom RedisHealthCheck, not Whizbang library code"}
using Microsoft.Extensions.Diagnostics.HealthChecks;

public class RedisHealthCheck : IHealthCheck {
  private readonly IConnectionMultiplexer _redis;

  public RedisHealthCheck(IConnectionMultiplexer redis) {
    _redis = redis;
  }

  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken = default
  ) {
    try {
      // Check Redis connectivity
      var db = _redis.GetDatabase();
      await db.PingAsync();

      // Check specific keys if needed
      var keyExists = await db.KeyExistsAsync("health-check-key");

      var data = new Dictionary<string, object> {
        { "connected", true },
        { "endpoints", _redis.GetEndPoints().Length }
      };

      return HealthCheckResult.Healthy(
        "Redis is accessible",
        data: data
      );
    } catch (Exception ex) {
      return HealthCheckResult.Unhealthy(
        "Redis is not accessible",
        exception: ex
      );
    }
  }
}
```

**Registration**:
```csharp{title="Implementing IHealthCheck (2)" description="Registration:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Implementing", "IHealthCheck"] unverified="user-code example — registering a custom RedisHealthCheck via the ASP.NET Core framework API"}
builder.Services.AddSingleton<IConnectionMultiplexer>(/* Redis connection */);
builder.Services.AddHealthChecks()
  .AddCheck<RedisHealthCheck>("redis");
```

### Timeout and Failure Handling

```csharp{title="Timeout and Failure Handling" description="Timeout and Failure Handling" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Timeout", "Failure"] unverified="user-code example — custom ExternalApiHealthCheck, not Whizbang library code"}
public class ExternalApiHealthCheck : IHealthCheck {
  private readonly HttpClient _httpClient;
  private readonly TimeSpan _timeout = TimeSpan.FromSeconds(5);

  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken
  ) {
    using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
    cts.CancelAfter(_timeout);

    try {
      var response = await _httpClient.GetAsync("/health", cts.Token);

      if (response.IsSuccessStatusCode) {
        return HealthCheckResult.Healthy("External API is responsive");
      }

      return HealthCheckResult.Degraded(
        $"External API returned {response.StatusCode}"
      );
    } catch (OperationCanceledException) {
      return HealthCheckResult.Degraded("External API timed out after 5 seconds");
    } catch (Exception ex) {
      return HealthCheckResult.Unhealthy("External API is not accessible", ex);
    }
  }
}
```

---

## Aspire Dashboard Integration

### Automatic Health Monitoring

When using .NET Aspire, health checks are automatically wired to the dashboard:

```csharp{title="Automatic Health Monitoring" description="When using ." category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Automatic", "Health"] unverified="Aspire ServiceDefaults wiring (AddServiceDefaults/MapDefaultEndpoints), not Whizbang library behavior"}
// Service Program.cs
builder.AddServiceDefaults();  // ⭐ Enables Aspire integration

builder.Services.AddHealthChecks()
  .AddCheck<AzureServiceBusHealthCheck>("azure_servicebus")
  .AddCheck<PostgresHealthCheck>("postgres");

var app = builder.Build();
app.MapDefaultEndpoints();  // ⭐ Exposes /health endpoint

app.Run();
```

**Aspire Dashboard** (http://localhost:15888):
- **Resources Tab**: Shows service health status (🟢 Healthy, 🟡 Degraded, 🔴 Unhealthy)
- **Health History**: Track health over time
- **Failure Alerts**: Visual indicators for unhealthy services

---

## Advanced Patterns

### Startup Health Check

```csharp{title="Startup Health Check" description="Startup Health Check" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Startup", "Health"] unverified="ASP.NET Core startup validation pattern via HealthCheckService.CheckHealthAsync, not Whizbang library behavior"}
var builder = WebApplication.CreateBuilder(args);

// Register services and health checks
builder.Services.AddAzureServiceBusTransport(connectionString);
builder.Services.AddHealthChecks()
  .AddCheck<AzureServiceBusHealthCheck>("azure_servicebus");

var app = builder.Build();

// Validate health BEFORE accepting traffic
var healthCheckService = app.Services.GetRequiredService<HealthCheckService>();
var healthReport = await healthCheckService.CheckHealthAsync();

if (healthReport.Status != HealthStatus.Healthy) {
  Console.WriteLine("❌ Application is not healthy - failing startup");
  Console.WriteLine($"Status: {healthReport.Status}");

  foreach (var (key, entry) in healthReport.Entries) {
    if (entry.Status != HealthStatus.Healthy) {
      Console.WriteLine($"  - {key}: {entry.Status} - {entry.Description}");
    }
  }

  Environment.Exit(1);  // Fail fast
}

Console.WriteLine("✅ All health checks passed - starting application");
app.Run();
```

**Benefit**: Prevent application from starting if dependencies are unavailable.

### Cached Health Checks

```csharp{title="Cached Health Checks" description="Cached Health Checks" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Cached", "Health"] unverified="user-code example — custom CachedDatabaseHealthCheck, not Whizbang library code"}
public class CachedDatabaseHealthCheck : IHealthCheck {
  private readonly IDbConnectionFactory _connectionFactory;
  private DateTimeOffset? _lastCheck;
  private HealthCheckResult? _cachedResult;
  private readonly TimeSpan _cacheDuration = TimeSpan.FromMinutes(1);
  private readonly SemaphoreSlim _lock = new(1, 1);

  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken
  ) {
    // Return cached result if available and fresh
    if (_cachedResult.HasValue &&
        _lastCheck.HasValue &&
        DateTimeOffset.UtcNow - _lastCheck.Value < _cacheDuration) {
      return _cachedResult.Value;
    }

    await _lock.WaitAsync(cancellationToken);
    try {
      // Double-check cache after acquiring lock
      if (_cachedResult.HasValue &&
          _lastCheck.HasValue &&
          DateTimeOffset.UtcNow - _lastCheck.Value < _cacheDuration) {
        return _cachedResult.Value;
      }

      // Perform actual health check
      using var connection = await _connectionFactory.CreateConnectionAsync(cancellationToken);
      _ = await connection.ExecuteScalarAsync("SELECT 1");

      _cachedResult = HealthCheckResult.Healthy("Database is accessible");
      _lastCheck = DateTimeOffset.UtcNow;

      return _cachedResult.Value;
    } catch (Exception ex) {
      _cachedResult = HealthCheckResult.Unhealthy("Database is not accessible", ex);
      _lastCheck = DateTimeOffset.UtcNow;
      return _cachedResult.Value;
    } finally {
      _lock.Release();
    }
  }
}
```

**Use Case**: Reduce database load from frequent health checks (Kubernetes polls every 5-10 seconds).

### Composite Health Checks

```csharp{title="Composite Health Checks" description="Composite Health Checks" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Composite", "Health"] unverified="user-code example — custom ApplicationHealthCheck composing user checks, not Whizbang library code"}
public class ApplicationHealthCheck : IHealthCheck {
  private readonly IHealthCheck[] _checks;

  public ApplicationHealthCheck(
    AzureServiceBusHealthCheck transportCheck,
    PostgresHealthCheck databaseCheck,
    RedisHealthCheck cacheCheck
  ) {
    _checks = new IHealthCheck[] { transportCheck, databaseCheck, cacheCheck };
  }

  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken
  ) {
    var tasks = _checks.Select(check =>
      check.CheckHealthAsync(context, cancellationToken)
    );

    var results = await Task.WhenAll(tasks);

    var unhealthyResults = results.Where(r => r.Status == HealthStatus.Unhealthy).ToList();
    var degradedResults = results.Where(r => r.Status == HealthStatus.Degraded).ToList();

    if (unhealthyResults.Any()) {
      return HealthCheckResult.Unhealthy(
        $"{unhealthyResults.Count} component(s) unhealthy"
      );
    }

    if (degradedResults.Any()) {
      return HealthCheckResult.Degraded(
        $"{degradedResults.Count} component(s) degraded"
      );
    }

    return HealthCheckResult.Healthy("All components healthy");
  }
}
```

---

## Best Practices

### DO ✅

- ✅ **Register health checks for all dependencies** (database, cache, transport)
- ✅ **Use tags for readiness vs liveness** (readiness includes dependencies, liveness doesn't)
- ✅ **Cache expensive checks** (database queries, external API calls)
- ✅ **Use timeouts** to prevent health checks from blocking
- ✅ **Validate health on startup** (fail fast if misconfigured)
- ✅ **Monitor health in Aspire dashboard** during development
- ✅ **Return detailed status** (Healthy, Degraded, Unhealthy with descriptions)

### DON'T ❌

- ❌ Perform expensive operations in health checks (use caching)
- ❌ Include authentication in liveness checks (should always succeed if app is running)
- ❌ Ignore health check failures in logs (investigate and fix)
- ❌ Use default `/healthz` endpoint (configure specific paths like `/health/ready`)
- ❌ Skip health checks for "optional" dependencies (mark as Degraded instead)
- ❌ Block application startup on non-critical dependencies

---

## Troubleshooting

### Problem: Health Check Always Returns Unhealthy

**Symptoms**: Health endpoint returns 503 Service Unavailable.

**Causes**:
1. Dependency actually unavailable (database down, Service Bus unreachable)
2. Health check timeout too short
3. Caching not working (re-checking every request)

**Solution**:
```csharp{title="Problem: Health Check Always Returns Unhealthy" description="Problem: Health Check Always Returns Unhealthy" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Problem:", "Health"] unverified="troubleshooting snippet — ASP.NET Core diagnostic logging and timeout configuration, not Whizbang library behavior"}
// 1. Check logs for actual failure reason
var healthReport = await healthCheckService.CheckHealthAsync();
foreach (var (key, entry) in healthReport.Entries) {
  logger.LogError("Health check {Name}: {Status} - {Description} - {Exception}",
    key, entry.Status, entry.Description, entry.Exception);
}

// 2. Increase timeout
builder.Services.AddHealthChecks()
  .AddCheck<PostgresHealthCheck>("postgres", timeout: TimeSpan.FromSeconds(30));

// 3. Verify caching logic
if (_lastCheck.HasValue) {
  var age = DateTimeOffset.UtcNow - _lastCheck.Value;
  logger.LogDebug("Cache age: {Age}, Duration: {Duration}", age, _cacheDuration);
}
```

### Problem: Kubernetes Keeps Restarting Pod

**Symptoms**: Pod repeatedly restarted with "Liveness probe failed" in events.

**Cause**: Liveness check includes database or external dependencies (shouldn't).

**Solution**:
```csharp{title="Problem: Kubernetes Keeps Restarting Pod" description="Problem: Kubernetes Keeps Restarting Pod" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Problem:", "Kubernetes"] unverified="troubleshooting snippet — ASP.NET Core liveness/readiness tag configuration, not Whizbang library behavior"}
// Liveness should only check app is running (no external dependencies)
builder.Services.AddHealthChecks()
  .AddCheck("self", () => HealthCheckResult.Healthy("App is running"), tags: ["live"])
  .AddCheck<PostgresHealthCheck>("postgres", tags: ["ready"]);  // Readiness only

// Separate endpoints
app.MapHealthChecks("/health/live", new HealthCheckOptions {
  Predicate = check => check.Tags.Contains("live")
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions {
  Predicate = check => check.Tags.Contains("ready")
});
```

### Problem: Health Checks Cause Database Overload

**Symptoms**: Database CPU spikes from health check queries.

**Cause**: Kubernetes polling every 5 seconds across 100 pods = 20 queries/second.

**Solution**:
```csharp{title="Problem: Health Checks Cause Database Overload" description="Problem: Health Checks Cause Database Overload" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Problem:", "Health"] unverified="user-code example — custom CachedPostgresHealthCheck wrapper, not Whizbang library code"}
// Add caching to reduce database load (wrap the inner check — CheckHealthAsync is not virtual)
public class CachedPostgresHealthCheck(PostgresHealthCheck inner) : IHealthCheck {
  private DateTimeOffset? _lastCheck;
  private HealthCheckResult? _cachedResult;
  private readonly TimeSpan _cacheDuration = TimeSpan.FromSeconds(30);  // ⭐ Cache for 30 seconds

  public async Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken cancellationToken = default
  ) {
    if (_cachedResult != null &&
        _lastCheck.HasValue &&
        DateTimeOffset.UtcNow - _lastCheck.Value < _cacheDuration) {
      return _cachedResult.Value;  // Return cached result
    }

    _cachedResult = await inner.CheckHealthAsync(context, cancellationToken);
    _lastCheck = DateTimeOffset.UtcNow;
    return _cachedResult.Value;
  }
}
```

---

## Further Reading

**Infrastructure**:
- [Aspire Integration](aspire-integration.md) - .NET Aspire orchestration and dashboard
- [Policies](policies.md) - Policy-based routing and decisions

**Transports**:
- [Azure Service Bus Transport](../../messaging/transports/azure-service-bus.md) - Transport health checks

**Data Access**:
- Dapper + PostgreSQL - Database health checks

**External Resources**:
- [ASP.NET Core Health Checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks)
- [Kubernetes Liveness and Readiness Probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

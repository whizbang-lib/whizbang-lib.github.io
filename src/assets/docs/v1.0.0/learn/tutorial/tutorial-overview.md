---
title: ECommerce Tutorial Overview
pageType: tutorial
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: Tutorial
order: 1
description: >-
  Build a complete e-commerce system with Whizbang - microservices, event
  sourcing, CQRS, and distributed messaging
tags: 'tutorial, ecommerce, microservices, event-sourcing, cqrs, distributed-systems'
codeReferences:
  - samples/ECommerce/ECommerce.AppHost/Program.cs
  - samples/ECommerce/ECommerce.Contracts/Ids.cs
  - samples/ECommerce/ECommerce.Contracts/Events/OrderCreatedEvent.cs
  - samples/ECommerce/ECommerce.ServiceDefaults/Extensions.cs
testReferences:
  - samples/ECommerce/ECommerce.IntegrationTests/OrderServiceIntegrationTests.cs
  - >-
    samples/ECommerce/tests/ECommerce.InMemory.Integration.Tests/Workflows/CreateProductWorkflowTests.cs
lastMaintainedCommit: '01f07906'
---

# ECommerce Tutorial Overview

Build a **complete e-commerce system** using Whizbang to learn all framework features through a realistic, production-ready example.

## What You'll Build

A distributed e-commerce platform with 7 microservices:

```mermaid{caption="High-level ECommerce topology: the Order, Inventory, and Payment command services publish to Azure Service Bus topics, which fan out to the Notification, Shipping, and Analytics event workers."}
flowchart TD
    subgraph EPA["ECommerce Platform Architecture"]
        OrderSvc["Order Service<br/>(Commands)"]
        InventorySvc["Inventory Service<br/>(Commands)"]
        PaymentSvc["Payment Service<br/>(Commands)"]
        Bus["Azure Service Bus<br/>(Topics)"]
        NotificationSvc["Notification Service<br/>(Events)"]
        ShippingSvc["Shipping Service<br/>(Events)"]
        AnalyticsSvc["Analytics Service<br/>(Perspectives)"]

        OrderSvc --> Bus
        InventorySvc --> Bus
        PaymentSvc --> Bus
        Bus --> NotificationSvc
        Bus --> ShippingSvc
        Bus --> AnalyticsSvc
    end

    class OrderSvc,InventorySvc,PaymentSvc layer-command
    class Bus layer-event
    class NotificationSvc,ShippingSvc layer-core
    class AnalyticsSvc layer-read
```

### Services

| Service | Type | Purpose |
|---------|------|---------|
| **Order Service** | Command API | Order management, CRUD operations |
| **Inventory Service** | Command Worker | Stock tracking, reservations |
| **Payment Service** | Command Worker | Payment processing, transactions |
| **Notification Service** | Event Worker | Email/SMS notifications |
| **Shipping Service** | Event Worker | Shipment creation, tracking |
| **Customer Service** | Query API | Customer read models (BFF) |
| **Analytics Service** | Event Worker | Real-time analytics, reporting |

## What You'll Learn

### Core Features
- ✅ **Commands & Events** - Request/response + pub/sub patterns
- ✅ **Receptors** - Message handlers with business logic
- ✅ **Perspectives** - Event-driven read models (CQRS)
- ✅ **Dispatcher** - Zero-reflection message routing
- ✅ **Message Context** - Correlation, causation, tracing

### Messaging Patterns
- ✅ **Outbox Pattern** - Reliable cross-service events
- ✅ **Inbox Pattern** - Exactly-once message processing
- ✅ **Work Coordination** - Lease-based distributed processing
- ✅ **Event Envelopes** - Hop-based observability

### Data Access
- ✅ **Dapper + PostgreSQL** - High-performance queries
- ✅ **EF Core 10** - Full-featured ORM
- ✅ **Event Store** - Event sourcing with time-travel
- ✅ **Perspectives Storage** - Read model schemas

### Infrastructure
- ✅ **.NET Aspire** - Local orchestration with emulators
- ✅ **Azure Service Bus** - Production messaging
- ✅ **Health Checks** - Kubernetes readiness/liveness
- ✅ **Policy-Based Routing** - Multi-tenant, environment-aware

### Advanced Topics
- ✅ **Source Generators** - Zero-reflection discovery
- ✅ **AOT Compatibility** - Native AOT deployment
- ✅ **Testing** - Unit, integration, e2e tests
- ✅ **Deployment** - Docker, Kubernetes, Azure

## Prerequisites

- **.NET 10.0 RC2+** SDK
- **Docker Desktop** (for PostgreSQL, Azurite, Service Bus emulator)
- **Visual Studio 2024** or **VS Code** with C# DevKit
- **Azure CLI** (for production deployment)
- **Basic C# knowledge** (records, async/await, dependency injection)

## Tutorial Structure

### Part 1: Foundation (Order & Inventory)
1. **[Tutorial Overview](tutorial-overview.md)** ← You are here
2. **[Order Management](order-management.md)** - Create orders, command handling
3. **[Inventory Service](inventory-service.md)** - Stock reservations, event publishing

### Part 2: Distributed Processing (Payment & Notifications)
4. **[Payment Processing](payment-processing.md)** - Payment gateway integration
5. **[Notification Service](notification-service.md)** - Email/SMS via events

### Part 3: Logistics & Analytics (Shipping & Reporting)
6. **[Shipping Service](shipping-service.md)** - Shipment creation, tracking
7. **[Analytics Service](analytics-service.md)** - Real-time dashboards

### Part 4: Customer Experience (Read Models)
8. **[Customer Service](customer-service.md)** - BFF pattern, perspectives

### Part 5: Production Readiness
9. **[Testing Strategy](testing-strategy.md)** - Unit, integration, e2e tests
10. **[Deployment](deployment.md)** - Docker, Kubernetes, Azure

## Project Setup

### 1. Create Solution

```bash{title="Create Solution" description="Create Solution" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Create", "Solution"]}
mkdir ECommerce
cd ECommerce

dotnet new sln -n ECommerce
```

### 2. Add Projects

```bash{title="Add Projects" description="Add Projects" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Add", "Projects"]}
# Order Service (HTTP API)
dotnet new webapi -n ECommerce.OrderService.API
dotnet sln add ECommerce.OrderService.API

# Inventory Service (Background Worker)
dotnet new worker -n ECommerce.InventoryWorker
dotnet sln add ECommerce.InventoryWorker

# Payment Service (Background Worker)
dotnet new worker -n ECommerce.PaymentWorker
dotnet sln add ECommerce.PaymentWorker

# Notification Service (Background Worker)
dotnet new worker -n ECommerce.NotificationWorker
dotnet sln add ECommerce.NotificationWorker

# Shipping Service (Background Worker)
dotnet new worker -n ECommerce.ShippingWorker
dotnet sln add ECommerce.ShippingWorker

# Customer Service (HTTP API - BFF)
dotnet new webapi -n ECommerce.CustomerService.API
dotnet sln add ECommerce.CustomerService.API

# Analytics Service (Background Worker)
dotnet new worker -n ECommerce.AnalyticsWorker
dotnet sln add ECommerce.AnalyticsWorker

# Shared Contracts
dotnet new classlib -n ECommerce.Contracts
dotnet sln add ECommerce.Contracts

# Aspire App Host (Orchestration)
dotnet new aspire-apphost -n ECommerce.AppHost
dotnet sln add ECommerce.AppHost
```

### 3. Add Whizbang Packages

```bash{title="Add Whizbang Packages" description="Add Whizbang Packages" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Add", "Whizbang"]}
# All projects
dotnet add ECommerce.OrderService.API package Whizbang.Core
dotnet add ECommerce.InventoryWorker package Whizbang.Core
dotnet add ECommerce.PaymentWorker package Whizbang.Core
dotnet add ECommerce.NotificationWorker package Whizbang.Core
dotnet add ECommerce.ShippingWorker package Whizbang.Core
dotnet add ECommerce.CustomerService.API package Whizbang.Core
dotnet add ECommerce.AnalyticsWorker package Whizbang.Core

# Projects with Azure Service Bus
dotnet add ECommerce.OrderService.API package Whizbang.Transports.AzureServiceBus
dotnet add ECommerce.InventoryWorker package Whizbang.Transports.AzureServiceBus
dotnet add ECommerce.PaymentWorker package Whizbang.Transports.AzureServiceBus
dotnet add ECommerce.NotificationWorker package Whizbang.Transports.AzureServiceBus
dotnet add ECommerce.ShippingWorker package Whizbang.Transports.AzureServiceBus
dotnet add ECommerce.AnalyticsWorker package Whizbang.Transports.AzureServiceBus

# Projects with PostgreSQL (EF Core driver)
dotnet add ECommerce.OrderService.API package Whizbang.Data.EFCore.Postgres
dotnet add ECommerce.InventoryWorker package Whizbang.Data.EFCore.Postgres
dotnet add ECommerce.CustomerService.API package Whizbang.Data.EFCore.Postgres
dotnet add ECommerce.AnalyticsWorker package Whizbang.Data.EFCore.Postgres

# Aspire integration (AppHost only)
dotnet add ECommerce.AppHost package Aspire.Hosting.Azure.ServiceBus
dotnet add ECommerce.AppHost package Whizbang.Hosting.Azure.ServiceBus
```

### 4. Project Structure

```
ECommerce/
├── ECommerce.sln
├── ECommerce.AppHost/             # .NET Aspire orchestration
├── ECommerce.Contracts/           # Shared messages
│   ├── Ids.cs                     # [WhizbangId] strongly-typed IDs
│   ├── Commands/
│   │   ├── CreateOrderCommand.cs
│   │   ├── ReserveInventoryCommand.cs
│   │   └── ProcessPaymentCommand.cs
│   └── Events/
│       ├── OrderCreatedEvent.cs
│       ├── InventoryReservedEvent.cs
│       └── PaymentProcessedEvent.cs
├── ECommerce.OrderService.API/    # Order management
│   ├── Receptors/
│   │   └── CreateOrderReceptor.cs
│   └── Endpoints/
│       └── Orders/CreateOrderEndpoint.cs
├── ECommerce.InventoryWorker/     # Inventory management
│   ├── Receptors/
│   │   └── ReserveInventoryReceptor.cs
│   └── Perspectives/
│       └── InventorySummaryPerspective.cs
├── ECommerce.PaymentWorker/       # Payment processing
│   └── Receptors/
│       └── ProcessPaymentReceptor.cs
├── ECommerce.NotificationWorker/  # Notifications
│   └── Receptors/
│       └── SendNotificationReceptor.cs
├── ECommerce.ShippingWorker/      # Shipping
│   └── Receptors/
│       └── CreateShipmentReceptor.cs
├── ECommerce.CustomerService.API/ # Customer BFF
│   ├── Perspectives/
│   │   ├── OrderSummaryPerspective.cs
│   │   └── CustomerActivityPerspective.cs
│   └── Controllers/
│       └── CustomersController.cs
└── ECommerce.AnalyticsWorker/     # Analytics
    └── Perspectives/
        └── DailySalesAnalyticsPerspective.cs
```

:::note
The shipped sample at `samples/ECommerce/` in the library repository uses **ECommerce.BFF.API** (Backend-for-Frontend with GraphQL, SignalR, and lens-backed endpoints) as its read-side service — the tutorial's `CustomerService.API`/`AnalyticsWorker` correspond to that role.
:::

## Key Concepts Demonstrated

### Event-Driven Architecture

```csharp{title="Event-Driven Architecture" description="Event-Driven Architecture" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Event-Driven", "Architecture"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (OrderServiceIntegrationTests), which is outside the core unit-test coverage map"}
// Command: Create Order (synchronous)
CreateOrderCommand → CreateOrderReceptor → OrderCreatedEvent

// Event: Order Created (asynchronous pub/sub)
OrderCreatedEvent → Returned by the receptor, cascaded to Azure Service Bus
  ├─ InventoryWorker → ReserveInventoryCommand (one per order line)
  ├─ PaymentWorker → ProcessPaymentCommand
  ├─ NotificationWorker → SendNotificationCommand
  └─ AnalyticsWorker → UpdateDailySales (perspective)
```

### CQRS (Command Query Responsibility Segregation)

**Write Side**:
- Order Service receives `CreateOrderCommand`
- CreateOrderReceptor handles command
- Returns `OrderCreatedEvent`, which Whizbang [cascades](../../fundamentals/dispatcher/message-cascade): the event is stored and sent to the other services. Returning an event and also publishing it through the dispatcher would emit it twice

**Read Side**:
- Customer Service subscribes to `OrderCreatedEvent`
- Order summary perspective updates the read model (pure `Apply` functions)
- Lens queries serve the read model (fast!)

### Saga Pattern (Distributed Transactions)

```mermaid{caption="End-to-end order saga: CreateOrder cascades through inventory, payment, shipment, and notification steps, with a compensation branch that releases inventory when payment fails."}
flowchart TD
    subgraph Saga["Saga: Order Processing"]
        S1["CreateOrder"] --> S2["OrderCreated"]
        S2 --> S3["ReserveInventory"] --> S4["InventoryReserved"]
        S4 --> S5["ProcessPayment"] --> S6["PaymentProcessed"]
        S6 --> S7["CreateShipment"] --> S8["ShipmentCreated"]
        S8 --> S9["SendShippingNotification"] --> S10["NotificationSent"]
    end

    subgraph Comp["Compensation (if payment fails)"]
        direction LR
        C1["PaymentFailed"] --> C2["ReleaseInventory"] --> C3["InventoryReleased"]
    end

    class S1,S3,S5,S7,S9,C2 layer-command
    class S2,S4,S6,S8,S10,C1,C3 layer-event
```

## Development Workflow

### 1. Run Locally (Aspire)

```bash{title="Run Locally (Aspire)" description="Run Locally (Aspire)" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Run", "Locally"]}
cd ECommerce.AppHost
dotnet run
```

Open the Aspire Dashboard from the URL printed in the console.

The sample at `samples/ECommerce/` runs out of the box because each of its six services sets three things in its `appsettings.json`:

```json{title="Sample Settings" description="Settings each sample service ships with" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Run", "Locally"]}
{
  "Whizbang": {
    "MessageSecurity": {
      "AllowAnonymous": true
    },
    "WorkCoordinatorGate": {
      "MaxConcurrent": 3
    }
  },
  "ConnectionPool": {
    "MaxPoolSize": 6
  }
}
```

- `Whizbang:MessageSecurity:AllowAnonymous`: the sample has no authentication, so no message carries a security context. Without this setting every received message is refused with `SecurityContextRequiredException`. A service with authentication leaves it off.
- `ConnectionPool:MaxPoolSize` and `Whizbang:WorkCoordinatorGate:MaxConcurrent`: sized so that six services fit in a default PostgreSQL server of 100 connections. Each service also holds up to 9 lane connections beside its pool.

The Inventory Worker also seeds the product catalog the first time it starts: twelve products, each with a new UUIDv7 id (see [Inventory Service](inventory-service.md)). Every id the sample mints is a UUIDv7; its ids refuse any other version, so use UUIDv7 values in your own requests too.

### 2. Create Order via API

```bash{title="Create Order via API" description="Create Order via API" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Create", "Order"]}
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "0195b3f0-1234-7abc-8def-0123456789ab",
    "lineItems": [
      { "productId": "0195b3f0-5678-7abc-8def-0123456789ab", "productName": "Widget", "quantity": 2, "unitPrice": 19.99 }
    ]
  }'
```

### 3. Observe Event Flow

Check Aspire Dashboard:
- Order Service: HTTP request logged
- Service Bus: OrderCreated event published
- Inventory Worker: InventoryReserved event published
- Payment Worker: PaymentProcessed event published (PaymentFailed for an order total above 1000, the simulated gateway's limit)
- Shipping Worker: ShipmentCreated event published
- Notification Worker: Email sent

### 4. Query Read Model

```bash{title="Query Read Model" description="Query Read Model" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Query", "Read"]}
curl http://localhost:5001/customers/cust-123/orders
```

Returns denormalized order summary from read model (fast!).

## Next Steps

Continue to **[Order Management](order-management.md)** to start building the Order Service.

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

---
title: "Module 16: Containers, Aspire Orchestration & 12-Factor Config"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 17
description: >-
  Fix configuration-baking anti-patterns with strict 12-Factor externalized environment config,
  startup manifest redaction, Key Vault secret rotation, and .NET Aspire local orchestration.
tags: 'course, containers, aspire, configuration, 12-factor, secrets, security, docker'
tutorialTrack: Microservices Architecture Course
tutorialStep: 16
totalSteps: 18
prevTutorial: learn/course/module-15-zero-downtime-blue-green-canary
prevTitle: "Module 15: Blue-Green, Canary & Zero-Downtime Upgrades"
nextTutorial: learn/course/module-17-kubernetes-probes-autoscaling-partitions
nextTitle: "Module 17: Kubernetes Probes, Autoscaling & Partitions"
codeReferences:
  - samples/ECommerce/ECommerce.AppHost/Program.cs
  - src/Whizbang.Core/Configuration/ConfigurationManifest.cs
testReferences:
  - tests/Whizbang.Core.Tests/Configuration/ConfigurationSectionWithoutTests.cs
  - tests/Whizbang.Central.Integration.Tests/CentralKeyMigrationTests.cs
---

# Module 16: Containers, Aspire Orchestration & 12-Factor Config

<wb-video id="planned:module-16" track="Microservices Course" duration="~16 min" title="Module 16: Containers, Aspire Orchestration & 12-Factor Config"></wb-video>

An immutable container image tested in QA must run **bit-for-bit identically** in Staging and Production, receiving environment topology solely through runtime configuration and secret stores.

> [!CAUTION]
> **Correcting a Critical DevOps Anti-Pattern**: Never bake environment-specific connection strings, `appsettings.Production.json` files, or API keys inside Docker/OCI images during CI, and never mount environment toggles inside container rebuild steps. Strictly follow **12-Factor Externalized Configuration**.

## Lesson 1: Slim Multi-Stage Containers & `.NET Aspire` Local Dev

Orchestrate Postgres, RabbitMQ/ASB, Redis, and every microservice cleanly with one `dotnet run` command in development via [Aspire Integration](../../operations/infrastructure/aspire-integration.md) (`samples/ECommerce/ECommerce.AppHost/Program.cs`):

- **Local Inner Loop**: Aspire injects service discovery endpoints, connection strings, and OpenTelemetry collector URLs via environment variables automatically.
- **Production Parity**: The exact same `IConfiguration` keys bind cleanly in Kubernetes ConfigMaps, Azure Container Apps, or cloud environment injectors with zero code branches (`if (IsDevelopment)` hacks eliminated).

## Lesson 2: Fail-Fast Configuration Validation & Redaction

Catching missing environment secrets 30 minutes after deploy on the first billing request is too late:

- **Startup Settings Manifest**: Validate every required setting at boot and emit safe redacted diagnostics via [`Startup Settings Report`](../../operations/configuration/startup-settings-report.md) and [`Sensitive Settings`](../../operations/configuration/sensitive-settings.md).
- **Scoped Section Protection**: Enforce configuration isolation cleanly so sensitive keys remain hidden from unintended readers {verified: ConfigurationSectionWithoutTests.Indexer_HidesTheChildAndEverythingUnderItAsync}.

## Lesson 3: Secret Stores & Managed Key Migration

Store credentials exclusively in **Azure Key Vault**, AWS Secrets Manager, or Kubernetes external secrets synced at startup/lease rotation rather than Git repositories or plain env manifests. For encryption keys protecting durable payloads, [`Central Service`](../../fundamentals/security/central-service.md) supports resumable online vault key migration without losing existing key material or age metadata {verified: CentralKeyMigrationTests.AMigrationStoppedPartWay_Resumes_AndEveryKeyEndsUnderTheVault_WithItsMaterialAndAgeUnchangedAsync}.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Exposing why baking environment configs into container images breaks immutable promotions.
2. **Slide 2 (04:30)**: Running the full multi-service ECommerce topology locally via `.NET Aspire`.
3. **Slide 3 (09:00)**: Failing fast on boot with redacted `ConfigurationManifest` checks.
4. **Slide 4 (12:30)**: Rotating secrets cleanly with Key Vault and `Whizbang.Central` online vault migration.

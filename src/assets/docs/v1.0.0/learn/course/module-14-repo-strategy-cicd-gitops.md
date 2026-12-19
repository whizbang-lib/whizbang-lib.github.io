---
title: "Module 14: Repository Strategy, CI/CD & GitOps"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 15
description: >-
  Structure monorepos vs polyrepos cleanly with trunk-based development, immutable OCI
  containers, Native AOT builds, coverage and Sonar quality gates, and GitOps delivery.
tags: 'course, cicd, gitops, monorepo, polyrepo, trunk-based, containers, native-aot'
tutorialTrack: Microservices Architecture Course
tutorialStep: 14
totalSteps: 18
prevTutorial: learn/course/module-13-analytics-caching-lakehouse
prevTitle: "Module 13: Analytical Reporting, Caching & Lakehouse ELT"
nextTutorial: learn/course/module-15-zero-downtime-blue-green-canary
nextTitle: "Module 15: Blue-Green, Canary & Zero-Downtime Upgrades"
codeReferences:
  - samples/ECommerce/ECommerce.AppHost/Program.cs
  - src/Whizbang.Core/Attributes/PinnedIdAttribute.cs
testReferences:
  - tests/Whizbang.Testing.Component.Tests/MultiService/MultiServiceHarnessTests.cs
  - tests/Whizbang.Core.Tests/PinnedIdRegistryContributionTests.cs
---

# Module 14: Repository Strategy, CI/CD & GitOps

<wb-video id="planned:module-14" track="Microservices Course" duration="~15 min" title="Module 14: Repository Strategy, CI/CD & GitOps"></wb-video>

Microservice velocity collapses if shipping one small feature requires coordinating merges across five long-lived `dev`, `qa`, and `prod` branches or installing bespoke deployment agents onto shared servers. Modern cloud-native teams adopt **Trunk-Based Development**, **immutable container artifacts**, and declarative **GitOps**.

## Lesson 1: Monorepo vs Polyrepo Trade-Offs

| Strategy | Atomic Cross-Service Refactors | Build Caching & Path Filters | Ownership & Permission Boundaries | When to Choose |
|---|---|---|---|---|
| **Coordinated Monorepo** | Easy inside one PR + shared contract check | Required (`Plan · Detect changes` CI path filters) | Codeowners per service directory | Early-stage platform teams evolving shared Contracts & Aspire hosts (`samples/ECommerce`) |
| **Polyrepo + Versioned Packages** | Requires semver NuGet upgrades | Naturally isolated per repository | Hard repository-level ACL boundaries | Large independent orgs with stable `[PinnedId]` event contracts |

Regardless of repo layout, contracts remain isolated into lean assemblies whose CLR identities survive refactoring via [`[PinnedId]`](../../extending/attributes/pinned-id.md) {verified: PinnedIdRegistryContributionTests.TwoAssemblies_EachAssemblysPinnedTypeIsKnownAsync}.

## Lesson 2: Trunk-Based CI Pipelines Over Release Branches

Replace long-lived environment integration branches (`merge dev -> qa -> release -> main`) with short-lived feature branches merged via CI gates cleanly into `develop` / `main`:

1. **Automated Fast Gates**: Formatting, analyzers, pure domain TUnit suites, and component harnesses ([`MultiServiceHarness`](../../operations/testing/multi-service-harness.md)) {verified: MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync}.
2. **Build Once as Immutable OCI Images**: Compile and package once using `dotnet publish /t:PublishContainer` (paired optionally with [Native AOT](../../operations/deployment/native-aot.md) for fast cold starts). Never recompile source per environment!
3. **Static Security & Quality Gates**: Secret scanning, OSV dependency scans, and SonarCloud new-code gates block regressions automatically before promotion.

## Lesson 3: Declarative GitOps Promotion (Flux / ArgoCD)

Instead of CI scripts running imperative SSH commands or `kubectl apply` against production clusters:

- CI publishes the digest-pinned container image (`sha256:...`) and opens a bump commit in the environment GitOps manifest repo.
- In-cluster controllers (**ArgoCD** or **Flux**) reconcile cluster desired state automatically, providing instant audit history and single-commit rollback ([Deployment Strategies](../../operations/deployment/deployment-strategies.md)).

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why manual `dev/qa/prod` merge trains create release bottlenecks across microservices.
2. **Slide 2 (04:00)**: Comparing path-filtered monorepos against contract-versioned polyrepos.
3. **Slide 3 (08:30)**: Building immutable .NET 10 OCI container images once with Native AOT and CI gates.
4. **Slide 4 (12:00)**: Pull-based GitOps deployment with ArgoCD / Flux image tag promotion.

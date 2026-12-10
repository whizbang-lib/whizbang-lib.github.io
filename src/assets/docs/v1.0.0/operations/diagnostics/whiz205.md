---
title: 'WHIZ205: Keyed perspective needs the EF Core PostgreSQL driver'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a project that uses a Dapper driver, and not the EF Core PostgreSQL driver, declares a keyed
  perspective: only the EF Core PostgreSQL driver provides the keyed store, its table and its typed lookups.
tags:
  - diagnostics
  - perspectives
  - keyed-perspectives
  - dapper
  - generator
codeReferences:
  - src/Whizbang.Generators/KeyedPerspectiveRunnerGenerator.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/KeyedPerspectiveRunnerGeneratorTests.cs
---

# WHIZ205: Keyed perspective needs the EF Core PostgreSQL driver

**Severity**: Error
**Category**: Keyed perspectives (`Whizbang.SourceGeneration`)

## Description

A [keyed perspective](../../fundamentals/perspectives/keyed-perspectives)'s composite-keyed table, its store
(`IKeyedPerspectiveStore<TModel>`) and its typed lookups are provided by the EF Core PostgreSQL driver
(`Whizbang.Data.EFCore.Postgres`). The Dapper drivers have none of them, so a keyed perspective in a project that uses a
Dapper driver would build and then fail the first time its runner asked for a store no driver registered. The build
refuses it instead, and generates no runner for it.

## Diagnostic Message

```text
Keyed perspective '{Perspective}' over '{Model}' needs the EF Core PostgreSQL driver: this project uses the Dapper driver, which has no keyed store, table or typed lookups
```

## How to Fix

- Use the EF Core PostgreSQL driver for the service that owns the keyed perspective, or
- keep the model as an ordinary perspective (`IPerspectiveFor`) with one row per stream on the Dapper driver.

---
title: Installation Guide
pageType: guide
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Getting Started
order: 2
description: >-
  Install Whizbang and set up your first project with NuGet packages, project
  templates, and IDE configuration
tags: 'installation, setup, nuget, project-templates'
codeReferences:
  - Directory.Build.props
  - Directory.Packages.props
testReferences:
  - tests/Whizbang.Generators.Tests/ServiceRegistrationGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/EFCoreServiceRegistrationGeneratorTests.cs
lastMaintainedCommit: '01f07906'
---

# Installation Guide

This guide walks you through installing Whizbang and setting up your first project.

## Prerequisites

Before installing Whizbang, ensure you have:

### Required

- **An application on a supported .NET version**: .NET 10 (`net10.0`) or .NET 11 (`net11.0`).
  Every Whizbang package carries a build for each, and NuGet picks the one that matches your
  application's target framework. [Supported Frameworks](supported-frameworks.md) lists the current
  targets and the support policy.

- **The SDK for your application's target framework**: the .NET 10 SDK (10.0.100) or later for
  `net10.0`, the .NET 11 SDK for `net11.0`. Each package carries a build of the analyzers and source
  generators for the .NET 10 SDK's compiler and one for the .NET 11 SDK's, and the SDK loads the one it
  can; see [SDKs and compiler builds](supported-frameworks.md#sdk-compiler-builds).
  ```bash{title="Check the installed .NET SDKs" description="Lists the installed SDKs; one must match the application's target framework (10.0 or 11.0)." category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "SDK", "Target", "Framework"]}
  dotnet --list-sdks
  # Should list a 10.0.x SDK or later for net10.0, or an 11.0.x SDK for net11.0
  ```

### Recommended

- **Visual Studio** (with support for your .NET SDK) or **Visual Studio Code** with C# Dev Kit
- **Docker Desktop** (for PostgreSQL and Azure Service Bus Emulator)
- **.NET Aspire Workload** (for orchestration):
  ```bash
  dotnet workload install aspire
  ```

## Installation Options

### Option 1: NuGet Packages (Recommended)

Install Whizbang packages for your specific needs:

#### Core Package

```bash{title="Core Package" description="Core Package" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Core", "Package"]}
dotnet add package SoftwareExtravaganza.Whizbang.Core
```

**Includes**:
- Core interfaces (`IDispatcher`, `IReceptor`, `IPerspectiveFor`, `ILensQuery`)
- Message envelope and observability
- Background workers (outbox publish, inbox dispatch, perspectives)
- Object pooling for performance
- Policy engine foundation

#### Data Access Packages

**Dapper + PostgreSQL** (lightweight, fast):
```bash{title="Data Access Packages" description="Dapper + PostgreSQL (lightweight, fast):" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Data", "Access", "Packages"]}
dotnet add package SoftwareExtravaganza.Whizbang.Data.Dapper.Postgres
```

**EF Core + PostgreSQL** (full-featured):
```bash{title="Data Access Packages (2)" description="EF Core + PostgreSQL (full-featured):" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Data", "Access", "Packages"]}
dotnet add package SoftwareExtravaganza.Whizbang.Data.EFCore.Postgres
dotnet add package SoftwareExtravaganza.Whizbang.Data.EFCore.Postgres.Generators
```

The EF Core packages follow your target framework: a `net10.0` application gets EF Core 10 and the Npgsql provider 10,
a `net11.0` application EF Core 11 and the Npgsql provider 11. You do not reference EF Core yourself to get them; see
[EF Core version](../data/efcore-integration#efcore-version) for the exact versions.

**SQLite** (development/testing):
```bash{title="Data Access Packages (3)" description="SQLite (development/testing):" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Data", "Access", "Packages"]}
dotnet add package SoftwareExtravaganza.Whizbang.Data.Dapper.Sqlite
```

#### Transport Packages

**Azure Service Bus**:
```bash{title="Transport Packages" description="Azure Service Bus:" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Transport", "Packages"]}
dotnet add package SoftwareExtravaganza.Whizbang.Transports.AzureServiceBus
dotnet add package SoftwareExtravaganza.Whizbang.Hosting.Azure.ServiceBus
```

**RabbitMQ**:
```bash{title="Transport Packages - RabbitMQ" description="RabbitMQ:" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Transport", "Packages"]}
dotnet add package SoftwareExtravaganza.Whizbang.Transports.RabbitMQ
dotnet add package SoftwareExtravaganza.Whizbang.Hosting.RabbitMQ
```

#### Source Generators

**Automatic Discovery**:
```bash{title="Source Generators" description="Automatic Discovery:" category="Configuration" difficulty="ADVANCED" tags=["Getting-started", "Bash", "Source", "Generators"]}
dotnet add package SoftwareExtravaganza.Whizbang.Generators
```

**Includes**:
- Receptor discovery and registration (generated `AddReceptors()` / `AddWhizbangDispatcher()`)
- Perspective discovery (generated `AddPerspectiveRunners()`)
- Message registry generation (VSCode extension)
- Strongly-typed ID generation (`[WhizbangId]`)
- AOT-compatible JSON contexts

### Option 2: Package Bundle

For complete functionality, add all packages:

```xml{title="Option 2: Package Bundle" description="For complete functionality, add all packages:" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Xml", "Option", "Package", "Bundle"]}
<!-- YourProject.csproj -->
<ItemGroup>
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Core" Version="x.x.x" />
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Generators" Version="x.x.x" />
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Data.Dapper.Postgres" Version="x.x.x" />
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Transports.AzureServiceBus" Version="x.x.x" />
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Hosting.Azure.ServiceBus" Version="x.x.x" />
</ItemGroup>
```

### Version numbers {#version-numbers}

Every Whizbang package in one release carries the same version, so reference them all at one number. Three kinds of version are published to nuget.org:

| Version | Example | What it is |
|---|---|---|
| `0.Y.0-alpha.N` | `0.2627.0-alpha.674` | Built from every change merged to the development line; `N` counts the changes since the last release |
| `X.Y.Z-beta.N`, `X.Y.Z-rc.N` | `0.3301.0-beta.5` | A release being stabilized: the same tested build, published for early adopters |
| `X.Y.Z` | `0.3309.0` | A stable release |

A stable release's minor is **not** one above the alphas before it: it adds the latest number of each prerelease label since the last stable release, so `0.2627.0-alpha.674`, then `beta.5` and `rc.3`, ship as `0.3309.0` (2627 + 674 + 5 + 3). Each stable therefore sorts above every prerelease it supersedes. A jump in the minor between a prerelease and its stable is expected, and is not a breaking change on its own. The rule and the reasons behind it are in [Release Versioning and the Version Rollup](../../contributors/releases-and-versioning.md#version-rollup).

### Option 3: Central Package Management (Recommended for Solutions)

Use `Directory.Packages.props` for version management:

```xml{title="Option 3: Central Package Management (Recommended for" description="Use `Directory." category="Configuration" difficulty="INTERMEDIATE" tags=["Getting-started", "Xml", "Option", "Central", "Package"]}
<!-- Directory.Packages.props -->
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>

  <ItemGroup>
    <!-- Whizbang Packages -->
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Core" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Generators" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Data.Dapper.Postgres" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Data.EFCore.Postgres" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Data.EFCore.Postgres.Generators" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Transports.AzureServiceBus" Version="x.x.x" />
    <PackageVersion Include="SoftwareExtravaganza.Whizbang.Hosting.Azure.ServiceBus" Version="x.x.x" />
  </ItemGroup>
</Project>
```

Then in project files:

```xml{title="Option 3: Central Package Management (Recommended for" description="Then in project files:" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Xml", "Option", "Central", "Package"]}
<!-- YourProject.csproj -->
<ItemGroup>
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Core" />
  <PackageReference Include="SoftwareExtravaganza.Whizbang.Generators" />
  <!-- Versions come from Directory.Packages.props -->
</ItemGroup>
```

## Project Setup

### 1. Create New Project

```bash{title="Create New Project" description="Create New Project" category="Configuration" difficulty="INTERMEDIATE" tags=["Getting-started", "Bash", "Create", "New", "Project"]}
# Create solution
dotnet new sln -n MyWhizbangApp

# Create ASP.NET Core Web API project
dotnet new webapi -n MyWhizbangApp.API
dotnet sln add MyWhizbangApp.API

# Add Whizbang packages
cd MyWhizbangApp.API
dotnet add package SoftwareExtravaganza.Whizbang.Core
dotnet add package SoftwareExtravaganza.Whizbang.Generators
dotnet add package SoftwareExtravaganza.Whizbang.Data.Dapper.Postgres
```

### 2. Configure Target Framework

Target a [supported framework](supported-frameworks.md), `net10.0` or `net11.0`. The example uses `net10.0`:

```xml{title="Configure Target Framework" description="Ensure your project targets ." category="Configuration" difficulty="INTERMEDIATE" tags=["Getting-started", "Xml", "Configure", "Target", "Framework"]}
<!-- MyWhizbangApp.API.csproj -->
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <LangVersion>latest</LangVersion>
  </PropertyGroup>
</Project>
```

### 3. Add Directory.Build.props (Optional but Recommended)

Create solution-level build configuration:

```xml{title="Add Directory.Build.props (Optional but Recommended)" description="Create solution-level build configuration:" category="Configuration" difficulty="INTERMEDIATE" tags=["Getting-started", "Xml", "Add", "Directory.Build.props", "Optional"]}
<!-- Directory.Build.props -->
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <LangVersion>latest</LangVersion>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>

  <PropertyGroup>
    <!-- Optional, only for inspecting generated code: writes generated sources to .whizbang/cache/ -->
    <EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>
  </PropertyGroup>
</Project>
```

The `EmitCompilerGeneratedFiles` group is optional. Whizbang needs no generated files on disk; set it only when you want to read the generated code, and leave it out otherwise to save disk time on every build.

### 4. Configure .editorconfig (K&R/Egyptian Braces)

Whizbang follows K&R/Egyptian braces style:

```ini
# .editorconfig
root = true

[*.cs]
# Brace style - K&R/Egyptian (opening brace on same line)
csharp_new_line_before_open_brace = none
csharp_new_line_before_else = false
csharp_new_line_before_catch = false
csharp_new_line_before_finally = false

# Indentation
indent_style = space
indent_size = 4

# Naming conventions
dotnet_naming_rule.async_methods_end_in_async.severity = warning
dotnet_naming_rule.async_methods_end_in_async.symbols = async_methods
dotnet_naming_rule.async_methods_end_in_async.style = end_in_async

dotnet_naming_symbols.async_methods.applicable_kinds = method
dotnet_naming_symbols.async_methods.required_modifiers = async

dotnet_naming_style.end_in_async.required_suffix = Async
dotnet_naming_style.end_in_async.capitalization = pascal_case
```

## Database Setup

### PostgreSQL (Recommended for Production)

#### Option A: Docker (Easiest)

```bash{title="Option A: Docker (Easiest)" description="Option A: Docker (Easiest)" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Option", "Docker", "Easiest"]}
docker run -d \
  --name whizbang-postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_USER=whizbang \
  -e POSTGRES_DB=whizbang \
  -p 5432:5432 \
  postgres:16
```

#### Option B: .NET Aspire (Automatic)

With Aspire, PostgreSQL starts automatically:

```csharp{title="Option B: .NET Aspire (Automatic)" description="With Aspire, PostgreSQL starts automatically:" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "C#", "Option", "Aspire"] unverified="install/Aspire AppHost orchestration setup — hand-written consumer code, not generated output; Whizbang service/DI registration generation is verified by ServiceRegistrationGeneratorTests and EFCoreServiceRegistrationGeneratorTests"}
// AppHost/Program.cs
var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithPgAdmin()
    .AddDatabase("whizbangdb");

var api = builder.AddProject<Projects.MyWhizbangApp_API>("api")
    .WithReference(postgres, "db");

builder.Build().Run();
```

### Connection String Configuration

**appsettings.Development.json**:
```json{title="Connection String Configuration" description="**appsettings." category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Json", "Connection", "String", "Configuration"]}
{
  "ConnectionStrings": {
    "db": "Host=localhost;Database=whizbang;Username=whizbang;Password=your_password"
  }
}
```

## IDE Configuration

### Visual Studio

1. **Install the .NET SDK for your target framework** (.NET 10 or .NET 11, bundled with recent Visual Studio releases)
2. **Enable Source Generators**:
   - Tools → Options → Text Editor → C# → Advanced
   - Check "Enable source generators"
3. **View Generated Files**:
   - Solution Explorer → Show All Files
   - Expand `.whizbang/cache/` folder

### Visual Studio Code

1. **Install Extensions**:
   ```bash
   code --install-extension ms-dotnettools.csdevkit
   code --install-extension ms-dotnettools.csharp
   ```

2. **Configure settings.json**:
   ```json
   {
     "dotnet.testWindow.useTestingPlatformProtocol": true,
     "omnisharp.enableRoslynAnalyzers": true,
     "omnisharp.enableEditorConfigSupport": true
   }
   ```

3. **Install Whizbang VSCode Extension** (Optional):
   - Provides CodeLens annotations
   - Message flow visualization
   - Jump-to-definition for handlers

### JetBrains Rider

1. **Enable Source Generators**:
   - Settings → Build, Execution, Deployment → Toolset and Build
   - Check "Enable source generators"

2. **Configure NuGet Sources**:
   - Settings → NuGet → Sources
   - Add nuget.org if not present

## Verify Installation

### 1. Build Project

```bash{title="Build Project" description="Build Project" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Build", "Project"]}
dotnet build
```

**Expected output**:
```
Build succeeded.
    0 Warning(s)
    0 Error(s)
```

### 2. Check Source Generators

```bash{title="Check Source Generators" description="Check Source Generators" category="Configuration" difficulty="ADVANCED" tags=["Getting-started", "Bash", "Check", "Source", "Generators"]}
ls .whizbang/cache/
```

**Expected files** (after adding receptors — generated sources are grouped per generator):
```
.whizbang/cache/
└── Whizbang.Generators/
    ├── Whizbang.Generators.ReceptorDiscoveryGenerator/
    │   ├── ReceptorRegistry.g.cs
    │   ├── DispatcherRegistrations.g.cs
    │   └── Dispatcher.g.cs
    ├── Whizbang.Generators.PerspectiveDiscoveryGenerator/
    │   └── PerspectiveRegistrations.g.cs
    └── Whizbang.Generators.MessageRegistryGenerator/
        └── MessageRegistry.g.cs
```

### 3. Run Tests (if added)

```bash{title="Run Tests (if added)" description="Run Tests (if added)" category="Configuration" difficulty="BEGINNER" tags=["Getting-started", "Bash", "Run", "Tests"]}
dotnet test
```

## Troubleshooting

### Issue: Source Generators Not Running

**Symptoms**: No files in `.whizbang/cache/`

**Solutions**:
1. Rebuild solution: `dotnet clean && dotnet build`
2. Check generator package is referenced:
   ```bash
   dotnet list package | grep Whizbang.Generators
   ```
3. Enable verbose MSBuild output:
   ```bash
   dotnet build -v:detailed | grep Whizbang
   ```

### Issue: "Type 'IReceptor' Not Found"

**Symptoms**: Cannot resolve Whizbang types

**Solutions**:
1. Verify package installation:
   ```bash
   dotnet restore
   dotnet list package
   ```
2. Check the target framework is a [supported one](supported-frameworks.md) (`net10.0` or `net11.0`); NuGet cannot add the packages to an older framework
3. Add using directive:
   ```csharp
   using Whizbang.Core;
   ```

### Issue: PostgreSQL Connection Fails

**Symptoms**: "Connection refused" or timeout errors

**Solutions**:
1. Check PostgreSQL is running:
   ```bash
   docker ps | grep postgres
   ```
2. Test connection:
   ```bash
   psql -h localhost -U whizbang -d whizbang
   ```
3. Verify connection string in appsettings.json

### Issue: Native AOT Warnings

**Symptoms**: Trimming warnings during publish

**Solutions**:
1. Whizbang is trimming-safe by design
2. Ensure all JSON contexts are generated:
   ```csharp
   [JsonSerializable(typeof(YourMessage))]
   partial class YourJsonContext : JsonSerializerContext { }
   ```
3. Use Whizbang.Generators to auto-generate contexts

## Next Steps

✅ **Installation Complete!**

**What's Next?**

1. **[Quick Start Tutorial](quick-start.md)** - Build your first Whizbang app
2. **[Project Structure Guide](project-structure.md)** - Organize your application
3. **[Supported Frameworks](supported-frameworks.md)** - The .NET versions Whizbang supports, and for how long
4. **[Core Concepts: Receptors](../fundamentals/receptors/receptors.md)** - Understand message handling

## Additional Resources

- **Sample Projects**: `/samples/ECommerce` in the Whizbang repository
- **Package Documentation**: https://nuget.org/packages/SoftwareExtravaganza.Whizbang.Core
- **GitHub Issues**: https://github.com/whizbang-lib/whizbang/issues

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

---
title: Building the Analyzers and Generators
pageType: concept
audience: [contributor]
status: current
order: 7
description: >-
  How Whizbang builds each shipped analyzer and source generator twice, against Roslyn 5.12 and
  against Roslyn 5.0, how the baseline build is tested only on releases and how to run it locally,
  what a new generator project needs, and the package check that keeps both builds in every package.
tags: contributing, roslyn, analyzers, source generators, build, packaging, sdk
codeReferences:
  - Directory.Packages.props
  - Directory.Build.props
  - Directory.Build.targets
  - src/Whizbang.Generators/Whizbang.Generators.RoslynBaseline.csproj
  - .github/scripts/Test-AnalyzerPackageLayout.ps1
  - .github/actions/verify-packages/action.yml
  - docs/RELEASING.md
testReferences:
  - .github/scripts/tests/RoslynBuilds.Tests.ps1
  - .github/scripts/tests/Test-AnalyzerPackageLayout.Tests.ps1
---

# Building the Analyzers and Generators

Whizbang's analyzers and source generators run inside the consumer's compiler, and a compiler cannot
load an analyzer built against a newer Roslyn than its own. The repository builds on the .NET 11 SDK
(Roslyn 5.12), while the packages still support every .NET 10 SDK (Roslyn 5.0 and up). So every
shipped analyzer and generator is built twice, and each package carries both builds. The consumer side
of this, which SDK loads which build, is in
[SDKs and compiler builds](../v1.0.0/getting-started/supported-frameworks.md#sdk-compiler-builds).
This page is the contributor side ([#2989](https://github.com/whizbang-lib/whizbang/issues/2989)).

## The two builds

| Build | Roslyn | Version property | Package folder | Serves |
|---|---|---|---|---|
| Latest | 5.12 (the .NET 11.0.100 SDK) | `WhizbangRoslynLatestVersion` | `analyzers/dotnet/roslyn5.12/cs` | the .NET 11 SDK and later; this repository's own builds and tests |
| Baseline | 5.0 (the .NET 10.0.100 SDK) | `WhizbangRoslynBaselineVersion` | `analyzers/dotnet/roslyn5.0/cs` | every .NET 10 SDK |

Both versions are set once, in `Directory.Packages.props`. Move the latest with the SDK in
`global.json`; move the baseline only when the packages stop supporting the SDK it serves.

## The twin projects

Each shipped analyzer or generator project `src/<name>/<name>.csproj` compiles against the latest
Roslyn and has a twin beside it, `<name>.RoslynBaseline.csproj`, that imports it and builds the same
source against the baseline:

- The twin's output is `bin/RoslynBaseline/<Configuration>/netstandard2.0/`, its intermediate files
  are under `obj/RoslynBaseline/`, and its lock file is `RoslynBaseline/packages.lock.json` beside
  the project. An ordinary `dotnet restore` regenerates both lock files.
- The project references its twin, so **building a generator builds its twin**, which costs a few
  seconds and runs in parallel with the rest of the build.
- The twin is never packed on its own: the project's package carries its output in the baseline
  folder. Sonar and the generated-file folder skip it, since its source is already analyzed in the
  project.
- The twin compiles with `WHIZBANG_ROSLYN_BASELINE` defined.

Locked by `.github/scripts/tests/RoslynBuilds.Tests.ps1` ("the baseline build of `<Name>`"): the twin exists, is a
second build of the same project with its own output, intermediate and lock files, compiles against
the baseline Roslyn, and is built with the project.

Both builds are compiled on every build, development alphas included, rather than the baseline on
releases only. The reason: an alpha is packed from develop's build and consumed by projects still on
the .NET 10 SDK, which could not load a package that carried the latest build alone.

### Adding an analyzer or generator project

A new project under `src/` that ships an analyzer or generator needs a twin: copy an existing
`*.RoslynBaseline.csproj`, change the imported file name to the new project's, and add the twin to
`Whizbang.slnx`. `.github/scripts/tests/RoslynBuilds.Tests.ps1`, which the `Test · Pipeline scripts`
job runs, fails until the twin exists.

### Using a Roslyn API newer than 5.0

A generator that calls a Roslyn API added after 5.0 fails the twin's compile on the pull request.
In order of preference:

1. **Use an API present in Roslyn 5.0.** The two builds then behave the same on every SDK.
2. **Guard the call at compile time** with `#if !WHIZBANG_ROSLYN_BASELINE`. Checking for the API at
   run time is not an option, because it would need reflection. The baseline build then lacks what
   the guarded code does, so a consumer on a .NET 10 SDK gets different behavior; say so in the
   change.
3. **Raise the baseline.** That drops support for every .NET 10 SDK whose compiler is older than the
   new baseline, so it is a maintainer decision, not a pull-request detail.

## Testing both builds

The projects that drive the generators in process, `Whizbang.Generators.Tests`,
`Whizbang.Generators.Component.Tests` and the build-cost benchmark, set
`WhizbangRoslynFollowsFramework`:

- Their `net11.0` build compiles against Roslyn 5.12 and tests the latest build. This is what every
  pull request and develop build runs.
- Their `net10.0` build, which a release build adds, compiles against Roslyn 5.0 and loads the
  baseline build of every generator. A release therefore tests both builds, each under the compiler
  it serves, in the `net10.0` and `net11.0` legs it already runs, with no extra test job.

To run the baseline tests locally, turn on the release build so the `net10.0` target exists:

```bash{
title: "Run the generator tests against the baseline Roslyn build"
description: "A release build adds the net10.0 target, which compiles against Roslyn 5.0 and loads the baseline build of each generator."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["roslyn", "source-generators", "testing", "release-build"]
}
dotnet build tests/Whizbang.Generators.Tests -c Release -p:WhizbangReleaseBuild=true
cd tests/Whizbang.Generators.Tests && dotnet run -c Release -f net10.0 --no-build
```

Locked by `.github/scripts/tests/RoslynBuilds.Tests.ps1` ("a project that drives the generators in
process"): each of the three tests the baseline build of every generator on `net10.0`, under the
baseline Roslyn.

## The package check

`verify-packages` runs `.github/scripts/Test-AnalyzerPackageLayout.ps1` on every pack and publish.
It fails a package whose analyzers:

- are not in exactly the two versioned folders (an analyzer left in `analyzers/dotnet/cs` would be
  loaded by every compiler beside the versioned one),
- differ between the two folders, or
- reference a Roslyn other than the one their folder names, such as the latest build packed into the
  baseline folder.

A generator package with no analyzers at all fails too, and so does a run that finds no packages,
which would otherwise check nothing.

Locked by `.github/scripts/tests/Test-AnalyzerPackageLayout.Tests.ps1`, one case per failure above, and
its `verify-packages` case, which fails if the action stops running the check on a pack or publish path.

## Related

- [Supported Frameworks](../v1.0.0/getting-started/supported-frameworks.md#sdk-compiler-builds): which SDK loads which build.
- [Release Versioning and the Version Rollup](releases-and-versioning.md): how alphas and releases are built and published.
- [Repository Checks and Diagnostic IDs](repository-checks.md): the other guards the `Test · Pipeline scripts` job runs.
- [Roslyn builds](https://github.com/whizbang-lib/whizbang/blob/develop/docs/RELEASING.md#roslyn-builds) in RELEASING.

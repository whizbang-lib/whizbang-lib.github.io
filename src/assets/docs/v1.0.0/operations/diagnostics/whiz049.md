---
title: 'WHIZ049: A Model Declares More Than One Soft-Delete Marker'
pageType: troubleshooting
verifiedAgainstCommit: 'df5b9701c'
verifiedDate: 2026-12-14
description: >-
  Error when a read model declares [SoftDeleteMarker] on more than one member. The one-time soft-delete backfill reads
  one member per model, so a second marker would be ignored and the records only it marks would stay live.
version: 1.0.0
category: Diagnostics
order: 49
severity: Error
tags:
  - diagnostics
  - soft-delete
  - perspectives
  - upgrade
  - analyzer
codeReferences:
  - src/Whizbang.Generators/Analyzers/SoftDeleteMarkerAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Core/Attributes/SoftDeleteMarkerAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/SoftDeleteMarkerAnalyzerTests.cs
lastMaintainedCommit: 'df5b9701c'
---

# WHIZ049: A Model Declares More Than One Soft-Delete Marker

**Severity**: Error
**Category**: Source Generation / Perspectives

## Description

[`[SoftDeleteMarker]`](../../fundamentals/perspectives/perspectives-with-actions#upgrading-a-model-that-marked-itself-deleted)
names the member a read model used to mark itself deleted before Whizbang owned soft delete: a `bool` (deleted when
true) or a nullable timestamp (deleted when set). When a model declares it, a one-time backfill moves every stored
record whose marker says deleted aside as a deleted record.

The backfill reads **one** member per model. A second `[SoftDeleteMarker]` would be ignored, and the records that only
the second member marks would stay live after the upgrade, returned by every default read. WHIZ049 reports the second
and every later marker, at the member that declares it. Members are read in declaration order, so the first marked
member is the one the backfill maps. Properties and fields both count. The analyzer reads the members a type declares
itself: a marker on a base class and another on a class derived from it are not reported, so keep the marker on one
class of the hierarchy.

{verified: SoftDeleteMarkerAnalyzerTests.ASecondMarker_IsAnError_AtTheSecondMemberAsync, SoftDeleteMarkerAnalyzerTests.OneMarker_OrNone_IsNotReported_AndAFieldCountsAsAMemberAsync}

## Diagnostic Message

```text{title="WHIZ049 message" description="The message names the model, the member the backfill maps, and the member reported." tests=["SoftDeleteMarkerAnalyzerTests.ASecondMarker_IsAnError_AtTheSecondMemberAsync"]}
'{Model}' declares [SoftDeleteMarker] on '{First}' and on '{Second}'; a model maps one pre-upgrade deletion marker to framework state. Keep the marker the model's deletions were recorded in and remove the attribute from the other.
```

## How to Fix

Keep the attribute on the member your `Apply` methods actually set when a record was deleted, and remove it from the
other. If the model recorded deletions in two members, choose the one that was always set; after the upgrade both are
ordinary fields of the model, and the framework's own deleted state is what reads filter on.

### Before (causes WHIZ049)

```csharp{title="Two soft-delete markers on one model" description="Order marks DeletedAt and IsDeleted; WHIZ049 is reported at IsDeleted, the second marker." framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "soft-delete", "perspectives", "error"] testFile="tests/Whizbang.Generators.Tests/Analyzers/SoftDeleteMarkerAnalyzerTests.cs" testMethod="ASecondMarker_IsAnError_AtTheSecondMemberAsync" tests=["SoftDeleteMarkerAnalyzerTests.ASecondMarker_IsAnError_AtTheSecondMemberAsync"]}
using System;
using Whizbang.Core.Attributes;
namespace Shop;
public class Order {
  [SoftDeleteMarker] public DateTimeOffset? DeletedAt { get; init; }
  [SoftDeleteMarker] public bool IsDeleted { get; init; }
}
```

### After (no error)

```csharp{title="One soft-delete marker per model" description="Each model marks at most one member, so nothing is reported for Order or Invoice." framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "soft-delete", "perspectives"] testFile="tests/Whizbang.Generators.Tests/Analyzers/SoftDeleteMarkerAnalyzerTests.cs" testMethod="OneMarker_OrNone_IsNotReported_AndAFieldCountsAsAMemberAsync" tests=["SoftDeleteMarkerAnalyzerTests.OneMarker_OrNone_IsNotReported_AndAFieldCountsAsAMemberAsync"]}
using System;
using Whizbang.Core.Attributes;
namespace Shop;
public class Order { [SoftDeleteMarker] public DateTimeOffset? DeletedAt { get; init; } }
public class Invoice { public bool IsDeleted { get; init; } }
```

## Suppressing

Do not suppress WHIZ049. A suppressed second marker is still ignored by the backfill, so the records it alone marks
come through the upgrade as live records.

## Related

- [Perspectives with Actions: soft delete](../../fundamentals/perspectives/perspectives-with-actions#soft-delete)
- [Upgrading a model that marked itself deleted](../../fundamentals/perspectives/perspectives-with-actions#upgrading-a-model-that-marked-itself-deleted)
- [Error reference: build-time diagnostics](error-reference#build-time-diagnostics-whiz)

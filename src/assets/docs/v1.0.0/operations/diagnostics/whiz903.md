---
title: 'WHIZ903: [AwaitPerspectiveSync] on a command receptor'
pageType: troubleshooting
description: >-
  Warning when [AwaitPerspectiveSync] is on a receptor of a command. A local send never waits before a command's
  receptor, and the inbox holds the command until the perspective catches up; IStreamModel reads the stream's model as
  of every committed event without waiting.
version: 1.0.0
category: Diagnostics
severity: Warning
tags:
  - diagnostics
  - receptors
  - perspective-sync
  - stream-model
  - analyzer
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveSyncOnCommandReceptorAnalyzer.cs
  - src/Whizbang.Core/Perspectives/Sync/AwaitPerspectiveSyncAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/PerspectiveSyncOnCommandReceptorAnalyzerTests.cs
---

# WHIZ903: [AwaitPerspectiveSync] on a command receptor

**Severity**: Warning
**Category**: Receptor Safety (`Whizbang.ReceptorSafety`)

## Description

`[AwaitPerspectiveSync]` waits for a perspective to apply an event before that event's receptors run. No perspective
applies a command, so on a command receptor the attribute does one of two things, neither of them what the author
wanted:

- **A local `SendAsync`** never waits before the command's receptor. The receptor reads the row as the perspective
  last wrote it.
- **A command received through the inbox** is held until the perspective has applied the stream's tracked events.
  The command's latency is tied to the perspective's backlog, the stream is held while it waits, and the wait can time
  out under load.

A command receptor that needs the stream's earlier events reads them with the stream model instead, which folds them
onto the stored row without waiting, on both paths.

`PerspectiveSyncOnCommandReceptorAnalyzer` reports WHIZ903 at each `[AwaitPerspectiveSync]` on a class that implements
`IReceptor<TMessage...>` or `ISyncReceptor<TMessage...>` for a message that is not an `IEvent`. It names the stream
model of the attribute's perspective's model, or `IStreamModel<TModel>` when the type it names is no perspective.

## Diagnostic Message

```text
Receptor '{Receptor}' handles the command '{Command}': [AwaitPerspectiveSync] does not wait before it on a local send, and on the inbox it holds the command until the perspective catches up. Inject IStreamModel<{Model}> and call GetAsync to read the stream's model as of every committed event without waiting.
```

## How to Fix

Remove the attribute, inject `IStreamModel<TModel>` and read the model with `GetAsync`. See
[Reading a Stream's Model as of Its Latest Events](../../fundamentals/perspectives/fold-on-read).

```csharp{title="[AwaitPerspectiveSync] on a command receptor (causes WHIZ903)" description="The attribute does not wait before a command's receptor on a local send." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Receptors", "Perspective Sync", "WHIZ903"] testFile="PerspectiveSyncOnCommandReceptorAnalyzerTests.cs" testMethod="Analyzer_OnACommandReceptor_ReportsWHIZ903AtTheAttributeAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Analyzers/PerspectiveSyncOnCommandReceptorAnalyzerTests.cs" tests=["PerspectiveSyncOnCommandReceptorAnalyzerTests.Analyzer_OnACommandReceptor_ReportsWHIZ903AtTheAttributeAsync", "PerspectiveSyncOnCommandReceptorAnalyzerTests.Analyzer_OnAnEventReceptor_ReportsNothingAsync"]}
[AwaitPerspectiveSync(typeof(RowsPerspective))] // WHIZ903: inject IStreamModel<RowsModel>
public class AddRowReceptor : IReceptor<AddRow, RowAdded> {
  public ValueTask<RowAdded> HandleAsync(AddRow message, CancellationToken cancellationToken = default) =>
    ValueTask.FromResult(new RowAdded { ListId = message.ListId });
}
```

## Related

- [Perspective Sync](../../fundamentals/perspectives/perspective-sync)
- [Reading a Stream's Model as of Its Latest Events](../../fundamentals/perspectives/fold-on-read)
- [WHIZ900](whiz900), [WHIZ901](whiz901), [WHIZ902](whiz902)

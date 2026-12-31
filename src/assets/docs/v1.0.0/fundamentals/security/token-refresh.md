---
title: Token Refresh Notifications
pageType: concept
version: 1.0.0
category: Security
order: 10
description: >-
  Notify connected clients that their JWT claims may be stale via
  ITokenRefreshNotifier and SignalRTokenRefreshNotifier<THub>.
tags: 'security, token-refresh, jwt, signalr, notifications, permissions'
codeReferences:
  - src/Whizbang.Core/Security/ITokenRefreshNotifier.cs
  - src/Whizbang.SignalR/SignalRTokenRefreshNotifier.cs
testReferences:
  - tests/Whizbang.SignalR.Tests/SignalRTokenRefreshNotifierTests.cs
---

# Token Refresh Notifications

When permissions, group memberships, or tenant attributes change on the server, already-issued JWTs stay stale until they expire. `ITokenRefreshNotifier` provides a transport-agnostic way to tell connected clients to re-acquire their token from your identity provider without embedding claim payloads in the notification itself.

## Why No Claims in the Notification

Carrying claims inside a push notification creates a second source of truth for authentication state. Instead, `NotifyAsync(userId, reason)` sends a lightweight signal so the client calls its standard token-refresh endpoint and receives an authoritative, signed token.

## SignalR Default Implementation {#signalr-default}

`Whizbang.SignalR` ships `SignalRTokenRefreshNotifier<THub>`, which sends a `RefreshTokenRequested` message carrying a `TokenRefreshPayload(Reason, Timestamp)` to `Clients.User(userId)` {verified: SignalRTokenRefreshNotifierTests.NotifyAsync_SendsRefreshTokenRequested_ToTargetUserAsync, SignalRTokenRefreshNotifierTests.NotifyAsync_PayloadCarriesReason_AndTimestampAsync}:

```csharp{title="Register and invoke SignalRTokenRefreshNotifier" description="Binds ITokenRefreshNotifier to a SignalR hub and sends a refresh signal when permissions change." framework="NET10" category="Security" difficulty="BEGINNER" tags=["security", "token-refresh", "signalr"] tests=["SignalRTokenRefreshNotifierTests.NotifyAsync_SendsRefreshTokenRequested_ToTargetUserAsync", "SignalRTokenRefreshNotifierTests.NotifyAsync_PayloadCarriesReason_AndTimestampAsync"]}
using Whizbang.Core.Security;
using Whizbang.SignalR;

// Registration in Program.cs
services.AddSingleton<ITokenRefreshNotifier, SignalRTokenRefreshNotifier<AppHub>>();

// Inside a receptor after updating permissions
await tokenRefreshNotifier.NotifyAsync(userId.ToString(), "permissions-changed", ct);
```

On the client, listen for `"RefreshTokenRequested"` on the SignalR hub connection and trigger a silent token refresh.

## See Also

- [Effective Permissions Store](./effective-permissions.md)
- [JWT Claim Builder](./jwt-claim-builder.md)
- [SignalR Integration](../../apis/signalr/signalr.md)

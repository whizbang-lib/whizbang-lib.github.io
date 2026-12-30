---
title: Transport Message Headers and Envelope Deferral
pageType: concept
version: 1.0.0
category: Messaging
order: 11
description: >-
  How MessageHeaders and transport readers extract routing metadata and opaque
  payload bytes before storing messages in the inbox, deferring typed deserialization.
tags: 'messaging, transports, headers, azure-service-bus, inbox, dead-letter'
codeReferences:
  - src/Whizbang.Core/Messaging/MessageHeaders.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbMessageHeaderReader.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageHeadersCoverageTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/AsbMessageHeaderReaderTests.cs
---

# Transport Message Headers and Envelope Deferral

Whizbang transports extract only `MessageHeaders` (routing metadata) and raw payload bytes before durably persisting inbound rows into `wh_inbox`. Typed payload deserialization is deferred until inbox dispatch so malformed payloads are recorded in `wh_inbox` with structured diagnostics instead of vanishing at the broker boundary.

```mermaid{caption="Transport receive lifts MessageHeaders for deduplication and routing, stores opaque payload bytes in wh_inbox, and settles the broker message." tests=["AsbMessageHeaderReaderTests.Read_ValidMessageWithLiftedHeaders_ReturnsHeadersWithBodyBytesPreservedAsync", "AsbMessageHeaderReaderTests.Read_MalformedJsonBody_ButLiftedHeaders_StillReturnsHeadersAsync"]}
sequenceDiagram
    participant Broker as Broker Message
    participant Reader as Header Reader
    participant Inbox as wh_inbox
    Broker->>Reader: Read ApplicationProperties + raw Body
    Reader-->>Broker: MessageHeaders (MessageId + EnvelopeTypeName)
    Reader->>Inbox: Persist opaque JSON bytes
    Inbox-->>Broker: Settlement ACK
```

## Required and Best-Effort Headers

`MessageHeaders` requires only `MessageId` (for deduplication and lease tracking) and `EnvelopeTypeName` (so dispatch can resolve the envelope wrapper later). `MessageTypeName`, `StreamId`, `CorrelationId`, and `CausationId` are best-effort routing hints.

## Azure Service Bus Header Extraction {#asb-header-reader}

`AsbMessageHeaderReader` reads lifted broker properties (`EnvelopeType`, `MessageId`, `MessageType`, `StreamId`, `CausationId`) from `ServiceBusReceivedMessage`:

- If `MessageId` is absent from `ApplicationProperties`, it falls back to a shallow JSON parse of the envelope body to avoid breaking older publishers {verified: AsbMessageHeaderReaderTests.Read_NoLiftedMessageIdHeader_FallsBackToShallowJsonParseAsync}.
- Even when the payload body itself contains malformed JSON, valid lifted headers still store the message cleanly for inbox-level failure tracking {verified: AsbMessageHeaderReaderTests.Read_MalformedJsonBody_ButLiftedHeaders_StillReturnsHeadersAsync}.
- Only messages missing both `EnvelopeType` and a resolvable `MessageId` return `null` so the transport dead-letters unroutable broker payloads {verified: AsbMessageHeaderReaderTests.Read_MissingEnvelopeTypeProperty_ReturnsNullAsync, AsbMessageHeaderReaderTests.Read_NoMessageIdAnywhere_ReturnsNullAsync}.

```csharp{title="Extract MessageHeaders from an Azure Service Bus message" description="Reads lifted routing headers without full typed payload deserialization." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["transports", "azure-service-bus", "headers"] tests=["AsbMessageHeaderReaderTests.Read_ValidMessageWithLiftedHeaders_ReturnsHeadersWithBodyBytesPreservedAsync"]}
var headers = headerReader.Read(receivedMessage);
if (headers is null) {
  // Missing EnvelopeType or MessageId: dead-letter unroutable message at broker
  return;
}
```

## Related

- [Message Envelopes](../message-envelopes.md)
- [Azure Service Bus Transport](azure-service-bus.md)

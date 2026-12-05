---
title: Addressed Delivery
description: >-
  Planned Azure Service Bus filtering mode in which publishers stamp each event with the services that consume it and
  every subscription keeps fixed correlation rules, removing the 1,024-character exclusion limit and deploy-time rule churn.
category: Architecture & Design
order: 40
tags: transport, service-bus, rabbitmq, subscriptions, filtering, correlation-rules, consumer-directory, credits, throttling, addressed
---

# Addressed Delivery

**Publishers address events to the services that consume them; every subscription keeps the same two rules forever.**

:::planned
**Planned (decided 2026-12-05), not shipped.** Tracked in [whizbang#2847](https://github.com/whizbang-lib/whizbang/issues/2847);
the design note is in [whizbang#2848](https://github.com/whizbang-lib/whizbang/pull/2848). Every decision below (D1 to D9) was
accepted by the maintainer on 2026-12-05. No code exists yet. **Nothing changes delivery until a service opts in:** the
directory and stamping ship dark, and `Addressed` is a per-service filtering mode that is off by default.
:::

## The problem

Today a service receives every event on each topic it subscribes to and drops the ones it does not consume at the
receive boundary. On Azure Service Bus Standard that waste is paid in credits: every delivery costs a receive and a
complete, whether the service keeps the message or not. Two attempts to cut it run into broker limits.

- **Exclusion lists stop working past 1,024 characters** ([whizbang#2835](https://github.com/whizbang-lib/whizbang/issues/2835)).
  The [excluded event types rule](../v1.0.0/messaging/transports/azure-service-bus.md#excluded-event-types) is one SQL
  filter, `sys.Label IS NULL OR NOT (sys.Label IN (...))`. A SQL filter expression is limited to 1,024 characters, which
  is about 12 subjects. Over the limit the subscription falls back to receiving everything, reported by the
  `whizbang_broker_filtering` health check. The rule cannot be split into several rules, because the broker delivers a message when *any* rule
  matches.
- **Type-list rules churn on every deploy** ([whizbang#2826](https://github.com/whizbang-lib/whizbang/issues/2826)).
  An exclusion or allow-list rule names types, so it has to be rewritten whenever a service's consumed set changes.
  Each rule read, create, update or delete is a management operation that costs **10 credits** on a Standard
  namespace, against a budget of 1,000 credits per second for the whole namespace.
- **SQL rules also tax every send.** Each send to a topic pays an extra `ceil(N / 20)` credits, where `N` is the number of
  SQL rules (and match-all `$Default` rules) across all of the topic's subscriptions. Correlation rules do not count.

The pricing facts come from Microsoft's
[Service Bus throttling](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-throttling) page and
the limits from [Service Bus quotas](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-quotas).

## The three filtering modes

Addressed is the third value of the per-subscription filtering-mode setting introduced by
[whizbang#2835](https://github.com/whizbang-lib/whizbang/issues/2835) stage 1.

The `ReceiveEverything` and `Exclude` modes and the visible fallback for an exclusion the broker cannot apply shipped in
[whizbang#2855](https://github.com/whizbang-lib/whizbang/pull/2855); see
[broker filtering](../v1.0.0/messaging/transports/transport-consumer.md#broker-filtering).

| Mode | Rule on the subscription | What the broker delivers | Limits |
|---|---|---|---|
| `ReceiveEverything` | `$Default` (match-all) | Every event on the topic; the receive gate discards the excess | Most deliveries; one SQL-class rule taxes each send |
| `Exclude` | One SQL `NOT IN` rule listing unconsumed subjects | Every event except the excluded subjects | Ignored past 1,024 characters; rewritten on every change of the consumed set |
| `Addressed` (planned) | Fixed correlation rules: addressed to me, broadcast, and a removable safety rule | Only events stamped for this service, or broadcast | No length limit, no rule writes on deploy, no per-send charge once the safety rule is removed |

## How Addressed works

The publisher already knows the message type. If it also knows which services consume that type, it can address the
message.

- **Recipient stamping.** Each event carries one application property per recipient service, `whizbang.to.<service>`
  set to boolean `true`, plus the marker `whizbang.addressed`. When the publisher cannot trust its view of the fleet, it
  sets `whizbang.broadcast` instead of the list. Stamping is a transport decorator, so every publish path is covered,
  including the workers and bridges that call the transport directly.
- **Fixed per-subscription rules.** Each Addressed subscription keeps two correlation rules that never change on a
  deploy: `whizbang.to.<self> = true` and `whizbang.broadcast = true`. Correlation rules have no length limit and add
  no per-send charge.
- **Broadcast fallback.** A publisher stamps recipients only when its directory is *settled*: loaded from its database,
  warmed up (it has heard every entry that was live at startup, or the freshness window has passed), and alive (some
  advertisement arrived within the freshness window). A cold, warming or stalled directory broadcasts. A message whose
  type the stamper cannot read, such as a body-offload claim, is also broadcast.
- **The safety rule for publishers that do not stamp.** A publisher on an older release sets neither property, and a
  correlation rule cannot match "property absent". So by default each Addressed subscription also carries a third,
  SQL rule, `whizbang_addressed IS NULL`, that delivers unstamped messages. A counter,
  `whizbang.addressed.unstamped_received{source_service}`, shows when it is safe to drop: once it stays at zero, an
  operator opts out and the subscription is left with correlation rules only.
- **Scope.** Addressed applies to domain event topics only. Framework control topics and each service's control inbox
  (repair, redelivery) keep their own rules.

```mermaid{caption="Addressed delivery (planned): a settled publisher stamps recipients; a new consumer holds a bridge rule until every live publisher acknowledges its advertisement."}
sequenceDiagram
  participant C as Consumer service
  participant CT as Control topic
  participant P as Publisher service
  participant T as Event topic
  participant S as Consumer subscription
  Note over C,S: Consumer starts consuming type T (deploy or runtime registration)
  C->>S: Add bridge rule (whizbang.addressed marker)
  C->>CT: Advertise keep set, generation g
  CT->>P: Advertisement g
  P->>P: Store in own database, reload index
  P->>CT: Next advertisement: Applied[consumer] >= g
  CT->>C: Acknowledgment
  C->>S: Remove bridge rule (every live advertiser acknowledged g)
  Note over P,S: Steady state
  P->>T: Event T, whizbang.to.consumer = true, whizbang.addressed
  T->>S: Delivered by the addressed-to-self rule
  Note over P,T: Directory cold, warming or stalled
  P->>T: Event, whizbang.broadcast = true
  T->>S: Delivered by the broadcast rule (over-delivery)
```

## The consumer directory and handshake

A publisher learns recipients from a **consumer directory**.

- **What a service advertises.** Its keep set: exactly the types the receive gate keeps (compile-time receptors,
  perspectives, lifecycle and tag consumers, runtime event subscriptions and runtime-registered receptors), plus
  absorbed namespaces. One function produces the set for both the gate and the advertiser, so they cannot disagree.
- **From instances to one entry.** Each instance stores its keep set once, deduplicated by fingerprint, and its heartbeat
  carries only the fingerprint. Once per window, one instance builds the service's entry: the **union** over live
  instances (a rolling deploy never shrinks it), shrinking only after a dwell (default 15 minutes, covering a rollback),
  with a **generation counter** bumped on every change.
- **Where it lives.** Advertisements travel on the framework control topic, on change and otherwise once per window
  (default 60 seconds). Every service stores what the others advertised in **its own database** and keeps an in-memory
  index, so publishing does no database read. Older or duplicate generations are ignored, so ordering and redelivery do
  not matter.
- **Silence never shrinks an entry.** A consumer that is down still has a subscription that queues its events, so
  publishers keep addressing it. A service gone for good is retired by an operator command.
- **The handshake for new consumption.** A publisher cannot address a service whose new consumption it has not heard.
  The consumer closes that gap: it first adds a temporary **bridge rule** (a correlation rule on the
  `whizbang.addressed` marker, so it briefly receives every stamped message on that topic), then advertises the new
  generation. Each publisher acknowledges it in its own next advertisement. The consumer removes the bridge once every
  **live** advertiser has acknowledged. A publisher that never comes back is not waited for; if it returns, it stays on
  broadcast until it has heard the current advertisements.
- **Integrity closes the rest.** Types consumed for the first time are backfilled by the existing subscription-growth
  backfill. Residual gaps show up as a deficit against the origin's integrity checkpoint and are repaired on the
  service's control inbox, which Addressed does not filter. Backfill is state-only: perspectives rebuild, but receptors
  do not re-fire, which is why the handshake, not integrity, is the primary guarantee.

## The guarantee

**Any failure in Addressed delivery over-delivers; it never drops a message a service keeps.** Every fallback
(broadcast, bridge, safety rule, namespace-level advertisement over the size cap) widens what a subscription receives,
and the receive gate discards the excess as it does today. Rule changes are always add-before-remove, so a partial
failure at any call leaves the subscription a superset of what it needs. The one way Addressed could drop a message,
a service name normalized differently on the stamp and on the rule, is closed by construction: both sides call one
normalizer.

## Cost

Worked example from the design: one topic carries 60 event types, 20 services subscribe to it, each type is consumed by
3 services on average (so each service would exclude about 51 types, about 3,900 characters), events are under 8 KB,
and each delivery costs one credit to receive and one to complete.

| Mode | Send | Per-send rule charge | Deliveries x 2 | Credits per event | Events per second within 1,000 credits | Inbox rows per event |
|---|---|---|---|---|---|---|
| `ReceiveEverything` | 1 | 1 | 40 | **42** | about 23 | 20 (17 stored as discards) |
| `Exclude` (list over 1,024 characters, so ignored) | 1 | 1 | 40 | **42** | about 23 | 20 |
| `Exclude`, if the list fitted | 1 | 1 | 6 | 8 | 125 | 3 |
| `Addressed`, correlation rules only (safety rule removed) | 1 | 0 | 6 | **7** | about 142 | 3 |
| `Addressed` with the safety rule (default) | 1 | 1 | 6 | **8** | 125 | 3 |
| `Addressed`, publisher unsettled (broadcast) | 1 | 0 or 1 | 40 | 41 or 42 | about 24 | 20 |

Overheads:

- **Directory.** 20 advertisements per minute, each one send plus fan-out to 20 services, is about 14 credits per second
  for the whole fleet.
- **Headers.** Each stamped recipient adds about 35 bytes and the marker about 25; with 3 recipients about 130 bytes,
  which on average adds about 1.6 percent to send and receive credits, much less for small messages.
- **Management calls.** Switching a subscription to Addressed costs 4 or 5 calls once (40 or 50 credits). After that a
  deploy makes no rule writes, and new consumption costs one bridge create and one delete per growth event, not per
  type. Rule work goes through the single-flight, paced provisioning path from
  [whizbang#2826](https://github.com/whizbang-lib/whizbang/issues/2826).

See [Service Bus throttling](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-throttling) and
[Service Bus quotas](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-quotas) for the credit
and limit figures.

## Decisions

All accepted by the maintainer on 2026-12-05. Each will be locked by a test that fails if it flips.

| # | Decision | Reason |
|---|---|---|
| D1 | The mode is named **`Addressed`** | "Directed" already means a message with an envelope target (directed integrity traffic); `Addressed` says what the publisher does and does not collide |
| D2 | Publishers that do not stamp are covered by a **safety rule by default, removable by opt-out** | Two correlation rules plus a fleet gate leave a rollback loss window that integrity heals only as state; a permanent rule never drops its per-send cost. The default never loses, and the unstamped counter makes the exit observable |
| D3 | **Silence never expires a directory entry**; operator retirement, with automatic retirement after a long silence available and off by default | Expiring a silent entry would stop addressing a consumer that is merely down while its subscription queues, which is a loss. Retiring on subscription deletion was rejected because it costs a management read per check |
| D4 | The directory is **advertised on the control topic and stored in each service's database** | Services do not share a database; riding the integrity checkpoint would tie delivery to integrity settings and enlarge a hot message; a central service is optional |
| D5 | **One bridge rule per subscription per growth event** | Constant management cost (2 calls), and absorbed namespaces need it anyway; per-type bridges cost 2 calls per type |
| D6 | **Addressed refuses to start without integrity checkpoints** | Integrity heals what the handshake misses, with the caveat that healed events are state-only |
| D7 | **Directory and stamping on by default (dark); `Addressed` mode opt-in per service** | Turnkey at about 14 credits per second for 20 services, and publishers are ready before any consumer opts in |
| D8 | **Phases 1 to 3 ship in 1.0; RabbitMQ parity later** | Service Bus is the production transport, and phase 1 is the fleet keep-set advertisement that 1.0 already needs ([whizbang#2060](https://github.com/whizbang-lib/whizbang/issues/2060)) |
| D9 | **One tracking issue** for all phases ([whizbang#2847](https://github.com/whizbang-lib/whizbang/issues/2847)) | Phase 1 also closes the advertisement part of [whizbang#2060](https://github.com/whizbang-lib/whizbang/issues/2060) |

## Phases

| Phase | Ships | Delivery change | Release |
|---|---|---|---|
| 0. Spike | Confirms correlation filters on dotted property names, the SQL `IS NULL` safety rule, header byte cost, and the RabbitMQ exchange-to-exchange and headers binding | None | Before phase 1 |
| 1. Directory, dark | Keep-set enumeration, the per-window advertiser with union and dwell, receive and store in each service's database, in-memory index, metrics, and a "who would receive each type" report | None: advertisements only | 1.0 |
| 2. Stamping, dark | Transport decorator stamping recipients, the marker and broadcast; settled logic; counters for stamped, broadcast and unsettled | Extra headers only | 1.0 |
| 3. Addressed on Service Bus | The `Addressed` filtering mode, rule convergence, bridges and handshake, intra-service gate, the safety rule and its opt-out, operator retirement of directory entries | Opt-in per service | 1.0 |
| 4. RabbitMQ parity | Headers exchange, bindings and transitions | Opt-in | After 1.0 |
| 5. Docs and failure matrix | Released docs with every design choice and its test; an integration matrix over every failure mode | None | With the phases it documents |

Phases 1 and 2 can ship together as one dark release. They change no delivery, give operators the "who would receive
what" report and the projected credit saving per subscription from real traffic, and only then does phase 3 turn
Addressed on, one service at a time. The estimate is about 19 to 22 engineering days.

## RabbitMQ parity (later)

RabbitMQ has no credit budget, so the gain there is fewer deliveries and fewer discard rows, and parity keeps local and
deployed behavior the same. Publishers keep publishing to the per-namespace topic exchange. A headers exchange beside it
(`<namespace>.addressed`) is bound to the topic exchange with `#`, and an Addressed queue binds to it with one
`x-match = any` binding on `whizbang.to.<self>` and `whizbang.broadcast`; the bridge is a second binding on the marker.
Headers matching cannot express "absent", so the safety net there is the existing `#` binding, kept until every
publisher stamps. Transitions bind the new exchange first and unbind `#` last.

## Related

- [whizbang#2835](https://github.com/whizbang-lib/whizbang/issues/2835): the filtering-mode setting (`ReceiveEverything`, `Exclude`)
- [whizbang#2826](https://github.com/whizbang-lib/whizbang/issues/2826): provisioning cache and single-flight rule work
- [whizbang#2060](https://github.com/whizbang-lib/whizbang/issues/2060): fleet keep-set advertisement
- [Per-Namespace Command Inboxes](per-namespace-command-inboxes.md): the matching proposal for the command side
- [Azure Service Bus transport](../v1.0.0/messaging/transports/azure-service-bus.md#excluded-event-types): the released exclusion rule

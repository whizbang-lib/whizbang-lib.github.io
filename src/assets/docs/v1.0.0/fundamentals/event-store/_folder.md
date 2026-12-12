---
title: Event Store Ordering
order: 1
version: 1.0.0
category: Fundamentals
description: >-
  How the event store orders a stream: the version each event is stored at, how every read and worker follows it, and
  how one origin's events are ordered within a received stream.
tags: 'event-store, stream-order, versions, ordering, origin-stream-version'
---

# Event Store Ordering

How a stream's events are numbered when they are stored, how the reads and workers hand them on in that order, and
how one origin's events are ordered within a stream a service receives.

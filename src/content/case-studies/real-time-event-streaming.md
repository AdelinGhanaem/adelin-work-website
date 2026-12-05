---
title: Real-time data synchronisation with Kafka and RabbitMQ
summary: Event-driven pipelines that keep distributed services in sync with sub-second ingestion at scale.
kind: pattern
order: 25
stack: [Kafka, RabbitMQ, Java, PostgreSQL]
facts:
  - { label: Role, value: Senior software engineer }
  - { label: Style, value: Event-driven architecture }
  - { label: Latency goal, value: Sub-second ingestion }
  - { label: Domain, value: Enterprise CRM platform }
diagram:
  caption: "Services publish events; consumers subscribe instead of calling each other."
  nodes:
    - {"id":"p","label":"Producer services","sub":"publish changes|as events","col":0,"row":1}
    - {"id":"k","label":"Apache Kafka","sub":"high-volume streams","col":1,"row":0,"tone":"accent"}
    - {"id":"r","label":"RabbitMQ","sub":"routing and|work distribution","col":1,"row":2}
    - {"id":"c","label":"Consumer services","sub":"sub-second ingestion|decoupled from producers","col":2,"row":1}
  edges:
    - {"from":"p","to":"k"}
    - {"from":"p","to":"r"}
    - {"from":"k","to":"c"}
    - {"from":"r","to":"c"}
draft: false
---

## Context

A CRM platform needed data to stay consistent across several backend services,
and new data had to be visible to users almost immediately.

## Constraints

- High throughput, with sub-second ingestion.
- Services had to stay decoupled so teams could change them independently.
- The backend had to stay fast and easy to extend.

## Decision

Build the integration around events. Services publish changes to Apache Kafka
and RabbitMQ, and other services consume them instead of calling each other
synchronously. Kafka carried the high-volume streams, and RabbitMQ handled
routing and work distribution where that fit better.

## Trade-offs

- Eventual consistency replaces simple request and response, so the design must
  say clearly what each consumer may assume.
- More infrastructure to operate and monitor.
- In return: independent scaling, resilience to slow consumers and room to add
  new consumers without touching producers.

## Outcome

Real-time synchronisation across distributed services, and streaming pipelines
with sub-second ingestion at scale, as the base of the platform's core backend
services.

## What I would stress

Agree on event contracts and ordering guarantees early, and plan for replays and
duplicates from the first day.

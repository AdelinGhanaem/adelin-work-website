---
title: Migrating a production database from Oracle to PostgreSQL
summary: A staged migration with continuous replication, a reversible cutover, high availability and tuned queries.
kind: pattern
order: 20
stack: [PostgreSQL, Oracle, Ansible, Linux]
facts:
  - { label: Role, value: Database architect }
  - { label: Source, value: Oracle }
  - { label: Target, value: PostgreSQL with HA failover }
  - { label: Replication, value: SymmetricDS }
diagram:
  caption: "Continuous replication keeps PostgreSQL in sync until a staged, reversible cutover."
  nodes:
    - {"id":"o","label":"Oracle","sub":"source database","col":0,"row":0,"tone":"muted"}
    - {"id":"y","label":"SymmetricDS","sub":"continuous replication","col":1,"row":0}
    - {"id":"p","label":"PostgreSQL","sub":"target, HA failover","col":2,"row":0,"tone":"accent"}
    - {"id":"b","label":"Around the database","sub":"backups, replication|query tuning","col":3,"row":0}
    - {"id":"a","label":"Applications","sub":"staged, reversible|cutover","col":1,"row":1}
  edges:
    - {"from":"o","to":"y"}
    - {"from":"y","to":"p"}
    - {"from":"p","to":"b","plain":true}
    - {"from":"a","to":"o","label":"before","dashed":true}
    - {"from":"a","to":"p","label":"after cutover"}
draft: false
---

## Context

An enterprise platform ran on a commercial database. The goal was to cut
licensing cost and gain deployment flexibility without risking the data.

## Constraints

- Near-zero downtime for the cutover.
- Strict data integrity, with a tested way to roll back.
- Application behaviour had to stay the same for users.

## Decision

Use continuous replication with SymmetricDS instead of a one-shot dump and
restore. The PostgreSQL instance stayed in sync with the source while the schema,
queries and application code were adapted and tested against it. The cutover
then happened in stages, once the data matched.

## Trade-offs

- Replication adds moving parts and needs monitoring during the migration window.
- Differences in data types and SQL dialect needed careful testing.
- In return, the switch was short and reversible.

## What I built around the database

- A high-availability failover design.
- Automated backup strategies.
- Data replication for resilience.
- Query performance optimisation under real workloads.

## Outcome

PostgreSQL runs in production as the core database of enterprise applications,
with failover, backups and replication managed as part of the platform.

## What I would stress

Rehearse the cutover and the rollback several times, and compare source and
target data automatically instead of by eye.

---
title: Designing a cloud data platform on Google Cloud
summary: Streaming ingestion, a data lake and a warehouse designed for cost and throughput on GCP.
kind: pattern
order: 30
stack: [GCP, BigQuery, Pub/Sub, Dataflow, Kafka, Spark, Scala, Java]
facts:
  - { label: Role, value: Data architect }
  - { label: Cloud, value: Google Cloud Platform }
  - { label: Focus, value: "Cost, throughput and data integrity" }
  - { label: Also, value: "Pre-sales, proofs of concept, architecture reviews" }
diagram:
  caption: "Managed ingestion and processing, a raw lake and a curated warehouse."
  nodes:
    - {"id":"s","label":"Sources","sub":"continuous and|older systems","col":0,"row":0,"tone":"muted"}
    - {"id":"d","label":"Pub/Sub + Dataflow","sub":"managed ingestion and|processing, tested code","col":1,"row":0}
    - {"id":"l","label":"Data lake","sub":"raw data","col":2,"row":0}
    - {"id":"b","label":"BigQuery","sub":"curated data for|analytics","col":3,"row":0,"tone":"accent"}
  edges:
    - {"from":"s","to":"d"}
    - {"from":"d","to":"l"}
    - {"from":"l","to":"b"}
draft: false
---

## Context

A client needed to bring data from many sources into one place for analytics
and reporting, with data arriving continuously and older systems to migrate.

## Constraints

- Cost had to stay predictable as volume grew.
- Pipelines needed clear ownership and automated tests.
- Migrations from older systems had to keep data integrity with minimal downtime.

## Decision

Use managed GCP services for ingestion and processing (Pub/Sub and Dataflow),
land raw data in a lake, and serve curated data from BigQuery. Keep
transformation logic in tested code, so it could be reviewed like any other
software.

## Trade-offs

- Managed services reduce operations work but tie the design to the provider.
- Streaming adds complexity compared to scheduled batch jobs, so it was used only
  where freshness mattered.

## Beyond the design

- I led the technical proposals and proof-of-concept work for client engagements.
- I reviewed other teams' designs within a Center of Excellence to keep the
  quality bar high.
- I led the adoption of data engineering best practices, design patterns and
  automated testing across the organisation.

## Outcome

A pipeline, lake and warehouse design that teams could extend, with cost and
throughput as explicit design goals.

## What I would stress

Decide freshness requirements per dataset before choosing streaming or batch.

---
title: IoT ingestion and a digital twin platform on AWS
summary: Large-scale ingestion and analytics of device data, and a digital twin built on AWS with streaming and big data tooling.
kind: pattern
order: 35
stack: [AWS, Kinesis, Spark, Flink, Kafka, Scala, Hive]
facts:
  - { label: Role, value: Lead data engineer }
  - { label: Cloud, value: AWS }
  - { label: Streaming, value: "Kinesis, Kafka and Flink" }
  - { label: Processing, value: Spark and Hive }
diagram:
  caption: "Ingestion is separate from processing: streams in motion, batch for history."
  nodes:
    - {"id":"d","label":"Devices","sub":"continuous, high volume","col":0,"row":1,"tone":"muted"}
    - {"id":"i","label":"Kinesis + Kafka","sub":"ingestion","col":1,"row":1}
    - {"id":"f","label":"Apache Flink","sub":"processing in motion","col":2,"row":0,"tone":"accent"}
    - {"id":"r","label":"Real-time views","col":3,"row":0}
    - {"id":"s","label":"Spark + Hive","sub":"batch and historical|analysis","col":2,"row":2}
    - {"id":"h","label":"Historical analysis","col":3,"row":2}
  edges:
    - {"from":"d","to":"i"}
    - {"from":"i","to":"f","label":"stream"}
    - {"from":"i","to":"s","label":"batch"}
    - {"from":"f","to":"r"}
    - {"from":"s","to":"h"}
draft: false
---

## Context

Two enterprise projects dealt with large volumes of data produced by devices: one
focused on ingesting and analysing IoT data, the other on a digital twin of a
physical system running on AWS.

## Constraints

- Continuous, high-volume input that cannot be allowed to back up.
- Data had to be usable for both real-time views and historical analysis.
- The solutions had to be cloud-native and cost-aware.

## Decision

Separate ingestion from processing. Streams enter through AWS Kinesis and Apache
Kafka and are processed in motion with Apache Flink. Batch and historical analysis
runs on Apache Spark and Hive. Services were written in Scala and Java, with the
Play Framework for APIs.

## Trade-offs

- Running streaming and batch paths means two models to maintain, but each is
  matched to its job.
- Managed ingestion services reduce operations work and add provider coupling.

## Outcome

Two delivered platforms, an IoT data ingestion and analytics platform and an
AWS-based digital twin, built within a wider effort to bring modern data
engineering practices and automated testing to the organisation.

## What I would stress

Treat the schema of device data as a contract from day one. Changes upstream
are the most common cause of broken pipelines.

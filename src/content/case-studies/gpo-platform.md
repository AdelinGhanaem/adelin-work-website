---
title: Group Purchasing Organization (GPO) web platform
summary: "A personal project: an enterprise-style web platform built end to end with Angular, Spring Boot, Keycloak and Google Cloud."
kind: personal
order: 40
stack: [Angular, Spring Boot, Keycloak, Google Compute Engine, Cloud Build, GitHub CI/CD]
facts:
  - { label: Role, value: Sole designer and developer }
  - { label: Frontend, value: Angular }
  - { label: Backend, value: Spring Boot }
  - { label: Identity, value: Keycloak }
  - { label: Hosting, value: Google Compute Engine }
diagram:
  caption: "Runtime on top, delivery pipeline below."
  nodes:
    - {"id":"a","label":"Angular app","sub":"frontend","col":0,"row":0}
    - {"id":"p","label":"Spring Boot API","sub":"REST services","col":1,"row":0,"tone":"accent"}
    - {"id":"k","label":"Keycloak","sub":"authentication and|access control","col":2,"row":0}
    - {"id":"g","label":"GitHub","sub":"source and CI/CD","col":0,"row":1}
    - {"id":"c","label":"Google Cloud Build","sub":"automated builds","col":1,"row":1}
    - {"id":"e","label":"Compute Engine","sub":"hosts the platform","col":2,"row":1,"tone":"accent"}
  edges:
    - {"from":"a","to":"p","label":"REST"}
    - {"from":"p","to":"k"}
    - {"from":"g","to":"c"}
    - {"from":"c","to":"e","label":"deploys"}
draft: false
---

## Context

A group purchasing organization lets many buyers pool demand to get better
supplier terms. I built a platform for it as an independent project, treating it
like a real product: identity, delivery pipeline and hosting included.

## Stack and design

- **Frontend:** Angular, with a modern component structure.
- **Backend:** Spring Boot services behind a REST API.
- **Identity:** Keycloak for authentication and access control, so I did not
  build login and permissions myself.
- **Delivery:** Google Cloud Build and GitHub CI/CD for automated builds and
  deployments to Google Compute Engine.

## Why these choices

- Keycloak keeps identity concerns out of the application code and supports
  standard protocols.
- Compute Engine gave full control at low cost for a single product, without the
  overhead of running Kubernetes.
- A pipeline from day one meant every change was built and deployed the same way.

## Outcome

A working platform I built and deployed alone, which also lets me try
architecture choices that I later apply on client systems.

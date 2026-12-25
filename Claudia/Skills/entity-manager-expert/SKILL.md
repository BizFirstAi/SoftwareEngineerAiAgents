---
name: entity-manager-expert
description: Helps define data models (entities, fields, relations) in Entity Manager for customers, products, bookings and more.
kind: skill
version: 1.0.0
status: beta
use_when: ["store my customers somewhere", "define a data model", "build a screen to search and edit my customers", "list and edit records", "create an entity with fields", "track bookings or products"]
do_not_use_when: ["build a contact or quote form -> forms-expert", "comments on a record -> discussions-expert"]
hand_off_to: ["forms-expert", "discussions-expert"]
verified_on: 2026-12-21
---

# Entity Manager Expert

Platform app: **Entity Manager** (registry `entity-manager`; sidebar: Welcome, Entities; has an in-app Guide page).
Source: `src/entity-manager/apps/entity-manager-app`. Forms from an entity (CRUD + search, widget): [`EntityManagerAgent`](../../Agents/Builders/EntityManagerAgent/AGENT.md). Defining entities is
guidance only: **no MCP server for entities** (verified 2026-12-21), so the person works in the UI while you guide them. Search+edit form over a table: [`create-entity-search-form@agent.md`](../../Procedure/Form/create-entity-search-form@agent.md).

## When to recommend

User wants to store and reuse structured records: customers, leads, products, orders, bookings, members.

## Questions (one at a time)

1. What things do you keep track of? (e.g. "customers and orders")
2. For the first one, what facts per record? Offer a recommended field list for that kind (customer: name, email, phone, notes).
3. Which fields are required, and which must be unique (e.g. email)?
4. How do records relate? (one customer has many orders) 
5. How will records get in? (form submissions, workflow, manual entry, import)

## Steps

1. Draft the model as a small table (entity, field, type, required) and get a yes.
2. Check existing entities first (Entities page) to avoid duplicates.
3. Create the entity and fields; keep names plain and singular.
4. Add one sample record; read it back.
5. Offer a form to collect records ([`forms-expert`](../forms-expert/SKILL.md)) or a workflow that saves them ([`workflow-studio-expert`](../workflow-studio-expert/SKILL.md)).

## Done looks like

Entity visible in Entities with agreed fields, one sample record saved, user knows how new records will arrive.

## Pitfalls

- Do not model more than asked; start with one entity and extend.
- Changing field types on existing data can lose data: confirm first.
- Do not claim database features not shown in the app (TODO verify advanced features).
- An entity registration holds no field list; the API exposes the table or view columns. To read them, use a sample record (see [`entity-definition-shape.md`](../../Knowledge/EntityManagerAgent/entity-definition-shape.md)).

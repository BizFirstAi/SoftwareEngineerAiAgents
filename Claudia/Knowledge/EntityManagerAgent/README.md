# EntityManagerAgent knowledge

Everything the agent needs to turn an Entity Manager entity into Form Studio forms with an embedded CRUD + search API.

| File | Read it when |
|---|---|
| [`entity-definition-shape.md`](entity-definition-shape.md) | reading an entity and finding its fields |
| [`api-routes.md`](api-routes.md) | calling Entity Manager, the entity API, Form Studio |
| [`form-definition-shape.md`](form-definition-shape.md) | writing the form JSON |
| [`field-type-mapping.md`](field-type-mapping.md) | choosing a control per column |
| [`widget-exposure.md`](widget-exposure.md) | making and verifying the App Studio widget |
| [`naming-and-standards.md`](naming-and-standards.md) | naming forms, IDs, safety |
| [`example/`](example/) | worked example "Aswathy Customers": entity in, two forms out |

Source of truth for each finding is named in the file. The three original unknowns (where columns come from, Form Studio save bodies, how App Studio lists forms) were resolved from source on 2026-12-21; the remaining unverified points are listed in widget-exposure.md. Anything newly marked UNKNOWN must be discovered at run time (host swagger or the running UI); never guess it.

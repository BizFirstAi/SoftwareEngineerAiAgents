# Build forms with embedded CRUD + search API from an Entity Manager entity

Agent: [`EntityManagerAgent`](../../Agents/Builders/EntityManagerAgent/AGENT.md). Goal: a saved Search+Results form and Edit form bound to the
entity's API, usable as a widget in App Studio. Done when the final checklist is all yes.

## Execution steps

1. **Confirm target.** Ask which BizFirst host and tenant. Confirm the user is signed in (or the Form Studio MCP is connected). Never request a password.
   For a local host the sign-in page `<host>/loginAuto` exists for local testing only; do not use it elsewhere.
2. **List entities.** `POST /api/v1/entity-registry/entities/list` (api-routes.md). Show a numbered table: `entityName`, `displayName`, allow flags.
   If 401/403: stop, tell the user a tenant administrator session is needed.
3. **Ask which entity** (one question, recommend one). Read it with the get route.
4. **Get the columns** using the discovery order in [`entity-definition-shape.md`](../../Knowledge/EntityManagerAgent/entity-definition-shape.md). State the source.
5. **Confirm the plan with the user:** columns shown/editable, required, searchable, control types ([`field-type-mapping.md`](../../Knowledge/EntityManagerAgent/field-type-mapping.md)),
   which of Add/Edit/Delete to include (only enabled `allow*` gates). Resolve every `needsAsk` item (foreign-key IDs become lookups).
6. **Dry run.** Save an `entity.json` (see the example) and run
   `node scripts/entity-to-form.mjs --entity entity.json` (add `--sample list.json` to infer columns). It prints the two form schemas and writes nothing. Show the user a summary.
7. **Check duplicates.** List forms (`/api/v1/atlas/forms/list`); look for the codes in [`naming-and-standards.md`](../../Knowledge/EntityManagerAgent/naming-and-standards.md). If found, ask update / new version / stop.
8. **Create the Edit form** (Form Studio MCP or REST), record its numeric `formID`.
9. **Create the Search form** with `--edit-form-id <that ID>`; its apiActions, createForm, saveEndpointTemplate and delete link embed the entity endpoints.
10. **Verify in Form Studio:** open both forms, check they load with no schema error.
11. **Place as a widget** in a scratch app page: App Studio, add the Form widget, "Which form?" choose the Search form, mode `view` ([`widget-exposure.md`](../../Knowledge/EntityManagerAgent/widget-exposure.md)). Say plainly whether the form also shows as its own Add-panel entry.
12. **Run the app in the player:** search, add, edit and save, reload and confirm persistence, delete only a record you just added (ask first). Read console errors.
13. **Report:** entity, form names and IDs, widget location, what passed, anything not verified, and unknowns discovered.

## Final checklist

- [ ] Host, tenant and entity confirmed; no secret printed or stored
- [ ] Columns source stated; needsAsk items resolved
- [ ] Dry run shown and approved before any save
- [ ] No existing form overwritten or deleted without a yes
- [ ] Edit form saved first, Search form references its ID
- [ ] Save persists (reload test), delete confirmed, console clean
- [ ] Form usable as widget; Add-panel behaviour reported honestly

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Registry 401/403 | not a tenant administrator session; sign in with the right account |
| Entity API 404 or "not allowed" | entity `statusID` not Allowed, or wrong `entityName` slug |
| Grid empty but API returns rows | missing `fields.` prefix in `dataBinding.fieldPath` or `dataRootPath` |
| Save closes but value not stored | `saveEndpointTemplate`/`saveMethod` missing on the Edit link |
| Save fails for a checkbox/number | control type does not match the column type |
| Delete/Add button absent | the matching `allow*` gate is off, or user lacks the admin role |
| Writes rejected | create/update/delete need a tenant administrator |

# Build forms with embedded CRUD + search API from an Entity Manager entity

Agent: [`EntityManagerAgent`](../../Agents/Builders/EntityManagerAgent/AGENT.md). Goal: a saved Search+Results form and Edit form bound to the
entity's API, usable as a widget in App Studio. Done when the final checklist is all yes.

## Execution steps

1. **Confirm target.** Ask which BizFirst host and tenant. Confirm the user is signed in (or the Form Studio MCP is connected). Never request a password.
   For a local host the sign-in page `<host>/loginAuto` exists for local testing only; do not use it elsewhere.
2. **List entities.** `POST /api/v1/entity-registry/entities/list` (api-routes.md). Show a numbered table: `entityName`, `displayName`, allow flags.
   If 401/403: stop, tell the user a tenant administrator session is needed.
3. **Ask which entity** (one question, recommend one). Read it with the get route.
4. **Get the columns.** There is no column-list endpoint (confirmed in source). Call `POST /api/v1/entities/{entityName}/list` with page size 1 and read the keys of `fields`; if the table is empty or types are unclear, ask for the table DDL. Rules in [`entity-definition-shape.md`](../../Knowledge/EntityManagerAgent/entity-definition-shape.md). State the source. Check the entity has a single integer key (needed for Edit/Delete).
5. **Confirm the plan with the user:** columns shown/editable, required, searchable, control types ([`field-type-mapping.md`](../../Knowledge/EntityManagerAgent/field-type-mapping.md)),
   which of Add/Edit/Delete to include (only enabled `allow*` gates). Resolve every `needsAsk` item (foreign-key IDs become lookups).
6. **Dry run.** Save an `entity.json` (see the example) and run
   `node scripts/entity-to-form.mjs --entity entity.json` (add `--sample list.json` to infer columns). It prints the two form schemas and writes nothing. Show the user a summary.
7. **Check duplicates.** Call `POST /api/v1/atlas/forms/by-code` for each of the two codes in [`naming-and-standards.md`](../../Knowledge/EntityManagerAgent/naming-and-standards.md). If found, ask update / new version / stop.
8. **Create the Edit form** (Form Studio MCP, or REST `POST /api/v1/atlas/forms` with the body the script prints under `requests.createEdit`; bodies in [`api-routes.md`](../../Knowledge/EntityManagerAgent/api-routes.md)). Read its numeric `formID` from the response `id.id` (or find it with `by-code`).
9. **Create the Search form**: re-run the script with `--edit-form-id <that ID>` and send `requests.createSearch` (`DoesSupportWidget: true`; the Edit form was saved with `false`); its apiActions, createForm, saveEndpointTemplate and delete link embed the entity endpoints.
10. **Verify in Form Studio:** open both forms, check they load with no schema error.
11. **Place as a widget** in a scratch app page: App Studio Add panel > From your workspace > Forms > the Search form (it is listed by its name), click to add, then set the element mode to `view` (the panel adds it as `list`, a plain table). Or add the Form element and answer "Which form?". See [`widget-exposure.md`](../../Knowledge/EntityManagerAgent/widget-exposure.md). Report whether the row appeared and which mode you set.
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
| Form not in Add panel Forms group | form disabled, `DoesSupportWidget` false, `NodeUsage` set, or `IsSystem` true; reopen the panel (session cache) |
| Widget shows a plain table, not the search UI | element mode is `list`; set it to `view` |
| Delete fails with 400/404 | key is not a plain integer, or the table has no `Deleted` column (soft delete) |
| Duplicate check misses a form | the list route cannot filter by code; use `by-code` |

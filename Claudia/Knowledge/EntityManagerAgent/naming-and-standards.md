# Naming and standards

- Form titles: `<DisplayName> - Search` is the user-facing list form title; `<DisplayName> - Edit` for the edit form. Form codes: `<entity_slug>_search_results_v1`, `<entity_slug>_edit_v1` (snake case of `entityName`).
- Idempotent: before creating, list forms and look for the code. If it exists, show it and ask: update it, create a new version (`_v2`), or stop. Never overwrite or delete silently.
- Identifiers use uppercase `ID` everywhere (`AswathyCustomerID`, `formID`, `entityID`).
- Use real example names ("Aswathy Customers"), never "test" in data or form names.
- No secrets in forms, files or chat: no tokens, passwords, connection strings. Auth is `auth: "passport"` (the user's own session).
- Permissions: set the Add/Edit/Delete buttons only when `allowInsert/allowUpdate/allowDelete` are true; Query-source entities are read-only. Keep `requiredRoles` (Admin, TenantSuperAdmin, PlatformSuperAdmin) on write actions: the API gates writes to tenant administrators.
- Money or payment entities: test mode only; do not build payment-taking forms.
- Do not edit platform application code or SQL from this agent; it only creates form definitions through Form Studio.

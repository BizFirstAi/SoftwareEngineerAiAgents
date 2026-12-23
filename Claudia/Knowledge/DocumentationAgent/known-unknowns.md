# Known unknowns (status: beta)

Not verified on a live host. List the relevant ones in every report.

1. Which URL path the live admin app answers on (`documentation-administration` from the registry, or `docs-administration`, the app's own route prefix).
2. Whether the live app accepts every role the registry lists (TenantAdmin, Admin, TenantSuperAdmin, PlatformAdmin, PlatformSuperAdmin); trust the access-denied page.
3. Exact REST role per verb inside the use cases (space role vs tenant role).
4. Exact button labels for the status actions in the UI (the codes are known, see roles-and-statuses.md).
5. Whether the MCP write tools (propose edit, report issue, submission status, tool catalogue) are served on this host. They are not served in the source read on 2026-12-21; check the live tool list and trust it over this file.
   Correction 2026-12-22: still not served, and `/mcp/docs` is not reachable from Claude in Chrome today; see [`mcp-tools.md`](mcp-tools.md).
6. Behaviour of Import/Export and Media upload from the browser.
7. The public site address pattern for a platform name and for a tenant-owned domain.

TODO verify items stay allowed only while `status: beta`.

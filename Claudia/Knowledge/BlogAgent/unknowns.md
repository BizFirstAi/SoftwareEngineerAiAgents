# Unknowns (beta)

Not verified on a live host. Discover at run time; never guess. Remove a line only after a human has run the step.

| # | Unknown | Effect |
|---|---|---|
| 1 | Field list of the blog extension (`PUT /discussions/{id}/extensions/blogs`) | slug, meta description and tags are accepted at create; for later edits use the editor fields |
| 2 | Request body for creating series and tags beyond name, `tagKey`, `label` | use the admin pages |
| 3 | Image upload route for posts (no media route seen in the discussions controllers) | hand images to digital-assets-media-expert and paste the link; confirm it works |
| 4 | REST role required per verb (only "signed in" is checked at the controller) | report a 403 as is |
| 5 | How to restore a soft-deleted post | tell the user deletion may need an administrator |
| 6 | Whether the Settings pages (Audit, MCP tools) have write actions beyond the REST above | read-only use |
| 7 | Exact public routes and feed paths of the Blog Player | check the address by opening it |
| 8 | Tenant switch name that turns the Blog MCP module on | if MCP calls are refused, ask the tenant admin |
| 8a | Correction 2026-12-22 to row 8: now known. Per-tenant server switch `blog-player` (no row = on), under the platform switches `Discussions:Mcp:Enabled` and `Discussions:Mcp:Blog:Enabled`; see [`mcp-tools.md`](../DiscussionsAgent/mcp-tools.md#switches-all-off-by-default) | still ask the tenant admin or platform operator; the agent changes neither |
| 9 | Whether the platform-name address is created when Web address is published | procedure 04 verifies by opening it |
| 10 | Not verified on a live host at all | status stays beta until the owner signs off |

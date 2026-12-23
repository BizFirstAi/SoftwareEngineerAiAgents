# MCP servers catalogue (verified 2026-12-22)

One page for every MCP server the platform has: route, tools, access tier, what switches it on, whether the Build using AI
browser bridge can reach it, and which Claudia kit owns it. Read from the backend modules `Ai/Mcp/*`, the platform host
(`Middleware/Mcp/Authorization/McpToolAccessCatalog.cs`, `Middleware/Mcp/TenantSwitch/*`, `Middleware/Mcp/NewsletterFamily/*`),
the Discussions host routes (`DiscussionsMcpRoutes.cs`) and the front end (`mcp/mcpRegistry.ts`, `mcp/catalogues/*`,
`studio/agentMcpBridge.ts`). Every fact here is verified 2026-12-22. Call `tools/list` on the live server and trust it over this page.

Connection and header details: [`MCP_SERVER_CONFIG.md`](../../MCP_SERVER_CONFIG.md). API key scopes: [`API_KEY_SCOPES.md`](../../API_KEY_SCOPES.md).

## Summary

| Server key | Route | Tools | Tier (scope) | On by default? | Bridge | Owner kit |
|---|---|---|---|---|---|---|
| `atlas-forms` | `/mcp` | 15 | read/write (`mcp:atlas-forms:read`, `:write`) | yes | yes, all 15 | forms-expert / FormAgent |
| `credentials` | `/mcp` | 8 | read/write (`mcp:credentials:*`); `create_credential` human-only | yes | **no** (every name contains "credential") | connections-expert / CredentialAgent |
| `workflow` | `/mcp` | 13 | read/write (`mcp:workflow:*`) | yes | 10 of 13 | workflow-studio-expert / WorkflowAgent |
| `app-studio` | `/mcp` | 21 | read/write (`mcp:app-studio:*`) | yes | 18 of 21 | app-studio-expert / AppAgent |
| `servers` | `/mcp` | 7 | read/write (`mcp:servers:*`) | yes | 5 of 7 | connections-expert / ServerAgent |
| `octopus-agent` | `/mcp` | 1 | write (`mcp:octopus-agent:write`) | yes | yes | agent-studio-expert (facts: [`OctopusAgent/mcp-tools.md`](../OctopusAgent/mcp-tools.md)) |
| `forum-player` | `/mcp/forum` | 9 + 2 | public / read / agent-write (`mcp:forum-player:*`) | **no** | no | forum-expert / ForumAgent |
| `blog-player` | `/mcp/blog` | 9 + 2 | public / read / agent-write (`mcp:blog-player:*`) | **no** | no | blog-expert / BlogAgent (comment moderation: discussions-expert) |
| `techdocs` | `/mcp/docs` | 6 + 2 | public; focused search is read (`mcp:techdocs:read`) | **no** | no | documentation-expert / DocumentationAgent |
| `knowledge` | `/mcp/knowledge` | 2 | agent read (`mcp:knowledge:read`) | **no** | no | KnowledgeSearchAgent (agent only; rag-knowledge-expert links) |
| `audience` | `/mcp/audience` | 7 | read / agent-write; `mcp:audience:manage` | **no** | no | newsletter-expert / NewsletterAgent |
| `email-delivery` | `/mcp/email-delivery` | 6 | read / agent-write; `mcp:email-delivery:publish` | **no** | no | newsletter-expert / NewsletterAgent |
| `newsletters` | `/mcp/newsletters` | 9 | read / agent-write; `mcp:newsletters:manage`, `:publish` | **no** | no | newsletter-expert / NewsletterAgent |
| (none) Rouge | not hosted on the platform | 10 | not classified (would fail closed as human-only) | not served | no | RougeNotesAgent (agent only) |

"+ 2" = the two focused Knowledge tools each player route also lists (see [Knowledge search](../KnowledgeSearch/mcp-tools.md)).

## Tools per server

| Server | Tool names (from the `[McpServerTool]` attributes) |
|---|---|
| `atlas-forms` | `find_forms`, `get_form_schema`, `create_form`, `add_form_control`, `update_form_control`, `remove_form_control`, `reorder_form_controls`, `set_form_enabled`, `list_form_categories`, `list_form_types`, `list_form_groups`, `list_form_group_memberships`, `create_form_group`, `add_form_to_group`, `remove_form_from_group` |
| `credentials` | `find_credentials`, `get_credential`, `credential_name_exists`, `create_credential` (human-only), `activate_credential`, `deactivate_credential`, `delete_credential`, `test_credential` |
| `workflow` | `list_node_types`, `get_node_type_schema`, `list_workflows`, `get_workflow`, `create_workflow_project`, `save_workflow`, `add_workflow_node`, `update_workflow_node`, `delete_workflow_node`, `add_connection`, `delete_connection`, `update_node_configuration`, `attach_node_credential` |
| `app-studio` | `list_apps`, `get_app`, `create_app`, `create_project_with_app`, `create_app_from_template`, `update_app`, `delete_app`, `list_pages`, `create_page`, `update_page`, `delete_page`, `list_widgets_in_app`, `create_widget`, `update_widget_placement`, `delete_widget_placement`, `list_widget_types`, `create_section`, `get_public_access`, `list_custom_domains`, `set_app_theme`, `set_page_theme` |
| `servers` | `find_servers`, `get_server`, `create_server`, `update_server`, `bind_server_credential`, `set_server_enabled`, `delete_server` |
| `octopus-agent` | `invoke_octopus_agent` |
| `forum-player` | public: `forum_get_site`, `forum_list_boards`, `forum_list_topics`, `forum_read_topic`, `forum_list_replies`, `forum_search`; read: `forum_get_submission_status`, `search_forums`, `fetch_forum`; agent-write: `forum_submit_reply`, `forum_report_message` |
| `blog-player` | public: `blog_get_site`, `blog_list_series`, `blog_list_posts`, `blog_read_post`, `blog_list_comments`, `blog_search`; read: `blog_get_submission_status`, `search_blogs`, `fetch_blog`; agent-write: `blog_submit_comment`, `blog_report_comment` |
| `techdocs` | public: `docs_get_space`, `docs_list_versions`, `docs_list_tree`, `docs_search`, `docs_read_page`, `docs_get_changelog`; read: `search_docs`, `fetch_doc` |
| `knowledge` | `search_knowledge`, `fetch_knowledge_item` |
| `audience` | read: `audience_list_lists`, `audience_read_list`, `audience_count_audience`; agent-write: `audience_create_list`, `audience_add_subscriber`; manage: `audience_import_subscribers`, `audience_manage_suppression` |
| `email-delivery` | read: `email_delivery_list_sends`, `email_delivery_read_send`, `email_delivery_read_delivery_log`; agent-write: `email_delivery_create_draft_send`; publish: `email_delivery_schedule_send`, `email_delivery_submit_for_approval` |
| `newsletters` | read: `newsletters_list_publications`, `newsletters_list_issues`, `newsletters_read_issue`, `search_newsletters`, `fetch_newsletter`; agent-write: `newsletters_create_issue_draft`, `newsletters_update_issue_draft`; manage: `newsletters_manage_publication`; publish: `newsletters_submit_issue_for_send` |
| Rouge | `create_rouge_note`, `store_rouge_note`, `get_rouge_note`, `list_rouge_notes`, `search_rouge_by_category`, `search_rouge_by_type`, `search_rouge_by_status`, `update_rouge_note`, `update_rouge_note_content`, `delete_rouge_note` ([details](../Rouge/mcp-tools.md)) |

## Access tiers and which auth counts

Every tool call passes one guard. A tool missing from the access catalogue is treated as human-only (fail closed).

| Tier | Signed-in person (`Authorization: Bearer {JWT}`) | `X-Api-Key: {YOUR_API_KEY}` | Platform agent (`X-Mcp-Agent-Id` + `X-Mcp-Agent-Secret`) |
|---|---|---|---|
| read / write | yes (RegularUser, User or Admin role) | yes, if the key carries the exact scope | yes, if granted (tool name, scope, `prefix*` or `*`) |
| human-only | only TenantAdmin or Admin role | never | never |
| public | yes, and anonymous callers too | yes | yes |
| agent-write | never | never | only with the exact tool name or module write scope (no wildcard) |

Two refinements in the tool code itself: the Knowledge tools, the focused `search_*`/`fetch_*` tools, every Newsletters tool,
every Email Delivery tool and the Audience write tools refuse a caller that is not an agent, even when the guard let it pass.
Whether the Audience read tools also need an agent: TODO verify.

## Switches (what turns a server on)

1. **File switches** (read at start-up, restart needed):
   - `/mcp` modules (`atlas-forms` to `octopus-agent`): always registered.
   - Forum, Blog, Knowledge: `Discussions:Mcp:Enabled` plus `Discussions:Mcp:Forum|Blog|Knowledge:Enabled` (all false by default; needs `Discussions:Enabled` too). TechDocs: `Discussions:Mcp:Enabled` and `TechDocs:Mcp:Enabled`.
   - Audience, Email Delivery, Newsletters: `Mcp:NewsletterFamily:Audience|EmailDelivery|Newsletters:Enabled` (false by default). Newsletters also needs the Discussions MCP services on.
   - `Platform:Settings:McpRuntimeGate` (off by default): when on at start-up, Forum, Blog, Knowledge and TechDocs are registered whatever the file says, and the platform settings decide per tenant at run time.
2. **Platform kill list**: `Mcp:TenantSwitch:PlatformDisabledServers` takes a server away from every tenant. It wins over the tenant switch.
3. **Per-tenant switch**: a tenant administrator turns a server on or off with `GET`/`PUT api/v1/platform/tenant/mcp-servers/{serverKey}`. No stored row means on. A switched-off server's tools are hidden from new sessions and every call is refused.

## The Build using AI browser bridge

The Build using AI page of App Studio and Workflow (Flow) Studio (Entity Manager uses the same page component) registers `window.bizfirstAgent.mcp`. It sends the signed-in
person's Bearer token to `/mcp` only, and refuses any tool whose name matches `/^(delete|destroy|purge)_|credential/i`.
So from Claude in Chrome: the six `/mcp` servers minus deletes and credential tools are reachable; nothing on
`/mcp/forum`, `/mcp/blog`, `/mcp/docs`, `/mcp/knowledge` or the newsletter family routes is. Blocked on `/mcp`:
all 8 credentials tools, `delete_workflow_node`, `delete_connection`, `attach_node_credential`, `delete_app`, `delete_page`,
`delete_widget_placement`, `delete_server`, `bind_server_credential`. How to use it: [`use-page-mcp-bridge.md`](../../Procedure/General/use-page-mcp-bridge.md).

## Where a person sees and switches servers (front end)

- Each product's **Settings, MCP tools** page (`/settings/mcp-tools`) lists that product's servers, endpoint and tools, read-only. Products: Form Studio, App Studio, Flow Studio, Agent Studio (Octopus Agent and Credentials), Server Registry, Audience Manager, Email Delivery, Newsletters, Discussions (Blog and Forum).
- **Tenant Administration, MCP Tools** folder lists the same servers (plus Knowledge, Blog, Forum, TechDocs) and holds the per-tenant on/off switch (tenant administrator only).
- There is no front-end catalogue for Rouge; it has no switch.

## The Gateway project (`BizFirst.Ai.Mcp.Gateway`)

A standalone development host from the first pilot. It serves Atlas Forms and Rouge tools on its own `/mcp` with no
caller authentication and a fixed tenant (tenant 1). It was retired as the primary path on 2026-08-19, when the tool
modules moved onto the platform host's `/mcp`. It is not in any solution or deployment pipeline: treat it as not deployed
and never point an agent at it. It is still the only place the Rouge tools are hosted.

## Surprises worth knowing

- Rouge tools are built but not hosted by the platform and not in the access catalogue: no agent can reach them today.
- The access catalogue's comment says Workflow has 12 tools; the code has 13 (`attach_node_credential` included). All 13 are classified.
- The Knowledge tools pass the guard for a person or API key, then refuse them in the tool: only agents get results.
- `invoke_octopus_agent` forwards the caller's own `Authorization` header to the Octopus service; an `X-Api-Key` or agent-header caller has none, so expect `unauthenticated`.

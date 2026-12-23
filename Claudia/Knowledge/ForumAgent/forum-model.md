# Forum model (read from source 2026-12-21, not run)

Back end is the Discussions module, REST prefix `/api/v1/discussions` (reference for engineers with their own key; the agent does not call it from the browser). Full route list: [`discussions-api.md`](../DiscussionsAgent/discussions-api.md).

## Mapping

| Forum word | Platform thing | Evidence |
|---|---|---|
| Forum | container with kind Forum (`GET /containers?kind=Forum`, `POST /admin/containers`) | verified in controllers |
| Board | a **category** of the container (`GET/POST /containers/{id}/categories`, `PATCH/DELETE .../{categoryID}`) | read from the admin app source |
| Topic | a discussion in the container, filed under a board (categoryID) | read from the admin app source |
| Reply | a message (`POST /discussions/{id}/messages`) | verified |
| Pin / lock | `PUT /discussions/{id}/flags` (isPinned, isLocked, reasonText); a board has a pinned-topic cap | verified |
| Moderation | held-messages, reports, `POST /messages/{id}/review`, member ban and trust level | verified route names |

## Admin app pages
Welcome, Overview, Boards, Topics, TopicModeration, HeldMessages, ReportsQueue, Members, MemberDetail, Bans, Policy, Settings, SettingsAccess, Web address (Settings > Web address), Audit, McpTools. Segment `forum-administration`; public site `forum-player`.

## Writes
Updates need `If-Match` (428 without, 412 stale); creates need an `Idempotency-Key`. The admin app handles both.

## MCP (`/mcp/forum`)
Public reads: forum_get_site, forum_list_boards, forum_list_topics, forum_read_topic, forum_list_replies, forum_search.
Agent: forum_get_submission_status; write: forum_submit_reply (held), forum_report_message.
Correction 2026-12-22: the route also lists two agent-read tools, `search_forums` and `fetch_forum`, so it has 11 tools, not 9. Claude in Chrome cannot reach `/mcp/forum` today (the page bridge only calls `/mcp`). Exact list: [`mcp-tools.md`](../DiscussionsAgent/mcp-tools.md).
No tool creates a topic, moderates, bans or publishes. Agent replies need two switches, tenant setting `Discussions.AgentWritesEnabled` and the container agent posting mode (default Off). Neither can be changed with the agent's tools or the forum admin pages: a tenant admin or platform operator sets them. The agent never sets them. Details: [`discussions-api.md`](../DiscussionsAgent/discussions-api.md).

## Not available to the agent yet

- Create a forum: Forum Administration only lists forums (Welcome); it has no create-forum screen. The Welcome Create menu offers only New board. Ask a platform operator or an engineer with an API key.
- Create a topic: no admin screen; the public Forum Player has New topic (only a signed-in member who may post). The admin app can pin, lock, hold and moderate.
- Policy page: read only ("changed in the forum policy project, not here"). Forum Settings edits name, slug, description, public reading, feed content; guest posting is shown as text only.

## Not known
1. Topic type code is `ForumTopic` (statuses Open and Closed; a new topic starts Open). The type list is `GET /types`. The type is flagged future use (hidden until the forum release): check it appears in the live topic picker.
2. Close and reopen a topic are for the Moderator role. Other roles per action inside the use cases: UNKNOWN.
3. Public routes and paging field names: UNKNOWN (contract folder in Documentation).
4. Board create body fields beyond categoryCode, name, slug, displayOrder, isActive: UNKNOWN.
5. How a tenant admin issues an agent credential with an exact forum write grant: UNKNOWN.
   Correction 2026-12-22: the grant itself is platform configuration (`Mcp:AgentAuth:TenantGrants:{tenantID}:{agentID}` with `mcp:forum-player:write` or the exact tool name), set by a platform operator; no tenant admin screen for it was found.
6. Whether topic delete can be undone: UNKNOWN.

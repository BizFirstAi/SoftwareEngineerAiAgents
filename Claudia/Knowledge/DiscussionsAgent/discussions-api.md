# Discussions REST API (single owner file)

Owner: `DiscussionsAgent`. `BlogAgent` and `ForumAgent` link here and never copy it. Status: beta, verified from source on 2026-12-21, not verified on a live host. `TODO verify` marks facts read from names only.

## What it is

One module serves three products. Prefix `/api/v1/discussions`. The admin apps call it with a bearer token held by the app, on the API's own address. The routes below are a reference table for engineers who call it with their own API key. They are not an agent step: the agent never reads a token out of the browser and works through the admin app screens instead.

| Product | Container kind | Item | Reply |
|---|---|---|---|
| Blog | Blog | discussion of type `BlogPost` | message (comment) |
| Forum | Forum | discussion (topic) of type `ForumTopic` (Open or Closed; flagged future-use in the type list, so it may be hidden from pickers: check the live app) | message |
| Discussions | none: attached to a record by `entityID` + `entityInstanceID` | discussion | message |

A discussion needs EITHER (`entityID` and `entityInstanceID`) OR `containerID`; anything else is rejected with 400 (not 422). `slug`, `metaDescription` and `tags` may be sent at create; PATCH rejects them.

## Write rules (every write)

- `If-Match` header with the row version on PATCH, PUT, DELETE and transitions: missing gives 428, stale gives 412 (re-read, then retry).
- `Idempotency-Key` header on creates and on PATCH, PUT and DELETE: reuse the same key only to retry the same request. The 8-64 character length is the MCP rule; the REST length is not verified.
- Deletes are soft. Errors are problem+json.

## Routes (reference for engineers with their own API key; verified from controllers; not an agent step)

| Intent | Route |
|---|---|
| List containers | `GET /containers?kind=Blog\|Forum&q&cursor&pageSize` |
| Create / change container | `POST /admin/containers`; `PATCH /containers/{id}` or `PATCH /admin/containers/{id}` (If-Match) |
| List / create discussion | `GET /discussions` (filters: containerID, entityID, entityInstanceID, typeCode, statusCode, q, mineOnly, unresolvedOnly, cursor, pageSize); `POST /discussions` |
| Get / change / delete | `GET`, `PATCH`, `DELETE /discussions/{id}` |
| Status workflow | `GET`, `POST /discussions/{id}/transitions` (actionCode); `POST .../resolve`, `.../reopen`; `PUT .../flags` (isPinned, isLocked, reasonText) |
| Messages | `GET`, `POST /discussions/{id}/messages` (body); `PATCH /messages/{id}`; `POST /messages/{id}/redact` |
| Held queue | `GET /containers/{id}/held-messages`; `POST /messages/{id}/review` (decisionCode `Approve` or `Reject`, reasonText) |
| Hide / restore / redact | `POST /messages/{id}/moderation` (actionCode, reasonText) |
| Reports | `POST /messages/{id}/reports`; `GET /moderation/reports`; `POST /moderation/reports/{id}/actions` |
| Members | `GET`, `POST /containers/{id}/members`; `PUT .../{userID}/role`, `/trust-level`, `/ban` |
| Types and categories | `GET /types`, `/types/{code}`, `/categories`; admin type and status routes exist, shapes TODO verify |

## Container settings (fields)

`containerKindCode`, `name`, `slug`, `description`, `publicReadEnabled`, `guestPostingModeCode`, `authorsMayPublish`, `feedContentModeCode`, `ragCollectionID`, `ragIndexingEnabled`, `isActive`. There is no agent posting field in the create or settings request: see the agent gates below. The site-publication routes are called by the Site service. In the apps, going live is Settings > Web address (pick a name, choose address forms, publish; workspace admins only). Calling the route directly only flips public read and creates no address: do not call it directly.

## Statuses, types, roles

- Statuses per type: `BlogPost` Draft, Scheduled, Published, Closed; `ForumTopic` Open, Closed. Always read `GET .../transitions` rather than assume.
- Container roles seen in the blog app: Author, Editor, Admin. Forum topic Close and Reopen are restricted to the `Moderator` role. Controllers only check "signed in"; the role gate is inside the use case, so a 403 means "ask a person with a higher container role".
- Authors may publish only when `authorsMayPublish` is true and they own the item.

## Agent writes and held-for-moderation

- An agent can submit a comment or reply only through MCP (`blog_submit_comment`, `forum_submit_reply`) and report one (`blog_report_comment`, `forum_report_message`). There is no MCP tool to create, publish, moderate, ban or delete.
- Two gates must BOTH be open: tenant setting `Discussions.AgentWritesEnabled` (off by default) and the container agent posting mode set to `PreModerated` (default `Off`). No value publishes without review. Neither gate can be changed with the agent's tools: no admin app screen and no REST field sets them today. A tenant admin or platform operator sets them. The agent never performs this step. What the agent sees when off: `blog_submit_comment` / `forum_submit_reply` is refused. Then the agent says a tenant admin or platform operator must switch it on, and stops.
- Every agent comment is HELD: it is invisible to the public until a person approves it from the held queue. Say "submitted for review", never "posted".
- The agent needs an agent credential with the agent write grant for the Blog or Forum player module (exact scope string not verified); API keys, wildcard grants and human sessions do not qualify.
  Correction 2026-12-22: the scope strings are verified: `mcp:blog-player:write` / `mcp:forum-player:write`, or the exact tool name. The agent sends `X-Mcp-Agent-Id` and `X-Mcp-Agent-Secret`. When a gate is off the tool answers `agent-posting-disabled`. Full tool list: [`mcp-tools.md`](mcp-tools.md).
- MCP also serves anonymous reads of published content (list, read, search); there is no dedicated Discussions MCP module for record-attached threads.
  Correction 2026-12-22: these MCP tools live on `/mcp/blog` and `/mcp/forum`, which Claude in Chrome cannot reach today (the page bridge only calls `/mcp`). Each route also has two agent-read Knowledge tools (`search_blogs`, `fetch_blog`; `search_forums`, `fetch_forum`). See [`mcp-tools.md`](mcp-tools.md).

## Not known yet

Public (signed-out) route paths; exact keyset page field names; which container role may moderate; that the discussions admin app has no create-discussion screen and no container settings page (it is a maintenance console: board, entities, types, categories, usages, retention, audit, web address, MCP tools); where a tenant admin switches the two agent gates (no screen exists today). Discover at run time; never guess.

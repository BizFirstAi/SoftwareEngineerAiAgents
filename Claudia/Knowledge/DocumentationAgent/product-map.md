# Product map

"Documentation" names two products. This kit covers only the first.

| Product | What it is | Owner |
|---|---|---|
| Technical Documentation | spaces, versions, pages, review, publish to a public docs site | this kit |
| Document Manager | file store with types, categories, shares, verification | not this kit |

## Apps

| App | Registry segment | Notes |
|---|---|---|
| Documentation Administration | `documentation-administration` | write side; the registry lists required roles TenantAdmin, Admin, TenantSuperAdmin, PlatformAdmin, PlatformSuperAdmin |
| Documentation Player | `docs-public` | public read site: versions, search, page feedback |

## URL segment (registry vs app)

The app registry launches the app at `<host>/documentation-administration`. Inside the app its own routes use the prefix `/docs-administration`. Open it from the platform app launcher or the registry address first; if that path does not load, try the other, and trust whichever the live app answers on. Record the one that worked in the report.

## Admin areas seen in the app README

Spaces, Overview, Web address, Audience, Pages tree, New page, Page editor (edit lease, autosave, save revision, status actions), Revisions, Compare, Review queue, Freshness, Search, Change requests, Agent proposals, Versions and branches, Publish to Public, Public exposure and kill switch, Media, Quality, Audit, Settings, Access and roles, Redirects, Snippets, Variables, Feedback, Link check, Analytics, Import/Export, MCP tools (read-only catalogue).

## Execution reality

- MCP `docs_*` tools: public reads of published content and knowledge reads only. Correction 2026-12-22: the six `docs_*` tools are public reads; the knowledge reads are `search_docs` and `fetch_doc` (agent read, platform agent only). `/mcp/docs` is not reachable from Claude in Chrome today. See [`mcp-tools.md`](mcp-tools.md). The tools for proposing edits, reporting issues and submission status are "not served yet". No MCP tool writes documentation.
- Write path today: the signed-in browser in the admin app, through its screens only. The agent does not call REST and never reads or copies a sign-in token from the browser. Engineers with their own API key may use `/api/v1/techdocs` (reference only; writes need an `Idempotency-Key` header and metadata edits need `If-Match`).
- Reading public docs by agent is fine over MCP once published.

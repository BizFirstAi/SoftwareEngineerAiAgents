# MCP and agent limits

Blog MCP endpoint: `/mcp/blog`. Trust the live tool list over this file.

Correction 2026-12-22: exact parameters, tiers and switches are in [`../DiscussionsAgent/mcp-tools.md`](../DiscussionsAgent/mcp-tools.md). Claude in Chrome cannot reach `/mcp/blog` today (the page bridge only calls `/mcp`). "Agent" means a platform agent sending `X-Mcp-Agent-Id` and `X-Mcp-Agent-Secret`; a sign-in token or API key caller gets the public tools only, so the agent-read row below needs that agent too.

## Tools that exist

| Tier | Tools |
|---|---|
| Public read (anonymous, rate limited) | `blog_get_site`, `blog_list_series`, `blog_list_posts`, `blog_read_post`, `blog_list_comments`, `blog_search` |
| Agent read | `blog_get_submission_status`, `search_blogs`, `fetch_blog` |
| Agent write (agent credential with the exact blog write grant; not an API key, not a human session) | `blog_submit_comment` (held for a moderator, idempotency key 8 to 64 characters), `blog_report_comment` (note up to 500 characters) |

Limits: search text 3 to 100 characters, slug up to 150, default page size 10.

## What does not exist

No MCP tool creates, edits, schedules, publishes or deletes a post, moderates comments, or changes settings. For these use the admin app in the signed-in browser. A design for admin MCP tools exists but is not built (UNKNOWN whether served). Correction 2026-12-22: no admin blog tool is in the platform tool access catalogue read on this date, so treat them as not served. Do not call or invent such a tool; if the tool list shows one, read its description and confirm with the user first.

## Agent comments

An agent comment needs two settings that this agent cannot change through its tools: the tenant switch `Discussions.AgentWritesEnabled` and the blog's agent posting mode (default `Off`). A tenant admin or platform operator sets them. If a comment submit is refused or nothing reaches the queue, tell the user these are likely off and stop; do not try to change them. Comments are always held for review, so tell the user they will wait in the queue. Shared details: [`discussions-api.md`](../DiscussionsAgent/discussions-api.md).

## Reading the public blog

Public read tools return only published content, so they suit "what did we post last month". They cannot show drafts.

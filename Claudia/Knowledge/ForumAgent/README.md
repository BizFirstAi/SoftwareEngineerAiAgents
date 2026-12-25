# Knowledge: ForumAgent

| File | Topic |
|---|---|
| [`forum-model.md`](forum-model.md) | what a forum is on the platform, roles, routes, honest unknowns |
| [`moderation-safeguards.md`](moderation-safeguards.md) | recommended defaults and what each costs |
| [`../DiscussionsAgent/discussions-api.md`](../DiscussionsAgent/discussions-api.md) | shared REST/MCP facts (owned by DiscussionsAgent; do not copy) |
| [`../DiscussionsAgent/mcp-tools.md`](../DiscussionsAgent/mcp-tools.md) | exact `/mcp/forum` tool names, parameters, tiers, switches and the App Studio forum widgets (owned by DiscussionsAgent) |

Source of truth: platform source read 2026-12-21. UNKNOWN items are discovered at run time, never guessed.
Not verified on a live host.

## What the agent can do today, and cannot yet (beta)

| Can do today | Cannot do yet |
|---|---|
| Add boards; review held posts; pin, lock; add moderators; publish | Create the forum (no screen): platform operator or engineer with an API key |
| Post the first topics in the Forum Player as the signed-in user (named yes) | Create topics in the admin app: none; change Policy: read only |

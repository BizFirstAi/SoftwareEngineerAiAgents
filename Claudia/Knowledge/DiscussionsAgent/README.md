# Knowledge: DiscussionsAgent

| File | Use it for |
|---|---|
| [`discussions-api.md`](discussions-api.md) | The shared Discussions REST API, containers, statuses, roles, agent-write setting, held-for-moderation. Blog and Forum link here. |
| [`mcp-tools.md`](mcp-tools.md) | Exact `/mcp/blog` and `/mcp/forum` tools, tiers, who counts as an agent, switches, App Studio blog and forum widgets. Blog and Forum link here. |

Status: beta. Not verified on a live host. Facts read from source on 2026-12-21; `TODO verify` marks unknowns.
Unknowns are discovered at run time, never guessed.

## What the agent can do today, and cannot yet (beta)

| Can do today | Cannot do yet |
|---|---|
| Read the global board, usages, types in Discussions Administration | Create a thread there: it is a maintenance console with no create screen or settings page |
| Held comments: Blog "Comments queue", Forum "Held messages" | Switch on agent comments: tenant admin or platform operator only |
| Blog or Forum Settings: read, change with a named yes | Customer-record threads: no verified panel; an engineer with an API key |

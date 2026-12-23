# BlogAgent knowledge index

Status: beta. Not verified on a live host. Facts come from reading source on 2026-12-21; anything marked UNKNOWN must be discovered at run time, never guessed.

| File | Read it when |
|---|---|
| [`blog-model.md`](blog-model.md) | you need to know what a blog, post, series and tag are |
| [`post-lifecycle.md`](post-lifecycle.md) | you save, edit, schedule, publish or unpublish a post |
| [`roles-and-safeguards.md`](roles-and-safeguards.md) | someone cannot publish, or you must explain who may do what |
| [`mcp-and-agent-limits.md`](mcp-and-agent-limits.md) | you consider an MCP tool or an agent-written comment |
| [`../DiscussionsAgent/mcp-tools.md`](../DiscussionsAgent/mcp-tools.md) | exact `/mcp/blog` tool names, parameters, tiers, switches and the App Studio blog widgets; owned by DiscussionsAgent |
| [`unknowns.md`](unknowns.md) | a step says UNKNOWN or TODO verify |
| [`../DiscussionsAgent/discussions-api.md`](../DiscussionsAgent/discussions-api.md) | you need the shared REST contract (headers, paging, errors); owned by DiscussionsAgent, not copied here |

LLM-only behaviour (tone of generated posts, whether the model waits for a yes) is not covered by the checker; see `evals/blog-expert/cases.json` for routing only.

# Claudia Skills Catalog

A skill is one short Markdown file (`Skills/<name>/SKILL.md`) that gives an AI model expert, task-oriented
steps for one area. Skills link to knowledge docs instead of copying them. Each starts with a small
front-matter block (`name`, `description`).

## Catalog

| Skill | Purpose | Use when | Invoke by saying |
|---|---|---|---|
| [`guided-site-builder`](guided-site-builder/SKILL.md) | 7-step guided website creation from a template | user wants a new website or app | "build me a website" |
| [`whats-next-guide`](whats-next-guide/SKILL.md) | menu of what to add after the site (agent, RAG, form, workflow, data, email) | site exists or user asks "what else?" | "what next" |
| [`app-studio-expert`](app-studio-expert/SKILL.md) | templates, pages, widgets, themes, SEO, publishing | editing or extending a site | "app studio expert" |
| [`agent-studio-expert`](agent-studio-expert/SKILL.md) | create AI agents, tools, teams | assistant/chatbot wanted | "agent studio expert" |
| [`workflow-studio-expert`](workflow-studio-expert/SKILL.md) | automations, notifications, approvals | something must happen automatically | "workflow studio expert" |
| [`forms-expert`](forms-expert/SKILL.md) | Atlas Forms: contact, quote, signup | collecting information | "forms expert" |
| [`entity-manager-expert`](entity-manager-expert/SKILL.md) | data models: entities, fields, relations | storing structured records | "entity manager expert" |
| [`rag-knowledge-expert`](rag-knowledge-expert/SKILL.md) | knowledge collections from documents | agent must answer from user documents | "knowledge expert" |
| [`digital-assets-media-expert`](digital-assets-media-expert/SKILL.md) | upload logos/images, stock images | files and images | "assets expert" |
| [`tenant-admin-expert`](tenant-admin-expert/SKILL.md) | users, roles, branding, domain, email setup, API keys | workspace settings | "tenant admin expert" |

## How a skill is loaded

1. The user names a skill (or picks a number from the list the agent shows).
2. The agent opens that `SKILL.md` (raw GitHub link under the base URL in [`AGENTS.md`](../AGENTS.md), or the local file) and follows it.
3. The skill's linked knowledge docs are opened only when a step needs them.
4. Preflight rules of the matching agent (MCP connected, no standalone fallbacks) still apply.
5. At the end the agent summarises and offers the next skill or the What Next menu.

## Using with Claude, Gemini and other models

The files are plain Markdown with no model-specific syntax, so any capable model can follow them.

1. **Start of a session:** give the model [`AGENTS.md`](../AGENTS.md) as the system prompt (or first message). It is short and lists skills.
2. **Pick a skill:** paste the chosen `SKILL.md` as the next message, or say "load <skill name>" if the model can fetch files or has the folder.
3. **No file access (plain chat model):** paste `AGENTS.md` and the one `SKILL.md` you need; add the one knowledge doc it links only if the model asks.
4. **With tool/MCP access (for example Claude Code, Claude in Chrome, Gemini with MCP):** connect the studio MCP server first ([`MCP_SERVER_CONFIG.md`](../MCP_SERVER_CONFIG.md)); tool names differ per server, so the model must list tools and trust that list over the docs.
5. **Small-context models:** load one skill at a time; keep the conversation recap (names, IDs) in your own words between skills.
6. Keep the rules the same on every model: one question at a time, numbered choices, confirm before irreversible actions.

## Conventions for new skills

- Folder `Skills/<kebab-name>/SKILL.md`, front matter `name` + `description`, under about 150 lines.
- Sections: when to recommend, questions, steps, done looks like, pitfalls. Link to knowledge docs; do not copy.
- Mark unverified facts `TODO verify`. Never invent tools, endpoints or screens. Never name competitors.
- Add the skill to the table above and to the skills list in [`AGENTS.md`](../AGENTS.md).

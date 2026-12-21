---
name: agent-studio-expert
description: Helps create and configure AI agents in Agent Studio (agents, teams, MCP servers, tools, functions, credentials).
kind: skill
version: 1.0.0
status: beta
use_when: ["make a chatbot for my site", "create an AI agent", "build an assistant", "make an AI helper", "set up an agent team", "add an MCP server or API tool", "add a credential for an agent"]
do_not_use_when: ["answer from my documents -> rag-knowledge-expert", "automate a task -> workflow-studio-expert"]
hand_off_to: ["rag-knowledge-expert", "workflow-studio-expert"]
verified_on: 2026-12-21
---

# Agent Studio Expert

Platform app: **Agent Studio** (registry key `octopus-admin`, source `src/octopus/apps/octopus-admin`).
Sidebar pages (verified): AI agents, Agent teams, MCP servers, MCP server groups, MCP tools,
AI functions, Credentials, Agent browser.
No dedicated Claudia agent or knowledge folder exists yet: this skill is guidance only. MCP coverage
for creating agents: TODO verify. Credentials: [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md).
Servers/tools background: [`Knowledge/Servers`](../../Knowledge/Servers/00-overview.md).

## When to recommend

Visitors ask repeated questions, user wants an assistant, support/FAQ, lead qualification, internal helper.

## Questions (one at a time, with examples)

1. What is the agent's job in one sentence? (e.g. "answer questions about our menu and take cake requests")
2. Tone and language? (friendly / formal; default friendly)
3. What may it use? Knowledge (-> [`rag-knowledge-expert`](../rag-knowledge-expert/SKILL.md)), tools (MCP servers), functions. Default: knowledge only.
4. Limits: what must it refuse or hand to a human?
5. Where will it run? Site chat panel ([`widgets/chat-panel.md`](../../Knowledge/AppAgent/widgets/chat-panel.md)) or just inside Agent Studio.

## Steps

1. Confirm name + purpose; check Agent browser for an existing agent with that job (do not duplicate).
2. Create under AI agents; set instructions from answers 1, 2, 4 (short, plain, with refusal rules).
3. Attach knowledge/tools from answer 3; add credentials first if a tool needs them.
4. Test with 3 realistic questions + 1 out-of-scope question; show the replies.
5. Offer to place it on the site (chat-panel widget via [`app-studio-expert`](../app-studio-expert/SKILL.md)).

## Done looks like

Agent saved; 3 test answers judged good by the user; out-of-scope question handled politely; (optional) chat panel visible on the site.

## Pitfalls

- Never put secrets in agent instructions; use Credentials.
- Do not promise abilities the attached tools do not give.
- Teams are for several agents with a leader; do not suggest unless the user needs it.

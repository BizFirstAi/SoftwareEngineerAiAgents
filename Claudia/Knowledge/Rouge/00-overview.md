# Rouge notes: overview (verified 2026-12-22)

Read from the backend modules `Ai/Rouge/*` (domain, service, API) and `Ai/Mcp/BizFirst.Ai.Mcp.Tools.Rouge`, the platform
host's MCP wiring and access catalogue, and the front end. Tools: [`mcp-tools.md`](mcp-tools.md).
Agent: [`RougeNotesAgent`](../../Agents/Builders/RougeNotesAgent/AGENT.md).

## What a Rouge note is

A row in the `Rouge_Notes` table: `Title` (required), `Note` (text), `NoteCategory`, `NoteType`, `Status`, plus the
usual tenant, user and soft-delete columns. It started as "audit trails and observation tracking" and was then
narrowed to **agent memory**: notes an AI agent keeps between sessions.

When a value is set, the service enforces:

| Field | Allowed values |
|---|---|
| `NoteType` | `Semantic` (facts, rules), `Episodic` (what happened, preferences seen), `Procedural` (how to do a task) |
| `NoteCategory` | `RogueAgentMemory` (spelled this way in the code) |
| `Status` | `Active`, `Archived` |

The memory model and examples: [`Knowledge/Notes/00-overview.md`](../Notes/00-overview.md) and
[`Procedure/General/Rouge_Notes.md`](../../Procedure/General/Rouge_Notes.md).
Known gap: the `Status` column may be missing in databases built from the current table script; `Status` then reads
and writes as empty. TODO verify per environment.

## Who uses it

- **Agents only.** No page in any studio or in Tenant Administration lists, edits or switches Rouge notes, and there is
  no MCP tools page for it. A person never needs to know Rouge exists.
- Several Claudia agent files say "document in Rouge_Notes". That is an instruction to the agent, not a user feature.

## Is it user-facing?

No. Rouge is agent-only working memory, so there is **no skill** for it. Only [`RougeNotesAgent`](../../Agents/Builders/RougeNotesAgent/AGENT.md)
describes how to use it, and other agents call that guidance when they want to remember something.

## Can an agent reach it today?

| Path | Status (2026-12-22) |
|---|---|
| Platform `/mcp` | **Not hosted.** The platform composes Atlas Forms, Credentials, Workflow, App Studio, Servers and Octopus Agent onto `/mcp`; Rouge is not among them. The Rouge tool names are also not in the MCP access catalogue, so if they were added without an entry they would fail closed (human-only). |
| Build using AI browser bridge | No (it only calls `/mcp`). |
| Standalone Gateway host | Hosts the Rouge tools, but it is a retired development host with no caller authentication and a fixed tenant. Not deployed; never use it. |
| REST `api/v1/ai/rouge-notes` | Served by the standalone Rouge API host. The platform host registers the Rouge services but no Rouge controller was found there: TODO verify. Writes need the TenantAdmin role; reads need RegularUser. |

So from Claude in Chrome an agent **cannot** store or read Rouge notes today. Keep memory in the conversation and
tell the user it will not persist.

## REST routes (standalone Rouge API)

`POST list`, `POST by-id`, `POST` (create), `PUT {id}`, `DELETE {id}`, `POST by-category`, `POST by-type`,
`POST by-status`, `POST store`, `PATCH {rougeNoteId}/note`, all under `api/v1/ai/rouge-notes`. Note: the older page
[`Knowledge/Notes/02-api-reference.md`](../Notes/02-api-reference.md) shows `GET /api/rouge-notes?...` routes that do
not match this code.

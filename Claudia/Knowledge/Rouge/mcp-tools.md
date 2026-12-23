# Rouge MCP tools (verified 2026-12-22)

Read from the backend module `Ai/Mcp/BizFirst.Ai.Mcp.Tools.Rouge/Tools/*`. Ten tools. **Not served on the platform
`/mcp` today** (see [`00-overview.md`](00-overview.md)); this page documents them so an agent recognises them if a
`tools/list` ever shows them. Never call a Rouge tool that `tools/list` does not list. `?` = optional.

| Tool | Parameters | What it does |
|---|---|---|
| `create_rouge_note` | `title`, `note?`, `noteCategory?`, `noteType?`, `status?` | Creates a note; returns the new `RougeNoteID` |
| `store_rouge_note` | `title`, `note?`, `noteCategory?`, `noteType?`, `status?` | Same fields through the "store" path |
| `get_rouge_note` | `id` | One note with all fields |
| `list_rouge_notes` | `pageNumber?` (1), `pageSize?` (20, max 100) | Paged list |
| `search_rouge_by_category` | `category`, `pageNumber?`, `pageSize?` | Notes with that `NoteCategory` |
| `search_rouge_by_type` | `type`, `pageNumber?`, `pageSize?` | Notes with that `NoteType` |
| `search_rouge_by_status` | `status`, `pageNumber?`, `pageSize?` | Notes with that `Status` |
| `update_rouge_note` | `id`, `title`, `note?`, `noteCategory?`, `noteType?`, `status?` | **Full replace**: a field left out is written as empty |
| `update_rouge_note_content` | `id`, `note` | Changes only the note text; keeps the other fields |
| `delete_rouge_note` | `id` | Soft delete |

## Values the service accepts

`noteType`: `Semantic`, `Episodic`, `Procedural`. `noteCategory`: `RogueAgentMemory`. `status`: `Active`, `Archived`.
Anything else is refused with a validation error.

## Access

- Not in the MCP access catalogue, so the platform guard would treat every Rouge tool as human-only (fail closed). No scope string exists for Rouge.
- No per-tenant switch key and no front-end catalogue.
- The browser bridge would block `delete_rouge_note` by its `delete_` prefix even if the tools were on `/mcp`.

## Safe use (when the tools are listed)

1. Search before you store (`search_rouge_by_type`), so you update instead of duplicating.
2. Prefer `update_rouge_note_content` over `update_rouge_note`, which blanks fields you leave out.
3. Never store a key, password, token, personal data or a customer's content in a note.
4. Archive (`status: Archived`) instead of deleting.

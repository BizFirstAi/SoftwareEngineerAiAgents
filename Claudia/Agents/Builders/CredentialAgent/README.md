# Credential Developer

Placeholder. No agent spec or design doc exists for this role yet.

- Backend MCP tools: `BizFirst.Ai.Mcp.Tools.Credentials` (BizFirstPayrollV3 `src/mvc-server/Ai/Mcp/`)
- Skill: connections-expert ([`SKILL.md`](../../../Skills/connections-expert/SKILL.md), added 2026-12-22)

## Verified facts (added 2026-12-21, checked against the code)

**MCP server key:** `credentials` (label "Credentials MCP server"). Endpoint `{MCP_SERVER_BASE_URL}/mcp`.
Auth and switches: [`MCP_SERVER_CONFIG.md`](../../../MCP_SERVER_CONFIG.md). No tool in this module ever returns a decrypted secret.

| Tool | Tier (scope) | Parameters |
|---|---|---|
| `find_credentials` | read (`mcp:credentials:read`) | one `filter` object: `CredentialTypeID?`, `TypeCode?` (for example `GOOGLE_OAUTH2`, `SMTP_BASIC`), `ActiveOnly`, `Page` (default 1), `PageSize` (max 100, default 20). Returns id, name, description, type id, enabled, isShared, expiresAt, displayMetadata. |
| `get_credential` | read | `credentialId`. Metadata only (adds executionScopeID, environmentID, lastUsedAt, usageCount). |
| `credential_name_exists` | read | `name` (exact, case-sensitive, current tenant), `excludeCredentialId?`. Returns `exists`. |
| `create_credential` | **human only** | `name`, `credentialTypeId`, `data` (plain JSON of secret fields, encrypted on the server), `description?`, `executionScopeId?` (1 Global default, 2 Workflow, 3 Execution), `environmentId?`, `isShared`. Returns `credentialID` only. |
| `activate_credential` | write (`mcp:credentials:write`) | `credentialId` |
| `deactivate_credential` | write | `credentialId`. Nodes and agent grants using it fail until it is active again. |
| `test_credential` | write | `credentialId`. Today it only checks the credential exists (the real connection test is a backend TODO); returns `isValid`. |
| `delete_credential` | write | `credentialId`. Soft delete. Prefer `deactivate_credential`. |

Every result is JSON: `{ "success": true|false, "errors": [{code, message, field}], "data": ... }`.

**Who can call `create_credential`:** only a signed-in person with the TenantAdmin or Admin role (JWT). No API key scope
(`mcp:credentials:write` does not include it) and no agent grant can call it.

**Browser bridge** (`window.bizfirstAgent` on the Build using AI pages): blocks every tool whose name contains
`credential`, so through the bridge the agent cannot call any tool above.

**Rules for the agent**
1. Never ask for, type, show, store or put in a URL a password, key, token or secret — not even to pass it to `create_credential`.
   The person creates the credential in the UI: **Agent Studio > Security > Credentials**.
2. The agent may only work with the `CredentialID` number: find it (`find_credentials`), check it (`get_credential`), and
   attach it (`bind_server_credential` for a server, `attach_node_credential` for a workflow node) — when the caller is allowed to.
3. Ask before `deactivate_credential` or `delete_credential`; check `find_servers` with `credentialId` first to see what breaks.

**REST:** `api/v1/ai-extension/credentials` (and `credential-types`). Most writes need TenantAdmin.

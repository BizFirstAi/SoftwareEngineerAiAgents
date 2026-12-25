# Server Developer

Placeholder. No agent spec exists for this role yet.

- Backend MCP tools: `BizFirst.Ai.Mcp.Tools.Servers` (BizFirstPayrollV3 `src/mvc-server/Ai/Mcp/`)
- Skill: connections-expert ([`SKILL.md`](../../../Skills/connections-expert/SKILL.md), added 2026-12-22)
- Existing design: [`Knowledge/WorkflowAgent/mcp-design/servers-mcp-design.md`](../../../Knowledge/WorkflowAgent/mcp-design/servers-mcp-design.md)
  (Correction 2026-12-21: the old link pointed to a `mcp-servers/` folder that does not exist.)

## Verified facts (added 2026-12-21, checked against the code)

**What a "server" is here.** The Server Registry stores named connection targets (SQL Server, Postgres, S3-compatible
storage, email and so on): name, type, host, port, region, settings JSON, and a `CredentialID` reference. A workflow node
points at a `ServerID` and gets its connection through that credential at run time. The registry does **not** create
machines, install software or deploy apps. Older files in `Knowledge/Servers/` and `Procedure/Servers/` describe machine
provisioning; that is not what these tools do.

**MCP server key:** `servers` (label "Server Registry MCP server"). Endpoint `{MCP_SERVER_BASE_URL}/mcp`.
Auth and switches: [`MCP_SERVER_CONFIG.md`](../../../MCP_SERVER_CONFIG.md).

| Tool | Tier (scope) | Parameters |
|---|---|---|
| `find_servers` | read (`mcp:servers:read`) | `serverCategoryId?`, `serverTypeId?`, `providerId?`, `credentialId?`, `status?` (Provisioning, Active, Suspended, Expired, Deprovisioned, Failed), `workingOnly?`, `mineOnly?`, `page` (default 1), `pageSize` (1-100, default 20). Only the first filter set is used, in this order: credentialId, serverTypeId, serverCategoryId, providerId, status, workingOnly, mineOnly. |
| `get_server` | read | `serverId`. Returns details incl. `credentialID` and `configuration`; `found:false` if missing. |
| `create_server` | write (`mcp:servers:write`) | `name` (required), `displayName?`, `description?`, `serverCategoryId?`, `serverTypeId?`, `providerId?`, `host?`, `port?`, `region?`, `credentialId?`, `configuration?` (JSON string), `expiresOn?`. Returns `serverID`. Takes no secret. |
| `update_server` | write | `serverId` + any of `name`, `displayName`, `description`, `serverCategoryId`, `serverTypeId`, `providerId`, `host`, `port`, `region`. Null = keep. Does not change credential, enabled, status or configuration. |
| `bind_server_credential` | write | `serverId`, `credentialId` (null clears it). The credential must already exist. |
| `set_server_enabled` | write | `serverId`, `enabled`. A disabled server should not be picked for new nodes; old references stay. |
| `delete_server` | write | `serverId`. Nodes that still use it fail at run time. |

Every result is JSON: `{ "success": true|false, "errors": [{code, message, field}], "data": ... }`. No server tool returns a secret.

**Tiers, checked in `McpToolAccessCatalog.cs`:** all seven tools are read or write tier. None is human-only.
(The task brief said `delete_server` is human-only; the code says write tier.)

**Browser bridge** (`window.bizfirstAgent` on the Build using AI pages): blocks `delete_server` (every `delete_*`) and
`bind_server_credential` (name contains `credential`). The person binds credentials and deletes servers in the UI.

**Rules for the agent**
1. Call `find_servers` before `create_server`; reuse a server of the needed type if one exists.
2. Never ask for, type, show or put in a URL a password, key or connection secret. The person creates the credential in the UI (Agent Studio > Security > Credentials) and gives you only its `CredentialID` number.
3. Before `delete_server`, check `find_servers` and node usage, and ask the person to confirm.

**UI:** Server Browser app ("Register and explore S3-compatible storage servers"); its MCP tools page is in Settings > MCP tools and in Tenant Administration > MCP Tools.
**REST:** `api/v1/platform/servers` (plus `server-categories`, `server-types`, `server-providers`).

# MCP Server Configuration

**How to connect the BizFirst MCP server to Claude for building.**

> **Correction 2026-12-21.** Checked against the code (BizFirstPayrollV3 `PlatformWebServerExtensionsByApp.cs`,
> `Middleware/Mcp/*`, `appsettings.json` of the Consolidated WebApi). Fixed: the endpoint is no longer given as a fixed
> IP address; an API key goes in the `X-Api-Key` header, **not** as a Bearer token; "Documents" is not an MCP server;
> Knowledge is read-only. Added: agent authentication, the per-tenant on/off switch, human-only tools, browser bridge rules.

## Server Details

**Host:** `{MCP_SERVER_BASE_URL}/mcp`

**Current Configuration:** use the tenant's own host: `{MCP_SERVER_BASE_URL}/mcp`. From a page on the same site, use the relative path `/mcp`.
(Correction 2026-12-21: a fixed IP address was listed here. It was removed. Never put an IP address or `localhost` in an agent file.)

To change the server domain, update `MCP_SERVER_BASE_URL` in this file and all agent files will use the new value.

**Transport:** Streamable HTTP at `/mcp`. The older SSE transport is still mapped at `/mcp/sse` (messages at `/mcp/message`).
Server SDK: ModelContextProtocol 0.4.0-preview.3.

**Authentication** (Correction 2026-12-21 — it is **not** "Bearer token = your API key"). One of three ways:

| Caller | What it sends | Notes |
|---|---|---|
| A signed-in person | `Authorization: Bearer {JWT}` (the normal sign-in token) | Any non-human-only tool. Human-only tools need the TenantAdmin or Admin role. |
| A script or outside tool | `X-Api-Key: {YOUR_API_KEY}` | Only this header. Sending the API key as `Bearer` fails. The key's own tenant is used. The key must carry the tool's scope (see [`API_KEY_SCOPES.md`](API_KEY_SCOPES.md)). |
| A platform AI agent | `X-Mcp-Agent-Id: {agentID}` and `X-Mcp-Agent-Secret: {secret}` | Config `Mcp:AgentAuth:Mode` is `Enforce` by default (secret always required). `Warn` and `Off` work only in Development. Tools are allowed per agent by `Mcp:AgentAuth:TenantGrants:{tenantID}:{agentID}` (exact tool name, `mcp:{module}:read|write`, `prefix*` or `*`). Outside Development an agent with no grants gets nothing. The secret is rotated with `POST api/v1/ai-agent/agents/{agentID}/mcp-secret/rotate`. |

- There is **no OAuth authorization server** for MCP. A client that only supports OAuth sign-in cannot connect.
- CORS does not expose the `Mcp-Session-Id` header, so a browser client must be on the same site (same origin) as `/mcp`.
- **Human-only tools** need a TenantAdmin or Admin JWT. No API key scope and no agent grant can open them. In the access catalog
  today the only named human-only tool is `create_credential`; any tool name missing from the catalog is also treated as human-only.
  Delete tools such as `delete_server`, `delete_credential` and `delete_app` are `write` tier on the server, but the browser bridge blocks them (below).
- **Per-tenant switch:** a tenant admin can turn each MCP server on or off for the organization
  (`GET`/`PUT api/v1/platform/tenant/mcp-servers/{serverKey}`, stored as `Mcp.<ServerKey>.Enabled`; no setting means on).
  The platform can also turn a server off for everyone (`Mcp:TenantSwitch:PlatformDisabledServers`). The run-time platform gate
  `Platform:Settings:McpRuntimeGate` is off by default. A switched-off server's tools are hidden from the tool list and refused when called.

**Available Studios** (MCP server keys in brackets; scope is `mcp:{key}:read` or `mcp:{key}:write`):
- App Studio (build web apps) [`app-studio`]
- Atlas Forms (build data forms) [`atlas-forms`]
- Flow Studio (build workflows) [`workflow`]
- Credentials (manage secrets) [`credentials`] — metadata only; no tool ever returns a secret value
- Servers (manage infrastructure) [`servers`] — the Server Registry: named connection targets, not machine provisioning
- Octopus Agent [`octopus-agent`] — `invoke_octopus_agent`
- ~~Documents (store files)~~ — Correction 2026-12-21: there is no Documents MCP server.
- Knowledge (manage knowledge base) [`knowledge`] — Correction 2026-12-21: read only (`search_knowledge`, `fetch_knowledge_item`, at `/mcp/knowledge`), for platform agents.

---

## Setup in Claude

### Step 1: Get API Key

You need a full developer API key with these scopes:

See [`API_KEY_SCOPES.md`](API_KEY_SCOPES.md) for the exact list.

Generate the key yourself in the UI (the agent never creates, types, reads or shows a key):
**Tenant Administration > People and security > API keys**. This opens the Passport admin dashboard, **Access > API keys**
(path `/passportadmindashboard/api-keys` on your tenant host). Click **+ Generate API Key**.
(Correction 2026-12-21: a fixed dev-site URL was listed here.)

### Step 2: Add MCP Server to Claude Settings

In Claude Code or Claude Desktop:

1. **Open Settings**
2. **Navigate to MCP Servers** or **Connectors**
3. **Add Custom Remote Server:**
   - Name: `BizFirst MCP`
   - URL: `{MCP_SERVER_BASE_URL}/mcp`
   - Authentication: a custom header `X-Api-Key` with your key (Correction 2026-12-21: not `Bearer`)
   - API Key: (paste your full key — you do this, never the agent)
4. **Save and restart Claude**

If the client cannot send a custom header, it cannot use an API key with this server.

### Step 3: Start New Session

After restarting Claude, start a fresh chat session. The MCP tools will now be available.

### Browser option: the page bridge

On the App Studio and Workflow Studio **Build using AI** pages, the page offers `window.bizfirstAgent`. It calls `/mcp`
with the person's own sign-in. The bridge blocks every tool whose name contains `credential` (also `bind_server_credential`
and `attach_node_credential`) and every `delete_*` tool. The person does those steps in the UI.

---

## Testing Connection

Once connected, any builder agent (AppAgent, FormAgent, WorkflowAgent) will:
1. ✅ Pass the preflight check (tools are available)
2. ✅ Build directly in the studio (no artifacts)
3. ✅ Use real MCP server endpoints

If an agent asks for the MCP server URL, point them to this file.

Common errors: "API key does not carry the required scope 'mcp:...'" (add the scope or use a new key);
"requires a human TenantAdmin/Admin session" (human-only tool: the person does it in the UI);
"This agent has not been granted tool ..." (add the grant in `Mcp:AgentAuth:TenantGrants`).

---

## Reference

- **For agents:** This is the canonical MCP server URL
- **For users:** Your API key connects you to this server
- **For debugging:** Test connectivity to `{MCP_SERVER_BASE_URL}/mcp` from your network
- **Rule for every agent:** never handle, type, display or put in a URL any API key, secret or password. The person does that in the UI.

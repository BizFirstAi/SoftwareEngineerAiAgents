# Default API Key Scopes

**Use these scopes when creating a new developer API key.**

> **Correction 2026-12-21.** Checked against `StaticApiKeyScopeCatalog.cs` (the list the API keys screen shows, from
> `GET api/v1/iam/api-keys/scopes`) and `McpToolAccessCatalog.cs`. Scopes are written in lower case (the server compares
> without case, so the old upper-case list still matched). `MCP:DOCUMENTS:*` does not exist. `MCP:KNOWLEDGE:*` cannot be
> put on an API key (Knowledge MCP is read-only and for platform agents). The list is now 10 scopes, not 14.

```
mcp:app-studio:read
mcp:app-studio:write
mcp:atlas-forms:read
mcp:atlas-forms:write
mcp:workflow:read
mcp:workflow:write
mcp:servers:read
mcp:servers:write
mcp:credentials:read
mcp:credentials:write
```

Removed 2026-12-21 (not offered on the API keys screen): `MCP:DOCUMENTS:READ`, `MCP:DOCUMENTS:WRITE`, `MCP:KNOWLEDGE:READ`, `MCP:KNOWLEDGE:WRITE`.
The screen also offers `knowledge:read` and `knowledge:write`. Those are for the Knowledge REST API, not for MCP.

What each MCP scope opens:

| Scope | Opens |
|---|---|
| `mcp:servers:read` | `find_servers`, `get_server` |
| `mcp:servers:write` | `create_server`, `update_server`, `bind_server_credential`, `set_server_enabled`, `delete_server` |
| `mcp:credentials:read` | `find_credentials`, `get_credential`, `credential_name_exists` |
| `mcp:credentials:write` | `activate_credential`, `deactivate_credential`, `test_credential`, `delete_credential` — **not** `create_credential` (human only) |

No scope opens a human-only tool. Today that is `create_credential` (and any tool not in the access catalog).

## When to Use

- **API key creation:** Always include all 10 scopes above (Correction 2026-12-21: was 14)
- **Key name:** `bizfirst-claude-full-dev`
- **Expiry:** 90 days (the screen's "Expires On" date; blank means no expiry)
- **Access level:** Full developer access for building in all studios
- **Where:** Tenant Administration > People and security > API keys (Passport admin dashboard, Access > API keys). The person creates the key.
- **How it is sent:** only in the `X-Api-Key` header, never as `Bearer`. See [`MCP_SERVER_CONFIG.md`](MCP_SERVER_CONFIG.md).

## For Agents

Reference this file when:
1. Offering to create an API key
2. Explaining what scopes the key will have
3. Guiding users through API key generation

**Always explicitly list all scopes** — do not say "full access" or "all scopes" without the explicit list.

**Never** create, type, read back, display, store or put in a URL the key value. The key is shown once, to the person, on the screen. The agent only tells the person which boxes to tick.

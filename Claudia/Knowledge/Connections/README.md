# Connections knowledge index (credentials and Server Registry)

Status: beta. Facts come from reading source on 2026-12-22 (MCP tool modules for credentials and servers, the tool access catalog, the browser agent bridge and the admin UI). Not verified on a live host. Anything marked TODO verify must be checked at run time, never guessed.

Skill: [`connections-expert`](../../Skills/connections-expert/SKILL.md). Agents: [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md), [`ServerAgent`](../../Agents/Builders/ServerAgent/README.md).

## Where the tool reference lives

The two agent READMEs hold the checked tool tables (names, parameters, tiers, result shape). They are accurate as of 2026-12-22; this file does not copy them.

| File | Read it when |
|---|---|
| [`CredentialAgent README`](../../Agents/Builders/CredentialAgent/README.md) | you need a credentials tool name or parameter |
| [`ServerAgent README`](../../Agents/Builders/ServerAgent/README.md) | you need a Server Registry tool name or parameter |
| [`Credentials/03-api-reference.md`](../Credentials/03-api-reference.md) | you need the REST routes (read the correction box first; the rest is older background) |
| [`Servers/05-api-reference.md`](../Servers/05-api-reference.md) | same for servers; provisioning and deployment text there is not a BizFirst API |
| [`MCP_SERVER_CONFIG.md`](../../MCP_SERVER_CONFIG.md) | auth, server keys and on/off switches |

## Who can call what (summary)

| Tool | Tier | Reachable through the Chrome bridge |
|---|---|---|
| `find_credentials`, `get_credential`, `credential_name_exists` | read | no (name contains `credential`) |
| `create_credential` | human only (TenantAdmin or Admin sign-in) | no |
| `activate_credential`, `deactivate_credential`, `test_credential`, `delete_credential` | write | no |
| `find_servers`, `get_server` | read | yes |
| `create_server`, `update_server`, `set_server_enabled` | write | yes |
| `bind_server_credential` | write | no (name contains `credential`) |
| `delete_server` | write | no (every `delete_*` is blocked) |
| `attach_node_credential` (workflow module) | write | no (name contains `credential`) |

Outside the bridge (an MCP client with an API key or agent grant), read and write tiers follow the scopes `mcp:credentials:read|write` and `mcp:servers:read|write`. `create_credential` is never reachable by an agent on any path.

## UI paths for what the agent cannot do

| Task | Where the person does it |
|---|---|
| Create, edit, enable, disable or delete a credential | Agent Studio > Security > **Credentials** (page `/credentials`; `?credentialId=<n>` opens one credential) |
| Create a credential while configuring a workflow node | Workflow Studio: open the node, **Credentials** tab, credential picker, **Create** (type list follows what the node accepts). Pick an existing one with the search box |
| Register a server (database, API, email, LLM, SMS, vector database and more) | Storage Center > **Servers** > **Add server**, choose the type; the form has a credential picker |
| Register or browse S3-compatible storage servers | Server Browser > **Storage servers** (form submit label **Add server**) |
| Bind a credential to a server, delete a server | the server's edit form (credential picker; Delete) |
| See or switch the MCP tools on offer | Server Browser > Settings > MCP tools; Tenant Administration > MCP Tools |

Exact button labels outside those quoted above: TODO verify on a live host.

## Facts that change what you tell the person

- No tool ever returns a decrypted secret. Only the node executor decrypts, on the server, at run time.
- `test_credential` only checks that the record exists; the real connection test is not built yet. Never report "connection works" from it.
- `find_servers` uses only the first filter set, in this order: `credentialId`, `serverTypeId`, `serverCategoryId`, `providerId`, `status`, `workingOnly`, `mineOnly`.
- `update_server` does not change credential, enabled state, status or configuration; use `bind_server_credential` or `set_server_enabled`.
- The Server Registry stores connection records only. It does not create machines or deploy software; older `Procedure/Servers/` files about provisioning do not apply.

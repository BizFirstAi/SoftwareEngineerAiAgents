# 02 Register a server and give it a credential

Goal: a named server record (database, API, storage, email, LLM and similar) exists in the Server Registry with the right host and port and a credential bound to it, so workflow nodes can point at it. Skill: [`connections-expert`](../../Skills/connections-expert/SKILL.md). Agent: [`ServerAgent`](../../Agents/Builders/ServerAgent/README.md).

Path: `find_servers`, `get_server`, `create_server`, `update_server` and `set_server_enabled` work through the Chrome bridge and with `mcp:servers:read|write`. `bind_server_credential` and `delete_server` are blocked in Chrome: the person does those in the server form. The registry stores a connection record only; it does not create a machine or install anything.

## Steps

1. **What to connect.** Ask one question with numbered choices: (1 database, recommended if unsure; 2 web API; 3 S3-compatible storage; 4 email or SMS; 5 other). Ask for a name, host and port. Never ask for the password.
2. **Duplicate check.** `find_servers` with `serverTypeId` or `serverCategoryId` if known, else no filter. Only the first filter set is used (order: `credentialId`, `serverTypeId`, `serverCategoryId`, `providerId`, `status`, `workingOnly`, `mineOnly`). Same host and port already registered: offer to reuse it.
3. **Type IDs.** Category, type and provider IDs come from the registry lookups (REST `server-categories`, `server-types`, `server-providers`); there is no MCP tool that lists them. If you do not know the ID, leave it out and let the person choose the type in the UI form. TODO verify a lookup path for agents.
4. **Show the plan.** Echo name, display name, host, port, region and type. No secret in any field, including `configuration` and `description`. Wait for a yes.
5. **Create.** Either the person uses Storage Center > **Servers** > **Add server** (Server Browser > **Storage servers** for S3-compatible storage), or the agent calls `create_server` with `name` (required) and the agreed fields. Record the returned `serverID`.
6. **Credential.** Run procedure [`03-check-connections`](03-check-connections.md) to find a suitable credential, or have the person create one (procedure [`01`](01-add-credential-and-attach.md), steps 4-5, in Agent Studio > Security > **Credentials**).
7. **Bind.** The person opens the server's edit form, picks the credential in the credential picker and saves. (Outside the bridge, with `mcp:servers:write`: `bind_server_credential` with `serverId` and `credentialId`, after a yes.)
8. **Verify.** `get_server` with `serverId`: check `host`, `port` and `credentialID`. Report "registered", not "connected".
9. **Offer next:** point a workflow node at the server (workflow-studio-expert).

## Change, disable or delete

- Rename or move host: `update_server` (null keeps a field). It does not change credential, enabled, status or configuration.
- Disable: `set_server_enabled` with `enabled: false`, after the named yes in the skill's table. Existing references stay.
- Delete: check what uses it first (`find_servers` and the workflows that point at it), name what breaks, wait for a named yes, then the person deletes it in the server form.

## Errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `success:false` with a `field` error | missing `name` or invalid ID | read `errors[].message`, fix that field |
| `bind_server_credential` refused in Chrome | expected: name contains `credential` | the person binds it in the server form |
| Credential not offered in the picker | credential deactivated or wrong type | activate it, or create one of the right type |
| Node cannot connect at run time | wrong host or port, firewall, or bad secret | check `get_server`; the person checks the secret and network |

## Checklist

- [ ] Duplicate check done
- [ ] No secret in any server field
- [ ] `serverID` recorded and `credentialID` confirmed with `get_server`
- [ ] Named yes before disable or delete

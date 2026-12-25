# 03 Check which connections exist

Goal: the person gets a short, accurate list of saved credentials and registered servers, and which server uses which credential, without any secret shown. Skill: [`connections-expert`](../../Skills/connections-expert/SKILL.md). Agents: [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md), [`ServerAgent`](../../Agents/Builders/ServerAgent/README.md).

Path: server reads work in Chrome and with `mcp:servers:read`. Credential reads (`find_credentials`, `get_credential`) are blocked in Chrome; there the person reads the list in Agent Studio > Security > **Credentials**. Outside the bridge they need `mcp:credentials:read`.

## Steps

1. **Scope.** Ask: (1 everything, recommended; 2 only credentials; 3 only servers; 4 what uses one credential).
2. **Servers.** `find_servers` with `page: 1`, `pageSize: 50`. Add `workingOnly: true` to hide disabled or expired ones if the person asks. Page on while there are more. For each, note name, type, host, status, enabled.
3. **Credentials.**
   - Outside the bridge: `find_credentials` with `{ "ActiveOnly": false, "Page": 1, "PageSize": 50 }`. Returns id, name, description, type, enabled, isShared, expiresAt. No secret.
   - In Chrome: ask the person to open Agent Studio > Security > **Credentials** and read out names and states, or to share a screenshot of the list (names only).
4. **Who uses a credential.** `find_servers` with `credentialId: <n>` (in Chrome this works because the tool name has no `credential`). Workflow nodes that use it: TODO verify (no find-by-credential tool for nodes; ask workflow-studio-expert or the person to check the node's **Credentials** tab).
5. **Flag problems.** Point out: credentials with `expiresAt` in the past or within 30 days, disabled credentials still bound to an enabled server, servers with no credential, duplicate names.
6. **Report** as a short table: credential name and ID, type, enabled, used by (servers). Then servers: name and ID, type, host, enabled, credential ID. Never include secret fields, tokens or connection strings.
7. **Offer next:** fix an expired credential (person edits it in the UI), register a missing server (procedure [`02`](02-register-server.md)), attach a credential to a node (procedure [`01`](01-add-credential-and-attach.md)).

## Errors

| Symptom | Likely cause | Fix |
|---|---|---|
| "blocked from the browser agent bridge" on `find_credentials` | expected in Chrome | read the list in the UI |
| Empty server list | no servers yet, or the Server Registry switch is off for the tenant | check Tenant Administration > MCP Tools; register one (procedure 02) |
| 401 or 403 on a read | API key lacks the read scope | ask an administrator to add the scope (tenant-admin-expert) |

## Checklist

- [ ] Every list paged to the end
- [ ] No secret, token or connection string in the report
- [ ] Problems flagged with a suggested next step

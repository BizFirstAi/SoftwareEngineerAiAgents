# 01 Add a credential for a workflow node and attach it

Goal: a workflow node that talks to an outside system (mail, database, CRM, storage and so on) has a credential attached, and no secret ever passed through the agent. Skill: [`connections-expert`](../../Skills/connections-expert/SKILL.md). Agent: [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md).

Path: the person does every credential step in the UI. `create_credential` is human only, and through the Chrome bridge every tool whose name contains `credential` is blocked (including `attach_node_credential`). With an MCP client outside the browser that holds `mcp:credentials:read`, the agent may run the read checks in step 3.

## Steps

1. **Which node.** Ask the workflow name and the node (for example "Send email" or "Query database"). The workflow itself belongs to workflow-studio-expert; if it does not exist yet, hand off and come back.
2. **Which system and type.** Ask one question with numbered choices: (1 email sign-in, 2 database, 3 web API token, 4 OAuth sign-in, 5 other). The node's **Credentials** tab lists only the types it accepts.
3. **Reuse check.** Ask the person to open the node's **Credentials** tab and search the picker, or Agent Studio > Security > **Credentials**. Outside the browser bridge: `find_credentials` with `{ "TypeCode": "<code>", "ActiveOnly": true }`. Found one that fits: pick it, skip to step 6.
4. **Name.** Suggest a clear name such as `Supplier DB read-only`. Outside the bridge, `credential_name_exists` with that name; inside it, the UI will refuse a duplicate.
5. **Person creates it.** Say: "Please click **Create** in the credential picker, choose the type, and type the secret fields yourself. Do not paste them here." Wait. If they paste a secret into the chat anyway, do not repeat it; ask them to rotate it at the provider and enter the new value only in the form.
6. **Attach.** The person selects the credential in the node's **Credentials** tab and saves the node. (Outside the bridge, with workflow write scope, `attach_node_credential` with `processElementId` and `credentialId` does the same; TODO verify the person wants the agent to do it.)
7. **Verify.** Ask the person to read back the credential name shown on the node (or `get_credential` outside the bridge: metadata only). Never ask them to show a secret.
8. **Test honestly.** `test_credential` only checks that the record exists. Suggest a test run of the workflow with harmless input (workflow-studio-expert) and report what happened.

## Errors

| Symptom | Likely cause | Fix |
|---|---|---|
| **Create** button greyed out | the node accepts no matching credential type | pick a type the node accepts; check the node type with workflow-studio-expert |
| Credentials page will not open, or Save refused (403) | person is not TenantAdmin or Admin | ask an administrator to create it |
| Tool call refused "blocked from the browser agent bridge" | expected: credential tools are blocked in Chrome | do the step in the UI |
| Name refused as duplicate | a credential with that exact name exists | reuse it or pick another name |
| Workflow fails at run time with an auth error | wrong secret, expired, or credential deactivated | person edits or activates it in Agent Studio > Security > Credentials |

## Checklist

- [ ] Reuse check done before creating
- [ ] The person typed every secret field; nothing secret in the chat
- [ ] Credential attached to the named node and saved
- [ ] Reported "saved", not "connected", unless a test run passed

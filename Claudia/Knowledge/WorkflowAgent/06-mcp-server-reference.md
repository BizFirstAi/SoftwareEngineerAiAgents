# Workflow MCP Server Reference

**MCP Server:** `BizFirst.Ai.Mcp.Tools.Workflow`

WorkflowAgent uses this MCP server to create, configure, and manage workflows.

## Verified tool list (2026-12-21, from the backend source)

> **Correction 2026-12-21.** The "Core Tools" list further down (`create_workflow`, `add_node`,
> `configure_node`, `add_transition`, `validate_workflow`, `execute_workflow`, `deploy_workflow`,
> rate limits, HTTP error codes, ...) does **not** match the server. None of those tool names exist.
> Use this section. It was checked against
> `BizFirst.Ai.Mcp.Tools.Workflow/Tools/*.cs`, the DTOs in
> `BizFirst.Ai.ProcessStudio.Domain/DTOs/Workflows/` and `McpToolAccessCatalog.cs`. The old list is
> kept below only as history.

Fast recipe (8–15 calls, browser bridge): [`fast-build.md`](../../Procedure/General/fast-build.md) §2.
Longer runbook with checks: [`build-and-verify-workflow-via-mcp.md`](../../Procedure/Workflow/build-and-verify-workflow-via-mcp.md).

### The 13 tools

All IDs are `int`. "Opt" means the value may be `null`, but the key must still be sent (see call rules).

| # | Tool | Parameters (exact names) | Returns in `data` | Scope |
|---|---|---|---|---|
| 1 | `create_workflow_project` | `projectName` string; `projectDescription` string opt | `projectID`, `appID`, `processID`, `processThreadID`, `processThreadVersionID`, `projectName` | write |
| 2 | `list_workflows` | `search` string opt; `page` int opt (default 1); `pageSize` int opt (1–100, default 50) | `workflows[]` (`processThreadID`, `processID`, `name`, `description`, `version`, `currentVersionID`, `isActive`, `isPublished`, `isTemplate`, `processThreadCategoryID`), `pageNumber`, `pageSize`, `totalRecords` | read |
| 3 | `get_workflow` | `processThreadId` int | the thread with its current version's nodes and edges | read |
| 4 | `save_workflow` | `processThreadId` int; `versionId` int (`0` = new thread with no version yet); `nodes` WorkflowNodeDto[]; `edges` WorkflowEdgeDto[] | `summary` (`nodesCreated/Updated/Deleted`, `edgesCreated/Updated/Deleted`, `connectorsCreated/Updated`, `newVersionID`, `newVersionName`, `savedAt`), `errors` | write |
| 5 | `list_node_types` | `processElementCategoryId` int opt; `search` string opt; `page` int opt; `pageSize` int opt (1–100, default 50) | `nodeTypes[]` (`processElementTypeID`, `code`, `displayName`, `description`, `processElementCategoryID`, `requiresCredentials`), `pageNumber`, `pageSize`, `totalRecords` | read |
| 6 | `get_node_type_schema` | `nodeTypeCode` string (e.g. `"email-smtp"`) | `found`; if found: `processElementTypeID`, `code`, `displayName`, `description`, `requiresCredentials`, `configurationSchema`, `inputPortsSchema`, `outputPortsSchema`, `inputSchema`, `outputSchema` | read |
| 7 | `add_workflow_node` | `processThreadVersionId` int; `processElementTypeId` int; `processElementKey` string (unique, e.g. `"node-1"`); `displayName` string opt; `positionX` int opt; `positionY` int opt; `configuration` string opt (JSON, **not** validated); `isTrigger` bool | `processElementID` | write |
| 8 | `update_workflow_node` | `processElementId` int; `displayName`, `description`, `notes` string opt; `positionX`, `positionY`, `maxRetries`, `timeout` (seconds) int opt; `isDisabled`, `continueOnFail`, `retryOnFail` bool opt | nothing (success flag only) | write |
| 9 | `update_node_configuration` | `processElementId` int; `configurationJson` string (whole config, replaces it) | nothing; rejected with no write if the JSON breaks the node type's schema | write |
| 10 | `delete_workflow_node` | `processElementId` int | nothing; also deletes the node's Connector but **not** its edges | write |
| 11 | `add_connection` | `processThreadVersionId` int; `sourceProcessElementId` int; `sourcePortKey` string opt (default `"main"`); `targetProcessElementId` int; `targetPortKey` string opt (default `"main"`); `connectionTypeId` int opt (1 Standard, 2 Conditional, 3 Loop, 4 Error, 5 Success; default 1); `condition` string opt | `connectionID` | write |
| 12 | `delete_connection` | `connectionId` int | nothing (soft delete) | write |
| 13 | `attach_node_credential` | `processElementId` int; `credentialId` int opt (`null` detaches) | nothing | write |

Notes from the source:
- Keys in replies are camelCase with upper-case `ID` (`processThreadID`, not `processThreadId`). The
  parameter names you send are as in the table (`processThreadId`).
- `add_workflow_node` creates the node **and** its paired Connector, so the designer's Config button
  works at once. Set the real settings with `update_node_configuration` afterwards (validated).
- Guardrails (Timeout, InputValidation, PiiDetection, RateLimiting, CircuitBreaker) go inside the
  same configuration JSON under `guardRails.individual`. There is no separate guardrail tool. A
  blocked guard leaves through output port `GuardrailsViolation`: wire an edge from it.
- `get_node_type_schema` reads the schema stored in the database. For some types (confirmed for
  `ai-agent`) it is incomplete; check the node's doc in the `nodes/` folder next to this file as well.
- `save_workflow` replaces the version's whole node and edge set (missing nodes are deleted). Use it
  for a first full build, not for one-node edits. Take the exact property names from `listTools()`.
  In `WorkflowNodeDto` fill at least
  `processThreadVersionID`, `processElementKey`, `name`, `displayName`, `processElementTypeID`,
  `positionX`, `positionY`, `isTrigger`; `configuration` is a JSON string. `WorkflowEdgeDto` links
  nodes by `sourceElementKey` / `targetElementKey` (or IDs), with `sourcePortKey`/`targetPortKey`
  (default `"main"`), `connectionTypeID` (default 1), `conditionExpression`/`condition`.
- The project is always a Workflow-type app, so it shows under the Flow Studio dashboard's
  "Workflow Apps" tab.
- Ports are not always `main`: for example `loop` has `loop` and `done`. Read them from
  `outputPortsSchema` before wiring.

### What is NOT in this server

- No tool runs, tests, validates, publishes, activates or deploys a workflow, and none reads run
  history. Running is the person's step: open the workflow in Flow Studio
  (`/designer?workflowId=<processThreadID>`) and press **Execute Workflow**. Past runs are in
  **Flow Insights** (the runs screen) and in the designer's execution panel.
- No tool deletes or renames a whole workflow or project.
- Credentials are created in the Credentials module (`create_credential` is human-only;
  `find_credentials` finds existing ones), not here.

### Call rules

- Send **every** key in the tool's `inputSchema`. Use `null` for "not set / unchanged". An omitted
  key makes the SDK's argument binder fail before the tool runs.
- Every reply is `{ success, errors?, data? }`. A failure is `success:false` with
  `errors: [{code, message, field}]`. Read the message, fix the argument, retry once.
- Through the browser bridge, `call()` returns only `data` and throws an Error on failure.

### Browser bridge limits (Claude in Chrome)

On the Workflow Studio **Build using AI** page the page offers
`window.bizfirstAgent.mcp.{status,listTools,call}` (endpoint `/mcp`, the signed-in user's token, no
API key). Access is off by default; only the person turns it on (trusted click plus a browser
confirmation), and it resets on page reload. Steps:
[`use-page-mcp-bridge.md`](../../Procedure/General/use-page-mcp-bridge.md).

The bridge refuses any tool named `delete_*`, `destroy_*`, `purge_*` or containing `credential`.
So from the browser you **cannot** call `delete_workflow_node`, `delete_connection` or
`attach_node_credential`. Tell the person which nodes need a credential (from
`requiresCredentials`); they attach it in the designer. To undo a wrong node from the browser, ask
the person to delete it in the designer, or rebuild the version with `save_workflow` (it deletes
nodes that are left out).

### Authentication and scopes (outside the browser)

- Endpoint: `{MCP_SERVER_BASE_URL}/mcp` (JSON-RPC; send `Accept: application/json, text/event-stream`).
- Identity: a Bearer JWT, **or** an API key in the `X-Api-Key` header (not `Bearer`), **or** an
  agent pair `X-Mcp-Agent-Id` + `X-Mcp-Agent-Secret`.
- Scopes: `mcp:workflow:read` for `list_workflows`, `get_workflow`, `list_node_types`,
  `get_node_type_schema`; `mcp:workflow:write` for the other nine tools.

---

## Legacy tool list (before 2026-12-21, does not match the server)

> **Correction 2026-12-21:** everything from here to "See Also" describes tools that do not exist.
> Map them as follows: `create_workflow` → `create_workflow_project`; `add_node` →
> `add_workflow_node`; `configure_node` → `update_node_configuration` (+ `attach_node_credential`
> for credentials); `add_transition` → `add_connection`; `delete_transition` → `delete_connection`;
> `delete_node` → `delete_workflow_node`; `list_nodes` → `get_workflow`;
> `get_available_node_types` → `list_node_types`. No replacement exists for `update_workflow`,
> `delete_workflow`, `deploy_workflow`, `get_workflow_versions`, `update_transition`,
> `validate_workflow`, `test_node_configuration`, `execute_workflow`, `get_execution_status`,
> `cancel_execution` or `get_execution_history`: those are designer / Flow Insights steps for the
> person. The rate-limit table and HTTP error list below were never verified.

## Core Tools

### Workflow Management

#### create_workflow
Creates a new workflow.

**Parameters:**
- `name` (string, required) — Workflow name
- `description` (string, optional) — Workflow description
- `project_id` (string, optional) — Associated project ID
- `tenant_id` (string) — Tenant identifier

**Returns:** Workflow ID, metadata

**Example:**
```json
{
  "name": "Customer Email Workflow",
  "description": "Sends confirmation email on customer signup",
  "project_id": "proj_123"
}
```

#### update_workflow
Updates workflow metadata.

**Parameters:**
- `workflow_id` (string, required) — Workflow to update
- `name` (string, optional) — New name
- `description` (string, optional) — New description
- `status` (string, optional) — draft/active/archived

**Returns:** Updated workflow object

#### get_workflow
Retrieves workflow details.

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Full workflow definition (nodes, transitions, metadata)

#### delete_workflow
Deletes a workflow (soft delete).

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Success/error

#### list_workflows
Lists all workflows for a tenant.

**Parameters:**
- `status` (string, optional) — Filter by status
- `project_id` (string, optional) — Filter by project
- `limit` (integer, optional) — Page limit

**Returns:** Array of workflows

#### deploy_workflow
Publishes workflow to active state.

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Deployment confirmation

#### get_workflow_versions
Lists all versions of a workflow.

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Version history

### Node Management

#### add_node
Adds an ExecutionNode to a workflow.

**Parameters:**
- `workflow_id` (string, required)
- `node_type` (string, required) — e.g., "http-request", "email-smtp"
- `position` (object, optional) — UI coordinates {x, y}
- `name` (string, optional) — Node label

**Returns:** Node ID, default configuration schema

**Example:**
```json
{
  "workflow_id": "wf_123",
  "node_type": "http-request",
  "name": "Fetch Customer Data"
}
```

#### configure_node
Sets up node operation and data templates.

**Parameters:**
- `workflow_id` (string, required)
- `node_id` (string, required)
- `operation` (string, required) — Node-specific operation
- `config` (object) — Operation configuration
- `credentials_id` (string, optional) — Credential reference

**Returns:** Configuration validation result

**Example:**
```json
{
  "workflow_id": "wf_123",
  "node_id": "node_456",
  "operation": "POST",
  "config": {
    "url": "https://api.example.com/customers",
    "method": "POST",
    "headers": { "Content-Type": "application/json" }
  }
}
```

#### get_node_type_schema
Gets configuration schema for a node type.

**Parameters:**
- `node_type` (string, required)

**Returns:** JSON schema (input/output fields, validation rules)

#### delete_node
Removes a node from workflow.

**Parameters:**
- `workflow_id` (string, required)
- `node_id` (string, required)

**Returns:** Success/error

#### list_nodes
Lists all nodes in workflow.

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Array of nodes with configuration

### Transition Management

#### add_transition
Creates a link between nodes.

**Parameters:**
- `workflow_id` (string, required)
- `from_node_id` (string, required)
- `to_node_id` (string, required)
- `output_port` (string, optional) — Output name (for conditional nodes)
- `condition` (string, optional) — Expression for conditional transition

**Returns:** Transition ID

**Example:**
```json
{
  "workflow_id": "wf_123",
  "from_node_id": "if_condition_001",
  "to_node_id": "email_smtp_001",
  "output_port": "true",
  "condition": "InputData.status == 'approved'"
}
```

#### update_transition
Modifies an existing transition.

**Parameters:**
- `workflow_id` (string, required)
- `transition_id` (string, required)
- `condition` (string, optional) — Update condition

**Returns:** Updated transition

#### delete_transition
Removes a transition.

**Parameters:**
- `workflow_id` (string, required)
- `transition_id` (string, required)

**Returns:** Success/error

### Execution & Testing

#### execute_workflow
Runs a workflow manually with input data.

**Parameters:**
- `workflow_id` (string, required)
- `input_data` (object) — Initial workflow input
- `timeout_seconds` (integer, optional) — Max execution duration

**Returns:** Execution ID, initial status

#### get_execution_status
Retrieves execution progress and logs.

**Parameters:**
- `execution_id` (string, required)

**Returns:** Status, node outputs, errors, logs

#### cancel_execution
Stops a running workflow.

**Parameters:**
- `execution_id` (string, required)

**Returns:** Success/error

#### get_execution_history
Lists past executions of a workflow.

**Parameters:**
- `workflow_id` (string, required)
- `limit` (integer, optional)
- `status` (string, optional) — Filter by status

**Returns:** Execution records with summary

### Validation & Testing

#### validate_workflow
Checks workflow for errors before deployment.

**Parameters:**
- `workflow_id` (string, required)

**Returns:** Validation result (errors, warnings)

**Common issues detected:**
- Disconnected nodes
- Missing required configuration
- Invalid transitions
- Unresolved credential references
- Type mismatches between nodes

#### test_node_configuration
Validates a single node's configuration.

**Parameters:**
- `node_type` (string, required)
- `config` (object) — Node configuration

**Returns:** Validation result

#### get_available_node_types
Lists all supported node types.

**Returns:** Array of node types with categories and descriptions

## Error Handling

### Common Error Responses

**400 Bad Request**
- Missing required parameters
- Invalid node type
- Malformed configuration

**404 Not Found**
- Workflow not found
- Node not found
- Credential not found

**409 Conflict**
- Workflow already deployed
- Node already exists
- Circular transition detected

**503 Service Unavailable**
- MCP server down
- Database unreachable

## Usage Patterns

### Pattern 1: Create and Configure
```
1. create_workflow(name, description)
2. add_node(workflow_id, "manual-trigger")
3. add_node(workflow_id, "http-request")
4. configure_node(workflow_id, http_node_id, {...config})
5. add_transition(workflow_id, trigger_id, http_node_id)
6. validate_workflow(workflow_id)
7. deploy_workflow(workflow_id)
```

### Pattern 2: Test Before Deploy
```
1. get_workflow(workflow_id)
2. execute_workflow(workflow_id, {test input})
3. get_execution_status(execution_id)
4. Inspect node outputs
5. If OK: deploy_workflow(workflow_id)
6. If errors: update nodes and re-test
```

### Pattern 3: Update Existing Workflow
```
1. Verify workflow is not active (or create new version)
2. update_workflow(workflow_id, {metadata})
3. For each modified node:
   - delete_node(workflow_id, node_id)
   - add_node(workflow_id, new_config)
   - add_transition(...)
4. validate_workflow(workflow_id)
5. Test with execute_workflow
6. deploy_workflow(workflow_id)
```

## Rate Limits

| Operation | Limit | Note |
|-----------|-------|------|
| create_workflow | 10/min | Per tenant |
| execute_workflow | 100/min | Per workflow |
| add_node | 100/min | Per workflow |
| update_workflow | 50/min | Per tenant |

## See Also

- [Node Types Reference](02-node-types.md) — Detailed node configuration
- [Workflow Architecture](01-workflow-architecture.md) — Data flow concepts
- [Integration Patterns](04-integration-patterns.md) — Real-world examples

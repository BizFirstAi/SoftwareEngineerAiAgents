# Create a Basic Workflow

## Overview

This procedure guides you through creating a simple workflow from scratch using the Flow Workflow MCP Server.

> **Correction 2026-12-21 (checked against the backend source).** The tool calls in Steps 2–10 used
> names that do not exist (`create_workflow`, `add_node`, `configure_node`, `add_transition`,
> `validate_workflow`, `execute_workflow`, `get_execution_status`, `deploy_workflow`). Each step now
> has a "Real call" note. The server has 13 tools and **no run, test, validate or deploy tool**:
> running and publishing are the person's steps in the Flow Studio designer. Full list:
> [`06-mcp-server-reference.md`](../../Knowledge/WorkflowAgent/06-mcp-server-reference.md).
> For a quick build use [`fast-build.md`](../General/fast-build.md) §2 instead of this file.

## Prerequisites

- Access to Flow Studio
- Workflow MCP Server available
- Credentials service ready
- Understanding of [WorkflowAgent architecture](../../Knowledge/WorkflowAgent/01-workflow-architecture.md)

## Step 0 — Preflight: MCP Connection & API Key Setup (Required)

> **Correction 2026-12-21:** in Claude in Chrome, first use the Build using AI page's bridge
> (`window.bizfirstAgent.mcp`) as in [`use-page-mcp-bridge.md`](../General/use-page-mcp-bridge.md):
> no API key is needed, and only the person can enable access. The API-key choices below are for
> clients outside the browser. An API key is sent in the `X-Api-Key` header (not `Bearer`) and
> needs the scopes `mcp:workflow:read` and `mcp:workflow:write`.

Before proceeding, confirm that the WorkflowAgent's MCP server tools are available AND set up the API key connection:

1. **Check MCP tools:** call `tools/list` (bridge: `listTools()`) and look for `create_workflow_project`, `add_workflow_node` and `add_connection`. (Correction 2026-12-21: tool names do not start with the server name.)
2. **If tools ARE available:** Continue with Step 1 below.
3. **If tools are NOT available:** Offer the user this choice:

   **How do you want to set up the API key for Flow Studio connection?**
   
   A) **I have an existing API key** - Provide it, I'll use it to connect
   B) **Guide me to create the key** - I'll walk you step-by-step to create one in Passport Admin Dashboard
   C) **Create it for me** - I'll use APIKeyAgent to automatically generate and configure the key (Recommended)

4. Based on user choice:
   - **Choice A:** User provides key → Verify connection → Continue with Step 1
   - **Choice B:** Follow [Procedure/APIKeyAgent/01-create-api-key.md](../APIKeyAgent/01-create-api-key.md) → Return with API key → Continue with Step 1
   - **Choice C:** Launch APIKeyAgent to auto-create → Return with API key → Continue with Step 1

5. **Never substitute:** Do not publish an artifact, HTML page, or standalone file. MCP connection is the ONLY path forward.

## Step-by-Step

### Step 1: Define Requirements
Before creating, document:
- **Purpose:** What does this workflow do?
- **Trigger:** Manual, webhook, schedule, or event?
- **Inputs:** What data does it need?
- **Outputs:** What does it produce?
- **Integrations:** Which external systems?

**Example:**
```
Purpose: Send confirmation email when customer signs up
Trigger: Webhook (from signup form)
Input: { customer_email, customer_name, signup_date }
Output: Email sent confirmation
Integrations: Gmail via OAuth2
```

### Step 2: Create Workflow
> **Real call (Correction 2026-12-21):** `create_workflow_project(projectName: "Customer Signup Email",
> projectDescription: "...")` → keep `processThreadID` and `processThreadVersionID` from the reply.
> There is no `project_id` parameter; the tool creates the project, app, process and thread itself.

Use MCP tool `create_workflow`:

```
create_workflow(
  name: "Customer Signup Email",
  description: "Sends confirmation email when customer signs up via webhook",
  project_id: "project_123"  // optional
)
```

**Output:** Returns `workflow_id: "wf_abc123"`

### Step 3: Add Trigger Node
> **Real call (Correction 2026-12-21):** first `list_node_types(processElementCategoryId: null,
> search: "webhook", page: null, pageSize: null)` to get the `processElementTypeID`, then
> `get_node_type_schema(nodeTypeCode: "webhook-trigger")`, then
> `add_workflow_node(processThreadVersionId, processElementTypeId, processElementKey: "node-1",
> displayName: "Webhook: Customer Signup", positionX: 100, positionY: 200, configuration: null,
> isTrigger: true)` → `processElementID`.

Use MCP tool `add_node`:

```
add_node(
  workflow_id: "wf_abc123",
  node_type: "webhook-trigger",
  name: "Webhook: Customer Signup"
)
```

**Output:** Returns `node_id: "node_webhook_001"`

### Step 4: Add Action Node
> **Real call (Correction 2026-12-21):** `add_workflow_node(..., processElementKey: "node-2",
> displayName: "Send Confirmation Email", positionX: 350, positionY: 200, configuration: null,
> isTrigger: false)`.

Add the main action node (e.g., email):

```
add_node(
  workflow_id: "wf_abc123",
  node_type: "email-gmail",
  name: "Send Confirmation Email",
  position: { x: 400, y: 200 }
)
```

**Output:** Returns `node_id: "node_email_001"`

### Step 5: Configure Action Node
> **Real call (Correction 2026-12-21):** `update_node_configuration(processElementId,
> configurationJson: "<whole config as a JSON string>")`. The keys come from the node's
> `configurationSchema` and its doc in `Knowledge/WorkflowAgent/nodes/`, not from this example.
> The credential is separate: `attach_node_credential(processElementId, credentialId)` outside
> the browser; through the browser bridge it is blocked, so the person attaches it in the designer.

Use MCP tool `configure_node`:

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_email_001",
  operation: "send_message",
  config: {
    to: "{{InputData.customer_email}}",
    subject: "Welcome {{InputData.customer_name}}!",
    body: "Thank you for signing up..."
  },
  credentials_id: "cred_gmail_001"
)
```

### Step 6: Connect Nodes (Add Transition)
> **Real call (Correction 2026-12-21):** `add_connection(processThreadVersionId,
> sourceProcessElementId, sourcePortKey: "main", targetProcessElementId, targetPortKey: "main",
> connectionTypeId: 1, condition: null)` → `connectionID`. Then `get_workflow(processThreadId)`
> to confirm the nodes and edges were saved.

Use MCP tool `add_transition`:

```
add_transition(
  workflow_id: "wf_abc123",
  from_node_id: "node_webhook_001",
  to_node_id: "node_email_001"
)
```

**Output:** Returns `transition_id: "trans_001"`

### Step 7: Validate Workflow
> **Correction 2026-12-21:** there is no `validate_workflow` tool. Validation happens inside the
> write tools: `update_node_configuration` rejects a config that breaks the schema, and
> `save_workflow` runs the workflow validator. Check with `get_workflow(processThreadId)`.

Use MCP tool `validate_workflow`:

```
validate_workflow(
  workflow_id: "wf_abc123"
)
```

**Expected Result:** No errors or warnings

**If errors found:**
- Fix node configuration
- Re-validate
- Repeat until clean

### Step 8: Test Workflow
> **Correction 2026-12-21:** there is no `execute_workflow` tool. This is the **person's step**:
> they open the workflow in Flow Studio (`/designer?workflowId=<processThreadID>`), attach any
> missing credentials, and press **Execute Workflow**. Never report the workflow as tested until
> the person confirms the run result.

Use MCP tool `execute_workflow`:

```
execute_workflow(
  workflow_id: "wf_abc123",
  input_data: {
    customer_email: "john@example.com",
    customer_name: "John Smith",
    signup_date: "2026-09-29"
  },
  timeout_seconds: 30
)
```

**Output:** Returns `execution_id: "exec_xyz789"`

### Step 9: Check Execution Status
> **Correction 2026-12-21:** there is no `get_execution_status` tool. The person reads the result in
> the designer's execution panel or in **Flow Insights** (the runs screen).

Use MCP tool `get_execution_status`:

```
get_execution_status(
  execution_id: "exec_xyz789"
)
```

**Expected:** Status is "Completed", no errors, email sent

**If failed:**
- Review error message
- Fix issue in workflow
- Re-test

### Step 10: Deploy Workflow
> **Correction 2026-12-21:** there is no `deploy_workflow` tool. Activating or publishing is the
> person's step in Flow Studio. The designer saves every edit by itself (there is no Save button).

Once testing passes, use MCP tool `deploy_workflow`:

```
deploy_workflow(
  workflow_id: "wf_abc123"
)
```

**Result:** Workflow is now active and receives webhook triggers

## Common Additions

> **Correction 2026-12-21:** map the calls below to the real tools: `add_node` →
> `add_workflow_node`, `configure_node` → `update_node_configuration` (+ credential attached by the
> person), `add_transition` → `add_connection`. For an If node, the branch is the source port key
> (read it from `outputPortsSchema`), not an `output_port` argument.

### Add Notification (Slack Alert)
After email node:

```
add_node(
  workflow_id: "wf_abc123",
  node_type: "slack",
  name: "Notify Team"
)

configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_slack_001",
  operation: "post_message",
  config: {
    channel: "#signups",
    text: "New signup: {{InputData.customer_name}}"
  },
  credentials_id: "cred_slack_001"
)

add_transition(
  workflow_id: "wf_abc123",
  from_node_id: "node_email_001",
  to_node_id: "node_slack_001"
)
```

### Add Conditional Logic (If Email Valid)
Add if-condition before email:

```
add_node(
  workflow_id: "wf_abc123",
  node_type: "if-condition",
  name: "Is Email Valid?",
  position: { x: 300, y: 150 }
)

configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_if_001",
  config: {
    expression: "InputData.customer_email.includes('@')"
  }
)

add_transition(
  workflow_id: "wf_abc123",
  from_node_id: "node_webhook_001",
  to_node_id: "node_if_001"
)

add_transition(
  workflow_id: "wf_abc123",
  from_node_id: "node_if_001",
  to_node_id: "node_email_001",
  output_port: "true"
)
```

## Workflow Diagram

```
Webhook Trigger
    ↓
(If Valid?) ← if-condition
    ↓
  true
    ↓
Send Email ← email-gmail
    ↓
Notify Team ← slack
    ↓
 Complete
```

## Verification Checklist

- [ ] Workflow created with clear name and description
- [ ] Trigger node configured
- [ ] Action nodes added
- [ ] All transitions connected
- [ ] Credentials configured
- [ ] Validation passes (no errors)
- [ ] Test execution successful
- [ ] Workflow deployed

(Correction 2026-12-21: "Validation passes" = every `update_node_configuration` returned success and
`get_workflow` shows all nodes and edges. "Test execution successful", "Credentials configured" and
"Workflow deployed" are confirmed by the person in the designer, not by an MCP call.)

## See Also

- [02-add-execution-nodes.md](02-add-execution-nodes.md) — Add more node types
- [03-configure-transitions.md](03-configure-transitions.md) — Conditional routing
- [05-test-workflow.md](05-test-workflow.md) — Complete testing guide
- [Knowledge/WorkflowAgent/02-node-types.md](../../Knowledge/WorkflowAgent/02-node-types.md) — Node type reference

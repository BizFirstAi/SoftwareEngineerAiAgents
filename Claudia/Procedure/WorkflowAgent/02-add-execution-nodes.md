# Add and Configure Execution Nodes

> **Correction 2026-12-21 (checked against the backend source).** The calls in this file use tool
> names that do not exist. Use: `add_node` → `add_workflow_node(processThreadVersionId,
> processElementTypeId, processElementKey, displayName, positionX, positionY, configuration,
> isTrigger)`; `configure_node` → `update_node_configuration(processElementId, configurationJson)`
> (whole config as a JSON string, checked against the node type's schema). Look up the type first
> with `list_node_types` and `get_node_type_schema(nodeTypeCode)`. The config keys shown below are
> examples only; the real keys are in `configurationSchema` and in
> `Knowledge/WorkflowAgent/nodes/` (folder not created yet). A credential is not a
> config field: `attach_node_credential` (blocked through the browser bridge, so the person attaches
> it in the designer). There is no `validate_workflow`, `execute_workflow` or
> `get_execution_status` tool: running a node or a workflow is the person's step in the designer.
> Reference: [`06-mcp-server-reference.md`](../../Knowledge/WorkflowAgent/06-mcp-server-reference.md).

## Overview

Guide for adding and configuring different node types to workflows.

## Adding a Node

### Basic Add Node Call

```
add_node(
  workflow_id: "wf_abc123",
  node_type: "http-request",
  name: "Fetch API Data",
  position: { x: 500, y: 300 }
)
```

Returns: `node_id: "node_http_001"`

### Common Node Types to Add

| Node Type | Use Case | Credentials |
|-----------|----------|-------------|
| `manual-trigger` | User-initiated | None |
| `webhook-trigger` | External webhook | None |
| `schedule-trigger` | Scheduled execution | None |
| `http-request` | REST API | Optional (bearer token) |
| `email-smtp` | SMTP email | Required |
| `email-gmail` | Gmail | Required (OAuth2) |
| `slack` | Slack integration | Required (bot token) |
| `if-condition` | Branching logic | None |
| `loop` | Iterate over data | None |
| `code-execute` | Custom script | None |
| `flow-ai-agent` | AI-powered logic | Required (LLM) |

## Configuring Each Node Type

### HTTP Request

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_http_001",
  operation: "POST",
  config: {
    url: "https://api.example.com/data",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer {{credentials.api_key}}"
    },
    body: {
      name: "{{InputData.name}}",
      email: "{{InputData.email}}"
    }
  },
  credentials_id: "cred_api_001"
)
```

### Email (SMTP)

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_email_001",
  operation: "send_message",
  config: {
    to: "{{InputData.recipient_email}}",
    cc: "manager@company.com",
    subject: "Order Confirmation #{{InputData.order_id}}",
    body: "Thank you for your order..."
  },
  credentials_id: "cred_smtp_001"
)
```

### Email (Gmail)

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_gmail_001",
  operation: "send_message",
  config: {
    to: "{{InputData.customer_email}}",
    subject: "Your Receipt",
    body: "Order details..."
  },
  credentials_id: "cred_gmail_001"
)
```

### Slack

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_slack_001",
  operation: "post_message",
  config: {
    channel: "#notifications",
    text: "New order: {{InputData.order_id}} for {{InputData.customer}}",
    thread_ts: "{{nodes.previous_node.output.thread_id}}"
  },
  credentials_id: "cred_slack_001"
)
```

### If Condition

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_if_001",
  config: {
    expression: "InputData.amount > 100"
  }
)
```

Supports: `>`, `<`, `==`, `!=`, `&&` (and), `||` (or), `.includes()`, `.length`

### Loop

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_loop_001",
  config: {
    input_array: "{{InputData.items}}",
    iteration_variable: "current_item"
  }
)
```

### Code Execute

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_code_001",
  config: {
    code: `
      const total = InputData.items.reduce((sum, item) => sum + item.price, 0);
      return {
        total: total,
        item_count: InputData.items.length,
        average: total / InputData.items.length
      };
    `
  }
)
```

### Flow AI Agent

```
configure_node(
  workflow_id: "wf_abc123",
  node_id: "node_ai_001",
  operation: "reason",
  config: {
    strategy: "tools",
    prompt: "Analyze this customer feedback and classify sentiment",
    system_prompt: "You are a sentiment analyzer...",
    max_iterations: 5
  },
  credentials_id: "cred_llm_001"
)
```

## Node Output Variables

After configuring a node, reference its output:

```
{{nodes.Fetch_API_Data.output.status}}
{{nodes.Send_Email.output.message_id}}
{{nodes.Analyze_Feedback.output.sentiment}}
```

## Validation

> **Correction 2026-12-21:** no `validate_workflow` tool exists. `update_node_configuration` validates each config when you write it (it fails with `errors` and writes nothing). Then read back with `get_workflow(processThreadId)`.


After configuring each node:

```
validate_workflow(
  workflow_id: "wf_abc123"
)
```

**Look for errors:**
- Missing required configuration
- Invalid field references
- Type mismatches

## Testing Single Node

> **Correction 2026-12-21:** no MCP tool runs a node or a workflow. Ask the person to open the workflow in Flow Studio and run the selected node (node Run) or press **Execute Workflow**, then tell you the result. Never report a node as tested without that.


Test a node in isolation:

```
execute_workflow(
  workflow_id: "wf_abc123",
  input_data: { /* test data */ },
  timeout_seconds: 30
)

get_execution_status(execution_id)
```

Inspect node output in execution logs.

## Common Mistakes

### Missing Credentials ID

> **Correction 2026-12-21:** there is no `credentials_id` config field. Check `requiresCredentials` from `get_node_type_schema`; the credential is attached with `attach_node_credential` (outside the browser) or by the person in the designer.

**Error:** "Credential not found"
**Fix:** Ensure credentials exist and `credentials_id` is correct

### Invalid Variable Reference
**Error:** "Variable not found"
**Fix:** Check spelling, ensure variable is set before reference

### Type Mismatch
**Error:** "Expected array, got object"
**Fix:** Check input data type; use code-execute to transform if needed

### Circular References
**Error:** "Circular dependency"
**Fix:** Ensure nodes don't reference their own output

## See Also

- [01-create-basic-workflow.md](01-create-basic-workflow.md) — Basic workflow creation
- [03-configure-transitions.md](03-configure-transitions.md) — Connect nodes
- [Knowledge/WorkflowAgent/02-node-types.md](../../Knowledge/WorkflowAgent/02-node-types.md) — Node reference
- [Knowledge/WorkflowAgent/06-mcp-server-reference.md](../../Knowledge/WorkflowAgent/06-mcp-server-reference.md) — MCP API

# Workflow Tester

Tests Flow Studio node types and workflows: node test rounds, workflows built through MCP, and
AI Agent nodes.

| | |
|---|---|
| **Studio** | Flow Studio |
| **Pick this agent when** | the user asks to test a node type, a workflow or the Workflow MCP tools |
| **MCP server** | `BizFirst.Ai.Mcp.Tools.Workflow` |

This file is an index only. It uses the same knowledge as the
[Workflow Agent](../../Builders/WorkflowAgent/AGENT.md). Start with
[`testing/nodes-testing-README.md`](testing/nodes-testing-README.md).

**Main test suite (updated 2026-12-21):** the BizFirstAI Test Platform repo
(internal) holds the maintained Flow Studio, Flow Insights and
execution-node suites. Use it first; the material in this folder is older. Paths below are inside
that repo:

| Suite | Path | What is there |
|---|---|---|
| Flow Studio | `050-suites/010-products/flow-studio/` | 77 use cases in `030-usecases/` (FunctionalityReview 40, SecurityReview 20, CodeReview 7, DataReview 5, UI 5); fixtures and setup in `060-input/`; round results in `040-consolidated/` |
| Flow Studio known issues | `.../flow-studio/020-information/03-known-issues-and-doc-drift.md` | Register of every finding with status (OPEN, FIXED-IN-SOURCE, FIXED-LIVE, OPEN-DECISION). Sections are dated and appended; read the newest section for an ID before trusting an older row |
| Flow Studio learnings | `.../flow-studio/020-information/learnings-log.md`, `role-access-matrix.md` | Dated lessons; who may create, save and run |
| Flow Insights (runs screen) | `050-suites/010-products/flow-insights/` | 15 use cases; its known-issues file said the app was not deployed at the last check (2026-12-06), so most cases were blocked |
| Execution nodes | `050-suites/030-executionNodes/` | One folder per node (39); shared how-to in `020.global-information/` (designer how-to, how to run a feature test); global agents in `050.global-agents/` (feature test, consolidated workflow, node sync, doc generator: designs, not all run yet); global config-screen tester in `040.global-node-tester/` |

**What the Workflow MCP server can and cannot test (verified 2026-12-21).** The 13 tools build and
read back a workflow; none runs, tests or deploys one (table:
[`06-mcp-server-reference.md`](../../../Knowledge/WorkflowAgent/06-mcp-server-reference.md)). So an
MCP test checks the build round trip (`create_workflow_project` → nodes → connections →
`get_workflow`), schema rejection by `update_node_configuration`, and error replies
(`{success:false, errors}`). Runs happen in the designer (**Execute Workflow**, or node Run for one
node) and are read in the execution panel or Flow Insights. Through the browser bridge,
`delete_*` and `*credential*` tools are blocked, so tests of `delete_workflow_node`,
`delete_connection` and `attach_node_credential` need an API-key or agent-key client
(`X-Api-Key`, scopes `mcp:workflow:read|write`).

**Lessons from the Test Platform to apply (from the files above, last commit 2026-12-16):**
- The designer has no Save button; it saves every edit by itself. A cold load can take up to 60 s.
- Trust the stored run status (status endpoint, Flow Insights), not the live event: a failed run
  once showed as COMPLETED 100 percent on the dashboard (FS-R2-1).
- The HTTP Request node's outbound policy refuses `http://` URLs ("use https"); test with https.
- The workflow save has no concurrency check and deletes stored nodes missing from the payload, so a
  stale save removes another editor's new node (MU-08). Before `save_workflow`, always call
  `get_workflow` and send the full current set.
- Roles: create and save need TenantAdmin; running needs WorkflowExecutor; a developer or operator
  role alone is refused.
- Still open at the last commit: the run retry endpoint returns 404 (FS-AZ-5).

Record a new defect in the Test Platform's known-issues file for the app, not only here.

## Procedure

[`Procedure/WorkflowAgent/build-and-verify-workflow-via-mcp.md`](../../../Procedure/WorkflowAgent/build-and-verify-workflow-via-mcp.md):
build a workflow through MCP and verify it at the MCP, database and UI levels. Quick build path:
[`fast-build.md`](../../../Procedure/General/fast-build.md) §2.

## Test material in this folder

| File | What it is |
|---|---|
| [`testing/nodes-testing-README.md`](testing/nodes-testing-README.md) | Overview of node testing |
| [`testing/01-Getting-started/index.html`](testing/01-Getting-started/index.html) | Getting started |
| [`testing/02-guidelines.md`](testing/02-guidelines.md) | Bootstrapping node testing for a new node type |
| [`testing/globals.md`](testing/globals.md) | Shared facts used by every node test |
| [`testing/testing-flow-studio-ai-agent.md`](testing/testing-flow-studio-ai-agent.md) | Manually testing an AI Agent node in Flow Studio |
| [`testing/elasticsearch/`](testing/elasticsearch/README.md) | Elasticsearch node: test plan, test rounds, workflow build, lessons |
| [`testing/odoo/`](testing/odoo/README.md) | Odoo node: test plan, credential model, lessons |
| [`test-results/sample-workflow-mcp-test/`](test-results/sample-workflow-mcp-test/) | First end-to-end Workflow MCP write-path test |
| [`nodetype-test/nodetypetestagent.md`](nodetype-test/nodetypetestagent.md) | Node Certification Agent (ported 2026-11-12) — given a node category, builds one isolated workflow per node and certifies PASSED/FAILED/BLOCKED/TIMEOUT/SKIPPED. **Unproven**: its first dry run (category "Notification", 2026-11-07/08) stalled at Step 2 — see its own §6b before trusting a "certified" claim |

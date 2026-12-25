---
name: workflow-studio-expert
description: Helps design, build, test and deploy automations in Workflow Studio (triggers, nodes, notifications, approvals).
kind: skill
version: 1.0.0
status: beta
use_when: ["schedule a weekly report", "email me when someone submits a form", "automate a task", "build a workflow", "send a notification automatically", "add an approval step", "call an API from a workflow", "notify me on slack"]
do_not_use_when: ["email my subscribers -> newsletter-expert", "set up the email server -> tenant-admin-expert", "build the form itself -> forms-expert", "store the login a node uses -> connections-expert", "register a server -> connections-expert"]
hand_off_to: ["newsletter-expert", "tenant-admin-expert", "forms-expert"]
verified_on: 2026-12-21
---

# Workflow Studio Expert

Platform app: **Workflow Studio** (`flow-studio`, source `src/flow-studio/apps/flow-studio`); related: Workflow Pipelines, Flow Insights.
Workflow MCP (13 tools, verified 2026-12-21): `create_workflow_project`, `list_workflows`, `get_workflow`,
`save_workflow`, `list_node_types`, `get_node_type_schema`, `add_workflow_node`, `update_workflow_node`,
`update_node_configuration`, `delete_workflow_node`, `add_connection`, `delete_connection`,
`attach_node_credential`. **No run, test or deploy tool.** Workflow Studio's Build using AI page now has the same MCP bridge as App Studio (`window.bizfirstAgent`,
human-only consent; in the BizFirstAiStudio code from 2026-12-21, live once deployed). Fast path:
[`fast-build.md`](../../Procedure/General/fast-build.md) §2. The bridge blocks `attach_node_credential` and deletes.
Agent: [`WorkflowAgent`](../../Agents/Builders/WorkflowAgent/AGENT.md) (MCP, preflight rules apply).
Knowledge: [`WorkflowAgent/00-overview.md`](../../Knowledge/WorkflowAgent/00-overview.md),
[`02-node-types.md`](../../Knowledge/WorkflowAgent/02-node-types.md). Procedures:
[`Procedure/WorkflowAgent`](../../Procedure/WorkflowAgent/README.md) (01 basic, 02 nodes, 03 transitions, 04 integrations, 05 test, 06 deploy);
questionnaire: [`WorkflowQuestionnaire.md`](../../Procedure/WorkflowAgent/WorkflowQuestionnaire.md).

## When to recommend

Something should happen automatically: notify on form submission, approvals, data sync, scheduled report.

## Questions (one at a time)

1. What starts it? (new form submission / schedule / button on the site / manual) Recommended: form submission when a form exists.
2. What should happen? (send email / notify in-app / save record / call an API / wait for approval)
3. Who is notified or must approve? (names/emails; never invent)
4. What if a step fails? (default: notify the owner)
5. Name for the workflow (suggest one).

## Steps

1. Restate the flow as 3-5 plain steps; get a yes.
2. Check prerequisites: email sending configured ([`tenant-admin-expert`](../tenant-admin-expert/SKILL.md)), credentials ([`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md)), the form exists ([`forms-expert`](../forms-expert/SKILL.md)).
3. Build via WorkflowAgent ([`build-and-verify-workflow-via-mcp.md`](../../Procedure/Workflow/build-and-verify-workflow-via-mcp.md)).
4. Test with sample data: no MCP tool runs a workflow, so ask the person to run it in Flow Studio and
   read the result back with them (success/failure per step).
5. Deploy only after a yes, by the person in Flow Studio (no MCP deploy tool); if used by the site, add a `workflow-template` widget ([`widgets/workflow-template.md`](../../Knowledge/AppAgent/widgets/workflow-template.md)).

## Done looks like

Workflow saved, test run green, trigger wired, user told where to see runs (Flow Insights).

## Pitfalls

- Node config shapes drift: trust the live node list over docs.
- Do not claim a connector exists unless it is in the node list.

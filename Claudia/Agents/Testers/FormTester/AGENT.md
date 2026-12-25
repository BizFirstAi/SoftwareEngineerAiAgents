# Form Tester

Tests Atlas Forms control types and the Atlas Forms MCP tools by building real forms and checking
how they render.

| | |
|---|---|
| **Studio** | Form Studio |
| **Pick this agent when** | the user asks to test a form, a control type or the Atlas Forms MCP tools |
| **MCP server** | `BizFirst.Ai.Mcp.Tools.AtlasForms` |

This file is an index only. It uses the same knowledge as the
[Form Developer](../../Builders/FormDeveloper/AGENT.md). Start with
[`Knowledge/Form/atlas-forms-rag/v2/00-overview.md`](../../../Knowledge/Form/atlas-forms-rag/v2/00-overview.md).

> **Correction 2026-12-21:** the Form Developer link above is stale (the folder was renamed). Use
> [FormAgent](../../Builders/FormAgent/AGENT.md).

**Main test suite:** the BizFirstAI Test Platform repo (internal)
holds the maintained form suites: `050-suites/010-products/atlas-forms-studio/` (Form Studio, 12
use cases), `050-suites/010-products/atlas-form-portal/` (Forms Web Portal), the App Studio
`element.form-widget` use case, and `050-suites/030-executionNodes/form/` (workflow Form node).
Each suite lists its open defects in `020-information/03-known-issues-and-doc-drift.md`; read it
before testing and add new defects there. What it found so far, and the gaps (no MCP tool suite):
[`Knowledge/Form/test-platform-findings.md`](../../../Knowledge/Form/test-platform-findings.md).

How to reach the tools (2026-12-21): relative `/mcp`; scopes `mcp:atlas-forms:read`/`write`.
Form Studio's Build using AI page has no MCP bridge; from Chrome use App Studio's or Workflow
Studio's Build using AI page bridge. **No MCP tool submits or tests a form**: check rendering and
submission in Form Studio (`/forms/{FormID}/preview`) or in an App Studio `form` widget. Tool list:
[`atlas-forms-tools-reference.md`](../../../Knowledge/Form/mcp-servers/atlas-forms-tools-reference.md).

## Procedure

[`Procedure/Form/testControlViaMcp@agent.md`](../../../Procedure/Form/testControlViaMcp@agent.md):
test one or more control types through MCP and Form Studio.

## Test material in this folder

| Folder | What it is |
|---|---|
| [`test-results/test1-mcp-coverage/`](test-results/test1-mcp-coverage/) | Atlas Forms MCP tool coverage run with screenshots (all 15 tools) |
| [`test-results/test2-control-reference/`](test-results/test2-control-reference/) | Control reference pages built from real rendered controls |

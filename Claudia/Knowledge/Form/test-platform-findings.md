# Forms — Findings from the BizFirstAI Test Platform

Read 2026-12-21 from the internal BizFirstAI Test Platform repo (commit of 2026-12-16). The
Test Platform is the maintained test source; this page is a short map, not a copy. When the two
differ, the Test Platform wins.

## Where the form suites are

| Suite (under `050-suites/`) | What it covers |
|---|---|
| `010-products/atlas-forms-studio/` | Form Studio app (port 6121). 12 use cases in 5 groups: CodeReview (JSON-schema validation rules, Flow Studio orchestrator wiring), DataReview (orphan form definitions, record schema-version consistency), FunctionalityReview (form CRUD lifecycle, record submission and schema-version tag, Flow Studio hand-off), SecurityReview (`apiActions` injection risk, record tenant isolation), UI (designer canvas, form records, settings). Still a round-0 skeleton: `020-information/00-testing-round-1-instructions.md` says what a full round needs; no `certification.html` yet |
| `010-products/atlas-form-portal/` | Forms Web Portal (port 6125): dashboard filters, forms API list/search/paging and validation, anonymous and role scope, fixed-defect regression. Has a round-2 report |
| `010-products/app-studio/030-usecases/FunctionalityReview/element.form-widget/` | A form placed in an App Studio site through the `form` widget |
| `030-executionNodes/form/` | The workflow Form (human-in-the-loop) node and its Atlas Form seeds |

Each suite keeps its defects in `020-information/03-known-issues-and-doc-drift.md`.

## Known issues that affect form agents (as of 2026-12-21)

| ID | Where | Status | What it means for you |
|---|---|---|---|
| D-AFP-8 | Form Portal | OPEN | Form submit accepts an unknown FormID. Do not treat a successful submit as proof the form exists |
| D-AFP-7 | Form Portal | Intended | Submit and delete need TenantAdmin; a regular user gets 403 |
| D-AFP-4 | Form Portal | Deployed fix | Node-config forms are hidden from the dashboard list. Most `Atlas_Forms` rows are node-config forms with a different schema shape |
| D-AFS-1 | Form Studio | Fixed in config | Form Records failed with 405 when `VITE_ATLAS_API_BASE_URL` was missing. If records fail to load, check both API base URL settings |
| D-AFS-3 | Form Studio | Open, cosmetic | Old title "Atlas Forms" still shows on some screens until rebuilt. The app is now named **Form Studio** (rename note 2026-12-11) |
| Form node 1-4 | Form node | Open | Seed vs code config-key drift (`assignee`/`assignedTo`, `formSchema`/`form_schema`) and three competing Atlas Form seeds for one node |

## Gaps the Test Platform does not cover yet

- **No suite tests the 15 Atlas Forms MCP tools.** This folder's own run
  (`Agents/Testers/FormTester/test-results/test1-mcp-coverage/`, all 15 tools in one session) is
  the only MCP coverage. Re-run it after tool changes.
- No suite covers the control types added since 2026-08 (`credential-lookup`, `server-pagination`).
- No MCP tool submits or tests a form, so submission tests must go through the UI or the forms API.

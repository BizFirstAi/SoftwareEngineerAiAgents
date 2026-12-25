# App Studio — Findings from the BizFirstAI Test Platform

Live test results that change how AppAgent builds or what it tells the user. Source: the
BizFirstAI Test Platform repo (internal, not
reachable from a browser agent), App Studio suite `050-suites/010-products/app-studio/`. Each row
names its source file and date. **Live code and a live check win over this page**: if a finding no
longer reproduces, say so and update this file.

## What the Test Platform is

The internal test platform for BizFirstAI: knowledge, test definitions and agents that certify
Flow Studio execution nodes feature by feature (about 680 per-feature test agents: Redis, Mailgun,
IPFS, Slack, SQL databases, Odoo and more) and that test each product app (`050-suites/010-products/`,
about 45 apps including App Studio and App Player). Its App Studio suite has about 50 use cases
(create app and templates, pages, elements, theme, SEO, publish, delete cascades, Build with AI)
and the round-2 redesign matrix run of 2026-12-12/13 (248 rows: 144 PASS, 18 FAIL, 6 BLOCKED,
79 NOT-RUN). Its working rules match ours: live code is the source of truth, every fact is
written once at its widest scope, agents never type passwords and never act on shared data
without a go-ahead.

## Build with AI and the MCP bridge (verified in code 2026-12-21)

| Finding | What the agent does |
|---|---|
| MCP access is **off by default**; only a person can enable it (trusted click + browser confirmation, `app-studio-designer/src/buildWithAi/humanConsent.ts`). It resets on every page reload. | Ask the user to select "Enable agent MCP access for this session" and confirm; never press it yourself. See [`use-page-mcp-bridge.md`](../../Procedure/General/use-page-mcp-bridge.md). |
| The bridge **blocks** `delete_*`, `destroy_*`, `purge_*` and any `*credential*` tool (`agentMcpBridge.ts`). | No deletes through the browser. Replace and hide (`display:none`) instead. |
| The page prompt requires reading the agent's design/style docs in full and confirming styling in the real **App Player** with a hard reload. | Never report styling as done from the designer canvas alone. |
| Use case `UI/build-with-ai.page-and-mcp-bridge` (created 2026-12-11) is still **NOT-RUN**. | The consent and bridge flow has no recorded live test pass yet. |

## Live defects that affect AI-built sites (round 2, 2026-12-11 to 12-13)

Sources: `020-information/03-known-issues-and-doc-drift.md`,
`040-consolidated/round2-final-matrix-run-2026-12-12.md`. Local build: designer 6109, App Player 6130.

| ID | Severity | Finding | Impact for AppAgent |
|---|---|---|---|
| D-AS-R2-B1 | Medium | A saved app theme (App Config ▸ Theme ▸ preset ▸ Save Theme) never renders on the designer canvas | Judge colours in App Player, not on the canvas. Set the palette with the MCP tool `set_app_theme` ([`05-style-and-theme.md`](../../Procedure/AppAgent/05-style-and-theme.md)) and verify it in the Player |
| D-AS-R2-B6 | Medium | Removing a widget soft-deletes only the placement; the library widget stays (orphan) | Expect orphan widget rows after replace-and-hide; don't promise a clean database |
| D-AS-R2-B7 | Medium | "Row (side by side)" set on the page-controlled content section is stored app-wide and changes **every page** | Don't use section-level row layout for one page; build side-by-side layouts inside a content widget |
| CAP-WT-01 | High (env) | Form & data list widgets show no data: the renderer posts to the page origin (`/api/v1/atlas/form-data/by-form`, HTTP 405) instead of the API host | Verify a form widget shows data in App Player before calling it done; report it if not |
| CAP-ADD-12 / CAP-SEC-11 | Medium | Actions guarded by `LastModifiedOn` fail with 409 ConcurrentModification when stored milliseconds don't end in 0 (header designs, section delete) | A 409 from a section/header change may be this bug, not a real conflict: re-read and retry once, then report |
| CAP-WT-08 | Low | Agent gallery card titles are almost invisible on the dark default canvas (light text on white cards) | Check workflow/agent cards' contrast in App Player |
| — | env | Public apps are **off** in that environment; AI text assist returns 503 `ProviderNotConfigured` | A new app stays private; don't promise a public link or AI text assist without checking |
| R3-S1 / R3-S2 | Medium | Notification bell and SignalR hub called the page origin (405); fixed in source 2026-12-08, needs a deploy | If live chat/notifications fail in a fresh deployment, suspect a stale frontend build |
| AS-4 observation (2026-12-21) | Low (perf) | The designer freezes for 10–20 s after several media widgets are added quickly | Pause between media widgets; reload the designer if it hangs; judge the result in App Player |
| AS2-DEF-03 | Low (product decision) | Deleting an app leaves its same-named project behind | Don't promise the project is removed with the app |
| QA A1–A4 (2026-12-17, internal QA open-issues list) | Open | The AI chat element stays on "Thinking..." with no error, its properties panel says "Failed to load widget", its chooser lists execution templates rather than agents, and runs fail with ERR-ROUTING-001 | Don't promise a working AI chat widget on a site until the user has tested it |
| D-DAL-4 (Digital Assets Library suite) | Low, open | Public asset URLs are built from the request Host header (no canonical public base URL) | An asset link copied from one host may not work on another; check image links in App Player |
| D-DAL-5 (Digital Assets Library suite) | High, fixed, retest pending | Collection updates returned 200 but saved nothing | Re-check a collection rename in the Library before relying on it |

The Documentation repo now keeps a shared `KNOWN-ISSUES.md` (rule 13 in its `.claude/claude.md`, 2026-12-21): read its Open rows for your area before you start.

## Using the Test Platform's suite as AppTester

The App Tester agent can reuse the suite's use cases (`030-usecases/<Category>/<name>/usecase.md`,
with steps, expected results and read-only verification SQL) and its global review agents
(`050-suites/010-products/050.global-agents/`: code, data, functionality, security, UI review and
doc generator). Runs write to tracked `agent-run/` folders with a mandatory secret scan. Destructive
steps run only on the suite's sandbox fixture app, never on shared apps.

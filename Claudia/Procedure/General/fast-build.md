# Fast build: a website or a workflow in a few minutes (MCP only)

Use this when the person wants a result quickly. It replaces the long guided flows: **one question,
then build**, with exact tool calls (verified against the backend source on 2026-12-21). Every write
goes through MCP; the UI is only for showing results. Never offer or build a standalone page.

## 0. Connect (both studios, 1 minute)

1. The person opens the **Build using AI** page in **App Studio** (for a website) or **Workflow
   Studio** (for a workflow). Both pages have the "Agent connection (MCP)" card.
2. If the card says "Not enabled yet", ask the person to select "Enable agent MCP access for this
   session" and confirm. Never press it yourself. Then call
   `await window.bizfirstAgent.mcp.status()` until `connected: true`.
3. `await window.bizfirstAgent.mcp.listTools()` once. Keep the schemas; don't re-list.
4. Keep this tab on the Build using AI page. Open previews in a **second** tab.

Call rules (all tools): send **every** key in the tool's `inputSchema`; `null` = "unchanged/none";
`0`, `false`, `""`, `"{}"` overwrite. A failure can come back as `{success:false, errors}` (the bridge
throws it as an Error): read the message, fix the argument, retry once. The bridge refuses
`delete_*`, `destroy_*`, `purge_*` and anything with `credential`; don't try them.

## 1. Website (App Studio, about 15–25 calls)

**Ask once** (numbered, with defaults): "Business name and one line about it? Pages (default:
Home, About, Services, Contact)? Main colour (default: pick one for the business)? Phone/email for
contact?" Use only facts the person gives; never invent testimonials, prices or addresses.

| # | Call | Notes |
|---|---|---|
| 1 | `create_project_with_app(name, description, projectTypeID: null)` | → `appID` |
| 2 | `update_app(appID, name: null, description: null, appCode: "<short-slug>")` | slug used in the Player URL |
| 3 | `set_app_theme(appID, theme: "{\"color-primary\":\"#..\",\"bg\":\"#..\",\"text\":\"#..\",\"text-muted\":\"#..\"}", strict: null)` | short keys only; tell the person each item in `adjustments`. **Always send `text-muted`.** The server never derives or contrast-checks it: it stays at the dark-theme default `#9a9ab0`, which is only 2.5:1 on a light background (AA needs 4.5:1). Pick one that is at least 4.5:1 on both `bg` and the derived `bg-panel` (for example `#6b5444` on cream `#fbf5ec`: 6.5:1) |
| 4 | `create_section(appID, "header", "header", false)`, `create_section(appID, "main", "main", true)`, `create_section(appID, "footer", "footer", false)` | sections must exist before widgets |
| 5 | `create_page(appID, name, title, slug, parentPageID: null, …)` per page | → `pageID`; first page = Home |
| 6 | `update_page(appID, pageID, null, null, null, showInMenu: true, menuLabel, displayOrder: n, isDefault: <Home?>)` per page | `create_page` leaves pages out of the menu |
| 7 | `create_widget(appID, "page-navigation", "Menu", "{\"orientation\":\"horizontal\"}", "header", appPageID: null)` | site-wide (`null` page); replaces the fixed menu bars; its own five `--color-*` variables are **not** set by `set_app_theme` (the tool says so), but its link text **does** follow the theme's `text-muted`; so seed `text-muted` in step 3, then check the link colour in the Player (see "Check before you report") |
| 8 | `create_widget(appID, "content", "<Page> hero", "{\"content\":\"<html>\",\"format\":\"html\"}", "main", appPageID: <pageID>)` per page section | plain HTML only: **no `<style>`, no `allowScripts`** (rejected) |
| 9 | `update_widget_placement(appID, widgetPlacementID: <appWidgetID>, styleConfiguration: "{…camelCase…}", widgetStyle: null, widgetCss: null, displayOrder: n, showInNav: null, navPosition: null)` | padding/background per section; values may not contain `{ } @`. Add `lineHeight: "1.75"` to text sections (it cascades; checked 2026-12-25). `fontSize` on the placement does **not** reach `p`, `li` or `h1` (they stay 14 px / 28 px), so don't rely on it for bigger text |
| 10 | Footer: one `content` widget in `"footer"`, `appPageID: null` | contact deep links `tel:` / `mailto:` |
| 11 | `list_pages(appID)`, `list_widgets_in_app(appID)` | read back; fix anything missing |

Then open `/{appCode}/page/{slug}?tenantID=<tenant>` in the second tab with a hard reload and check
each page.

**Check before you report (a professional, responsive result):**

- Every page at desktop width **and** at about 390 px. Chrome will not narrow a window much below
  1500 px, so view the Player URL inside a 390 px-wide iframe from a blank tab. At 390 px the header
  should stack, the menu should collapse to a hamburger, and nothing should scroll sideways.
- Text contrast on every background: read the computed colour of the nav links, a body paragraph and a
  caption on each page, and compare with the background (4.5:1 for normal text). Do not judge by eye.
- If the Player stays on "Loading…", test the backend (`https://localhost:10001/`) before suspecting sign-in or the build: a hung backend looks the same.
- A hero on every page, sections that alternate `bg` and `bg-panel`, and every `displayOrder` set.
- Any fact the person did not give (address, phone, email, hours, prices) is shown as a visible
  placeholder such as "[add phone]", and you list those placeholders in your report.

Images: the person copies a Public asset URL from the Digital Assets Library
([`digital-assets-media-expert`](../../Skills/digital-assets-media-expert/SKILL.md)); no MCP tool uploads.
Publishing is the person's step (designer Publish); no MCP tool publishes. Deeper styling rules:
[`05-style-and-theme.md`](../AppAgent/05-style-and-theme.md).

## 2. Workflow (Workflow Studio, about 8–15 calls)

**Ask once**: "What starts it (form submission / schedule / manual / webhook)? What should happen,
step by step? Who gets notified (exact emails)?" Restate it as 3–5 steps and get a yes.

| # | Call | Notes |
|---|---|---|
| 1 | `create_workflow_project(projectName, projectDescription)` | reply has `processThreadID` and `processThreadVersionID` (capital ID); pass them as the `processThreadId` / `processThreadVersionId` arguments below |
| 2 | `list_node_types(processElementCategoryId: null, search: "<word>", page: null, pageSize: null)` per needed step | ~107 types; search by word ("email", "schedule", "webhook", "ai") |
| 3 | `get_node_type_schema(nodeTypeCode)` once per distinct type | note required fields and `RequiresCredentials` |
| 4 | `add_workflow_node(processThreadVersionId, processElementTypeId, processElementKey: "node-1", displayName, positionX, positionY, configuration: null, isTrigger)` per node | trigger first (`isTrigger: true`); space nodes ~250px apart on X |
| 5 | `update_node_configuration(processElementId, configurationJson)` per node | validated against the schema; fix and retry if rejected |
| 6 | `add_connection(processThreadVersionId, sourceProcessElementId, sourcePortKey: "main", targetProcessElementId, targetPortKey: "main", connectionTypeId: 1, condition: null)` per edge | send every key, `null` if unused |
| 7 | `get_workflow(processThreadId: <processThreadID>)` | confirm nodes and edges round-trip |

Then tell the person, in one list: which nodes need a credential (from `RequiresCredentials`; the
bridge cannot attach credentials, so they attach them in the designer), and that they should open the
workflow in Workflow Studio and **run it once**. There is no run, test or deploy tool: never report a
workflow as tested until the person confirms the run result. Background:
[`build-and-verify-workflow-via-mcp.md`](../Workflow/build-and-verify-workflow-via-mcp.md),
node docs in `Knowledge/WorkflowAgent/nodes/`.

## Speed rules

- One question up front with defaults, not one per step. Build, then show, then adjust.
- Read only this file plus what a step needs (a widget doc, a node schema). Don't re-read indexes.
- Don't re-list tools or re-fetch schemas you already have.
- Batch independent calls (e.g. all `create_page` calls) in one script run:
  `for (const p of pages) ids.push(await window.bizfirstAgent.mcp.call('create_page', {...}))`.
- Report the result as a short list: what was built, the preview link, and the person's remaining
  steps (publish / attach credentials / run).

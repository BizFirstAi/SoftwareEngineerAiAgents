# App Studio editor: final visual verification against the mockup

**Date:** 2026-12-12 (finished 2026-12-13)
**Build verified:** designer `http://localhost:6109`, bundle **`/assets/index-BAeez5A6.js`**; published App Player `http://localhost:6130` (bundle `index-C-n9RLmV.js`); API `https://localhost:10001`. Nothing new was deployed during the run. Review-fix agents were editing code in parallel, so their changes are not in this build.
**Reference:** [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html) (SHA-256 `11A82018…08FD4`, unchanged since the doc-14 capture), [`14-mockup-parity-and-usability-gaps.md`](14-mockup-parity-and-usability-gaps.md) §2 / §4 / §5, and [`13-final-design-and-architecture.md`](13-final-design-and-architecture.md) §6 IA.
**Scope rule:** the visual look is the new App Studio design (ui-patterns, `--bf-*` tokens). Colours are not compared with the mockup. This review compares behaviour, layout, IA, wording, affordances and click counts.

**Method**
- Headless Chrome (Playwright 1.65.1, `channel: chrome`, ignoreHTTPSErrors) at 1440×900 and 1024×768, signed in through Passport.
- Edits were made only on sandbox app **#1155 "Aswathy Redesign Sandbox"**. App #1053 was not opened.
- Screenshots are in [`15-evidence-final-2026-12-12/`](15-evidence-final-2026-12-12/):
  - `NN-…-live.png` was captured on this build.
  - `NN-…-mockup.png` is the matching mockup frame. Because the mockup file is byte-identical, these frames were carried over from the doc-14 mockup run.
- The anonymous check of the published app ran in a separate browser context with no stored state.

**Result counts**

| Set | PASS | PARTIAL | FAIL | Total |
|---|---|---|---|---|
| §2 open gaps (doc 14) | 30 | 15 | 0 | 45 |
| §5 better-than-mockup items | 17 | 0 | 0 | 17 |
| Core flows (§4 below) | 24 | 6 | 2 | 32 |

PARTIAL also covers four items that could not be exercised in headless Chrome or on #1155: GAP-06 restore, GAP-12 region grid, and the drop line for GAP-35 and GAP-60. The note on each row says when this applies.

## 1. Top issues by user impact

1. **The published app can't be opened anonymously, so the role check can't be verified (core flow FAIL).** An anonymous visitor to `:6130/aswathy-redesign-sandbox` gets a developer error page instead of a sign-in prompt: "Could not look up … this session is not authenticated. Add a token parameter to the URL … Usage: /{appID|appCode}?tenantID=…" (`61-published-anonymous-live.png`). The environment has public apps turned off, which App settings ▸ Access explains honestly. Even so, the page should send the visitor to sign-in, not show usage syntax. Because of this, "role-restricted or signed-in-only element hidden for anonymous" **could not be tested**.
   - Fix: the player's unauthenticated path should redirect to Passport sign-in (or show a branded "Sign in to view this app" screen).
   - Likely file: `G/AppPlayer.tsx` (the AppCode resolve error branch).
2. **The published app doesn't match the canvas, and its heading is unreadable (core flow FAIL).** Signed in on `:6130`:
   - The page uses a dark green palette and no inner padding.
   - "Welcome to the Aswathy sandbox" and its subtitle render as near-black text on dark green.
   - The designer canvas shows the same page in navy, with padding and white text (`60-published-signed-in-live.png` vs `01-first-load-live.png`).
   - Preview inside the designer also drops the canvas padding: the text sits flush against the left edge (`32-preview-live.png`).
   - A second load stuck on "Loading…" for more than 6 s (`60c-published-stuck-loading-live.png`).
   - Fix: one shared token and paint path for canvas, Preview and player (GAP-12/13 follow-up).
   - Likely files: `G/hooks/designerCanvasPaint.ts`, `LS/`, `G/AppPlayer.tsx`.
3. **Applying a theme doesn't change the canvas.** Applying "Sunrise Light" marks it Applied and saves at once, but the canvas stays dark navy (`24d-theme-applied-live.png`). The user gets no visual feedback on the main "change the look" action. Undo reverts it correctly (`24e`).
   - Likely files: `D/theme/ThemeEditor.tsx` → canvas paint (`G/hooks/designerCanvasPaint.ts`).
4. **There are still several saving models (GAP-20).** Each area saves differently:

   | Where | How changes are saved |
   |---|---|
   | Element edits | "Changes apply as you edit" |
   | Section Design | Draft plus a blue **Save** |
   | Theme preset | Saves immediately |
   | Page settings | "Changes apply right away" |
   | App SEO | "Changes apply when you leave a field" |
   | Workflow windows | Its own **"Save presentation settings"** button |

   Also, after undoing back to the saved state, the bar still shows **Save** (dirty flag not cleared, `13d-after-undo-live.png`).
5. **Every add or delete reloads the canvas through a blank "Loading…" page** (`62-menu-added-canvas-live.png`, `32-preview-with-menu-live.png`). This is a white flash that lasts up to several seconds; it is visible after Add Menu and in Preview. It is jarring, and it hides the element that was just added.
   - Likely files: `D/preview/LivePreviewPanel.tsx`, `D/widgets/elementInsertion.ts`.
6. **On click is advertised but missing (GAP-24).** The element toolbar's ⚡ button says "Interactions: what happens on click", but the Interactions tab has only "Who can see this" and workflow windows. The role chips are now enabled, which was the main ask.
7. **At 1024 px the page dropdown overlaps Undo and Redo** (GAP-54): the Undo and Redo glyphs draw inside the "Home ▾" button (`41-1024-first-load-live.png`). The element toolbar also covers the text of the element above it (`42-1024-element-selected-live.png`).
8. **"+ Add a page" creates a page but leaves you on Home's settings** (GAP-05). One click creates "New page", but the inspector still says "PAGE SETTINGS: HOME" over a "Loading…" canvas (`19c-new-page-click1-live.png`). A user could rename Home by mistake. Renaming the new page does not update its address (it stays `/new-page`, `21-page-delete-preview-live.png`).

## 2. Gap table: doc 14 §2 (45 open items)

Path abbreviations are as in doc 14: `D/` = `app-studio-designer-components-react/src/`, `G/` = `app-handlers-generic/src/`, `LS/` = `app-layout-section-handlers-generic/src/`. Evidence names refer to `15-evidence-final-2026-12-12/`. `NN` means the `NN-…-mockup.png` and `NN-…-live.png` pair.

### 2.1 Command bar, rail and panels

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-02 Device read-out | PASS | 01, 30, 31 | The footer status bar reads "Desktop · 1076 px · /home" and updates for Tablet (834) and Mobile (390). It sits under the stage, not over it. | — |
| GAP-05 "+" page tab | PARTIAL | 19c-new-page-click1, 19d, 19e | One click creates "New page", which meets ≤3 clicks. But the inspector stays on Home's page settings over a "Loading…" canvas, and the new page isn't opened. | After create, navigate to the new page and open its page settings with the title focused. Derive the address from the title until it is edited by hand. `D/toolbar/DesignerToolbar.tsx`, `D/details/PageDetailsContent.tsx` |
| GAP-06 Version history | PARTIAL | 35 | The panel works: label field, Save version, "No versions saved yet." Restore is unverified (no versions; none saved, to keep #1155 clean). | Re-verify restore once a version exists. `D/versions/VersionPanel.tsx` |
| GAP-57 Rail tab overflow | PASS | 02, 19, 22, 24, 26 | The icon rail stays visible beside every open panel, and all six tabs remain reachable. | — |
| GAP-58 Right-panel stacking | PARTIAL | 35, 30 | One slot now: App settings closed when Version history opened, and the canvas stays 1076 px. But Versions is drawn *over* the inspector, so the inspector's first letters ("N", "C", "b") bleed out at its left edge, and it stayed open across device switches. | Replace the inspector instead of overlaying it, or make the overlay opaque and full-width. `D/versions/VersionPanel.tsx` |
| GAP-11 Nothing selected | PASS | 01 | "Nothing selected" offers Add to this page, Change the look, Page settings, App settings and Classic editor. It collapses at 1024 (`41`). Typo: "Available **all** transition release" should read "Available throughout the transition release". | Fix the string. `D/details/NothingSelectedPanel.tsx` |
| GAP-59 Media panel | PASS | 26 | It shows a skeleton while loading, a "Preview unavailable" placeholder for 5 of 7 images, and the search icon sits inside the field. | (Data: 5 library images have no preview.) |
| GAP-60 Drop indicator lingers | PARTIAL | 07, 07b | No marker remained after dragend. Neither a real-mouse nor a synthetic HTML5 drag produced a drop line in headless Chrome, so this needs a manual check. | Manual check with a real mouse. `D/preview/elementDropSpot.ts` |

### 2.2 Canvas truth and selection chrome

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-12 Canvas looks like the page | PARTIAL | 01 | There is a framed page on a neutral grey stage. The region grid is unverified: #1155 has only the page-content area, and #1053 was out of scope. The published app does not match the canvas (issue 2). | One paint path for canvas, Preview and player. `G/hooks/designerCanvasPaint.ts`, `LS/` |
| GAP-13 Real values | PASS | 62-menu-on-canvas, 32-preview-with-menu | A Menu element renders the real page names (Home, Aswathy Policies) on the canvas and in Preview. No raw `{{ }}` tokens appear. | — |
| GAP-14 Labels | PARTIAL | 08, 12, 22 | Element tabs read "Text · Page content · This page" (good). The section is still the raw key "Main 2" in the name tab, the breadcrumb ("Main: Main 2"), Layers and the "Click to add to 'Main 2'" hint. | Give the page-content section a display name ("Page content"). `D/sectionDisplay.ts`, `D/preview/LivePreviewPanel.tsx` |
| GAP-15 Name-tab placement | PARTIAL | 08, 43b | One label per element, inside the stage. The section's tab is still drawn behind the element tab, leaving a stray "M" stub at the top-left. | Hide the parent's tab while a child is selected. `D/preview/LivePreviewPanel.tsx` (SELECTION_CSS) |
| GAP-16 Toolbar / format-bar placement | PARTIAL | 08, 15, 42 | At 1440 the toolbar is above-right and the format bar sits above the edited text (good). At 1024 the agent toolbar covers the text of the element above it. | Flip below only when clipped, and avoid neighbours. `D/canvasToolbar/useAnchoredToolbarPosition.ts` |
| GAP-17 AI on the selection | PASS | 17c, 17d | AI ▸ menu → "AI isn't set up for this workspace yet." shown inline in the toolbar (expected: no tenant model). The console shows the 503 from `/app-studio/ai/text-assist`. There is no AI button in the inline format bar. | Optional: add AI to the format bar. |
| GAP-18 Section Duplicate | PASS | 12 | The section toolbar has Add element, Layout, Design, Duplicate, ↑ ↓, Delete. | — |
| GAP-52 Preview / tablet fit | PASS | 32, 30, 31 | Preview hides the rail, inspector and selection, and shows "Back to editing"; Esc returns to editing. Tablet (834) is scaled to fit the stage with panels open. Remaining editor chrome: the orphan banner stays visible in Preview. | Hide workspace banners in Preview. `D/canvas/CanvasPanel.tsx` |

### 2.3 Inspector

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-19 Inspector header | PARTIAL | 08, 12, 20 | Element and section headers follow the mockup: icon, name, "Text · in Main 2" with a link to the parent, collapse, expand and close. No "Widget". The name is plain text, not editable inline. The Page settings header still uses a caps eyebrow ("PAGE SETTINGS: HOME"). | Make the name editable, and use the same header for Page. `D/details/inspector/InspectorHeader.tsx`, `D/details/PageDetailsContent.tsx` |
| GAP-20 One way to save | PARTIAL | 13b, 13d, 27b, 27c, 24d | Several saving models remain (see issue 4). After undoing back to the saved state, Save stays lit. | Command layer (Track B). Meanwhile, autosave Workflow windows and clear the dirty flag when the undo stack returns to the save point. `D/details/inspector/**`, `ElementWorkflowWindows.tsx`, the store |
| GAP-21 Text Content tab | PASS | 08, 21b-edit-in-panel | A note plus "Edit in panel" (collapsed), Write in, Edit the source, Data & caching. The panel editor still offers image, PDF, video and audio from the library, plus tables and upload. | — |
| GAP-22 Element Design | PASS | 09 | Values are inline: swatches, 0/S/M/L/XL, Square…Round, None/Soft/Strong, None/Thin/Thick. | — |
| GAP-23 Element Layout | PASS | 10 | No "Start on a new row" in Stack. The text explains Hug, Fill and Fixed for stacks. | — |
| GAP-24 Interactions | PARTIAL | 11, 39b | Visible to: Everyone / Signed in / Certain roles is enabled; "Coming soon" is gone. **No On click**, although the toolbar's ⚡ tooltip says "Interactions: what happens on click". | Ship On click, or change the ⚡ tooltip to "Interactions: who can see this". `D/details/inspector/element/ElementInteractionsTab.tsx`, `D/canvasToolbar/ElementToolbar.tsx` |
| GAP-25 AI agent wording | PASS | 39a, 05 | "Agent: Dec 2 · Change…", "Show a run button", "Results appear in: In the card / A popup", "Input form opens: Same as results / In the card / Popup / Side panel". | — |
| GAP-26 Section subtitle | PASS | 12 | "Page content section · only on Home". | — |
| GAP-27 Section Design has no effect | PASS | 13b, 13c, 13d | The Hero style repaints the section with a gradient, and the Card frame draws a card border. Undo reverts both. The Frame title placeholder shows the raw key "main-2". | Use the display name as the placeholder. `SectionDesignTab.tsx` |
| GAP-28 Esc from the inspector | PASS | 12c-esc-from-inspector | After clicking the Interactions tab, Esc moved from the element to its section. | — |
| GAP-29 After delete | PASS | 29a, 29-after-delete-selection | Deleting "Text (copy)" selected the next sibling, "Dec 2" (and "Dec 1" → next "Text"). | — |
| GAP-30 Toast placement | PASS | 31-click-add-toast, 32-preview-with-menu | Toasts sit bottom-centre of the canvas (e.g. "Deleted 'Dec 1'. Kept under Add ▸ Reusable ▸ Not in use. Undo"). | — |
| GAP-31 Add feedback | PASS | 31-click-add-toast, 06 | "Added Text to 'Main 2' · Undo" and "Added AI agent to 'Main 2' · Undo". | (Uses "Main 2", see GAP-14.) |
| GAP-53 Device scope | PASS | 09, 12 | The per-tab scope bar is gone. "Editing for Desktop … Switch the screen size in the top bar" points to the single control. | — |

### 2.4 Add panel and sections

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-32 Reusable tab | PARTIAL | 38 | Scoped to this app (10 elements, paged) with "1 place" / "Not in use" chips. Rows with the same name can't be told apart ("Dec 2" ×4, "Chat Bot Agent 10" ×2). | Add a distinguishing subtitle (where used, or created date), or group same-named definitions. `D/toolbox/reusable/ReusableTab.tsx` |
| GAP-33 Sections tab | PASS | 37, 37b | Eight presets (Stack, Row, Card grid, Hero, Stats row, Agent gallery, Call to action, FAQ), Header designs, and Side & footer adders (Right sidebar, Left sidebar, Footer). | — |
| GAP-34 "+ Add section" popover | PASS | 17-add-section-popover | Eight tiles plus "Header designs…", placed clear of the toolbar. | — |
| GAP-35 Drop label | PARTIAL | 07 | Not observable: no drop line could be produced in headless Chrome. The click-add hint still names "Main 2". | Manual check. `D/preview/elementDropSpot.ts` |
| GAP-46 Insert data | PASS | 16, 25 | Example values throughout ("App name (e.g. Aswathy Redesign Sandbox)", "First name (e.g. Aswathy)"), plus URL parameter…. No app variables exist to show. The Data tab's App rows have no samples (the user rows do). | Add samples to the Data tab's App and Page rows. `D/data/*` |

### 2.5 Pages, page settings and Layers

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-39 Page settings visible | PASS | 20 | Page settings opens in the inspector, from Nothing selected, the Pages gear, or a page tab. | — |
| GAP-40 Page settings in one place | PASS | 20, 20b | Title, Address, Show in menu + label, Inside, Home page, then Page type & menu, SEO, Look, Workflow windows, and Delete page. Nit: the "/" address prefix renders below the field. | Align the prefix. `D/details/PageDetailsContent.tsx` |
| GAP-36 Pages panel | PASS | 19 | Rows show the title, "/home", a "Home" chip and a gear. No PHYSICAL or MENU tags. | — |
| GAP-37 New / Edit page dialogs | PASS | 19c, 19e | The dialogs are replaced by the inspector form, using the §5 names and a Home page toggle. | See GAP-05 for the address not following the title. |
| GAP-41 Layers panel | PASS | 22 | An outline ("Page content · This page" › Main 2 › Text, Dec 2) with row ⋮ menus, + Add section, and an "Alt+↑/↓" hint. No red ✕ or caps banner. | — |
| GAP-42 Layers: all pages | PARTIAL | 23 | The This page / All pages toggle works. All pages lists the 3 orphaned elements under Home with no "not in any section" mark, so "Text", "Text", "Dec 2", "Dec 2" look like duplicates. | Mark orphans and link to Review. `D/pages/SiteStructurePanel.tsx` |

### 2.6 Delete safety, narrow widths, other screens

| Item | Result | Evidence | Note | Suggested fix + likely file |
|---|---|---|---|---|
| GAP-55 Del on a section | PASS | 36-section-delete-key | Del on the page-content section opens the "Clear Page Content" dialog ("Remove the 2 elements on 'Home'… You can undo this.") with Cancel. Nit: Title Case in the dialog title and button. | Use sentence case. `D/editing/useSectionRemoval.tsx` |
| GAP-56 Orphaned placements | PASS | 01, 56-orphans-review | Banner: "3 elements are not in any section … Review". The dialog offers Move / Delete per element and "Move all 3 into the section". | — |
| GAP-54 1024 px | PARTIAL | 41, 41b, 42 | The page tabs collapse into a "Home ▾" page switcher, and the name no longer truncates. But the switcher **overlaps the Undo and Redo icons**, and the toolbar covers neighbouring text. | Give the switcher its own space before Undo. `D/toolbar/DesignerToolbar.tsx` |
| GAP-57b Build with AI screen | PASS | 44-build-with-ai | Headings are readable (`--bf-text`), and the copy is neutral ("your AI assistant"). | — |

## 3. Doc 14 §5: better than the mockup (do not regress)

| # | Item | Result | Evidence | Note |
|---|---|---|---|---|
| 1 | Workspace lists: pagers, counts, per-group empty text | PASS | 03, 04, 04b | "1–6 of 8 agents", counts per group, "No agents match 'invoice'". |
| 2 | Setup popover: All settings and server-paged agents | PASS | 05 | "Which agent should this card run?", with search, paging (1–6 of 8), Set up later and All settings. |
| 3 | Ready-made blocks: real thumbnails, paged | PASS | 02, 04 | "1–6 of 34 blocks". |
| 4 | Alias tooltips | PASS | 02 | e.g. "Previously 'Workflow Agent'". |
| 5 | Toolbar tooltips give reasons | PASS | 39 | "Already last in its section", "Delete (Del). You can undo this." |
| 6 | Undo toasts can be closed and stack | PASS | 32-preview-with-menu | The × is present. Stacking was seen in the doc-14 run and not regressed. |
| 7 | Section Advanced values editable | PASS | 14 | There is a note that Layout sets them. |
| 8 | Rich page SEO checklist | PASS | 27c | "SEO Checklist · home · 40%". |
| 9 | Honest "Coming soon" and "not drawn" notes | PASS | 11, 27d | Public-access notes are honest. The stale notes are gone. |
| 10 | Per-element workflow windows with "Blocks the page" | PASS | 39b | — |
| 11 | Content-tab editor can insert media | PASS | 21b-edit-in-panel | Upload, URL, library image, PDF, video, audio and table are still reachable under "Edit in panel". |
| 12 | 91 theme presets, paged | PASS | 24 | "1–6 of 91", Show all 91 themes. |
| 13 | At 1024 with nothing selected, the canvas gets the full width | PASS | 41 | The inspector collapses to a ‹ handle. |
| 14 | Keyboard: Esc walks up, Enter acts, Alt+F10 | PASS | 12c, 34b | Esc goes element → section → page. Enter opens the inline editor. Alt+F10 focuses "Edit text" in the toolbar. Alt+↑/↓ was not re-run (it changes order). |
| 15 | App-ID chip copies the ID | PASS | 01 | Tooltip "Copy app ID 1155". |
| 16 | Publish checklist with real contrast | PASS | 33 | "Contrast Whole app: 3.3:1 (needs 4.5:1). Change it in Theme." Not yet / Publish. |
| 17 | Access explains environment limits | PASS | 27d | Shows "Public apps are not turned on…". The Enforce element access rules switch is present and on. |

## 4. Core flows: fresh pass

| Flow | Result | Evidence | Note |
|---|---|---|---|
| First load | PASS | 01 vs 01 mockup | Command bar, rail, framed canvas, Nothing selected, footer read-out. No page errors. The orphan banner shows (correct for #1155). |
| Add: tiles and search | PASS | 02, 03 | Basics, AI & workflows, Data & forms, Header & navigation, Galleries; search empties every group with per-group messages. |
| Add: workspace lists and paging | PASS | 04, 04b | — |
| Add: one-question setup and setup card | PASS | 05, 06 | Clicking the AI agent tile adds the card and opens the agent picker. Picking "Dec 1" gives the toast "Added AI agent to 'Main 2'". |
| Click-add | PASS | 31-click-add-toast | 1 click with the section selected, toast with Undo. |
| Drag-add with drop line | PARTIAL | 07, 07b | No drop line could be produced in headless Chrome (real-mouse and synthetic drag). Nothing was left behind. Needs a manual check. |
| Selection, floating toolbar, breadcrumb | PASS | 08, 12, 39 | Breadcrumb "Home › Main: Main 2 › Text" in the footer. See GAP-14/15 for the residual label issues. |
| Inline text edit and Insert data | PASS | 15, 16 | Format bar: H1, H2, ¶, B, I, link, list, Insert data, Done. Esc with no change leaves Undo disabled. |
| AI on text | PASS | 17c, 17d | "AI isn't set up for this workspace yet." (expected). |
| Inspector tabs, per element type | PASS | 08–11, 39a, 39b | Text: Content/Design/Layout/Interactions. AI agent: Content with Change…, Interactions with workflow windows. |
| Inspector tabs for sections | PASS | 12, 13, 14 | Layout (Area diagram, Arrange, spacing), Design (style, frame), Advanced. |
| + Add section | PASS | 17-add-section-popover | — |
| Delete / undo / redo and toasts | PASS | 29a, 29, 31c | Del → "Deleted 'Dec 1'. Kept under Add ▸ Reusable ▸ Not in use. Undo". Ctrl+D made "Text (copy)". |
| Canvas refresh after add/delete | FAIL | 62-menu-added-canvas, 32-preview-with-menu | The whole canvas goes white with "Loading…" after each add or delete (issue 5). |
| Pages: + new page in ≤3 clicks | PARTIAL | 19c, 19d, 19e | It took 1 click to create, then tab → Page settings → type the title. The inspector stays on Home's settings at first (GAP-05). |
| Page settings in the right inspector | PASS | 20, 20b | — |
| Page delete preview, and Home protection | PASS | 21, 21c, 21b-home-delete-protected | "Delete page 'Aswathy Policies'? Checking what this page affects…" → Keep page / Delete page → toast "Deleted page 'Aswathy Policies'. Undo". Home: "Visitors always need a page to land on, so the home page can't be deleted…". |
| Layers (this page / all pages) | PARTIAL | 22, 23 | Orphans are not marked in All pages (GAP-42). |
| Theme scope (Whole app / Only "Home") | PASS | 24, 24b | Only "Home" shows every token as "from app", with per-token override. |
| Theme presets | PARTIAL | 24d, 24e | Applying marks it Applied and saves, but **the canvas does not repaint** (issue 3). Undo restores "No theme applied yet". |
| Theme reset | PASS | 24d | There is a per-token Reset (19 tokens). The bottom "Site container and background" block still uses legacy wording ("SITE STYLE", "see the Sections/Widgets tabs") and its "Site Container" / "Site Background" labels are nearly invisible (`24c`). |
| Data tab | PASS | 25 | — |
| Media tab | PASS | 26 | — |
| App settings tabs, incl. Access role-check switch | PASS | 27a–27d | General, Workflow windows, SEO, Access, with "Enforce element access rules" on. Workflow windows still lists sections as `main-1` / `main-2` under the old word "Widgets" (27b). |
| More ⋯ | PASS | 28 | View, App, Classic menus. |
| Preview ▾ and Preview mode | PARTIAL | 29, 32, 32-preview-with-menu, 32b, 32c | Preview here / View live app / Map a domain. The menu is navigable (Aswathy Policies opened). The page tab stays on "Home" after navigating, the orphan banner remains, and the canvas padding is lost. Esc returns to editing. |
| Devices (tablet/mobile fit) | PASS | 30, 31 | — |
| Publish dialog checklist (opened only) | PASS | 33 | Closed with "Not yet". |
| Keyboard shortcuts | PASS | 34, 34b | The dialog lists all keys. A P L D T M each open the right panel (verified). Ctrl+Z / Ctrl+Y / Del / Ctrl+D / Esc / Enter / Alt+F10 were exercised. |
| Dark appearance | PASS | 43, 43b, 43c | Rendered with a browser-local override only (see §5). Chrome, toolbar, inspector and the Add panel all read correctly in dark. |
| Published app signed in (menu, layout grid) | FAIL | 60, 60c | It renders, but the palette and padding differ from the canvas, the heading is unreadable, and a second load hung on "Loading…" (issue 2). #1155 has no regions or menu in its published version, so the grid and menu couldn't be checked there. |
| Published app anonymous; role-restricted element hidden | PARTIAL | 61 | Not testable: anonymous visitors get a developer error page (issue 1). |

**Console:**
- The designer had no page errors and no unexpected HTTP ≥400 responses.
- Expected noise:
  - the execution-hub WebSocket on `:10001`;
  - the 503 from `POST /app-studio/ai/text-assist` with the console line "AI text assist is not set up for this workspace yet".
- The player logs a 401 on `apps/by-code/aswathy-redesign-sandbox` plus SignalR negotiate 401s, both when anonymous and on direct navigation.

## 5. Appearance (dark mode) handling

- Appearance is stored in two places:
  - in the browser, as the `bizfirst-appearance` cookie and localStorage key;
  - on the server, at `/api/v1/platform/users/me/preferences/theme`, where it is read on load by `AppearanceSync` and written only when the user changes it.
- **For the dark captures:**
  - The headless context blocked every request to that preference endpoint; only one GET was made, and it was aborted.
  - It set the cookie and localStorage to `mode=dark` locally.
  - So **no server write was made**, and nothing needed restoring.
- **Server value seen during this run.** At the start of the run (2026-12-12 ~15:22 UTC) the preference was `mode=light` (updatedOn 2026-12-11T20:27:01). At the end it is **`mode=system`** (updatedOn 2026-12-12T16:39:19).
- **That change was not made by this run.**
  - It happened while no script of mine was running: between my last 2026-12-12 action at 16:05 UTC and the resume on 2026-12-13.
  - My dark-mode context could not reach the endpoint.
  - It was most likely made by the user or the other verifier on the same account. I did **not** revert it, because I did not set it.

## 6. Test-data hygiene on #1155

- **Baseline:** one page (Home, 92). Placements 414–416 (orphaned, `main-1`), 417 (Text) and 418 (Dec 2), all on page 92.
- **Elements added during the run, all deleted through the designer:**
  - 431 (Text); 432 (Text copy, from Ctrl+D); 433 and 434 (Text);
  - 435 and 436 (AI agents; 436 set to Dec 1);
  - 445 (Menu).
- **Page added:** "New page" (94), renamed "Aswathy Policies", then deleted through Page settings ▸ Delete page.
- **Section style:** Hero and the Card frame were reverted with Undo; on reload the app shows "Saved" with no changes.
- **Theme:** "Sunrise Light" was applied and then undone. A fresh load shows "No theme applied yet".
- **Final API check** (`GET /app-studio/apps/1155/pages` and `/widgets`): page 92 only, and placements 414–418 with the same sections and displayOrder as the baseline (418 back at ord 2).
- **Residue I can't remove:** the soft-deleted widget definitions behind 431–445 remain. This is product behaviour: they show under Reusable ▸ Not in use.
- **Not done:** nothing published (Not yet), no version saved, no app setting or SEO saved, #1053 not opened, the Appearance preference not written.

## 7. Evidence index (`15-evidence-final-2026-12-12/`)

**Pairs (mockup + live):**
- 01 first load
- 02 Add
- 03 search
- 04 workspace lists
- 05 agent setup
- 06 agent picked
- 07 drag
- 08 element selected
- 09 Design
- 10 Layout
- 11 Interactions
- 12 section Layout
- 13 section Design
- 14 section Advanced
- 15 inline format bar
- 16 Insert data
- 17 add-section popover
- 19 Pages
- 20 page settings
- 21 page delete
- 22 Layers
- 23 all pages
- 24 Theme
- 25 Data
- 26 Media
- 27a–27d App settings
- 28 More
- 29 Preview menu
- 30 tablet
- 31 mobile
- 32 Preview
- 33 Publish
- 34 shortcuts
- 35 Version history
- 36 section Del
- 37 Sections tab
- 38 Reusable tab
- 39 agent toolbar
- 41 and 42 at 1024
- 43 dark

**Live only:**
- 01c after the Esc chain
- 04b paged workspace list
- 04c data bindings toggle
- 07b after dragend
- 12c Esc from the inspector
- 13b–13d section style and frame, then undo
- 17c and 17d AI on text
- 19c–19e new page
- 20b page settings, bottom
- 21a Delete page section
- 21b Home delete protected; 21b edit-in-panel
- 21c page deleted
- 24b–24e Theme: scope, bottom, applied, undo
- 29a and 29 after-delete selection
- 31-click-add-toast
- 31c duplicate
- 32-preview-with-menu
- 32b navigated
- 32c after Esc
- 34b Enter edits text
- 39a and 39b agent tabs
- 41b 1024 Add
- 43b and 43c dark
- 44 Build with AI
- 56 orphans review
- 60 published signed in
- 60c published stuck loading
- 61 published anonymous
- 62 Menu on canvas, and canvas Loading…
- 63 canvas reload after delete

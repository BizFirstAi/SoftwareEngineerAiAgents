# App Studio editor: mockup parity and usability gaps

**Date:** 2026-12-11
**Reviewer role:** senior UX/QA, screen by screen
**Reference:** [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html) (v2.2), plus [`13-final-design-and-architecture.md`](13-final-design-and-architecture.md) (§1, §5 names, §6 IA) and [`11-critical-review-and-revised-plan.md`](11-critical-review-and-revised-plan.md) (C1–C17).

**Build audited:** `http://localhost:6109`, serving **`/assets/index-C67tkSbg.js`**. This is the Phase 4a + 4b build. Its key signs: the slim icon rail with a blue Add button, the mockup-style command bar, Theme, Data and Media tabs, App settings, the publish checklist and the delete-preview dialogs. Every live screenshot in the evidence folder comes from this build.

The first capture pass ran earlier the same day, against a build that still had the Build ▾ and Advanced ▾ menus. That bundle was served under the **same file name**, so the file name alone does not identify a build. Those earlier screenshots were superseded and moved to `14-evidence-parity-2026-12-11/superseded-earlier-build/`. They are kept only as a before-and-after record.

**Apps used:**
- Edits were made only on sandbox app #1155 "Aswathy Redesign Sandbox".
- App #1053 "Admin Console Demo" was used read-only: load, select, preview and screenshot.

**Method:**
- Headless Chrome (Playwright 1.65.1, `channel: chrome`, ignoreHTTPSErrors) at 1440×900 and 1024×768.
- Signed in through Passport.
- A scripted run of the mockup and a scripted run of the live designer produced paired screenshots in [`14-evidence-parity-2026-12-11/`](14-evidence-parity-2026-12-11/): `NN-<flow>-mockup.png` beside `NN-<flow>-live.png`, or `-live-1053.png` where #1053 was the better example.
- The mockup run had 0 console errors.
- The live runs had no page errors and no HTTP ≥400 responses. The only console noise was the execution-hub WebSocket on `:10001`.

**Scope rule:** colours are out of scope, because the live look (ui-patterns, `--bf-*` tokens) is the approved design. This review compares behaviour, layout, information architecture, wording, affordances and click counts.

**Path abbreviations used in the table:**
- `D/` = `BizFirstAiStudio/src/app-studio/packages/app-studio-designer-components-react/src/`
- `G/` = `BizFirstAiStudio/src/app-studio/packages/app-handlers-generic/src/`
- `LS/` = `BizFirstAiStudio/src/app-studio/packages/app-layout-section-handlers-generic/src/`

## 1. Summary

Phase 4a and 4b closed most of the structural gaps.

**Re-verified as delivered** (listed in §4 so they aren't reopened):
- one command bar with page tabs, "+", Undo/Redo, **labelled** Desktop/Tablet/Mobile, `{ }`, history, gear, More ⋯, Preview ▾, Save and Publish;
- a persistent rail with **Add one click from load**;
- the Data, Theme and Media tabs;
- App settings in the inspector (General / Workflow windows / SEO / Access);
- the More menu, with the old actions under "Classic menus";
- the Keyboard shortcuts dialog;
- Classic editor…;
- the **publish checklist**;
- **Home-page delete protection**;
- reuse-aware delete toasts ("Kept under Add ▸ Reusable ▸ Not in use");
- Insert data with first name and page title;
- sentence-case accordions.

**What remains open (45 gaps):**

| Impact | Open gaps | IDs |
|---|---|---|
| **High** | 6 | 11, 12, 13, 20, 27, 39 |
| **Medium** | 23 | 14, 17, 19, 21, 22, 24, 25, 26, 28, 32, 33, 36, 37, 40, 41, 42, 52, 54, 55, 56, 57, 57b, 58 |
| **Low** | 16 | 02, 05, 06, 15, 16, 18, 23, 29, 30, 31, 34, 35, 46, 53, 59, 60 |
| **Total open** | **45** | |
| Closed by 4a/4b and re-verified | 15 | 01, 03, 04, 07, 08, 09, 10, 38, 43, 44, 45, 47, 48, 49, 50, plus 51 (Classic editor) |

Several of the open items are partly fixed. They are listed under their remaining scope: 05, 06, 30, 46, 52 and 55.

The gaps that still hurt most are these:
1. **Canvas truth (12, 13).** On #1053, regions are stacked instead of laid out as a grid, and `{{ topBar.actions }}` and `{{ nav.items }}` still print raw **in Preview**, so a menu-driven app can't be navigated in preview.
2. **Page settings (39).** It still opens as a **32-px strip** at the bottom of the window. Its content can't be seen at 1440×900, now reached through More ▸ Classic menus ▸ Page settings.
3. **No starting guidance (11).** There is still no inspector when nothing is selected, so a new user gets no "where do I start" help besides the rail.
4. **Four saving models (20).** The inspector says changes "apply right away", but it also has Save, "Save window settings", "Save Theme" and "Save SEO settings" buttons.
5. **Section Design does nothing visible (27).** Section style and Frame are stored but never drawn.

New in this build (they did not exist before 4a/4b):
- Two right-hand panels can be open together (Version history beside App settings), which squeezes the canvas to about 460 px (**GAP-58**).
- The left panel's tab strip hides Theme and Media behind scroll arrows (**GAP-57**).
- The Tablet frame is clipped under the side panels (**GAP-52**).
- At 1024 px the page tabs disappear (**GAP-54**).
- Media thumbnails are broken (**GAP-59**).
- **GAP-24, contradiction.** App settings ▸ Access says "Enforce element access rules: on", yet every element's Interactions tab still says role limits are "Coming soon: needs runtime enforcement".

**Not assessed: dark appearance.** The account's Appearance preference is an explicit `mode=light`. Showing dark would have meant changing that preference, so it was skipped as instructed. `43-dark-mockup.png` is kept as the reference.

## 2. Gap table (open items)

The **Evidence** column names a screenshot pair in `14-evidence-parity-2026-12-11/`; `NN` means both `NN-…-mockup.png` and `NN-…-live.png`. No open item is still tagged IN-FLIGHT: 4a and 4b have shipped. Where a 4a/4b feature shipped with a residual defect, the **Origin** column says "4a residual" or "4b residual", so the owning agent can pick it up.

### 2.1 Command bar, rail and panels

| ID | Area | Mockup behaviour | Live behaviour (index-C67tkSbg.js) | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-02 | Device read-out | The canvas header reads "Desktop · 1280 px (narrow your panels for full width)", plus the page URL `/home` | The device switch is now labelled in the bar (done), but nothing over the canvas shows the width or URL | Low | 01, 30 | Add the strip over the frame. | `D/preview/LivePreviewPanel.tsx` | 4b residual |
| GAP-05 | "+" page tab | "+" creates a page straight away and opens its settings | "+" (Add a page) only opens the Pages panel. You still need New Page, then a 7-field dialog (GAP-37). | Low | 19c | "+" opens the simplified new-page flow directly. | `D/toolbar/DesignerToolbar.tsx`, `D/pages/PagesPanel.tsx` | 4b residual |
| GAP-06 | Version history panel | A drawer with a version list and Restore. Opening it replaces any other panel. | The clock button works and has an inline label plus Save version (good). See GAP-58 for how it stacks with other panels. Restore couldn't be exercised (no versions on #1155). | Low | 35 | Re-verify restore once a version exists. | `D/versions/VersionPanel.tsx` | 4a residual |
| GAP-57 | Rail tab strip overflow | With a panel open, the tab row shows all six tabs: Add · Pages · Layers · Data · Theme · Media | With a panel open, the icon rail is replaced by a text tab strip that shows only about four tabs. **Theme and Media are hidden behind ‹ › scroll arrows.** | Med | 02, 24, 26 | Keep the icon rail visible beside the open panel, or use a compact six-tab row with no scrolling. | `D/canvas/LeftRail.tsx` | 4b residual |
| GAP-58 | Right-panel stacking | One inspector slot. Opening Version history or App settings replaces what was there. | **App settings and Version history open side by side**, squeezing the canvas to about 460 px at 1440 | Med | 35 | One right-hand slot. Opening one panel closes the other. | `D/toolbar/DesignerToolbar.tsx`, `D/versions/VersionPanel.tsx`, the App settings host | 4b residual |
| GAP-11 | Nothing selected | The inspector always shows "Nothing selected" with shortcuts to Add to this page, Change the look, Page settings, App settings and Classic editor | **Still no inspector** when nothing is selected. Grey stage, no guidance (the rail helps, but there's no page-settings or app-settings entry point). | High | 01, 01c-nothing-selected-live | Add a welcome panel in the inspector slot (§6 IA). Let it collapse at ≤1024 px (see §4, item 13). | new `D/details/NothingSelectedPanel.tsx`, `D/canvas/CanvasPanel.tsx` | — |
| GAP-59 | Media panel quality | Sample thumbnails, a search box with its icon, an Upload button, paging, and "Drag an image onto the page" | It works (Images, Videos, Audio, PDFs, Other; Upload; public-only note), but **several thumbnails are broken** (`logo-m.png`, `sample-image-2.png`), the search magnifier sits about 120 px below the search field, and "Loading media…" shows for about 2 s with no skeleton | Low | 26 | Show a placeholder on image error, fix the icon position, add a skeleton. | the Media rail panel (`D/assetPicker/*`) | 4b residual |
| GAP-60 | Drop indicator lingers | The drop line disappears on dragend | After a drag ended, the "Drop into Main 2" marker and line **stayed on the canvas** and appeared in later screenshots. This was seen with synthetic drag events; re-check with a real mouse drag. | Low | 07, 33 (the marker is visible behind the dialog) | Clear the indicator on `dragend`, `drop` and `dragleave` from the stage. | `D/preview/elementDropSpot.ts`, `D/preview/CanvasEditingLayer.tsx` | — |

### 2.2 Canvas truth and selection chrome

| ID | Area | Mockup behaviour | Live behaviour | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-12 | The canvas looks like the page | A device frame centred on a neutral stage. Header, left sidebar, main area, right sidebar and footer are laid out as a **grid**. | The tenant background fills the canvas edge to edge with no frame. On #1053 the **left menu renders as a full-width band above the content**, and the footer is an empty band. | High | 01-first-load-live-1053 vs 01-first-load-mockup | Render regions with the player's real grid inside a framed page (Track A iframe, or the player layout CSS). | `D/preview/LivePreviewPanel.tsx`, `LS/`, `G/AppPlayer.tsx` | — |
| GAP-13 | Real values | `{{ app.name }}`, user, stats and the menu render as real values (C11, Phase 0) | On #1053 the canvas shows `topBar.actions`, `nav.items` and `stats.*` chips, and the logo is broken ("Logo" alt text). **Preview text reads "Admin Console Demo \| {{ topBar.actions }} \| {{ nav.items }}"**. | High | 01-first-load-live-1053, 32-preview-live-1053 | Resolve the nav and topBar tokens and the logo URL. Paint tenant text colour (F22). | `G/services/TokenResolverService.ts`, `G/components/AppNavMenu.tsx`, `G/hooks/designerCanvasPaint.ts` | — |
| GAP-14 | Labels | Name tabs read "Content · This page" or "Header · Site-wide" | Raw keys `main-2`, "Section: main 2". #1053 shows "Top Bar Widget · default" and "Quick Stats Widget · default · admin only · Not on this page" | Med | 08, 12, 01-first-load-live-1053 | Use display name + Area + scope, and the term "Element". | `D/preview/LivePreviewPanel.tsx` (`data-selection-label`), `G/components/StudioWidgetLabel.tsx`, `D/sectionDisplay.ts` | — |
| GAP-15 | Name-tab placement | One tab above the outline | The section tab is **clipped under the command bar** at the top of the canvas. A new element's tab covers the previous element's text. Selected elements show **two** labels (top-left tab and top-right chip). | Low | 12, 06 | One tab, kept inside the visible stage. | `D/preview/LivePreviewPanel.tsx` (SELECTION_CSS) | — |
| GAP-16 | Toolbar and format-bar placement | The element toolbar sits above-right. The format bar sits above the text being edited. | Both sit over the **neighbouring** element. The format bar always sits below the edited block and covers the agent card. | Low | 08, 15 | Prefer above. Flip only when clipped. | `D/canvasToolbar/useAnchoredToolbarPosition.ts`, `D/preview/inlineText/InlineFormatBar.tsx` | — |
| GAP-17 | AI on the selection | AI ▸ shorten / tone / translate / fix, undoable as one step | The AI button is still disabled: "Coming soon" | Med | 08 | Ship it on the command layer. | `D/canvasToolbar/ElementToolbar.tsx` | — |
| GAP-18 | Section toolbar | … Layout · Design · **Duplicate** · ↑ ↓ · Delete or Clear | No Duplicate section | Low | 12 | Add it. | `D/canvasToolbar/SectionToolbar.tsx` | — |
| GAP-52 | Preview and Tablet fit | Preview hides every panel and the selection. The Tablet and Mobile frames always fit the stage. | Preview shows "Back to editing" (done), but **the Pages panel, the inspector and the selection outline stay visible**, and editing controls stay in the bar. In Tablet view with panels open, the **834-px frame is clipped under the inspector** ("Executions" is cut off), with no scroll and no scaling. | Med | 32, 30 | Preview state hides the rail, panels and selection. Fit or scale the device frame to the stage. | `D/preview/LivePreviewPanel.tsx`, `D/canvas/CanvasPanel.tsx` | 4b residual |

### 2.3 Inspector

| ID | Area | Mockup behaviour | Live behaviour | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-19 | Inspector header | Icon, **editable name**, subtitle, expand, close | "**WIDGET: TEXT**" / "SECTION: MAIN 2" eyebrow (the old term), plus "← Select section" and "Remove from section" buttons that repeat the toolbar | Med | 08, 12 | Use the mockup header. Drop "Widget". | `D/details/inspector/InspectorHeader.tsx`, `D/details/WidgetDetailsContent.tsx`, `D/details/SectionDetailsContent.tsx`, `inspectorTerms.ts` | — |
| GAP-20 | One way to save | Every edit is a command. **One Save** in the command bar. | The footer says "Design and Layout changes apply right away and can be undone" **beside its own Save**. There are also "Save window settings", "Save Theme" and "Save SEO settings". | High | 08, 39b-agent-interactions-live | The Track B command layer. Meanwhile, autosave the panel forms into the draft. | `D/details/WidgetDetailsContent.tsx`, `ElementWorkflowWindows.tsx`, `D/theme/ThemeEditor.tsx`, `D/seo/SeoAnalyticsTab.tsx` | — |
| GAP-21 | Text: Content tab | A note ("Double-click the text on the page…"), then Write in, Data & caching, Edit the source | A **second full rich-text editor** (about 25 controls) fills the Content tab. During inline editing, two editors of the same text are open. | Med | 08, 16 | Make the canvas the primary editor. Collapse the panel editor under "Edit in panel". | `D/details/WidgetDetailsContent.tsx`, `D/htmlEditor/HtmlEditorSurface.tsx` | — |
| GAP-22 | Element Design | Values inline (swatch, 0/S/M/L/XL, Square…Round, None…Strong) | Each property shows only **Theme \| Custom**, so every value costs an extra click | Med | 09 | Show the value scale inline. | `D/details/inspector/element/ElementDesignTab.tsx`, `quickDesignValues.ts` | — |
| GAP-23 | Element Layout | "Start on a new row" appears only in Grid | It appears in Stack too, with a disclaimer | Low | 10 | Hide controls that have no effect. | `ElementLayoutTab.tsx` | — |
| GAP-24 | Interactions | Who can see this (Everyone / Signed in / Certain roles) and **On click** (navigate / setVar / show / hide / refresh) | Roles are still disabled with "**Coming soon: needs runtime enforcement**", **although App settings ▸ Access has "Enforce element access rules" on** and runtime role enforcement shipped in 4b. There is still no On click. | Med | 11, 27d-app-settings-access-live | Turn on the role chips now that enforcement exists, and drop the stale note. Ship On click for the verified handlers. | `D/details/inspector/element/ElementInteractionsTab.tsx` | 4b residual |
| GAP-25 | AI agent wording | "Leave Request Assistant · Change…"; "Show a run button"; Results: A popup / Let the user choose; Input form: In the card / Popup / Side panel | "**Dec 2 (ExecutionScope: ProcessThread)**" as a read-only field; "Edit links ⓘ"; "Show the Execute button"; "Results appear in: **In the element (selector)**"; "Same as results (in the element)" | Med | 39a-agent-content-live | Plain wording, a picker button, segmented choices. | `D/modals/WorkflowCardOptionsFields.tsx` | — |
| GAP-26 | Section subtitle | "Page content section · only on Home" | "Page content section · **on every page**", which contradicts the body text "Each page has its own elements" | Med | 12 | Fix the scope sentence. | `D/details/SectionDetailsContent.tsx`, `inspectorTerms.ts` | — |
| GAP-27 | Section Design has no effect | The style swatches and Frame repaint the canvas | The UI says "**The published player does not draw preset names yet**" and does the same for frames. The control changes nothing visible. | High | 13 | Render them in the player, or hide them (C9). | `LS/`, `D/sectionStylePresets.ts`, `SectionDesignTab.tsx` | — |
| GAP-28 | Esc from the inspector | Esc goes up a level from anywhere except text fields | After clicking an inspector tab, Esc does nothing. The section stayed selected. | Med | 12c-esc-to-page-live | Treat inspector tabs and buttons as canvas key targets for Esc. | `D/editing/useDesignerShortcuts.ts` (`isCanvasKeyTarget`) | — |
| GAP-29 | After delete | The next sibling is selected | The parent section is selected | Low | 18 | Select the next sibling. | `D/editing/canvasSelection.ts` | — |
| GAP-30 | Toast placement | Bottom-centre of the canvas | The wording is now reuse-aware (done), but toasts still sit **bottom-right over the inspector** and covered the Alignment control in the test | Low | 18 | Anchor toasts to the canvas. | `D/editing/EditHistoryToasts.tsx` | 4a residual |
| GAP-31 | Add feedback | "Added AI agent to 'Content'" with Undo | No toast after a click-add | Low | 05 | Add the toast. | `D/widgets/elementInsertion.ts` | — |
| GAP-53 | Device scope | One device control | The inspector repeats a Desktop / Tablet / Mobile scope bar per tab, separate from the command-bar switch | Low | 09, 12 | One source of truth for the device. | `D/details/inspector/controls/DeviceScopeBar.tsx` | — |

### 2.4 Add panel and sections

| ID | Area | Mockup behaviour | Live behaviour | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-32 | Reusable tab | Elements **in this app**, one row per definition, with an "N places" chip | **399 elements tenant-wide**, with duplicates ("aaaa" ×3, "About Body" ×4) and no placement counts. There is now a Show: All / In use / Not in use filter (good). | Med | 38 | Filter by app on the server, deduplicate by definition, add a count chip. | `D/toolbox/reusable/ReusableTab.tsx`, `/app-studio/widgets/search` | — |
| GAP-33 | Sections tab | 8 presets (adds Agent gallery, Hero, Stats row, Call to action, FAQ) and **Side & footer** adders | 3 presets (Stack, Row, Card grid) and Header designs (with truncated names) | Med | 37 | Add the content presets and the region adders. | `D/toolbox/sections/sectionPresets.ts`, `SectionsTab.tsx` | — |
| GAP-34 | "+ Add section" popover | 8 tiles | 4 tiles (Stack, Row, Card grid, Header designs), and the popover overlaps the section toolbar | Low | 17 | Use the same source as GAP-33. Place the popover clear of the toolbar. | `D/preview/AddSectionBands.tsx` | — |
| GAP-35 | Drop label | "Add Image → Content" | "Drop into Main 2" | Low | 07 | Name what is being dropped, and use the section's display name. | `D/preview/elementDropSpot.ts` | — |
| GAP-46 | Insert data | It includes app variables and example values ("e.g. Aswathy") | Improved: app name, description, code and logo; page title and address; first, last and full name; email; URL parameter. **No app variables, and no example values.** The Data tab shows "differs for each visitor" instead of a sample. | Low | 16, 25 | Use the same catalogue as the Data tab, with sample values. | `D/preview/inlineText/dataInsertOptions.ts` | 4b residual |

### 2.5 Pages, page settings and Layers

| ID | Area | Mockup behaviour | Live behaviour | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-39 | Page settings can't be seen | Page settings opens in the inspector | More ▸ Classic menus ▸ Page settings opens a bottom drawer that **renders as a 32-px strip** at 1440×900. The content (Theme, SEO, Save) sits in a 24-px-high scroll box. It looks as if nothing happened, and there's no other entry point. | High | 20 | Open page settings in the inspector (§6 "Page" state). Meanwhile give the drawer a usable default height. | `D/overlay/Drawer.tsx`, `D/details/PageDetailsContent.tsx` | — |
| GAP-40 | Page settings split three ways | One place for title, address, menu, parent, home, type, SEO, Look, workflow windows and delete | Title, slug, menu and parent are in Pages ▸ Edit (a modal). Theme and SEO are in the drawer from GAP-39. Workflow windows are in App settings. | Med | 19b, 20 | Merge into the page inspector. | `D/details/PageDetailsContent.tsx`, `D/pages/PagesPanel.tsx` | — |
| GAP-36 | Pages panel | Rows with indentation, a Home chip, a gear, "/slug · hidden from menu" | A legacy card with "**PHYSICAL**" and "**MENU**" tags and ↑ ↓ Edit / Delete page… / Open buttons | Med | 19 | The mockup's row design. | `D/pages/PagesPanel.tsx` | — |
| GAP-37 | New and Edit page dialogs | Page title, Address, Show in menu + label, Inside, **Home page**, Page type (Page / Record page / Link to URL / Anchor) | **Slug, Internal Name, Page Type: Physical, Page Category: ContentPage, Menu Position: top**. No Home toggle. "Create & Open" is greyed out with no hint why. | Med | 19c, 19b | Use the §5 names and add a Home toggle. Put Internal Name under Advanced. | `D/pages/PagesPanel.tsx` | — |
| GAP-41 | Layers panel | An outline by area. Rows select on click and carry hidden, lock and reusable chips. | The legacy Site Structure panel, unchanged: ↑ ← → □ ↓ region buttons, a caps banner "PRIMARY CONTENT SECTION — PAGE-CONTROLLED, EDIT VIA PAGES", the preset name "default", and **always-visible red ✕ / 🗑** on every row | Med | 22 | Rebuild as the mockup outline. Put destructive actions in a row menu. | `D/pages/SiteStructurePanel.tsx`, `D/ui/SectionRegionWidgetControls.tsx` | — |
| GAP-42 | Layers: all pages | A This page / All pages toggle | Current page only | Med | 23-layers-all-pages-mockup | Add the toggle, with a server-paged list. | `D/pages/SiteStructurePanel.tsx` | — |

### 2.6 Delete safety, narrow widths, other screens

| ID | Area | Mockup behaviour | Live behaviour | Impact | Evidence | Suggested fix | Likely files | Origin |
|---|---|---|---|---|---|---|---|---|
| GAP-55 | Del on a section | Del deletes a page-only section (with an Undo toast) or confirms for a site-wide one. On the page-content section it gives "Clear page content" with a toast. | With the page-content section selected, **Del does nothing**: no prompt and no toast (elements stay 417 and 418). Page-only and site-wide sections couldn't be tested because #1155 has neither. | Med | 36-section-delete-key-live vs 36-sitewide-section-delete-mockup | Route Del to the section flow: the preview dialog, or Clear for the page-content section. | `D/editing/useDesignerShortcuts.ts`, `D/editing/useSectionRemoval.tsx` | 4a residual |
| GAP-56 | Orphaned placements | n/a (atomic server delete) | #1155 still has live placements 414–416 in section `main-1`, which no longer exists in the layout. They're invisible everywhere. | Med | API `GET /app-studio/apps/1155/widgets` | A one-off orphan sweep, or a "Recover" list | server deletion service | 4a residual |
| GAP-54 | 1024 px | The bar stays usable | At 1024 the **page tabs disappear** (no "Home" tab) and the app name truncates to "Aswath…". With a selection, the breadcrumb truncates. | Med | 41, 42 | Collapse the page tabs into a page dropdown instead of hiding them. | `D/toolbar/DesignerToolbar.tsx`, `D/canvasToolbar/CanvasBreadcrumb.tsx` | 4b residual |
| GAP-57b | Build with AI screen | n/a | The headings ("Build App Studio workflows using …", "How it works", "Agent repository", "Agent connection (MCP)") are **white on a light surface** and unreadable. The copy also names specific third-party AI assistants. | Med | 44-build-with-ai-live | Use the `--bf-text` heading token, and neutral wording. | the Build with AI page component (opened from the shared header's `AiBuildButton`) | — |

GAP-57b is counted under Medium. It keeps the ID from the first pass, with the "b" added to avoid a clash with GAP-57 above.

## 3. Prioritised fix list as non-overlapping work packages

Each package owns a disjoint set of files, so packages can run in parallel. The 4b owner keeps `DesignerToolbar.tsx`, `LeftRail.tsx`, the rail panels and the App settings host. The 4a owner keeps the deletion and restore flows. Their residuals are listed as packages for those owners.

| Order | Package | Gaps | Owns (exclusive) | Why this order |
|---|---|---|---|---|
| 1 | **WP-A Canvas truth** | 12, 13, 14, 15, 27 (renderer), 52 (preview rendering and frame fit), 60 | `G/services/TokenResolverService.ts`, `G/components/AppNavMenu.tsx`, `G/components/StudioWidgetLabel.tsx`, `G/hooks/designerCanvasPaint.ts`, `LS/**`, `D/preview/LivePreviewPanel.tsx`, `D/preview/elementDropSpot.ts`, `D/preview/CanvasEditingLayer.tsx` | Every visual judgement is distorted while the canvas shows raw tokens, stacked regions and `main-2`. Preview can't be used on menu apps. |
| 2 | **WP-E Page settings, Pages and Layers** | 39, 40, 36, 37, 41, 42 | `D/details/PageDetailsContent.tsx`, `D/overlay/Drawer.tsx`, `D/pages/PagesPanel.tsx` (not the 4a delete dialog), `D/pages/useAppPages.ts`, `D/pages/SiteStructurePanel.tsx`, `D/ui/SectionRegionWidgetControls.tsx` | GAP-39 looks like a broken feature. This package also covers benchmark T6 ("add a Policies page", ≤ 3 clicks). |
| 3 | **WP-B Inspector shell and tabs** | 11, 19, 20 (footer and extra Save buttons), 21, 22, 23, 24, 25, 26, 53 | `D/details/inspector/**`, `D/details/WidgetDetailsContent.tsx`, `D/details/SectionDetailsContent.tsx`, `D/modals/WorkflowCardOptionsFields.tsx`, new `D/details/NothingSelectedPanel.tsx` | Used constantly. GAP-24 is a quick win now that enforcement exists. |
| 4 | **WP-C Canvas interaction and keyboard** | 16, 17, 18, 28, 29, 31 | `D/editing/useDesignerShortcuts.ts` (Esc branch only), `D/editing/canvasSelection.ts`, `D/canvasToolbar/*` (not the breadcrumb, which goes to WP-F), `D/preview/inlineText/InlineFormatBar.tsx`, `D/widgets/elementInsertion.ts` | Polishes a flow that already works. AI (GAP-17) can become its own follow-up. |
| 5 | **WP-D Add panel content** | 32, 33, 34, 35, 46 | `D/toolbox/reusable/*`, `D/toolbox/sections/*`, `D/preview/AddSectionBands.tsx`, `D/preview/inlineText/dataInsertOptions.ts`, plus the server `widgets/search` filter | Independent. Note that GAP-35 shares `elementDropSpot.ts` with WP-A: give that file to WP-A and let WP-D supply the label text. |
| 6 | **WP-F 4b residuals** (4b owner) | 02, 05, 54, 57, 58, 59, plus toast placement 30 | `D/toolbar/DesignerToolbar.tsx`, `D/canvas/LeftRail.tsx`, the Media panel, `D/versions/VersionPanel.tsx` (panel slot), `D/editing/EditHistoryToasts.tsx`, `D/canvasToolbar/CanvasBreadcrumb.tsx` | Layout regressions that came with the new chrome. |
| 7 | **WP-G 4a residuals** (4a owner) | 55, 56, 06 (restore re-check) | `D/editing/useSectionRemoval.tsx`, the Del-on-section branch in `useDesignerShortcuts.ts`, the server deletion service | Coordinate the edit to `useDesignerShortcuts.ts` with WP-C: WP-G owns the Delete branch, WP-C owns the Esc branch. |
| 8 | **WP-H Build with AI screen** | 57b | the Build with AI page | Outside the editor. Small. |
| — | **Architecture** | 20 (root cause) | store command layer (Track B) | GAP-20 only fully closes when every edit goes through one command and draft model. |

## 4. Delivered by 4a/4b and re-verified on index-C67tkSbg.js (do not reopen)

| First-pass gap | Mockup expectation | Verified live |
|---|---|---|
| 01 Command bar | Direct controls, no Build or Advanced menus | Back, name, #ID, page tabs + "+", Undo/Redo, **Desktop / Tablet / Mobile (labelled)**, `{ }`, Version history, App settings (gear), More ⋯, Preview + ▾, Saved/Save, Publish |
| 03 Preview | Preview, Back to editing, Preview ▾ | Preview becomes "Back to editing (Esc)". The ▾ menu offers Preview here / View live app / Map a domain…. Preview-as-visitor appears in App settings ▸ Access when public apps are on. |
| 04 `{ }` toggle | Show bindings | Present ("Show data bindings instead of sample data") |
| 07 Add in 1 click | Persistent rail with Add | Blue **+** at the top of a persistent rail, **1 click** from load, `A` key |
| 08 Rail tabs | Add · Pages · Layers · Data · Theme · Media | All six present, with letter-key tooltips (A P L D T M) |
| 09 Rail keys | A P L D T M | Listed in the tooltips and in the shortcuts dialog |
| 10 One collapse control | « | A single « collapse |
| 38 Page delete safety | Home can't be deleted | "'Home' is the home page … can't be deleted. Make another page the home page first. This app has no other page yet…" |
| 43 Theme tab | Whole app / Only "Home", preset grid, tokens | Whole app / Only "Home". "Applied" state. **91 themes, paged 6 at a time**, plus "Show all 91 themes". Brand colours with hex values and "default" markers. |
| 44 Data tab | Variables, user, page, app values | App variables (+ Add variable, empty state), App (name, description, code, logo address), Page (title, address name), Signed-in user (first, last, full name, email), with token syntax |
| 45 Media tab | Media library in the rail | Images / Videos / Audio / PDFs / Other, search, Upload, "Public files only" note (for the residual issues, see GAP-59) |
| 47 App settings | Gear opens App settings in the inspector, canvas visible | General (name, description, ID, created, **logo URL + Choose from media**, Danger zone "Delete this app…"), Workflow windows, SEO, **Access** (public app, preview as visitor, enforce element access rules, who can publish). There's an "Open the classic App Config screen" link. The tab strip clips "Access" behind an arrow at 340 px (minor, folded into GAP-57). |
| 48 Publish checklist | Checklist dialog | "Publish Aswathy Redesign Sandbox?": page titles ✓, alt text ✓, text contrast ✓, **button contrast 3.3:1 ⚠**, every element set up ✓, **SEO title and description ⚠**, "2 things to look at. You can still publish." Buttons: Not yet / Publish. |
| 49–51 More ⋯ | View, App, shortcuts, classic editor | View: Always show labels, Show state inspector. App: Save a named version…, Version history, a publish-targets note, Keyboard shortcuts, Classic editor…. **Classic menus**: App Config, Page settings, Pages, Site structure, Add elements. |
| 50 Shortcuts dialog | List of shortcuts | Ctrl+S, Ctrl+Z / Ctrl+Y, Delete, Ctrl+D, Alt+↑/↓, Enter, Esc, Alt+F10, A P L D T M, with a Mac note |
| 30 (wording) | Reuse-aware toast | "Deleted 'Approvals inbox'. Kept under Add ▸ Reusable ▸ Not in use." with Undo and × |

## 5. Where the live build is better than the mockup (do not regress)

1. **Workspace lists:** numbered pagers ("1–6 of 22 forms"), per-group counts, per-group "No agents match …", a search-clear ×, and Reusable's Show: All / In use / Not in use filter.
2. **The setup popover** has **All settings** besides Set up later, and server-paged agents.
3. **Ready-made blocks** show real rendered thumbnails and are paged.
4. **Alias tooltips** on tiles ("Previously 'Workflow Agent'", per §5).
5. **Toolbar tooltips** say why a button is disabled ("Already first in its section") and that an action is reversible.
6. **Undo toasts can be closed** (×), and several stack, so earlier deletes stay undoable.
7. **Section Advanced values can be edited**, with a note that Layout sets them. The Area diagram is clear.
8. **The page SEO checklist** is far richer (H1 count, heading order, OG image, canonical URL, slug safety, JSON-LD).
9. **Honest "Coming soon" and "not drawn yet" notes**, not silent no-ops (C9). Keep the honesty, and fix GAP-24 and GAP-27.
10. **Per-element workflow windows** with "Blocks the page".
11. **The Content-tab editor can insert media** (image, PDF, video, audio from the library; tables; upload). Keep it reachable when it's demoted (GAP-21).
12. **The theme grid shows 91 real presets**, paged, with swatch previews and "Click to apply".
13. **At 1024 px with nothing selected**, the canvas gets the full width. The mockup reserves 340 px for the welcome inspector and squeezes the page. When GAP-11 is fixed, make that panel collapsible.
14. **Keyboard:** Alt+↑/↓ reorders (verified), Esc walks element → section → page from the canvas, Enter runs the primary action, and Alt+F10 is advertised.
15. **The app-ID chip copies the ID.** The version label is typed inline.
16. **The publish checklist computes real contrast ratios** ("Contrast Whole app: 3.3:1 (needs 4.5:1). Change it in Theme.") and links each fix to where it is made.
17. **App settings ▸ Access explains environment limits** ("Public apps are not turned on … so every visitor signs in") instead of showing dead toggles.

## 6. Test-data hygiene (what this review changed on #1155)

- **Baseline:** live placements 414–416 (orphaned, GAP-56), 417 (Text) and 418 (Dec 2 agent).
- **Elements added and deleted.** During the two passes the following were added and then deleted through the designer (Del with the Undo toast):
  - 420 and 421: stray clicks on the "Dec 2" workspace row;
  - 422 and 423: AI agent adds;
  - 424: an Approvals inbox add.
- **Ordering.** An Alt+↓ test was reversed with Alt+↑. The order is unchanged, but 418's stored `displayOrder` is now 2 instead of 1.
- **Final check:** `GET /app-studio/apps/1155/widgets` returns 414–418 only, which is the baseline.
- **Residue I can't remove.** The soft-deleted definitions behind 420–424 remain. That is the product's own behaviour (F24, see GAP-32).
- **View setting left on.** The `{ }` "show bindings" view toggle was left on in the test browser profile. That is my isolated headless profile, not the user's browser.
- **Not done:**
  - no page created or deleted (the Home delete dialog was closed);
  - nothing published ("Not yet");
  - no version, theme, SEO or app setting saved;
  - #1053 not modified;
  - the Appearance preference not touched.

## 7. Evidence index

Every capture is in `14-evidence-parity-2026-12-11/`. All `*-live*.png` files come from index-C67tkSbg.js. Earlier-build captures are in `superseded-earlier-build/`.

**Paired screenshots (mockup and live):**
- 01 first load
- 02 Add panel
- 03 search
- 04 workspace lists
- 05 add agent with setup
- 06 agent picked
- 07 drag
- 08 element selected
- 09 element Design
- 10 element Layout
- 11 element Interactions
- 12 section Layout
- 13 section Design
- 14 section Advanced
- 15 inline editing with format bar
- 16 Insert data
- 17 add-section popover
- 18 delete toast
- 19 Pages panel
- 20 page settings
- 21 page delete
- 22 Layers
- 24 Theme
- 25 Data
- 26 Media
- 27a and 27d App settings General and Access
- 28 More
- 29 Preview menu
- 30 tablet
- 31 mobile
- 32 Preview
- 33 Publish
- 34 shortcuts
- 35 Version history
- 37 Sections tab
- 38 Reusable tab
- 41 and 42 at 1024 px

**Mockup only:**
- 23 Layers, all pages
- 32b preview after navigating
- 36 site-wide section delete confirm
- 39 and 40 toolbars on an agent gallery and on AI chat
- 43 dark appearance

**Live only:**
- 01c nothing selected
- 12c Esc pressed with focus in the inspector
- 19b and 19c Edit Page and New Page dialogs
- 27b App settings, Workflow windows tab
- 27c App settings, SEO tab
- 31b Approvals inbox added
- 36 section Del key
- 39, 39a and 39b agent toolbar, Content tab and Interactions tab
- 44 Build with AI screen
- `-live-1053` captures of #1053, taken read-only

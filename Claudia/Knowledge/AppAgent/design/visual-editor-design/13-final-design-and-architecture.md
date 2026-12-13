# App Studio editor: final design and architecture

**Date:** 2026-12-11
**Status:** final design for build. It supersedes the plans in docs 09, 10 and 11, which stay as the record of how we got here.
**Owner decisions:** accepted on 2026-12-11. D1 Undo toast for reversible removals; D2 commercial naming; D3 the rail, gear and inspector replace the Build/Advanced menus and the App Config screen, after an alias release; D4 inline text editing after a spike.
**Hard requirement:** no capability or use case is lost. This is proven by [`12-capability-retention-matrix.md`](12-capability-retention-matrix.md), which is also the regression gate for every phase.
**Mockup:** [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html) (v2.2). It is styled on the live App Studio design in light and dark, and a 52-step scripted run in headless Chrome has 0 console errors. Screenshots are in `10-evidence-mockup-v2/v22-*` and `v23-*`.

## 1. Industry review: where App Studio sits

App Studio is a hybrid of two product categories:
- a **website builder**: pages, sections, theme and SEO, like visual builders, Webflow and Framer;
- an **internal-tool and app builder**: forms, data lists, AI agents, approvals, roles and workflow windows, like Retool, Power Apps and OutSystems.

The editor has to meet the usability bar of the first category without losing the depth of the second. Each row below compares the industry standard with App Studio today and states what the final design does.

| Capability area | Industry standard (examples) | App Studio today | Final design |
|---|---|---|---|
| **Adding things** | A visual Add panel with search, categories and drag (visual builders "Add Elements", Framer Insert menu); inserting at a precise position | A text list in an accordion; drops always land at the end of the section; Configure… opens an 8-field dialog | Visual tiles plus **From your workspace** lists, searched and paged on the server; an exact drop line; one-question setup |
| **Editing on the canvas** | Click to select, double-click to edit, a contextual toolbar (visual builders, Framer, Webflow) | The canvas selects; editing happens in the side panel | A floating element toolbar, inline text editing (D4), a breadcrumb, and Esc to go up a level |
| **Inspector** | Grouped, stable sections such as Content / Design / Layout / Interactions (Framer, visual builders, Retool's Content / Interaction / Appearance) | Configuration and Style tabs, plus flex jargon (Children Layout, grow, shrink, basis) | Content / Design / Layout / Interactions; plain presets ("Hug content", "Fill space", Stack / Row / Grid); the raw values stay under Advanced |
| **Layout model** | Auto layout and free position (Figma, Framer, visual builders); site-wide header and footer | Flex groups plus a canvas mode; shared regions | Same model, plain names: **Auto layout** (Stack / Row / Grid) or **Free position**; areas are **Site-wide** or **This page** |
| **Responsive** | Breakpoints that cascade from desktop to tablet to mobile, showing which values are overridden (Webflow, visual builders) | Per-slot Desktop / Tablet / Mobile values; device widths in the canvas | The device switch in the command bar drives the editing scope; dots mark overrides; **Hide on** per device (today that is stored but has no editor) |
| **Reuse** | Components or symbols that show where they are used, with "detach" (Webflow Components, Framer, visual builders) | The "Existing" widget definition is shared across placements, but this is invisible to the user | **Reusable elements**: a "Reusable · N places" chip; edits apply everywhere; **Make a separate copy** (detach). Duplicate always makes an independent copy |
| **Data and logic** | A data panel with variables, data sources and dynamic values; event handlers per component (Retool, Power Apps, Webflow CMS bindings) | `{{ }}` tokens typed by hand; `varDefinitions` and `ActionBinding` exist in the model but have **no UI** | A **Data** tab (dynamic values, app variables, data sources in use) with **Insert data** in the text toolbar; an **Interactions** tab for runtime-verified handlers only (navigate, setVar, show/hide section, refresh) |
| **Design system** | Site styles: colour, text styles and spacing tokens; preset themes (visual builders, Webflow variables) | 22 theme values; 88 presets (copied on select); app and page scopes; tenant level in Tenant Admin | A Theme tab with a live preset grid (paged), whole-app versus this-page scope, and reset per value. **Gap:** no text-style scale (H1–H6, body) yet; proposed as additive theme tokens |
| **Undo and history** | Every edit can be undone, with labelled history; versions with restore (Figma, Webflow) | **Only section edits can be undone**; widget and page edits clear the undo history | A **single command layer** for all edits (section 2.2); labelled undo; Undo toasts; versions kept |
| **Publishing** | A pre-publish checklist (SEO, accessibility, broken items); environments | A confirm dialog; the SEO checklist sits elsewhere; publish targets are in a separate app with no link | A Publish dialog with a checklist (titles, alt text, contrast, unconfigured elements, SEO). Publish targets linked from More ⋯ |
| **AI** | AI that acts in context on the selection: rewrite, generate a section (visual builders, Framer AI, Webflow AI assistant) | A full-page "Build with AI" that drives an external agent through MCP | Keep Build with AI. Add **AI on the selection** (rewrite, shorten, tone, translate). AI edits go through the same command layer, so one Undo reverts them |
| **Accessibility** | A built-in accessibility checker (visual builders); every action reachable by keyboard | Partial: field help and keyboard handling in selects | A keyboard path for every action, Alt+F10 to reach the toolbar, focus return, announced toasts, and contrast checks at publish |
| **Escape hatch during a redesign** | Old and new editors side by side for a release (visual builders to Studio, Webflow) | n/a | A **Classic editor** switch for the transition release; both edit the same app |

**Verdict.** The final design reaches parity with visual builders and Framer on authoring, and keeps App Studio's real differentiator: AI agents, approvals and forms as first-class page elements, with workflow windows. Where App Studio was behind (undo coverage, data and logic UI, reuse visibility, canvas isolation), sections 2 and 6 close the gap.

## 2. Architecture review (critical)

| # | Finding | Evidence | Risk | Decision |
|---|---|---|---|---|
| A1 | **The canvas is not isolated.** Tenant pages render inside the designer's own DOM (no iframe or shadow root). Tenant `<style>` blocks (allowed by `ContentSanitizer` for styled content) can restyle the designer. Designer CSS leaks into the tenant page (F22: unreadable canvas text). Device widths can't trigger the tenant's own `@media` rules. | grep: no `iframe`, `srcDoc` or `attachShadow` in app-studio packages; F22 screenshot | High: correctness of what you see, plus a style attack surface | **Track A**: render the page in a same-origin **iframe canvas**, with the editor overlay (selection, toolbar, drop lines) in the parent document. The hit-test bridge goes through `postMessage`. This is what visual builders, Webflow, Framer and Builder.io do. Short-term fix for F22 in Phase 0. |
| A2 | **Edits are persisted two ways.** Widget and page edits go straight to the server; layout edits sit in a local draft until Save. Undo covers only `mutateLayoutWithUndo` (sections). | `app-selection.store.ts`; inventory CAP-SAV-02/06 | High: users can't trust Undo, and D1 can't work | **Track B**: one **command layer**. Every edit is a command `{do, undo, label, persist}`. Commands batch into the draft; Save flushes them in order. Undo and redo cover everything. AI and MCP edits use the same commands. |
| A3 | **Shared widget definitions are invisible.** A Widget row can be placed many times; editing one changes all of them without warning. | Data model (`AIExt_Widgets` vs `AIExt_AppWidgets`) | Medium: surprising edits on other pages | Show "Reusable · N places" and offer **Make a separate copy**. Duplicate always creates a new definition. The new edit-scope prompt calls the existing APIs. |
| A4 | **Toolbox sources load whole lists.** Form Widgets returns 100+ forms, including system node forms, with no paging. | F18 screenshot; section 4 | Medium: speed and noise | **Server search and paging everywhere** (section 4); system forms excluded by default |
| A5 | **References to external entities are not checked.** A widget can point at a deleted agent, form or asset. | Section 3 | Medium: broken pages after publish | Reference check in the Publish checklist, a "Not set up / missing" state on the canvas, and "used by" lookup before deleting in other studios (follow-up) |
| A6 | **The token resolver lacks app fields.** `app.name` and `app.logoUrl` don't resolve, so the canvas shows raw `{{ }}`. | `TokenResolverService.ts`; F2/F3 | Medium: the canvas isn't the page | Phase 0: add the app fields; the nav and top-bar tokens render real values |
| A7 | **Schema evolution.** The new optional properties (`itemLayout.pushEnd`, text-style tokens, page link kinds) have no migration story. | Model | Low/medium | Additive optional fields only, defaults keep old apps identical, and a schema version on `AppConfiguration` |
| A8 | **Very little test coverage.** 5 App Studio use cases; the form-field audit is about 175 fields with 0 covered. | Inventory | High for a redesign | The retention matrix becomes round-2 use cases (doc 12, section 4). The mockup's scripted run is the seed for E2E tests. |
| A9 | **Telemetry is missing.** There's no way to verify "easier". | n/a | Medium | Privacy-safe editor events (time to first element, undo use, errors) feeding the benchmark (doc 11, section 4) |

## 3. Deleting things: cascade rules

### 3.1 How it works today (code trace, 2026-12-11)

Every delete is a **soft delete of one row** (`BaseRepository.SoftDeleteAsync`: `Deleted = 1`). Nothing cascades and nothing is purged. The database `ON DELETE SET NULL` on `AIExt_AppWidgets.AppPageID` never fires, because rows are never hard-deleted. Sections aren't rows: they live in the app's `Configuration` JSON, and placements link to them by `SectionName`. **No delete can be undone**, and any widget, page or section-delete action wipes the undo history.

| Action | What actually happens today | Defect |
|---|---|---|
| Remove an element | The placement (`AIExt_AppWidgets`) is soft-deleted. The definition (`AIExt_Widgets`) is kept, and its other placements are unaffected. Definitions are **never** deleted: every add creates a new one, so unused definitions pile up in "Existing". The auto-created `AIExt_AppProcesses` link is left behind. The confirm says "cannot be undone". | **F24** orphaned definitions and process links |
| Delete a section | The client deletes **every** placement in that section and its nested sections **on all pages** (one DELETE per widget, immediately). The layout change waits for Save. The dialog counts only the current page's direct widgets. The **page content section can be deleted**, wiping every page's content. | **F25** under-reported count; **F26** primary deletable; **F27** half-saved (widgets gone, layout unsaved) |
| Delete a page | Only the page row is soft-deleted. Its placements and page-only sections stay, pointing at a dead page (never rendered). **Child pages vanish from the Menu element** (still in the top and side menus). Links and navigate actions to it fail silently. The default page can be deleted with no replacement. The confirm is a bare two-click "Confirm?". | **F28** orphans, vanished children, dead links, no home page |
| Delete an app | Only the app row is soft-deleted. Pages, placements, definitions, versions, permissions, settings and process links stay. Published static or Cloudflare sites **stay online**, and public-access grants are untouched. The app code is freed for reuse. | **F29** published site lives on after delete |
| Delete a project | The process chain cascades (soft). Apps keep a `ProjectID` that points at the deleted project. | F29 (minor) |
| Agent, form, asset or process deleted elsewhere | No reference checks in any studio. Widgets show "Agent N not found", the raw form error, or "Failed to load gallery items". | **F30** no reference integrity |
| Restore a version | Restores **only** `App.Configuration`: sections come back **without their widgets**, and pages don't come back. | **F31** partial restore |

### 3.2 Final cascade rules (design)

The principles are the industry norm (visual builders, Webflow restore, Retool soft-delete): **show the blast radius before acting, act atomically on the server, and make recovery possible.**

1. **One server-side deletion service** per object type: `DeletePlan = preview(target)` and `execute(plan)` in **one transaction**, covering the layout JSON and the rows together (fixes F27). The client never fans out its own per-widget DELETEs.
2. **Preview first.** Every destructive dialog is fed by `preview()`. It shows the real counts across **all pages**, nested sections, child pages, links and interactions that point at the target, published sites and public grants.
3. **Undo.** Soft delete makes undo cheap: the command layer's undo for a delete calls `restore(plan)`, which sets `Deleted = 0` on the same rows. That gives the D1 Undo toast for reversible actions.
4. **Recently deleted.** Pages, sections and apps stay restorable for 30 days (Tenant Admin can purge). A purge job hard-deletes after that, and only then do database cascades apply.
5. **Reference integrity.** A tenant-wide **reference index** (`element → agent / category / form / asset / process / page`) is maintained on save. Other studios ask it "Used by N App Studio elements" before deleting (follow-up for Flow, Form and Asset studios). App Studio shows missing targets as a designed **"Missing: was deleted"** state, hidden from visitors and flagged at publish (fixes F30).

| Action (new) | Dialog | Cascade | Recovery |
|---|---|---|---|
| **Remove an element** | None. Undo toast: "Deleted 'Quick stats'. Undo" | Soft-deletes the placement. If it was the definition's last placement, the definition becomes **Unused** (listed under Add ▸ Reusable ▸ Unused) instead of piling up silently. Its process link is removed with the last placement. | Undo; Unused list (re-place) |
| **Delete a page-only section** | None. Undo toast with the **true** count ("and its 3 elements") | Soft-deletes the section and its nested sections, plus their placements on this page, in one transaction | Undo; Recently deleted |
| **Delete a site-wide section** | `ConfirmDialog` listing **every page affected** and the element count per page | Same, across pages, in one transaction | Undo toast after the confirm; Recently deleted |
| **Page content section** | Not deletable (the toolbar Delete is replaced by "Clear content", with a confirm) | — | — (fixes F26) |
| **Delete a page** | `ConfirmDialog` built from `preview()`: elements and sections removed; **child pages: "Move to top level" (default) or "Delete them too"**; menu entries; **links and interactions pointing here, with "Send them to: [page]"**; blocked if it is the Home page until another page is Home | Page, its page-only sections and placements, and the chosen child-page handling, in one transaction; links are rewritten to the redirect page | Undo toast; Recently deleted (30 days) |
| **Delete an app** | Typed-name confirmation plus the impact list: pages, elements, versions, **published sites (unpublish now, default on)**, public grants, app code released | App and all children are soft-deleted; published artifacts unpublished; grants revoked | Recently deleted (Tenant Admin, 30 days); purge job |
| **Delete a project** | As today ("apps are kept") | **Apps' `ProjectID` set to null**, so they really are unassigned | — |
| **External entity deleted** | (In the other studio) "Used by N elements in M apps" warning (follow-up) | None | The element shows "Missing", with Choose another |
| **Restore a version** | Confirm, with the version label and date | **Full restore**: configuration, placements and pages (closes the fast-follow noted in `AppVersionService`) | Pre-restore snapshot (as today) |

The mockup shows the page-delete preview (Pages ▸ ⚙ ▸ Delete page), the page-only section Undo toast, and the site-wide section confirmation.

## 4. How the Add panel is filled (Toolbox sources), with paging

### 4.1 Today (code trace)

| Group | Source today | Problem |
|---|---|---|
| Basic widgets | Static `WIDGET_TYPE_REGISTRY` (18 types); six types add at once, the rest open `AddWidgetModal` | — |
| Content templates | `POST /app-studio/widgets/by-type {content, isTemplate}`, 200 rows, click only (no drag); clones into a new definition | No paging or search |
| Workflow agents | `POST /process/execution-template-categories/enabled`, then **one `by-category` call per category**, no paging; drag creates `workflow-template {executionTemplateID}`; save auto-links `AIExt_AppProcesses` | N+1 calls; **no Enabled filter** on templates |
| Agent categories | Same `/enabled` call; drag creates `workflow-template-category` | — |
| Form widgets | `POST /atlas/forms/enabled` twice (CategoryId 1 and 2, 100 rows), merged; drag creates `form {formId, mode: list}` | **The server ignores CategoryId** (`GetEnabledFormsRequest` has only `SearchTitle`), so both calls return the same first 100 enabled forms, **including RedisNode_* node forms** (category 7, `DoesSupportWidget = 0`). `IsSystem`, `DoesSupportWidget` and `NodeUsage` are never used. Capped at 100 with no "more". (F18 root cause) |
| Existing | `GET /app-studio/widgets` (all, no type, template or system filter); drag **reuses the same WidgetID** (shared) | Lists templates and every clone; possibly capped; sharing invisible |
| Search all | Client-side across loaded groups; forms also get a server `SearchTitle` (100) | Only searches what was loaded |
| Sections | Four static presets; layout only, undoable | — |
| Patterns | `POST /ai/template/data-template/by-type {53}`, client-filtered; Apply is a transactional server call | **No page stamping**: pattern sections show on every page; unsaved local edits get archived |
| Entities | Nothing entity-driven feeds the Toolbox. Page `EntityType` is free text; `Data_EntityTypes` is used only by IAM | — |
| Every "new" add | `POST /widgets` (definition), then `POST /apps/{id}/widgets` (placement): **two calls, no transaction** | Orphaned definition if the second call fails (**F32**) |

### 4.2 Final design: every list searched and paged on the server

The UI rule: **any list that can exceed one screen is searched and paged on the server.** That covers the Add panel workspace groups (6 per page), pickers (6), Reusable (8), Media (8), theme presets (12), Layers ▸ All pages (25 per page), and the expanded "Browse all" dialogs (25, with page size 10/25/50/100 remembered, the same `Pagination` pattern as All apps).
- The footer shows "7–12 of 24 ‹ ›".
- A new search resets to page 1, with a 250 ms debounce.
- The page is remembered per group for the session.
- Previous and Next are keyboard-reachable.
- Each group shows a skeleton while loading, then empty, no-match or retry states.

| Add-panel group | Endpoint (new or changed) | Filters | Creates |
|---|---|---|---|
| Elements (18 tiles) | Static registry | — | One-question setup for configure-first types |
| Ready-made blocks | `POST /app-studio/widgets/search {isTemplate: true, widgetType, searchTitle, pageInfo}` | Tenant, not deleted, template | An independent copy (new definition) |
| AI agents | **`POST /process/execution-templates/search {searchTitle, categoryID?, enabledOnly: true, pageInfo}`** (one call, replaces the N+1) | Tenant, enabled, not deleted; category facet | `workflow-template {executionTemplateID}` (+ process link) |
| Agent galleries | `POST /process/execution-template-categories/enabled` (+ `pageInfo`, count of templates) | Enabled | `workflow-template-category {executionTemplateCategoryID}` |
| Forms | **`POST /atlas/forms/enabled` honours a new request `{searchTitle, categoryID?, supportsWidget: true, includeSystem: false, pageInfo}`**; returns `totalCount` | `DoesSupportWidget = 1`, `IsSystem = 0`, `NodeUsage IS NULL` unless "Include system forms" is on | `form {formId, mode}` |
| Reusable | **`POST /app-studio/widgets/search {excludeTemplates: true, usage: 'used' or 'unused', widgetType?, searchTitle, pageInfo}`**, with a placement count per row | Not templates; used or unused | A new placement of the **same** definition (linked) |
| Header designs (patterns) | Data templates type 53 (paged), Apply stamps `AppPageID` for main-area sections | Enabled and published | Server transaction (as today), page-aware (**F33** fixed) |
| Media | Assets search (paged, by tab) | Public assets | Image / video / audio / pdf element, or replace |

**Server change for every add (F32).** `POST /app-studio/apps/{id}/elements {widget, placement}` creates the definition and placement **in one transaction**, or placement-only for Reusable. The command layer's undo for an add calls its delete, and redo calls restore.

**Entity-driven items (proposed, not today).** Record pages get an **Entity** picker fed by `Data_EntityTypes` (paged) instead of free text. "Data list for entity X" isn't possible yet: Atlas forms have no entity link (`FormCategoryID`, `FormTypeID`, `PrimaryUsage`, `NodeUsage` only). It's recorded as a follow-up for the Atlas team and is not part of this redesign.

## 5. Commercial naming (D2)

The names are owner-approved. Code identifiers do not change. "App" stays **App** in the UI; "Octopus App" is a documentation term only (owner decision, 2026-12-11).

| Concept (model / code) | Today's UI label | New UI name |
|---|---|---|
| Widget (`AIExt_Widgets` + placement) | Widget | **Element** |
| Section (`AppSection`) | Section | **Section** |
| Region | Region | **Area**: Header, Left sidebar, Page content, Right sidebar, Footer |
| `appPageID = null` / set | (implicit) | **Site-wide** / **This page** |
| Primary content section | Primary Content Section | **Page content section** |
| Widget Layout (`widgetLayout`) | Widget Layout | **Arrange**: Stack / Row / Grid (auto layout) |
| Layout mode `canvas` / `flow` | Layout Mode Canvas / Flow | **Free position** / **Auto layout** |
| Section Layout (`childLayout`) | Section Layout | **Arrange inner sections** |
| Children Layout (`itemLayout`) | Children Layout | **Size & position**: Hug content / Fill space / Fixed % |
| Style preset | Style Preset | **Section style** |
| Style slots | Style slots | **Style parts** |
| Widget chrome | Appearance / Header & Footer / Container | **Frame**: title bar, footer, card |
| Toolbox | Toolbox | **Add panel** |
| Content Widget Templates | Content Widget Templates | **Ready-made blocks** |
| Patterns (starter actions) | Patterns | **Header designs** (under Sections) |
| Existing widgets | Existing | **Reusable elements** |
| Site Structure | Site Structure | **Layers** |
| App Config | App Config | **App settings** (the theme moves to the Theme tab) |
| Presentation | Presentation | **Workflow windows** |
| Theme tokens | Theme values | **Theme** (Colours, Text, Shape & spacing) |
| `{{scope.key}}` tokens | (typed by hand) | **Dynamic values** (Data tab, Insert data) |
| `varDefinitions` | (no UI) | **App variables** |
| `ActionBinding` | (no UI) | **Interactions** |
| Open app | Open app | **View live app** |
| `content` | Content Widget | **Text** |
| `site-branding` | Site Branding | **Logo** |
| `page-navigation` | Page Navigation | **Menu** |
| `signin` | Sign In / Sign Out | **Account** |
| `notifications` | Notifications | **Notifications** |
| `workflow-template` | Workflow Agent | **AI agent** |
| `workflow-template-category` | Workflow Category | **Agent gallery** |
| `chat-panel` | Chat Panel | **AI chat** |
| `hil-inbox` | HIL Inbox | **Approvals inbox** |
| `form` | Form Widget | **Form & data list** |
| `image` / `video` / `audio` / `pdf` | same | Image / Video / Audio / PDF |
| `*-gallery` | Image Gallery … | Image gallery, Video gallery, Audio gallery, PDF gallery |
| Page `pageType` Physical / Virtual | Physical / Virtual | **Page** / **Record page** (one per entity record) |
| `menuTargetType` ExternalUrl / Anchor | (no UI) | **Link to URL** / **Anchor** |
| `pageCategory` DataPage / ContentPage | DataPage / ContentPage | **Data page** / **Content page** |

During the alias release, the old name appears as the tooltip on the new label. That helps existing users and support documentation.

## 6. Final information architecture

The rows below are listed top to bottom on screen, then left to right.

| Zone | Contents |
|---|---|
| **Shared header** (48px, unchanged) | Logo, App Studio Designer, Build with AI, Appearance, notifications, user menu |
| **Command bar** (40px) | Back; app name and #ID; **page tabs**; Undo / Redo; Desktop / Tablet / Mobile; `{ }` show bindings; Version history; App settings (gear); **More ⋯** (labels, state inspector, save a named version, publish targets, shortcuts, classic editor); **Preview ▾** (here / as a visitor / live app / map a domain); **Save** (primary while there are unsaved changes); **Publish** (primary when saved) |
| **Left rail** (320px, collapsible to icons) | Add · Pages · Layers · **Data** · Theme · Media |
| **Canvas** | The real page (iframe, Track A); selection with name tab and handles; floating element toolbar; "+ Add section" between sections; exact drop line; breadcrumb and shortcut hints |
| **Inspector** (340px; expand ⤢ shows properties beside a live preview, as today) | Element: Content / Design / Layout / Interactions. Section: Layout / Design / Advanced. Page: page settings. App: General / Workflow windows / SEO / Access. Nothing selected: shortcuts to Add, Theme, Page settings, App settings and the Classic editor |
| **Dialogs** | ui-patterns `Dialog` / `ConfirmDialog`: publish checklist, delete with consequences, save a named version, keyboard shortcuts |

## 7. Final build plan

These are the phases from doc 11 with the architecture tracks added. Every phase passes the same gates:
- capability matrix rows for the area are verified;
- vitest and tsc are at baseline;
- `--mode local-iis` build, then **ask before deploying**;
- light and dark checked at 1440 and 1024;
- benchmark re-run;
- logs updated;
- canvas-only local CSS.

| Phase | Scope | Architecture track |
|---|---|---|
| **0: Canvas truth and baseline** | F22, F23, F18 (system forms hidden); app tokens resolve (A6); re-verify F16–F21; benchmark baseline; round-2 use cases generated from the matrix | Spike the iframe canvas (A1) |
| **1: Add panel** | Tiles, From your workspace (server search and paging), exact drop line, + Add section, one-question setup, Header designs, Reusable tab | Paged APIs (A4) |
| **2: Direct manipulation** | Floating toolbar, breadcrumb, Undo toasts (D1), inline text (D4), AI on the selection | **Command layer (A2)**; ui-patterns Toast action (1.4.0) |
| **3: Inspector** | Four tabs, plain layout presets, Hide on, Interactions (verified handlers), reusable chip and separate copy (A3) | Schema version (A7) |
| **4: App level** | Pages (types, links, delete preview), Data tab, Theme tab, App settings and Access, Publish checklist with reference checks (A5) | Iframe canvas switched on (A1) |
| **5: Starting points and polish** | Create app from All apps, template gallery, text-style tokens, telemetry (A9); Classic editor removed after the benchmark | — |

# App Studio editor redesign: capability retention matrix

**Date:** 2026-12-11
**Purpose:** prove that the redesign ([`13-final-design-and-architecture.md`](13-final-design-and-architecture.md), mockup [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html)) **loses no capability or use case**. This matrix is also the regression gate: a phase can't ship while any row it touches is unverified.

**Source:** a complete inventory of today's designer from the code (`src/app-studio`: designer-components-react, app-studio-designer, the stores) and the test platform suites: **235 existing capabilities, plus 13 new ones, making 248 rows**. IDs match the inventory. "Today" paths are written as menu ▸ item.

## Status key

| Status | Meaning | Count |
|---|---|---|
| **Kept** | Same capability, same place or equivalent | 144 |
| **Moved** | Same capability, new home (path given) | 43 |
| **Improved** | Same capability, easier or more complete | 40 |
| **Changed** | Behaviour deliberately changes; the reason is given and the old route still exists during the alias release | 8 |
| **New** | Didn't exist before (marked so nobody mistakes it for retained) | 13 |
| **Lost** | — | **0** |

Phase = the build phase in doc 13, section 7 that touches the row. "—" = untouched by the redesign. Use cases outside the designer (App Player, App Publish) aren't changed by this redesign and are listed in section 3 for completeness.

## 1. Matrix

### Entry and app management
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-ENT-01 | SSO gate | Unchanged | Kept | — |
| CAP-ENT-02 | Launchpad (Start row) | Unchanged | Kept | — |
| CAP-ENT-03 | Recent apps (8, status tag) | Unchanged | Kept | — |
| CAP-ENT-04 | "View all N apps" | Unchanged | Kept | — |
| CAP-ENT-05 | Resources column | Unchanged | Kept | — |
| CAP-ENT-06 | Launchpad states | Unchanged | Kept | — |
| CAP-ENT-07 | Open app from Recent | Unchanged | Kept | — |
| CAP-ENT-08 | Project / App view toggle | Unchanged | Kept | — |
| CAP-ENT-09 | All apps table / cards | Unchanged | Kept | — |
| CAP-ENT-10 | Search apps | Unchanged | Kept | — |
| CAP-ENT-11 | Status filter | Unchanged | Kept | — |
| CAP-ENT-12 | "Built by me" filter | Unchanged | Kept | — |
| CAP-ENT-13 | Server sort | Unchanged | Kept | — |
| CAP-ENT-14 | Paging 10/25/50/100 | Unchanged; the same pattern reused in the editor's lists | Kept | — |
| CAP-ENT-15 | Public badge | Unchanged | Kept | — |
| CAP-ENT-16 | Design app | Unchanged | Kept | — |
| CAP-ENT-17 | Delete app (row menu, confirm) | Unchanged, plus a cascade summary in the dialog (doc 13, section 3) | Improved | 4 |
| CAP-ENT-18 | List states | Unchanged | Kept | — |
| CAP-ENT-19 | Old-server paging fallback | Unchanged | Kept | — |
| CAP-ENT-20 | Create App: template gallery | Unchanged; also reachable from All apps "+ New app" | Improved | 5 |
| CAP-ENT-21 | Create App: name, description, industry, category, slug | Unchanged | Kept | — |
| CAP-ENT-22 | Create App creates its project; Enter submits | Unchanged | Kept | — |
| CAP-ENT-23 | Project with no app opens the wizard | Unchanged | Kept | — |
| CAP-ENT-24 | Deep link `/{app}[/page/{slug}]`, back/forward | Unchanged; page tabs update the URL | Kept | — |
| CAP-ENT-25 | Copy app ID chip | Command bar #ID chip (click to copy) | Kept | — |
| CAP-ENT-26 | Back with unsaved changes prompt (Keep / Discard / Save and leave) | Command bar Back, same prompt | Kept | — |

### Projects
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-PRJ-01 | Projects list (paging, search, sort, Built by me) | Unchanged | Kept | — |
| CAP-PRJ-02 | Type tabs All / Web / Workflow | Unchanged | Kept | — |
| CAP-PRJ-03 | Design App | Unchanged | Kept | — |
| CAP-PRJ-04 | Choose an app in a multi-app project | Unchanged | Kept | — |
| CAP-PRJ-05 | Edit project (name, icon, colour, default, shared…) | Unchanged | Kept | — |
| CAP-PRJ-06 | Delete project (apps become unassigned) | Unchanged; the dialog states that apps are kept | Improved | 4 |
| CAP-PRJ-07 | + Create New App | Unchanged | Kept | — |
| CAP-PRJ-08 | Project states | Unchanged | Kept | — |

### Build with AI
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-AI-01 | Header button | Shared header (AiBuildButton) | Kept | — |
| CAP-AI-02 | Full-screen page | Unchanged | Kept | — |
| CAP-AI-03 | Claude / Codex tabs, prompt, instructions link | Unchanged | Kept | — |
| CAP-AI-04 | MCP consent per session | Unchanged; MCP edits go through the command layer (undoable) | Improved | 2 |
| CAP-AI-05 | Bridge status / teardown | Unchanged | Kept | — |
| NEW-AI-06 | AI on the selected text (shorter, tone, translate, fix) | Element toolbar ▸ AI | New | 2 |

### Canvas and selection
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-CNV-01 | Live canvas (real player) | Canvas, isolated in an iframe, real values for `app.*` (A1, A6) | Improved | 0/4 |
| CAP-CNV-02 | Select a section (outline, handles, tab) | Same, plus a section toolbar (Add element, Layout, Design, move, delete) | Improved | 2 |
| CAP-CNV-03 | Select a widget, opening Details | Same, plus the element toolbar; the inspector opens on Content | Improved | 2 |
| CAP-CNV-04 | Selecting a section auto-opens the Toolbox | Section toolbar "Add element" opens Add aimed at that section; no automatic panel switching | Changed: avoids the panel jumping on every click | 2 |
| CAP-CNV-05 | Details sidebar: minimize / expand / fullscreen / close | Inspector: collapse, ⤢ expand, close | Kept | 3 |
| CAP-CNV-06 | Expanded details with properties and live preview | Inspector ⤢ expand (same split) | Kept | 3 |
| CAP-CNV-07 | Section drop indicators | Same, plus an exact drop line for elements at the right index | Improved | 1 |
| CAP-CNV-08 | Drag a widget in a canvas-mode section | Free position sections: drag | Kept | — |
| CAP-CNV-09 | Design / Preview toggle | Command bar Preview (Esc returns) | Moved | 2 |
| CAP-CNV-10 | Always show labels | More ⋯ ▸ Always show labels | Moved | 2 |
| CAP-CNV-11 | State inspector strip | More ⋯ ▸ Show state inspector | Moved | 2 |
| CAP-CNV-12 | Left rail Widgets / Pages / Layers, remembered | Rail Add / Pages / Layers / Data / Theme / Media, remembered | Improved | 1 |
| CAP-CNV-13 | Empty-widgets banner | Empty section: "Drag an element here or + Add element" | Kept | 1 |
| CAP-CNV-14 | Loading skeleton, slow-load note | Unchanged | Kept | — |

### Adding (Toolbox to Add panel)
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-ADD-01 | Tabs Widgets / Sections / Patterns (remembered) | Add ▸ Elements / Sections / Reusable; Patterns become Sections ▸ Header designs | Moved | 1 |
| CAP-ADD-02 | Global search, grouped results, Esc clears | Add search: tiles and workspace lists, searched on the server | Improved | 1 |
| CAP-ADD-03 | 18 basic types: click to add to the selected section, or drag | Tiles; click inserts **after the selection**; drag shows the exact drop line | Improved | 1 |
| CAP-ADD-04 | "Configure…" opens Add Widget | One-question setup beside the element; the full options are in the inspector | Changed: same result, fewer steps | 1 |
| CAP-ADD-05 | Content templates, cloned independently | Add ▸ Ready-made blocks (independent copy) | Moved | 1 |
| CAP-ADD-06 | Workflow Agents catalog (drag an agent) | Add ▸ From your workspace ▸ AI agents (search, **paged**, drag or click) | Improved | 1 |
| CAP-ADD-07 | Agent categories | Add ▸ From your workspace ▸ Agent galleries (paged) | Moved | 1 |
| CAP-ADD-08 | Form Widgets (drag a form) | Add ▸ From your workspace ▸ Forms (paged; system forms behind a switch) | Improved | 1 |
| CAP-ADD-09 | Existing widgets (reuse a definition) | Add ▸ Reusable (paged, "N places") | Improved | 1 |
| CAP-ADD-10 | Accordion state remembered | Workspace groups remember open/closed | Kept | 1 |
| CAP-ADD-11 | Section presets Column / Row / Row Wrap / Column Wrap | Sections ▸ Stack / Row / Card grid (wrap); Column wrap is Arrange ▸ Advanced (direction column + wrap) | Moved | 1 |
| CAP-ADD-12 | Patterns, Apply (appends), result message | Sections ▸ Header designs, same Apply behaviour, toast | Moved | 1 |
| CAP-ADD-13 | Add Widget dialog New / Existing tabs, name | New = tiles; Existing = Reusable; name edited in the inspector header | Moved | 1 |
| CAP-ADD-14 | Gallery wizard (theme, then settings) | One question (media folder), then Content ▸ Style / Columns / Auto-advance | Moved | 1 |
| CAP-ADD-15 | Section Details "Add Widget" | Section toolbar and section Layout tab "+ Add element" | Moved | 1 |
| CAP-ADD-16 | New widgets in page content tied to the current page | Unchanged (model) | Kept | — |
| CAP-ADD-17 | Per-group load error with Retry | Same per workspace group | Kept | 1 |
| CAP-ADD-18 | "Add first section" | Empty page: "+ Add section" band and Sections tiles | Kept | 1 |
| NEW-ADD-19 | "+ Add section" between sections | Canvas bands | New | 1 |

### Element editing: common
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-WGT-01 | Configuration / Style tabs, Save / Cancel | Content / Design / Layout / Interactions; edits apply live, are undoable, and save with Save | Changed: one draft for everything (A2) | 2/3 |
| CAP-WGT-02 | Widget name | Inspector header (rename in place) | Moved | 3 |
| CAP-WGT-03 | Title, description, icon | Content ▸ Frame | Moved | 3 |
| CAP-WGT-04 | Header and footer, image and alt, container | Content ▸ Frame (title bar, footer, card, image) | Moved | 3 |
| CAP-WGT-05 | "← Manage Section" | Toolbar "Select section", breadcrumb, Esc | Improved | 2 |
| CAP-WGT-06 | Remove from section (placement only), with confirm | Toolbar Delete or Del: removes the placement, **Undo toast** (D1); the definition is kept if it's used elsewhere | Changed: D1 | 2 |
| CAP-WGT-07 | 10 style slots | Design: quick controls for the container, plus **Style parts** listing all 10 slots with the full builder | Kept | 3 |
| CAP-WGT-08 | Widget Children Layout | Layout ▸ Size & position; Advanced keeps the raw values | Improved | 3 |
| CAP-WGT-09 | Edit any widget from App Config ▸ Widgets | Layers ▸ All pages (every element, by page; opens it) | Moved | 3 |
| CAP-WGT-10 | Unsupported-type message | Unchanged | Kept | — |
| NEW-WGT-11 | Hide on device editor (`hiddenOn`) | Layout ▸ Hide on (today stored, no editor) | New | 3 |
| NEW-WGT-12 | Reusable indicator and "Make a separate copy" | Inspector header chip, Content note | New | 3 |
| NEW-WGT-13 | Duplicate element / section (Ctrl+D) | Toolbar | New | 2 |

### Element editing: per type
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-WT-01 | Form: pick a form, **Configure Form**, render mode | Content: form picker (paged), "Edit form fields…", Show as List / Add new / Edit / Read only | Kept | 3 |
| CAP-WT-02 | Form search overrides (filters, auto-search, Grid/Cards/Gallery) | Content: Layout, Hide the search bar, Load records straight away | Kept | 3 |
| CAP-WT-03 | Form extra parameters | Content ▸ Extra parameters | Kept | 3 |
| CAP-WT-04 | Content | See the content editor rows | Kept | — |
| CAP-WT-05 | Agent: bound template, Execute / Executions options | Content: agent picker, run button and label, past runs and label | Kept | 3 |
| CAP-WT-06 | Agent: Result display, form position | Content: "Results appear in", "Input form opens" | Kept | 3 |
| CAP-WT-07 | Agent: Edit Template / Edit Workflow | Content: "Edit template ↗", "Edit workflow ↗" | Kept | 3 |
| CAP-WT-08 | Category: picker, card options, public indicator | Content (same) | Kept | 3 |
| CAP-WT-09 | Chat: Process ID, template ID, welcome texts, past conversations | Content: agent picker, welcome texts, toggle; IDs under Advanced: IDs | Kept | 3 |
| CAP-WT-10 | Navigation orientation | Menu ▸ Direction | Kept | 3 |
| CAP-WT-11 | HIL Inbox explanation | Approvals inbox ▸ note | Kept | 3 |
| CAP-WT-12 | Sign-in URL | Account ▸ Sign-in page | Kept | 3 |
| CAP-WT-13 | Notifications view-all URL | Notifications ▸ "View all goes to" | Kept | 3 |
| CAP-WT-14 | Branding: title override, logo, size | Logo ▸ Name shown, size; logo in App settings | Kept | 3 |
| CAP-WT-15 | Image: URL or library, alt, caption, fit, link, style | Image (same, plus a drop-to-replace from Media) | Improved | 3 |
| CAP-WT-16 | Video fields | Video (same) | Kept | 3 |
| CAP-WT-17 | Audio fields | Audio (same) | Kept | 3 |
| CAP-WT-18 | PDF fields | PDF (same) | Kept | 3 |
| CAP-WT-19 | Galleries: type, category, media category, theme, columns, automation, max, display | Gallery: media folder (document type and category inside the picker), Style, Columns, Show up to, Auto-advance, Open PDFs as | Kept | 3 |

### Content editor (Text element)
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-CON-01 | Edit content in the details panel | **Double-click on the page** (D4), or Content ▸ Open full editor | Improved | 2 |
| CAP-CON-02 | Visual / HTML source tabs | Content ▸ Edit the source; full editor keeps both tabs | Kept | 3 |
| CAP-CON-03 | Advanced / Simpler view | Content tab (simple) plus accordions (advanced) | Moved | 3 |
| CAP-CON-04 | Content type HTML / Markdown / Text | Content ▸ Write in (inline editing for HTML; others open the editor) | Kept | 3 |
| CAP-CON-05 | Format HTML | Full editor | Kept | — |
| CAP-CON-06 | Expression Builder | Text toolbar ▸ Insert data, plus Expression builder under "More" | Improved | 2 |
| CAP-CON-07 | Full HTML editor dialog | Content ▸ Open full editor | Kept | — |
| CAP-CON-08 | B / I / U / S, link, lists, headings, undo | Inline text toolbar (B, I, link, lists, H1/H2/¶) plus "More formatting" opening the full set | Kept | 2 |
| CAP-CON-09 | Align, text colour, highlight | Inline toolbar ▸ More formatting | Kept | 2 |
| CAP-CON-10 | Image upload / URL / library | Inline ▸ More ▸ Image; or drag from Media | Kept | 2 |
| CAP-CON-11 | Insert PDF, video or audio | Inline ▸ More ▸ Media | Kept | 2 |
| CAP-CON-12 | Tables | Inline ▸ More ▸ Table | Kept | 2 |
| CAP-CON-13 | `<style>` blocks kept intact | Unchanged (guard) | Kept | — |
| CAP-CON-14 | "Prepare for visual editing" | Unchanged, shown on the first inline edit of legacy markup | Kept | 2 |
| CAP-CON-15 | Style the element under the cursor | Design tab while editing text ("Selected text") | Moved | 3 |
| CAP-CON-16 | Theme or custom value | Same switch | Kept | 3 |
| CAP-CON-17 | Replace image, edit link | Same | Kept | 3 |
| CAP-CON-18 | Dynamic content and cache (stored) | Content ▸ Data & caching | Kept | 3 |
| CAP-CON-19 | Unsaved content status on Save | Save button | Kept | — |

### Style system
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-STY-01 | Desktop / Tablet / Mobile switch for slots | The command-bar device switch drives the editing scope; override dots | Improved | 3 |
| CAP-STY-02 | Style builder (colours, background, typography, spacing, border, effects, code) | Design ▸ Style parts ▸ builder (unchanged component) | Kept | 3 |
| CAP-STY-03 | Custom CSS per slot | Design ▸ Style parts ▸ Custom CSS | Kept | 3 |
| CAP-STY-04 | Clear a slot | Same | Kept | 3 |
| CAP-STY-05 | Background image from the library | Same | Kept | 3 |
| CAP-STY-06 | "Saved but not rendered" notice | Same | Kept | 3 |
| CAP-STY-07 | Position editor (canvas mode) | Layout tab when the section is Free position | Moved | 3 |
| CAP-STY-08 | Site container and background | Theme ▸ Site container & background | Moved | 4 |
| CAP-STY-09 | Section container and background | Section ▸ Design ▸ Custom styling | Moved | 3 |
| CAP-STY-10 | Section style preset | Section ▸ Design ▸ Section style (swatches) | Improved | 3 |

### Sections and layout
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-SEC-01 | Rename a section | Inspector header; Layers double-click | Moved | 3 |
| CAP-SEC-02 | Widget list: reorder, move across sections, edit, remove | Layers drag; canvas drag with drop line; section Layout ▸ Elements | Improved | 1/3 |
| CAP-SEC-03 | Page-controlled note | "Page content section" lock note | Kept | 3 |
| CAP-SEC-04 | Region | Layout ▸ Area (page diagram) | Improved | 3 |
| CAP-SEC-05 | Widget layout direction, gap, align, justify, wrap | Arrange (Stack / Row / Grid), Space between, 3×3 Alignment, Spread out; raw values under Advanced | Improved | 3 |
| CAP-SEC-06 | Section layout (child sections) | Advanced ▸ Arrange inner sections | Moved | 3 |
| CAP-SEC-07 | Children layout per item, per device | Layout ▸ Size & position (per device); Advanced raw | Improved | 3 |
| CAP-SEC-08 | Flow / Canvas mode, height | Arrange ▸ Free position, height slider | Moved | 3 |
| CAP-SEC-09 | Canvas z-order with up/down | Free position: toolbar ↑/↓ = bring forward / send back | Kept | 3 |
| CAP-SEC-10 | Clear canvas positioning | Advanced ▸ Clear free positions | Kept | 3 |
| CAP-SEC-11 | Delete section (count in confirm) | Toolbar Delete: page-only sections use an Undo toast with the count; site-wide sections get a confirmation listing the pages | Changed: D1, with a safer site-wide rule | 2 |
| CAP-SEC-12 | Primary flag (one; automatic) | Advanced ▸ Page content section | Kept | 3 |
| CAP-SEC-13 | Main sections page-scoped; chrome shared | Unchanged; labels Site-wide / This page | Improved | 3 |
| CAP-SEC-14 | hiddenOn follows the preview device (no editor) | Layout ▸ Hide on; faded in the editor, hidden in preview | Improved | 3 |
| NEW-SEC-15 | Section panel frames (Card, Banner, Collapsible, Tabs) | Design ▸ Frame (`panel` exists in the model, no editor today) | New | 3 |
| NEW-SEC-16 | Move an element across sections with Alt+↑/↓ at the edges | Keyboard | New | 2 |

### Layers (Site Structure)
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-LAY-01 | Tree by region, current page | Layers ▸ This page (grouped by area, Site-wide marked) | Kept | 1 |
| CAP-LAY-02 | Add Section with region | Add ▸ Sections; section Layout ▸ Area | Moved | 1 |
| CAP-LAY-03 | Move a section up or down | Layers and toolbar ↑/↓, Alt+↑/↓ | Kept | 1 |
| CAP-LAY-04 | Drag to reorder or nest | Layers drag (nesting kept) | Kept | 1 |
| CAP-LAY-05 | Collapse a card | Layers tree twisties | Kept | 1 |
| CAP-LAY-06 | "+" add widget | Section toolbar "+ Add element" | Moved | 1 |
| CAP-LAY-07 | Click to open Details | Click selects and opens the inspector, scrolls the canvas | Kept | 1 |
| CAP-LAY-08 | Public badge on chips | Lock / globe marks in Layers | Kept | 1 |

### Pages
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-PG-01 | Page tabs in the toolbar | Command bar page tabs (child pages shown as "Reports › Quarterly"), + Add page | Kept | — |
| CAP-PG-02 | Pages panel (badges, slug, Open) | Rail ▸ Pages (Home badge is neutral blue, hidden-from-menu note, ⚙) | Kept | 4 |
| CAP-PG-03 | New Page (title, slug, name, Create & Open) | Pages ▸ + New page, or the page-tab "+" | Kept | 4 |
| CAP-PG-04 | Edit page | Page settings in the inspector | Moved | 4 |
| CAP-PG-05 | Physical / Virtual (+ Entity type) | Page settings ▸ Page type: A page / **Record page** (+ Entity) | Kept | 4 |
| CAP-PG-06 | DataPage / ContentPage | Page type ▸ Content kind | Kept | 4 |
| CAP-PG-07 | Parent page | Page settings ▸ Inside | Kept | 4 |
| CAP-PG-08 | Show in menu, label, position | Page settings (same) | Kept | 4 |
| CAP-PG-09 | Delete page (click again to confirm) | Page settings ▸ Delete page: a dialog that **lists what is removed** (doc 13, section 3) | Improved | 4 |
| CAP-PG-10 | Set default; reorder | Home page toggle; Move up / down; drag in Pages | Kept | 4 |
| CAP-PG-11 | Home page auto-created; default opens first | Unchanged | Kept | — |
| CAP-PG-12 | External-URL / anchor / new-window targets (no editor) | Page type ▸ Link to URL (+ new tab) / Anchor | Improved: an editor at last | 4 |
| CAP-PG-13 | Page settings: Theme, SEO | Page settings ▸ Look, SEO | Moved | 4 |

### App settings (was App Config)
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-CFG-01 | Full-screen App Config | Gear opens App settings in the inspector (no full-screen jump). The old route stays as an alias for one release | Changed: D3 | 4 |
| CAP-CFG-02 | General: name, description, ID, created, unsaved | App settings ▸ General | Moved | 4 |
| CAP-CFG-03 | Delete this app | General ▸ Danger zone (cascade summary) | Improved | 4 |
| CAP-CFG-04 | Sections list and editor | Layers plus section inspector (one editor, F21) | Moved | 3 |
| CAP-CFG-05 | All widgets with public badge and Edit | Layers ▸ All pages | Moved | 3 |
| CAP-CFG-06 | Site style slots | Theme ▸ Site container & background | Moved | 4 |
| CAP-CFG-07 | App theme | Rail ▸ Theme ▸ Whole app | Moved | 4 |
| CAP-CFG-08 | Presentation per page and per widget, blocking | App defaults: App settings ▸ Workflow windows; per page: Page settings; per element: Interactions; an overview table of every page and element stays in Workflow windows ▸ Overview | Moved | 4 |
| CAP-CFG-09 | SEO & Analytics | App settings ▸ SEO | Moved | 4 |
| CAP-CFG-10 | Loading / error | Same, in the inspector | Kept | 4 |
| NEW-CFG-11 | App settings ▸ Access (public, preview as visitor, role checks, who can publish) | Gathers today's scattered access controls | New | 4 |

### SEO
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-SEO-01 | Per-page meta, OG image, canonical, index/follow, JSON-LD | Page settings ▸ SEO (all fields) | Kept | 4 |
| CAP-SEO-02 | Live checklist | Same, beside the fields | Kept | 4 |
| CAP-SEO-03 | App-wide checklist with score | App settings ▸ SEO and the Publish checklist | Improved | 4 |
| CAP-SEO-04 | Analytics placeholder | App settings ▸ SEO | Kept | — |
| CAP-SEO-05 | App-level meta (read for fallbacks, no editor) | App settings ▸ SEO ▸ Site title / Description | Improved: an editor at last | 4 |

### Theme
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-THM-01 | Current preset or "Custom theme" | Theme tab ("Applied" card, "Custom (from X)") | Kept | 4 |
| CAP-THM-02 | Choose a theme dialog (9 per page) | Theme tab grid (live preview on the canvas), **paged** "Show all 88" | Improved | 4 |
| CAP-THM-03 | 22 values | Theme ▸ Brand colours / Surfaces & text / Buttons & status / Text / Shape & spacing (all 22) | Kept | 4 |
| CAP-THM-04 | Reset to inherited | Page scope: Reset per value, "from app" | Kept | 4 |
| CAP-THM-05 | Save Theme / Discard | Part of the draft: Save in the command bar; Discard = Undo or "Discard theme changes" | Changed: one save model (A2) | 4 |
| CAP-THM-06 | App-level theme | Theme ▸ Whole app | Moved | 4 |
| CAP-THM-07 | Page-level override | Theme ▸ Only "Page"; Page settings ▸ Look | Moved | 4 |
| CAP-THM-08 | Tenant theme (Tenant Admin) | Unchanged (external) | Kept | — |
| CAP-THM-09 | Canvas shows the app/page theme | Same; fixed by F22 and A1 | Improved | 0 |

### Media
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-AST-01 | Media library: Images / Videos / Audio / PDFs / Other | Rail ▸ Media (same tabs, **paged**) and pickers | Kept | 4 |
| CAP-AST-02 | Search, empty states | Same | Kept | 4 |
| CAP-AST-03 | Upload (Digital Assets) | Media ▸ Upload | Kept | 4 |
| CAP-AST-04 | URL field plus browse | Same in the element Content tabs | Kept | 3 |
| NEW-AST-05 | Drag media onto the page or onto an image to replace it | Canvas | New | 4 |

### Data, variables, interactions
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-DATA-01 | Bindings / variables (stored, no UI) | **Data tab**: dynamic values, app variables, data sources in use; Insert data | New | 4 |
| CAP-DATA-02 | Actions / events (none beyond workflow options) | **Interactions tab**: On click (runtime-verified handlers only) | New | 3 |
| CAP-DATA-03 | Dynamic content expression (stored only) | Content ▸ Data & caching (kept stored); Insert data | Kept | 3 |

### Access
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-ACC-01 | App public toggle (feature flag, tenant admin) | App settings ▸ Access (same flag and role rule) | Moved | 4 |
| CAP-ACC-02 | Widget public toggle | Interactions ▸ Visible on the public site | Moved | 3 |
| CAP-ACC-03 | PUBLIC badges | Command bar, lists, Layers | Kept | — |
| CAP-ACC-04 | Workflow public-execution indicator | Agent Content ▸ "Runs for visitors" note with link | Kept | 3 |
| CAP-ACC-05 | Preview as visitor | Preview ▾ ▸ Preview as a visitor; App settings ▸ Access | Moved | 2 |
| CAP-ACC-06 | Map a domain | Preview ▾ ▸ Map a domain | Moved | 2 |
| NEW-ACC-07 | Element visibility by role (`access.roles`) | Interactions ▸ Who can see this (only after the runtime enforcement test passes) | New (gated) | 3 |

### Versions, save, undo
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-VER-01 | Versions panel | Command bar clock ▸ Version history | Moved | 4 |
| CAP-VER-02 | Save version with a label | More ⋯ ▸ Save a named version | Moved | 4 |
| CAP-VER-03 | Restore (confirm, reload) | Version history ▸ Restore (ConfirmDialog) | Kept | 4 |
| CAP-SAV-01 | Save states Save / Saving / Saved / Retry | Same button; primary only while there are unsaved changes | Kept | — |
| CAP-SAV-02 | Two save speeds | One draft through the command layer (A2) | Changed: removes the "some edits saved, some not" confusion | 2 |
| CAP-SAV-03 | Draft kept in the browser, restored on reload | Same (now for all edits) | Improved | 2 |
| CAP-SAV-04 | Close-tab guard | Unchanged | Kept | — |
| CAP-SAV-05 | Undo / Redo with action-name tooltips | Same, labelled, plus Undo toasts | Improved | 2 |
| CAP-SAV-06 | Undo covers sections only | Undo covers **every** edit | Improved | 2 |

### Publish
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-PUB-01 | Publish dialog, success | Publish dialog with a **checklist** | Improved | 4 |
| CAP-PUB-02 | Publish styling depends on unsaved changes | Same (one primary at a time) | Kept | — |
| CAP-PUB-03 | Published / Draft on the launchpad | Unchanged | Kept | — |
| CAP-PUB-04 | Publish targets / home app (separate app, unlinked) | More ⋯ ▸ Publish targets and home app (link) | Improved | 4 |

### Preview and devices
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-PRV-01 | Full / Desktop / Tablet / Mobile, scaled | Device switch (Desktop fits the window; label shows the real width) | Kept | — |
| CAP-PRV-02 | Open app (new tab, secure hand-off, auto app code) | Preview ▾ ▸ View live app | Moved | 2 |
| CAP-PRV-03 | Preview inside expanded details | Inspector ⤢ | Kept | 3 |
| CAP-PRV-04 | Preview errors, backend unreachable | Same | Kept | — |

### Shell, keyboard, errors
| ID | Capability | New home | Status | Ph |
|---|---|---|---|---|
| CAP-SHL-01 | Header (title, AI, bell, user, tools) | Unchanged | Kept | — |
| CAP-SHL-02 | Notifications page | Unchanged | Kept | — |
| CAP-SHL-03 | Preferences page | Unchanged | Kept | — |
| CAP-SHL-04 | Error and warning banners | ui-patterns Toast / InlineAlert (same timings) | Kept | — |
| CAP-SHL-05 | Tenant branding, theme | Unchanged | Kept | — |
| CAP-SHL-06 | "?" field help | Unchanged in every inspector field | Kept | — |
| CAP-SHL-07 | Switching apps resets to the default page | Unchanged | Kept | — |
| CAP-SHL-08 | Deployment base path | Unchanged | Kept | — |
| CAP-KEY-01 | Undo / redo keys | Same | Kept | — |
| CAP-KEY-02 | Alt+↑/↓ reorder | Same, plus crossing sections | Improved | 2 |
| CAP-KEY-03 | Enter / Esc in rename and image URL | Same | Kept | — |
| CAP-KEY-04 | Esc clears search / closes menus | Same | Kept | — |
| CAP-KEY-05 | Enter submits dialogs; Enter/Space adds a preset | Same | Kept | — |
| CAP-KEY-06 | Select keyboard navigation | Same | Kept | — |
| CAP-KEY-07 | (No Ctrl+S, Delete, duplicate) | **Ctrl+S, Delete, Ctrl+D, Enter to open, Esc up a level, Alt+F10, panel letters** | New | 2 |
| CAP-ERR-01 | Canvas states | Same | Kept | — |
| CAP-ERR-02 | Save failure keeps edits locally | Same | Kept | — |
| CAP-ERR-03 | Panel empty states | Same in every rail tab, plus "No matches" with search | Kept | — |
| CAP-ERR-04 | Partial-load warning | Same | Kept | — |
| CAP-ERR-05 | Page form checks (slug pattern, duplicates, required) | Same in Page settings | Kept | 4 |

## 2. The "Changed" rows (need sign-off; every one has a route back during the alias release)

| Row | Change | Why | Safety net |
|---|---|---|---|
| CAP-CNV-04 | Selecting a section no longer auto-opens the Toolbox | The panel stopped jumping | The section toolbar's "Add element" is one click |
| CAP-ADD-04 | Configure… dialog becomes one question beside the element | F6 | The full options are in the inspector; nothing is removed |
| CAP-WGT-01 / CAP-SAV-02 / CAP-THM-05 | One draft and Save for every edit | Undo you can trust (A2) | The local draft survives a reload; Retry save is unchanged |
| CAP-WGT-06 / CAP-SEC-11 | Undo toast instead of a confirm for reversible removals | D1 | Site-wide sections, pages and apps still confirm |
| CAP-CFG-01 | App Config screen folded into App settings, Theme and Layers | D3 | The old route works for one release (alias) |

## 3. Use cases outside the designer (unchanged by this redesign)

App Player TP-AP-01…08 (auth model, app-code resolution, route parameters, bundle checks, anonymous/token handling, look and feel) and App Publish (publish targets, static app, home app) are **not modified**. The Publish checklist and the "Publish targets" link only *call into* them. The existing App Studio use cases TP-AS-01…05 are untouched.

## 4. How the matrix is enforced

1. **Round-2 use cases.** Every row becomes a test-platform use case under `050-suites/010-products/app-studio/030-usecases/` (UI/…, FunctionalityReview/…), with the row ID in its front matter. Today there are 5 use cases, about 175 fields and 0 coverage; this closes that gap.
2. **Per-phase gate.** A phase PR lists its rows; each row needs a passing use case (scripted in headless Chrome, as with the mockup run) before deploy.
3. **Alias release.** The Classic editor and the old menu routes stay until every Moved / Changed row has passed in production for one release and the benchmark (doc 11, section 4) shows the new paths are faster.
4. **Change control.** A new capability gets a NEW-… row here first. Deleting a row needs an owner decision recorded in this file.

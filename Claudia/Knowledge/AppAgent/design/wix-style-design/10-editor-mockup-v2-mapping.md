# App Studio editor: mockup v2, mapped to the real model

> **Final design:** [`13-final-design-and-architecture.md`](13-final-design-and-architecture.md) and the matrix [`12-capability-retention-matrix.md`](12-capability-retention-matrix.md). UI names here predate the commercial naming in doc 13, section 5.
>
> **2026-12-11 update.** The mockup is now **v2.1**. It is restyled on the new App Studio design (`@bizfirst/ui-patterns` and the `--bf-*` tokens, light and dark), and it uses the live Save and Publish behaviour. The critical review and the **revised build order** are in [`11-critical-review-and-revised-plan.md`](11-critical-review-and-revised-plan.md), which supersedes section 4 below. F16/F17 have reportedly been fixed by the theme programme and need re-verifying. F22 (canvas text unreadable) and F23 (green Layers badges) are new.

**Mockup:** [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html). It is self-contained; open it in a browser.
**Previous round:** [`09-editor-usability-review-and-redesign.md`](09-editor-usability-review-and-redesign.md), with findings F1–F15 and the first mockup.
**Date:** 2026-12-10
**Mockup screenshots:** `10-evidence-mockup-v2/` (verified by a 32-step scripted run in headless Chrome, with 0 console errors).
**Basis:** a second hands-on session in the live designer (`http://localhost:6109/1053/page/home`, Admin Console Demo, test account), plus a catalogue of the code. Screenshots are in `09-evidence-2026-12-10/10-*.png` … `17-*.png`.

v1 showed the *interaction model*: edit in place, floating toolbar, visual Add panel. v2 keeps that model and makes every control correspond to something App Studio actually stores. The redesign changes **how** things are edited. It does not change **what** App Studio can do.

## 1. What the real designer has today (from the session)

| Area | Where it lives today | What it contains |
|---|---|---|
| Top bar | `DesignerToolbar.tsx` | Back, app name, `#1053`, page tabs, **Build ▾** (Pages / Site Structure / Toolbox), Open app, Saved, **Advanced ▾** (Undo, Redo, App Config, Version history, Page settings, Always show labels, Enable preview panel), Publish |
| Toolbox | Build ▸ Toolbox | Tabs **Widgets / Sections / Patterns**. Widgets is an accordion: Basic Widgets (14 rows, text only), Content Widget Templates, Workflow Agents, Workflow Agent Categories, Form Widgets, Existing |
| Site Structure | Build ▸ Site Structure | Sections grouped by region, with each section's widgets and an "Add Section" button |
| App Config | Advanced ▸ App Config (full screen) | Tabs General, Sections, Widgets, Style, Theme, Presentation, SEO & Analytics |
| Section editor | App Config ▸ Sections ▸ Edit, or the canvas details panel | Name, Style Preset (default/primary/secondary/sidebar/header/footer/hero/card), Section Container and Section Background style slots with Desktop/Tablet/Mobile, Region (↑ ← → □ ↓), Widget Layout (direction, gap px, align, justify), Section Layout, Children Layout, Layout Mode, Primary flag |
| Style picker | "⬡ Style" on any slot | Colors, Background, Typography, Spacing, Border, Effects tabs, plus text shadow and a preview |
| Widget editor | Canvas details panel, or the "Edit Widget" modal | Configuration and Style tabs; Widget Name; Content (HTML/Markdown/Text) or Dynamic Content; Format HTML / Expression Builder / HTML Editor; Appearance (title, description, icon); Header & Footer; Widget Image; Enable Widget Container |
| Theme | App Config ▸ Theme, or Page settings ▸ Theme | Preset chooser (88 presets) and 19 token rows, each marked "Inherited" |
| Presentation | App Config ▸ Presentation | For every page and every widget: where Forms, Chat and Approvals open (Inherit / Modal / Floating / Inside widget / Left / Right) and whether the page is blocked |

### New defects found in this session

These are separate from F1–F15.

| # | Defect | Evidence |
|---|---|---|
| F16 | **Theme presets do not load.** "Could not load presets." `POST /api/v1/ai/template/data-template/by-type` returns **405** from `localhost:6109`. The request is sent to the static IIS site instead of the API. | `11-appconfig-theme-presets-405.png` |
| F17 | **The Toolbox ▸ Patterns tab shows a raw IIS 405 error page** (the full HTML, CSS included) inside the panel. Same root cause as F16. | `15-toolbox-patterns-iis-405.png` |
| F18 | **Toolbox ▸ Form Widgets lists more than 100 system node forms** (`RedisNode_Hash_HDEL` … `RedisNode_Zset_ZUNIONSTORE`) mixed with business forms, with no search or grouping. | `14-toolbox-form-widgets-redis-dump.png` |
| F19 | **The style picker's Apply button and active tab are green.** This breaks the brand rule (blue theme; green only for success). | `12-style-picker-green-apply.png` |
| F20 | **The Edit Widget modal shows raw HTML** for the seeded Quick Stats widget, which also never renders on the canvas (F11). | `13-edit-widget-raw-html.png` |
| F21 | **Section editing is in two places with different UIs:** App Config ▸ Sections (form plus Edit) and the canvas details panel (accordions). | `10-appconfig-sections.png`, `16-widget-selected-details.png` |

F16 and F17 probably share a single fix: the local-iis build's API base for the template client. Check `theme-presets.client.ts` and the patterns client against `--mode local-iis`.

## 2. Mapping: mockup control → real field

### Structure

| Mockup | Real model |
|---|---|
| Page canvas laid out in Header / Left / Main / Right / Footer | `AppSection.region` (`header \| left \| main \| right \| footer`), rendered as a CSS grid |
| Section label "· On all pages" / "· This page only" | `AppSection.appPageID` (`null` = shared). Non-main regions are always shared |
| Lock note on the page's main content section | `isPrimaryContentSection` (page-controlled) |
| Section ▸ Layout ▸ **Where it sits** (page diagram) | `region` |
| Section ▸ Layout ▸ **Shows on** (This page / Every page) | `appPageID` |
| Section ▸ Layout ▸ **Arrange elements**: Stacked / Side by side / Grid / Free | `widgetLayout.direction` + `wrap` (column / row / row-wrap); Free = `layoutMode: canvas` + `canvasHeight` |
| **Space between** 0/S/M/L/XL | `widgetLayout.gap` (0/8/16/24/40 px) |
| **Alignment** 3×3 + "Spread out" | `widgetLayout.align` + `justify` (space-between) |
| **Inner padding** | Section Container style slot → spacing |
| **Hide on** chips | `AppSection.hiddenOn[]` / widget hidden-on |
| Section ▸ Design ▸ **Style** swatches | `Style Preset` (the 8 real presets) |
| Section ▸ Design ▸ **Container** Plain / Card / Banner / Collapsible / Tabs | `AppSection.panel` (plain/card/banner/accordion/tabs) + panel title |
| Section ▸ Advanced | The raw Widget Layout / Section Layout / Children Layout / Layout Mode values, read-only, plus the Primary flag |
| Add ▸ Sections ▸ Stacked / Side by side / Card grid | Toolbox Sections presets Column / Row / Row Wrap |
| Add ▸ Sections ▸ Hero / Stats / CTA / FAQ / Agent gallery | New section + seeded content-widget templates (`AIExt_Widgets_792–877`) or a category widget |
| Add ▸ Sections ▸ Header patterns | Patterns / StarterActions (Top Nav Bar, Professional Header, Simple Header) |
| "+ Add section" line between sections | Inserts at that index (today a section is always appended) |

### Widgets: the 18 registry types under plain names

| Add-panel tile | `WidgetType` | Config fields exposed (Content tab) |
|---|---|---|
| Text & content | `content` | `format` (html/markdown/text) as "Write in"; `isDynamicContent`; `contentCacheEnabled`; source HTML under "Edit the source". Text itself is edited **on the page** |
| Image | `image` | `imageUrl` (media picker), `altText`, `caption`, `objectFit`, `presentationStyle` (plain/framed/polaroid/ken-burns-hover), `linkUrl` |
| Video / Audio / PDF | `video` / `audio` / `pdf` | caption, controls/autoplay/loop; title; `displayMode` link/embed |
| Image / Video / Audio / PDF gallery | `*-gallery` | media folder (`documentCategoryID`), `theme` (grid/masonry/carousel/ken-burns), `columns`, `maxItems`, `automation` (pace) |
| AI agent | `workflow-template` | `executionTemplateID` (agent picker), `showExecuteButton`, `executeButtonLabel`, `showExecutions`, `executionsLabel`, `resultDisplayMode`, `formDisplayPosition` |
| Agent gallery | `workflow-template-category` | `executionTemplateCategoryID` + the same run fields |
| Chat | `chat-panel` | agent / `executionTemplateID`, `welcomeTitle`, `welcomeSubtitle`, `enableConversationList` |
| Approvals inbox | `hil-inbox` | (none) |
| Form or list | `form` | `formId` (searchable picker, system forms hidden), `mode` (list/create/edit/view), `searchResultViewMode` (grid/cards/gallery), `pageSize`, `hideSearchFilterArea`, `autoSearchOnLoad`, `readOnly`, `rowClickAction`, `hideSubmitButton`, `submitActionBindings` |
| Logo & app name | `site-branding` | `titleOverride`, `imageSize` (logo from app) |
| Menu | `page-navigation` | `orientation` |
| Sign in / account | `signin` | `signInUrl` |
| Notifications | `notifications` | `viewAllUrl` |
| Ready-made blocks: Hero, Quick stats, CTA, Pricing, FAQ | `content` with `IsTemplate` clones | as for Text & content |
| Add ▸ Saved | Toolbox "Existing" | Re-places a shared widget definition (new AppWidget placement) |

**"pick" badge.** It marks the configure-first types: everything outside the six safe-default types in `addWidgetActions.ts`. Instead of the 8-field Add Widget modal, these drop in immediately and open **one** question beside the element: which agent, which form, which image. Nothing else is required to add them.

**Frame (all widgets), Content ▸ "Title bar & frame":** `enableContainer`, `showHeader`/`headerText`, `showFooter`/`footerText`.

### Widget Design / Layout / Behaviour tabs

| Mockup | Real |
|---|---|
| Design: Background, Text colour, Inner spacing, Corners, Shadow, Border | `widgetContainer` style slot (Colors / Spacing / Border / Effects) |
| "Editing for desktop / tablet / mobile" | The style slot's per-breakpoint values `{base, tablet, mobile}`; the device switcher in the top bar selects which one is edited |
| "More style areas" + Custom CSS | The other 9 slots (Header, Footer, Body, Content, Image, Text, Icon, Title, Background) + custom CSS |
| Layout: Width Fit / Fill / Fixed % | `itemLayout` grow / shrink / basis (Fill = grow 1 basis 0; Fixed = basis %) |
| Layout: alignment | `itemLayout.alignSelf` |
| Layout: Start on a new row | `itemLayout.forceNewLine` |
| Layout: Push to the far end | **New**: auto-margin. Covers the header case (logo left, account right) without nested sections |
| Layout ▸ Advanced layout (flex) | Raw grow / shrink / basis / order / position, the current "Children Layout" accordion |
| Behaviour: Who can see this (Everyone / Signed in / Certain roles) | `access.roles` in the widget config + `feature.roleCheckEnabled`; the role chips write the roles |
| Behaviour: Visible on the public site | AppWidget public-access toggle (`DC\publicAccess\`) |
| Behaviour: When clicked | `ActionBinding` handlers: `navigate`, `setVar`, `showSection`, `hideSection`, `refreshWidget` |
| Behaviour: Where workflow windows open | `AppPresentationSettings` per widget (forms / chat / approvals × modal/window/widget/left/right + blocking) |

### Pages, theme, app

| Mockup | Real |
|---|---|
| Pages panel (nesting, Home badge, hidden-from-menu note, gear) | `AppPageRecord`: `title`, `slug`, `parentPageID`, `showInMenu`, `isDefault`. The badge is blue, not green (F14) |
| Page settings: Title, Address, Show in menu, Menu label, Inside (parent), Home page | same fields + `menuLabel` |
| Page settings ▸ SEO | `seo.metaTitle`, `metaDescription`, `robotsIndex` |
| Page settings ▸ Look ▸ Own theme | `AppPageRecord.theme` (page-level token override) |
| Page settings ▸ Where workflow windows open | Presentation per page |
| Theme panel ▸ Whole app / Only this page | App theme (`AppConfiguration.theme`) vs page theme override; page scope shows "from app" and Reset per token |
| Theme cards (12 shown, "Show all 88") | DataTemplate type 54 presets; picking one copies its values (copy-on-select, as today) |
| Token rows grouped as Brand colours / Surfaces & text / Buttons & status / Text / Shape & spacing | The 19 `ThemeTokens` (`color-primary` … `button-text`, `font-family`, `font-heading`, `radius`, `shadow`, `space-unit`) |
| "Custom (from X)" after editing a token | The preset is no longer an exact match (same as today's matched-card logic) |
| `{ }` button in the top bar | Shows bindings (`{ user.firstName }`) instead of sample values |
| Text toolbar ▸ Insert data | Inserts `{{scope.key}}` tokens: `app.*`, `user.*`, `url.param.*`, `var.*` |
| App settings ▸ General | name, description, logo, public, `varDefinitions[]`, danger zone |
| App settings ▸ Workflows | App-level `presentation` defaults |
| App settings ▸ SEO | `meta` + the SEO checklist |
| Clock button | Version history (`VersionPanel.tsx`) |

## 3. Design decisions in v2

1. **Everything lives in one place.** Today a section can be edited from App Config ▸ Sections, the canvas details panel and Site Structure. v2 has one inspector, opened by clicking the thing. App Config splits into **App settings** (gear) and **Theme** (left rail) (fixes F21).
2. **Plain names, real fields.** "Region / Widget Layout / Children Layout / Grow / Shrink / Basis" become *Where it sits / Arrange elements / Width*. The raw values stay one click away under **Advanced**, so power users lose nothing.
3. **Configure-first becomes "add, then answer one question".** For an agent, form or image: the element appears in place with a dashed "Choose…" card, and the picker opens beside it. "Set up later" is always available.
4. **Forms picker hides system forms** behind a switch and groups business forms by category, with search (fixes F18).
5. **The theme is visible.** Picking a card repaints the real page instantly, and page overrides show exactly which tokens differ.
6. **Shared versus page-only is always labelled** on the section badge and in Layers, because it is the model's biggest surprise. Deleting a shared section asks for confirmation; everything else deletes immediately with an Undo toast.
7. **Access and visibility show on the canvas.** A lock tag ("admin") on role-restricted elements; elements hidden on the current device stay in the editor, faded and labelled.
8. **Brand.** The editor chrome is blue (`#3B76E8`, buttons `#2A5FC4`). Green is used only for success (the saved dot), never for Apply or tabs (fixes F19). The tenant's site uses its own theme.

## 4. Build order (refines P1–P5 from doc 09)

| Phase | Scope | Main code touch points |
|---|---|---|
| **P0 — fixes** | F16/F17 API base for templates/presets; F18 filter system forms; F19 green → brand blue; F14 badge colour | `theme-presets.client.ts`, patterns client, `ToolboxPanel.tsx` form group, style picker CSS, `PagesPanel.tsx`/`WidgetChip.tsx` |
| **P1 — on-canvas editing** | Inline text editing with Insert data; floating toolbar; Delete with Undo toast (put remove-widget into `mutateLayoutWithUndo`) | `AppPlayer.tsx` overlay, `OverlayPanel.tsx`, `addWidgetActions.ts` |
| **P2 — Add panel** | Left rail; visual tiles in plain groups; click-to-insert after the selection; exact drop line; "+ Add section" between sections; one-question setup instead of `AddWidgetModal` | `ToolboxPanel.tsx`, `SectionsToolboxPanel.tsx`, canvas DnD |
| **P3 — inspector** | Content / Design / Layout / Behaviour tabs; section Layout / Design / Advanced; device-scoped design | `SectionDetailsContent.tsx`, widget details, `StyleSlotEditor.tsx` |
| **P4 — real rendering** | Resolve `app.name`/logo/nav; sample-data mode with `{ }` toggle | `TokenResolverService.ts` (add `app.name`, `app.logoUrl`) |
| **P5 — app-level** | Pages panel + page settings; Theme panel (app/page scope); App settings split from App Config; template gallery for new apps | `PagesPanel.tsx`, `ThemeEditor.tsx`, `AppConfigScreen.tsx` |

## 5. Things to try in the mockup

- Click **Quick stats**. Note the lock tag (admins only), then open **Behaviour** in the toolbar.
- **Add ▸ AI agent**. It drops in after the selection and asks which agent; pick *Invoice Approver*.
- **Add ▸ Form or list**: system forms are hidden. Pick *Invoice* and switch the layout to Cards.
- Double-click the greeting, type, then **Insert data ▸ User's email**. Toggle `{ }` in the top bar.
- Hover between two sections and click **+ Add section ▸ Side by side**.
- **Theme**: click *Deep Space*, then *Ivory Elegance*, then choose **Only "Home"** and change the primary colour.
- Select the work-queue section ▸ **Layout**: switch *Side by side* to *Stacked*, then *Free*.
- Switch to **Mobile**: the sidebar menu turns into a row, and rows stack.
- **Preview**: click the menu items; it navigates between pages.
- Select an element, press **Delete**, then **Undo**.

# App Studio editor redesign: critical review and revised plan

> **2026-12-11, final.** The owner accepted D1–D4 and approved commercial naming. The final design, architecture, delete-cascade rules, Toolbox sourcing with paging, and build plan are in [`13-final-design-and-architecture.md`](13-final-design-and-architecture.md). The no-capability-lost proof is [`12-capability-retention-matrix.md`](12-capability-retention-matrix.md). This document stays as the review record.

**Date:** 2026-12-11
**Reviews:** [`09-editor-usability-review-and-redesign.md`](09-editor-usability-review-and-redesign.md), [`10-editor-mockup-v2-mapping.md`](10-editor-mockup-v2-mapping.md), and the mockup [`10-editor-mockup-v2.html`](10-editor-mockup-v2.html), now **v2.1**, restyled on the new App Studio design.
**Supersedes:** the build order in doc 10, section 4.

## 1. What changed underneath the plan

On 2026-12-10/11 another agent shipped the **theme programme redesign of App Studio**. It is built on `@bizfirst/ui-patterns` 1.2.0 and the `--bf-*` tokens: IBM Plex, 2px corners, flat surfaces, underline tabs, a 48px shared header with a 40px command bar, and light and dark modes. The owner likes the look; the usability is still the old one. The relevant changes, from the App Studio logs:

| Shipped by the theme programme | Effect on my plan |
|---|---|
| A single left rail with **Widgets / Pages / Layers** tabs (`canvas/LeftRail`); it stays open after a choice | My "new left rail" is no longer new. Phase 1 **evolves this rail** instead of adding one |
| Command bar: page tabs inside the bar; **Save is primary only while there are unsaved changes**; Publish is primary only when saved | Adopted as-is. v2's autosave indicator is dropped (see C12) |
| Remove Widget and Delete Section use the shared **`ConfirmDialog`** | Conflicts with my "delete now, offer Undo" idea. Now an owner decision (D1) |
| The green "primary"/"default" badges became neutral tags in App Config | Partly done: the **Layers** tab still shows green "default" badges (F23) |
| Palette 405s fixed (12-09); "Could not load presets" fixed (Template clients use the backend host) | F16/F17 are probably fixed. Re-verify, don't rebuild |
| Field help behind a "?" button; standard widget chrome fields on every widget | Fewer always-visible hints. My Content tab reuses these fields |
| Every modal on `Dialog`; floating panels portal into open dialogs | Any popover I add must follow the same top-layer rule |

Baseline screenshots of the restyled designer: `09-evidence-2026-12-10/18-restyled-designer-baseline.png`, `19-restyled-widget-selected.png`.

### New defects found while taking the baseline (2026-12-11)

| # | Defect | Why it matters |
|---|---|---|
| **F22** | **Canvas text is unreadable.** The page's section shows dark text on the tenant's dark (`#1a1a2e`) background: the `{{ app.name }}` and `{{ nav.items }}` placeholders and the logo alt text are nearly invisible. The studio chrome text colour now leaks into the tenant page. | The canvas is meant to show the page. Today you can't even read it. **Blocker** for any on-canvas editing |
| **F23** | Layers tab: "default" badges are still green (Top Bar, Sidebar Navigation, Quick Stats) | Brand rule: green means success only |

The old findings still hold under the new look: F4–F10 (hard to add; text edited in a side panel; flex jargon), F11 (Quick Stats is invisible), F13, and F20/F21.

## 2. Critical review of my own design

Each item gets a verdict: **Keep**, **Change** or **Drop**.

| # | Claim in doc 09/10 | Critique | Verdict |
|---|---|---|---|
| C1 | Mockup visual style (dark chrome, own blue `#3B76E8`, 8px radii, soft shadows) | Contradicted the fleet design system the owner just approved (Carbon-like, `#1444b3`, 2px, no resting shadows). A reviewer would mistake a style change for the usability change. | **Changed** in v2.1: the chrome now uses the live `--bf-*` values (light and dark), the 48+40 px bars, page tabs, underline tabs, flat square controls and `ConfirmDialog`-style modals. Only behaviour and information architecture differ from today. |
| C2 | "Add a left rail" | It already exists. Adding a second one would be churn. | **Change:** the existing rail's tabs become **Add · Pages · Layers · Theme · Media** ("Widgets" is renamed Add; Theme and Media are new). Collapse « stays. |
| C3 | Remove the Build and Advanced menus | They are redundant once the rail and the gear exist. Removing them in one go strands existing users and the `openDrawer` events other code relies on. | **Change:** keep both menus as aliases for one release, pointing at the new places. Remove them after the benchmark shows nobody needs them (D3). |
| C4 | Delete immediately with an Undo toast | Better UX for reversible actions, but it goes against the fleet rule ("`ConfirmDialog` for destructive actions"). It also needs remove-widget to go into undo history ("Category B" today) and a **Toast with an action** in ui-patterns. Doing it app-locally would break the package policy. | **Keep, if the owner agrees (D1).** Only for reversible actions (remove widget, remove an empty page-only section). Shared sections and apps keep `ConfirmDialog`. Toast actions go into ui-patterns as an additive minor version. |
| C5 | Inline text editing on the canvas | The highest-value item and the highest-risk one: `contenteditable` over tenant HTML inside AppPlayer, sanitising, round-tripping bindings, undo granularity. Markdown and plain-text formats can't be edited inline. The panel already has a rich-text editor (B/I/U/S, H1/H2, lists, align, colour, media). | **Change:** spike first (2 days), reusing the panel editor's engine *in place*. Ship for `format: html` only; markdown and text open the panel editor. If the spike fails, fall back to "double-click focuses the panel editor, with a live canvas". |
| C6 | Floating toolbar | Good, but in v2.1 it covers the selection's name tab, and it has no keyboard path. No ui-patterns component exists for it. | **Keep:** designer-local under the `as-canvas-` namespace, tokens only (allowed by policy §4). Place it above-right and never over the name tab. Roving tabindex. `Alt+F10` focuses it. Shortcuts as in the mockup. |
| C7 | One-question setup popover instead of `AddWidgetModal` | Strong win (F6). Risk: "Set up later" leaves unconfigured widgets that would reach the published app. | **Keep:** the player hides unconfigured widgets from visitors, and the Publish dialog lists them. The popover portals into an open dialog if there is one (top-layer rule). |
| C8 | Plain names ("AI agent", "Approvals inbox", "Logo & app name", "Form or list") | The owner reverted a wording change on 2026-12-11 ("Octopus App"). Renaming without approval would repeat that mistake. | **Change:** put a terminology table to the owner (D2). Until then, tiles show the **current name in bold** with the plain description underneath. |
| C9 | Inspector Behaviour tab (who can see it, click actions, where windows open) | Mixes verified features (Presentation per widget, public toggle) with unverified ones. `access.roles` exists in config, but is it enforced by the player? Are click actions wired for content and image widgets? Exposing UI the runtime ignores would be the worst kind of bug. | **Change:** Phase 3 ships only what has a runtime test. Unverified rows are hidden behind a flag until proven. |
| C10 | Theme panel with live preset preview | Right idea, but pointless while the canvas can't render the tenant theme correctly (F22). | **Keep**, moved after the canvas-truth work. |
| C11 | Render real values instead of `{{ }}` (old P4, last) | Wrong order. Inline editing and theming on a canvas that shows `{{ app.name }}`, a broken logo and invisible text can't feel like a modern visual builder. | **Moved to Phase 0.** Add `app.name` / `app.logoUrl` to `TokenResolverService`, render `nav.items` and `topBar.actions`, fix F22. |
| C12 | Autosave status ("Saved just now") | The designer has an explicit layout draft plus Save, which the redesign just refined. Switching to autosave is a model change nobody asked for. | **Dropped.** v2.1 uses the live Save/Publish behaviour. `Ctrl+S` saves. |
| C13 | "Push to the far end" layout option | Not in the model (would need an `itemLayout` auto margin). It's the right fix for headers, but it's a schema addition. | **Deferred** to Phase 3 as a proposed `itemLayout.pushEnd`, with an owner note. Until then, use Spread out (space-between). |
| C14 | Per-device design editing tied to the top-bar device switch | Matches the real `{base, tablet, mobile}` slots. A device switcher already exists (unlabelled icons). | **Keep.** Label the existing switcher; no new control. |
| C15 | Scope: five phases, almost everything | Too big to land beside an active theme programme touching the same files (`canvas/LeftRail`, `SectionDetailsContent`, `ui/*`). Collision risk is high. | **Change:** smaller phases ordered by evidence (section 3), each behind a checkpoint, with file claims coordinated through the rollout plan. |
| C16 | No success measure | "Feels like visual builders" can't be verified. | **Added:** a usability benchmark (section 4), run before Phase 1 and after every phase. |
| C17 | Accessibility not specified | Drag-and-drop-only placement, popovers, `contenteditable` and floating toolbars are all classic a11y failures. | **Added** to every phase gate: keyboard path for every action (click-to-add plus Alt+arrows), focus return, `aria-live` for toasts, contrast of name tabs in both modes. |

## 3. Revised plan

Every phase has the same gate:
- vitest and `tsc` stay at baseline (designer: 15 known failures);
- `vite build --mode local-iis`, then **ask the owner which deploy to use**;
- light and dark compared at 1440 and 1024;
- benchmark re-run;
- `DevelopmentHistoryLog.md` entries;
- no app CSS except the `as-canvas-*` canvas layer, tokens only;
- a checkpoint before starting.

### Phase 0: canvas truth and baseline (small; unblocks everything)
1. Re-verify F16–F21 on :6109 after the redesign; close what's fixed.
2. **F22:** the designer canvas paints tenant text from `--app-var-text`, never from studio tokens. Add a regression test that renders a dark tenant theme.
3. **F23:** Layers badges become neutral `StatusTag`s. **F18:** hide system node forms in the palette (behind a switch).
4. **Real values on the canvas:** `app.name`, `app.logoUrl`, `nav.items`, `topBar.actions` resolve in design and preview (`TokenResolverService`). Fix the Quick Stats render (F11/F20).
5. Record the benchmark baseline (section 4) and get owner decisions D1–D4.

### Phase 1: the Add flow (inside the existing rail)
- The rail tab "Widgets" becomes **Add**: search first, then visual tiles in groups (Basics, AI & workflows, Data & forms, Header & navigation, Galleries, Ready-made blocks). The sub-tabs become Elements / Sections / Saved; Patterns merges into Sections.
- **Click to add** inserts after the selection; dragging shows an exact drop line at the right index (today a drop always lands at the end).
- **"+ Add section"** appears between sections on hover, with a small preset popover.
- **One-question setup** for configure-first types (agent, category, form, media) replaces `AddWidgetModal` for adding. The full editor remains for editing.
- Files: `toolbox/ToolboxPanel.tsx`, `toolbox/SectionsToolboxPanel.tsx`, `canvas/LeftRail`, canvas DnD, `widgets/addWidgetActions.ts`. Low overlap with the inspector.

### Phase 2: direct manipulation
- **Floating toolbar** (C6), breadcrumb, Esc to select the parent.
- Remove-widget goes into `mutateLayoutWithUndo`. With D1: Undo toast, which needs a ui-patterns `Toast` action (additive 1.4.0).
- **Inline text editing** after the spike (C5).

### Phase 3: the inspector
- The existing right panel becomes the **Content / Design / Layout / Behaviour** tabs for widgets and **Layout / Design / Advanced** for sections.
- Layout uses presets over `FlexPropertiesEditor`; the raw flex settings go into **Advanced** (F10).
- Behaviour shows runtime-verified rows only (C9).
- Merges App Config ▸ Sections into the canvas inspector (F21).

### Phase 4: app level
- **Theme** tab in the rail: live preset grid, whole-app versus this-page scope (`ThemeEditor` re-hosted).
- **Page settings** in the inspector; **App settings** behind the gear.
- App Config retires only after parity (D3).

### Phase 5: starting points
- Create an app from All apps.
- Template gallery (app templates, type 50).
- Header patterns.

## 4. Usability benchmark (definition of "easier")

These tasks run on Admin Console Demo (`#1053`), scripted in headless Chrome for clicks and dialogs, and timed by hand by the owner or Aswathy.

| Task | Today (to be measured in Phase 0) | Target after Phase 3 |
|---|---|---|
| T1 Add an "Invoice Approver" agent card under the stats, button labelled "Run" | measure | ≤ 4 clicks, 0 modals |
| T2 Change the welcome heading | measure | double-click and type; 0 panels |
| T3 Put two elements side by side | measure | ≤ 3 clicks, no flex terms |
| T4 Make Quick stats visible to admins only | measure | ≤ 4 clicks from the canvas |
| T5 Switch the app theme, then check mobile | measure | ≤ 3 clicks, visible on the canvas |
| T6 Add a "Policies" page to the menu | measure | ≤ 3 clicks |

## 5. Decisions needed from the owner

| # | Decision | My recommendation |
|---|---|---|
| D1 | Reversible removals: Undo toast (no dialog) instead of `ConfirmDialog` | Yes, for reversible actions only; needs a ui-patterns Toast action |
| D2 | Plain names in the Add panel (AI agent, Approvals inbox, Logo & app name, Form or list…) | Approve a terminology table; until then, keep the current names with plain descriptions |
| D3 | Build/Advanced menus and the App Config screen are replaced by the rail, the gear and the inspector | Yes, with one release of aliases, removing them after the benchmark |
| D4 | Inline text editing on the canvas (HTML content only) | Yes, after a 2-day spike with a defined fallback |

## 6. Mockup v2.1: what to look at

`10-editor-mockup-v2.html`, opened in a browser:
- It uses the live App Studio look in **light and dark**; the moon button in the shared header switches between them.
- Today's bars and tabs are unchanged.
- **New:** rail tabs Add / Pages / Layers / Theme / Media; tiles with one-question setup; floating toolbar; editing on the page; inspector tabs; Undo toast.

It was verified by a 34-step scripted run in headless Chrome with 0 console errors. Screenshots are in `10-evidence-mockup-v2/` (`v21-*`).

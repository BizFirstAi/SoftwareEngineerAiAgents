# 09 — App Studio editor: usability review and redesign

Date: 2026-12-10. Reviewer: Claude, hands-on in a headless Chrome against the live local IIS build
(`http://localhost:6109`, signed in as the local test account), app "Admin Console Demo" (#1053).
Screenshots are in `09-evidence-2026-12-10/`. The temporary widget added during the session was removed.

Clickable mockup of the proposed editor: `09-editor-redesign-mockup.html` (open it in any browser, no build needed).

## The problem in one sentence

App Studio exposes how the page is built (sections, regions, flex properties, widget configs,
template bindings) instead of letting people work on what the page looks like, so every change
takes a detour through a drawer, a side panel or a modal.

Visual builders feel easy for one reason: **you edit the thing itself, where it is, and the controls come to
you.** Everything below follows from that.

## What I hit, in the order a new user hits it

| # | Moment | What happened | Evidence |
|---|---|---|---|
| F1 | Starting | The welcome page spends most of its space explaining Projects versus Apps. "All Apps" says "New apps are created from Projects", so the list where you look for apps cannot create one. 128 apps, text-only rows, many named "aaa". | — |
| F2 | Opening an app | The canvas shows `{{ app.name }}`, `{{ topBar.actions }}`, `{{ nav.items }}` and a broken "Logo" image. Header and sidebar are stacked as plain boxes, not laid out as a real header and sidebar. Every section and widget has a permanent orange or blue dashed outline. | `01-designer-on-open.png` |
| F3 | Preview | Preview shows the same raw `{{ }}` tokens and broken logo. Design mode is not what-you-see-is-what-you-get, and neither is Preview. | `06-preview-raw-tokens.png` |
| F4 | Finding "add" | There is no visible add button. Adding lives under Build ▸ Toolbox (widgets). | `02-toolbox.png` |
| F5 | Choosing a widget | A text-only list with no icons or previews. Basics a page needs (heading, text, button, columns, spacer, divider) are missing; "Content Widget" is the generic catch-all. Business widgets (Workflow Agent, HIL Inbox) sit in the same list as Image and Video. | `02-toolbox.png` |
| F6 | Two ways to add, two behaviours | Dragging a widget adds it instantly. Clicking "Configure…" opens an 8-field modal with placeholders instead of labels and unlabelled dropdowns ("Cover", "Plain"). | `07-image-config-modal.png` |
| F7 | After adding | The new Content Widget is an empty dashed box: no placeholder text, no "type here", nothing to click into on the canvas. | `03-new-widget-empty.png` |
| F8 | Editing text | Text is typed into a rich-text box in the right panel, not on the page. | `04-text-edited-in-side-panel.png` |
| F9 | Double-clicking text on the canvas | Selects the parent section instead and swaps the right panel to section settings; the text editor I was using disappears. | `05-dblclick-selects-section.png` |
| F10 | Section settings | One long scroll of builder vocabulary: Region (four arrows), Widget Layout (Direction, Gap, Align, Justify), Section Layout (with a paragraph explaining why it does nothing here), Children Layout (Grow, Shrink, Basis, Order), Layout Mode (Flow or Canvas). This is CSS flexbox exposed raw. | `05-dblclick-selects-section.png` |
| F11 | Hidden content | The section lists a "Quick Stats Widget" that does not appear anywhere on the canvas. | `05-dblclick-selects-section.png` |
| F12 | Space | With the toolbox and the inspector open, the canvas gets about half of a 1440 px screen. | `04-text-edited-in-side-panel.png` |
| F13 | Removing | "This cannot be undone", although the toolbar has undo and redo. | `08-remove-cannot-undo.png` |
| F15 | Logo on light pages | Both official full logos (`BizFirstAiLogo.png` and `BizFirstAiLogoLight.png`) have white lettering, so on a white site header the wordmark disappears. Light-background apps need a dark-lettering variant, or the mark plus the app name as text (what the mockup does). | — |
| F14 | Small things | Device buttons are unlabelled icons. "Saved" is shown before anything was changed. The "default" badge is green (brand rule: green only for success). | `01-designer-on-open.png` |

## Design principles for the new editor

1. **Edit in place.** Click text to type in it. Click an image to replace it. The page is the editor.
2. **Controls come to the selection.** A small toolbar appears next to whatever is selected, with the 5 or 6 things people actually do. The full settings panel is one click further, not the default.
3. **Say it in the user's words.** "Side by side", "Spacing: Medium", "Align: centre". Flex vocabulary moves to an "Advanced" fold that most people never open.
4. **Nothing lands empty.** Every added element arrives with real-looking sample content, already selected, ready to edit.
5. **Design mode shows the real page.** Bindings render with sample or live data, the tenant logo shows, layout regions render as real header and sidebar. Outlines appear only on hover and selection.
6. **Everything is undoable, so nothing asks.** No "cannot be undone" dialogs inside the editor; a toast with Undo instead.
7. **One add button, one place.** A persistent "+ Add" in a left rail, plus "+" insertion points between sections and elements on hover.

## The redesign

### Layout of the screen

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ ← Admin Console Demo   Page: Home ▾      [Desktop|Tablet|Mobile]   ↶ ↷  Saved  Preview  Publish │
├────┬─────────────────────────────────────────────────────────────┬───────────────┤
│ +  │                                                             │ (only when    │
│ ▤  │        ┌──────────── the real page ────────────┐            │  something is │
│ ≡  │        │  [ Edit text | Design | ⧉ | ↑ ↓ | 🗑 ]  │            │  selected)    │
│ ◐  │        │  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │            │ Content       │
│ 🖼  │        │  ┃ Welcome to Aswathy Admin Console ┃  │            │ Design        │
│    │        │  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │            │ Layout        │
│    │        │ ─────────── + Add section ───────────  │            │               │
│    │        └────────────────────────────────────────┘            │               │
│    │        Page › Hero › Heading                                │               │
└────┴─────────────────────────────────────────────────────────────┴───────────────┘
 rail: Add · Pages · Layers · Theme · Media
```

- **Left rail** (48 px, always visible): Add, Pages, Layers, Theme, Media. Each opens one drawer; only one drawer at a time. Replaces the Build menu and the separate Pages and Site Structure drawers.
- **Canvas** gets the rest of the width. The inspector only opens when something is selected and closes with Esc.
- **Breadcrumb** under the canvas (Page › Hero › Heading) shows where you are; click any part to select it. Esc moves the selection one level up.

### Adding things (fixes F4–F7)

- **Add drawer** with search on top and visual tiles (a small drawing of what each element looks like), grouped by what people want to do:
  - Text: Heading, Paragraph, Button, Link list
  - Layout: 2 columns, 3 columns, Strip, Container, Spacer, Divider
  - Media: Image, Gallery, Video, Audio, PDF
  - Forms and data: Form, Table, Stats
  - AI and workflows: Workflow agent, Chat panel, HIL inbox, Workflow category
  - App parts: Navigation, Sign in, Notifications, Site branding
  - Saved: content templates and existing widgets
- **Click a tile** to insert it after the current selection, **or drag it** to an exact spot. A blue insertion line shows where it will land (today, canvas drops always append to the end of the section).
- **Hover "+" lines** between sections ("+ Add section") and between elements ("+") open a compact version of the Add drawer right there.
- **Sensible defaults**: a Heading arrives saying "Add a heading", an Image arrives with a sample picture and a "Replace image" button, columns arrive with placeholder cards. The new element is selected and, for text, already in typing mode.
- **Configuration only where it is genuinely needed**: data-bound widgets (Form, Workflow agent, Chat panel) open a 2-step picker ("Which form?" as a visual list, then optional settings), not an 8-field form. Media opens the media library directly.
- Add and Configure become the same flow; there are not two ways with different results.

### Editing things (fixes F8–F10, F12)

- **Click** selects. **Click again, or start typing,** on text enters inline editing with a floating format bar (bold, italic, link, heading level, alignment, colour from the theme). Changes appear where they are typed.
- **Floating toolbar** on the selection: Edit (text, image, data source, depending on the element), Design, Duplicate, Move up, Move down, Delete. Keyboard: Ctrl+D duplicate, Delete, Alt+↑/↓ move, Ctrl+Z undo, Esc go up a level.
- **Inspector** (right) with three tabs for every element type, same order every time:
  - **Content**: what it says or shows (text, image, link, data source).
  - **Design**: theme style presets first ("Primary button", "Outline", "Subtle"), then colour from theme swatches, font size steps, corners, shadow. No hex fields at the top level.
  - **Layout**: arrangement presets (Stacked, Side by side, Grid, Free), Spacing (None, S, M, L, XL), Alignment (a 3 × 3 picker), Width (Fit content, Fill, Fixed). Direction, Gap, Justify, Grow, Shrink and Basis live in an "Advanced layout" fold, collapsed by default. Controls that do not apply are hidden, not explained.
- **Sections** get the same treatment: background (colour, image, theme preset), height, spacing, and "Show on: Desktop, Tablet, Mobile".

### Seeing the real page (fixes F2, F3, F11, F14)

- Render `{{ }}` bindings in Design mode with live data where available and labelled sample data otherwise ("Admin Console Demo", three sample nav items). A small chip marks bound text, so it is clear it is not typed text.
- Render the tenant logo and theme; the header and sidebar regions render as a real header and sidebar.
- Outlines and section labels only on hover and selection. Hidden or zero-height widgets show in Layers with an eye icon and a "Hidden on this device" note.
- Device switcher with labels and widths ("Desktop 1440", "Tablet 768", "Mobile 390"); an edit made on mobile is marked "Mobile only" in the inspector, with "Reset to desktop".
- Save status says what is true: "Saving…", "Saved 2 s ago", "Not saved — retry".
- Badges use the theme blue; green only for success states.

### Getting started (fixes F1)

- "Create app" button on the welcome page and on the app list. Project becomes an optional field (default: "My apps"), not a prerequisite.
- Template gallery with real thumbnails: Blank, Landing page, Admin console, Portal with sign-in, Chat assistant, Form intake. "Build with AI" sits in the same gallery as one more starting point.
- App list as cards with a thumbnail of the home page, search, sort by "Recently edited", and the owner.

### Removing (fixes F13)

- Delete removes immediately and shows "Removed Heading · Undo" for 8 seconds. Confirm dialogs stay only for actions outside the undo history (deleting a page with content, deleting an app).

## Suggested delivery order

| Phase | Scope | Why first | Size |
|---|---|---|---|
| P1 | Inline text editing, floating selection toolbar, Esc and breadcrumb, delete with Undo toast | Removes the biggest daily friction (F8, F9, F13) with no data-model change | M |
| P2 | Left rail with Add drawer (tiles, search, grouping), "+" insertion points, precise drop position, default content on insert | Fixes discovery and the empty-widget problem (F4–F7) | M–L |
| P3 | Inspector rebuilt as Content, Design, Layout with presets; raw flex moves to Advanced | Fixes the jargon wall (F10) | L |
| P4 | Bindings and logo rendered in Design and Preview, outlines on hover only, Layers with hidden items | Makes the canvas trustworthy (F2, F3, F11) | M |
| P5 | Create app from anywhere, template gallery with thumbnails, app cards | Fixes the start (F1) | M |

Each phase is shippable alone. P1 and P2 together are what will make it feel like a modern visual builder.

## Code pointers (for whoever builds it)

- Canvas and selection: `app-studio-designer-components-react/src/canvas/CanvasPanel.tsx`, `preview/LivePreviewPanel.tsx`, `overlay/OverlayPanel.tsx`
- Add: `toolbox/ToolboxPanel.tsx`, `modals/AddWidgetModal.tsx`, `widgets/addWidgetActions.ts`, `canvas/dropZoneGeometry.ts` (append-only drop noted in `CanvasPanel.tsx` comment near line 258)
- Inspector: `details/SectionDetailsContent.tsx`, `details/WidgetDetailsContent.tsx`, `ui/FlexPropertiesEditor.tsx`, `modals/WidgetEditorFields.tsx` (104 KB, split by widget type as part of P3)
- Undo: `app-selection.store.ts` (`mutateLayoutWithUndo`); remove-widget and delete-section are "Category B" actions not yet in undo history (see `00-implementation-status.md`), which is why the dialog says "cannot be undone". P1 must bring them into the undo stack.
- Toolbar: `toolbar/DesignerToolbar.tsx`
- Start: `apps/app-studio-designer/src/pages/WelcomePage.tsx`, `tree/AppTreePanel.tsx`, `modals/CreateAppModal.tsx`

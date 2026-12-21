# Widget exposure in App Studio

Resolved 2026-12-21 by reading the code (no browser). Sources are under `BizFirstAiStudio/src/app-studio/packages/` unless noted.

## What exists today

1. **A saved form appears in the Add panel by itself, as its own row.** The Add panel (`app-studio-designer-components-react/src/toolbox/workspace/WorkspaceGroups.tsx`)
   has a "From your workspace" section with a **Forms** group. It lists forms from `POST /api/v1/atlas/forms/enabled` with `supportsWidget: true` and `includeSystem: false`
   (`toolbox/sources/workspaceSources.ts` `createFormSource`; `app-studio-api-client-js/src/workspace-catalog.client.ts`). One row per form, searchable by title, 6 per page.
   Clicking the row, or dragging it onto the page, adds a Form element already pointing at that form.
2. **Which forms are listed.** The backend (`FormRepository.GetEnabledAsync`) keeps a form only when `Enabled`, `DoesSupportWidget = true`, `NodeUsage` is null or empty, and `IsSystem = false`
   (the "Include system forms" switch lifts the last two). A form created through Form Studio defaults to `DoesSupportWidget = true`. A just-saved form needs no registration step; the list is
   read fresh (the panel caches per session: reopen the panel or search to refresh).
3. **The generic "Form" element** (Components list, `widgetType: 'form'`) asks the setup question **"Which form?"** (`toolbox/setup/setupQuestions.ts`, picker in `SetupPickers.tsx`, same source).
   The answer is stored as `formId` and `mode` defaults to `list`.
4. **Modes** (`widget-handlers-form-widget/src/FormWidgetConfig.ts`): `create`, `edit`, `view` run the form in the real form renderer (its own `apiActions`, grid, buttons); `list` is a minimal record table, **not** the form renderer.
   Per-placement tweaks without editing the form: `formOverrides.hideSearchFilterArea`, `autoSearchOnLoad`, `searchResultViewMode`.

## What this means for generated forms

- Create the Search form with `DoesSupportWidget: true`, `NodeUsage` unset, `IsSystem: false` and it shows in Add panel > From your workspace > Forms under its `Name` (e.g. "Aswathy Customers - Search").
  Create the Edit form with `DoesSupportWidget: false` so it does not clutter the panel (it is only opened by the Search form's buttons and links). The helper script sets both.
- **Catch:** a row added from the Forms group is placed with `renderMode: 'list'` (`toolbox/workspace/workspaceElements.ts` `formElement`), so it renders the minimal record table,
  not the Search/Add/Edit/Delete form. After placing it, the user (or the agent) must open the element's properties and set the form mode to **view**. Say this plainly in the report; do not claim it works without that step.

## Recommendation (not implemented; application code is not changed by this agent)

Smallest change so each generated form is added ready to use:

1. `app-studio-api-client-js/src/types.ts` and `workspace-catalog.client.ts`: add `primaryUsage?: string | null` to `WorkspaceFormDto` and read it in `toWorkspaceForm` (`readField(row, 'primaryUsage')`). The `/forms/enabled` rows already include it (full projection).
2. `app-studio-designer-components-react/src/toolbox/workspace/workspaceElements.ts` `formElement`: use `renderMode: form.primaryUsage === 'search' ? 'view' : 'list'`
   (and, optionally, `formOverrides.autoSearchOnLoad: true`). Generated Search forms already set `PrimaryUsage: "search"`, as do the shipped 30500 and 30600 forms.
3. Add a unit test next to `apps/app-studio-designer/src/unit/addPanelPaging.test.tsx` (forms: placeable filter) for the new mode choice.

If a true separate widget type per form (own icon, own category in the Add panel) is wanted later, that is a larger change: a widget definition per form, created by a wizard. Not needed for the goal above.

## Verify, do not assume

Open the app in the player (not only the designer), run a search, open Edit, change a field, Save, reload and confirm the value stuck, check the browser console for errors.
Still not browser-verified (code reading only): the Add panel row appearance for a freshly created form, and the end-to-end save through Form Studio.

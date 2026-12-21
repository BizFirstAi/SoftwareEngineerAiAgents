# Widget exposure in App Studio

What exists today (read from `BizFirstAiStudio/src/app-studio/packages/widget-handlers-form-widget/src/FormWidgetConfig.ts`):

- App Studio has one **Form widget** (`widgetType: 'form'`). Its setup asks "Which form?" and stores `formId`. Modes: `create`, `edit`, `view`, `list`.
- A saved Atlas form is therefore usable as a widget by choosing it in the Form widget; each form does **not** automatically become its own entry in the Add panel.
- For a Search+Results+Edit form use `mode: "view"` (FormRenderer path; it runs the form's own search/apiActions). The per-instance `formOverrides`
  (`hideSearchFilterArea`, `autoSearchOnLoad`, `searchResultViewMode`) can tune one placement without editing the form.

Not built yet (the longer goal): a wizard that makes a saved entity form appear as its own widget type in the Add panel.
UNKNOWN: whether the Add panel lists forms as widget types in the build the user runs. Discover it: open App Studio, Add panel,
look for the form by title; if only the Form widget exists, tell the user plainly and give the "Which form?" steps instead of claiming a new widget type.

Verify, do not assume: open the app in the player (not only the designer), run a search, open Edit, change a field, Save, reload and
confirm the value stuck, check the browser console for errors.

# Form definition shape (Atlas Forms)

Authoritative reference: [`Knowledge/Form/atlas-forms-rag/v2/00-overview.md`](../Form/atlas-forms-rag/v2/00-overview.md) and `controls/*.md`.
Real worked example that this agent copies line for line: `BizFirstFiDB/.../dbo/Data/AtlasForms/06_GenericCrud/Atlas_Forms_30600_*` and `30601_*`.

Top level: `{ version, metadata{formID,title,code,...}, sections[], controls[], apiActions[], styles }`.

## What "embedded API" means

The API is embedded in the form schema itself, not in a separate object:

- **Search**: `apiActions[]` item with `trigger: "search"`, `endpoint: /api/v1/entities/{entityName}/search`, `payloadMapping`
  (filter control to `filters.SearchText`, paging controls to `pageInfo.*`) and `responseMapping` (`results-grid` from `data`,
  total from `pageInfo.totalRecords`).
- **Create**: the "Add New" button's `config.createForm { formId, endpoint, method:"POST", dataKey:"data" }`.
- **Edit/Save**: the grid row link `{ kind:"form", formId, mode:"edit", dataRootPath:"fields", saveEndpointTemplate:"/api/v1/entities/{entityName}/{{row.fields.<PK>}}", saveMethod:"PUT" }`. Without `saveEndpointTemplate` the Save only changes the screen, not the database.
- **Delete**: grid row link `{ kind:"delete", endpointTemplate: ".../{{row.fields.<PK>}}", method:"DELETE", confirmMessage }`.
- Grid columns bind with `dataBinding.fieldPath: "fields.<Column>"`. Edit-form control IDs equal the real column names (PascalCase).

## Two forms per entity

1. **Edit form** (create, edit, view): one control per column.
2. **Search form**: filter, Add New, paged grid, row actions. Create the Edit form first, because the Search form needs its numeric `formId`.

The helper `Procedure/EntityManagerAgent/scripts/entity-to-form.mjs` emits both. Controls `gridPosition`, `server-pagination` and `role`
keys follow the 30600 example. Do not emit `editable-grid`/`display-grid` (not registered); use `grid`.

## Verified against the real shipped forms and the player (2026-12-21)

The example JSON in [`example/`](example/) has the same shape as the shipped forms `30600` (Search/Results) and `30601` (Edit)
in `BizFirstFiDB/BizFirstFiV3DB/BizFirstFiV3DB/dbo/Data/AtlasForms/06_GenericCrud/`. What the code confirms:

- **How a control binds to the data source.** There is no per-control data-source object. The `search` `apiAction` names the route and maps
  control IDs to request paths (`payloadMapping`) and response paths back to controls (`responseMapping`). `responseMapping["results-grid"] = "data"`
  fills the grid with the response rows; each row is `{ fields: {...} }`, so grid columns bind `dataBinding.fieldPath: "fields.<Column>"`.
  (`FormWidgetRenderer.tsx` `mapResponseToFormFields`; `responseMapping` falls back to `payloadMapping` only when absent, so always give both.)
- **Search runs:** on the Search button, and once on load when `metadata.searchOnLoad` is true (the App Studio widget can also set it through `formOverrides.autoSearchOnLoad`).
- **Grid row actions** are `link` columns: `kind: "form"` opens the form `formId` in `mode: "view"` or `"edit"`; with `saveEndpointTemplate` + `saveMethod` the Save goes to the entity API.
  `kind: "delete"` calls `endpointTemplate` with `method`; the player sends the body `{ "id": { "id": N } }` taken from the trailing number of the URL (`GridControl.tsx` `performDelete`),
  which is why the key must be a plain integer. `requiredRoles` hides a button for other users.
- **Add New** is a `button` control whose `config.createForm { formId, endpoint, method: "POST", dataKey: "data" }` opens the Edit form empty and POSTs `{ "data": {...} }`.
- **Control types matter for writes.** The API coerces by JSON type (`GenericEntityRecordMapper.ToClrValue`): `checkbox` sends a boolean, `number` a number, everything else a string. A text control on a `bit` or `int` column causes a wrong-type write.
- **Edit form** is a plain flat form (no sections needed; 30601 uses `metadata.numberOfColumns: 1`). Control IDs equal the column names; the key control is read-only.
- **Saved as a string.** In the Form Studio row, `Schema` is this JSON as a string (see api-routes.md). The Edit form must be saved first because the Search form embeds its numeric `formId` in three places (Add New, row actions, `config.editFormID`).

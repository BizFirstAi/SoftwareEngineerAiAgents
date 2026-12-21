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

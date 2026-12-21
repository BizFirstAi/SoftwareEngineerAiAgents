# API routes

All routes are relative to the BizFirst host (the Consolidated WebApi). Responses use the GoWebResponse envelope; the
record list is under `data`, paging under `pageInfo`. Confirm exact paths in the host's swagger before the first write.

## Entity Manager registry (admin only, tenant administrator)

Source: `.../@entity-manager/api-client/src/entityRegistryClient.ts`, controller `BaseEntityRegistryController`.

| Action | Route |
|---|---|
| list | `POST /api/v1/entity-registry/entities/list` body `{ "pageNumber": 1, "pageSize": 50 }` |
| search | `POST /api/v1/entity-registry/entities/search` body `{ "searchTerm": "...", "pageNumber":1, "pageSize":50 }` |
| get | `POST /api/v1/entity-registry/entities/{entityID}` body `{ "id": { "id": <entityID> } }` |
| lookups | `/api/v1/entity-registry/lookups/...` (status, source type, type, category; see `lookupsClient.ts`) |

Create/update/delete of registrations exist but this agent never calls them.

## Generic entity API (the CRUD and search the form embeds)

Source: `BizFirstPayrollV3/src/mvc-server/NoCode/Entities/BizFirst.NoCode.Entities.Api.Base/Controllers/BaseEntityController.cs`.

| Action | Route | Who |
|---|---|---|
| list | `POST /api/v1/entities/{entityName}/list` | regular user |
| search | `POST /api/v1/entities/{entityName}/search` body `{ filters: { SearchText }, pageInfo: { pageNumber, pageSize } }` | regular user |
| get | `POST /api/v1/entities/{entityName}/{id}` body `{ "id": { "id": n } }` | regular user |
| create | `POST /api/v1/entities/{entityName}` body `{ "data": { Column: value } }` | tenant admin |
| update | `PUT /api/v1/entities/{entityName}/{id}` body `{ "data": { Column: value } }` | tenant admin |
| delete | `DELETE /api/v1/entities/{entityName}/{id}` | tenant admin |

Update and delete take the key as an integer in the route (`{id:int}`). The Delete action also reads `{ "id": { "id": N } }` from the request body; the form grid sends it automatically (GridControl.tsx, from the trailing number of the endpoint). Writes are soft deletes and tenant scoped.

A returned record is `{ "fields": { "ColumnName": value } }`. Every form binding uses `fields.` paths and `dataRootPath: "fields"`.

## Form Studio (Atlas Forms)  (RESOLVED 2026-12-21, read from source)

Sources: controller `BizFirstPayrollV3/src/mvc-server/AtlasForms/BizFirst.Atlas.Forms.Manager/BizFirst.Atlas.Forms.Manager.Api.Base/Controllers/BaseFormController.cs`,
request classes `.../Manager.Domain/WebRequests/Form/FormActionRequests.cs` and `FormSearchRequests.cs`, service `.../Manager.Service/Services/FormService.cs`,
designer client `BizFirstAiStudio/src/atlas-forms/packages/api-client-js/src/form.client.ts` and `request-transformer.ts`.
Reads need a regular user; create, update and delete need a tenant administrator. Send the user's own session (never a typed credential); the designer also sends `X-Tenant-ID`.

| Action | Route and body |
|---|---|
| list | `POST /api/v1/atlas/forms/list` body `{ "PageInfo": { "PageNumber": 1, "PageSize": 50 }, "SearchTitle": "...", "Slim": true }` (`Slim` omits the big schema columns) |
| find by code (duplicate check) | `POST /api/v1/atlas/forms/by-code` body `{ "FormCode": "aswathy_customers_edit_v1", "PageInfo": { "PageNumber": 1, "PageSize": 10 } }`. The list route does **not** filter by code |
| get | `POST /api/v1/atlas/forms/by-id` body `{ "ID": { "ID": <formID> } }`; the row has `Schema` as a JSON string |
| create | `POST /api/v1/atlas/forms` body `{ "metadata": {...}, "data": { <form row fields> } }` (what the designer sends). Response carries the new key at `id.id` |
| create (flat alternative) | `POST /api/v1/atlas/forms/add` flat body of the row fields (class `CreateFormRequest`); here `metadata`, if sent, must be a JSON string because the form row has its own `Metadata` string. Prefer the designer shape above |
| update | `POST /api/v1/atlas/forms/update` flat body `{ "metadata": "<JSON string>", "FormID": { "ID": <formID> }, <only the fields to change> }` (class `UpdateFormRequest`; omitted fields stay unchanged). `PUT /api/v1/atlas/forms/{id}` takes the same body |
| update schema only | `PATCH /api/v1/atlas/forms/{id}/schema` body `{ "FormID": { "ID": n }, "Schema": "<JSON string>" }` |
| enable/disable | `PATCH /api/v1/atlas/forms/{id}/set-enabled` body `{ "FormID": { "ID": n }, "Enabled": true }` |
| delete | `DELETE /api/v1/atlas/forms/{id}` body `{ "ID": { "ID": n } }` (soft delete; never used by this agent) |
| list for the App Studio Add panel | `POST /api/v1/atlas/forms/enabled` body `{ "pageInfo": {...}, "supportsWidget": true, "includeSystem": false, "searchTitle": "..." }` |

`metadata` for create is `{ "RequestId": "<guid>", "CorrelationId": "<guid>", "Timestamp": "<ISO time>", "Version": "1.0" }`.
Keys are case-insensitive on the server (the designer sends PascalCase). The response envelope is the GoWebResponse (`data`, `pageInfo`, errors).

Form row fields accepted by create/update (all optional except `Name`, max lengths in brackets):

| Field | Use for entity forms |
|---|---|
| `Name` (200, required) | `<DisplayName> - Search` / `<DisplayName> - Edit` |
| `Title` (200), `Subtitle`, `Description` (1000) | user-facing title; description names the API and the generator |
| `Schema` (string) | the form definition JSON **serialised to a string** (see form-definition-shape.md) |
| `FormCode` (200) | `<entity_slug>_search_results_v1` / `<entity_slug>_edit_v1` |
| `PrimaryUsage` (200) | `search` or `edit` (the 30600/30601 examples use the same) |
| `Enabled` | `true` |
| `DoesSupportWidget` | `true` for the Search form, `false` for the Edit form (see widget-exposure.md) |
| `NodeUsage` | leave unset (a value hides the form from the Add panel) |
| `IsSystem` | leave `false` (true hides it from the Add panel) |
| `DisplayOrder`, `FormCategoryID`, `FormTypeID` | optional; `DisplayOrder` 10 like the examples |

The helper `entity-to-form.mjs` prints these ready-made create bodies under `requests`. The Form Studio MCP server
`BizFirst.Ai.Mcp.Tools.AtlasForms` (see FormAgent) is an equivalent path when connected.

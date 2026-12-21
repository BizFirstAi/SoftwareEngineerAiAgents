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

A returned record is `{ "fields": { "ColumnName": value } }`. Every form binding uses `fields.` paths and `dataRootPath: "fields"`.

## Form Studio (Atlas Forms)

Source: `BizFirstAiStudio/src/atlas-forms/packages/api-client-js/src/form.client.ts`.

| Action | Route |
|---|---|
| list forms | `POST /api/v1/atlas/forms/list` |
| get | `POST /api/v1/atlas/forms/by-id` / `.../full-form` |
| create | `POST /api/v1/atlas/forms` |
| update | `POST` (client name UPDATE) `/api/v1/atlas/forms/update` |
| delete | `DELETE /api/v1/atlas/forms/{id}` (never used by this agent) |

UNKNOWN: exact request body of create/update (field names for title, code, schema). Prefer the Form Studio MCP server
`BizFirst.Ai.Mcp.Tools.AtlasForms` (see FormAgent); if using REST, read the swagger and the body the Form Studio UI sends
(browser network tab) before the first call.

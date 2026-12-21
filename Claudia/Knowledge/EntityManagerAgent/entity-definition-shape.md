# Entity definition shape

Entity Manager only stores the **registration** of an entity (a row of `Entity_Entities`). It does not store a field list.

Source: `BizFirstAiStudio/src/entity-manager/packages/@entity-manager/api-client/src/types.ts` (interface `Entity`).

| Property (JSON, leading letter lower case) | Meaning |
|---|---|
| `entityID` | numeric ID of the registration |
| `entityName` | slug, the literal `{entityName}` in the entity API route (example `aswathy-customers`) |
| `displayName` | label for titles |
| `sourceTypeID` | lookup: Table, View or Query (names from `/lookups/source-types`; do not hardcode the numbers) |
| `schemaName`, `tableName` | the SQL object (Table/View) |
| `selectStatementText` | the SELECT for Query entities; such entities are read-only |
| `allowRead`, `allowSearch`, `allowInsert`, `allowUpdate`, `allowDelete` | the five per-operation gates; build only the screens an enabled gate allows |
| `statusID` | must be the "Allowed" status for the API to answer |
| `configuration` | JSON text override: `excludedColumns`, `defaultSort`, `searchableColumns`, `displayColumn` (honour them) |
| `typeID`, `categoryID`, `dataServerID`, `forceSecurity` | classification and server; informational for forms |

## Where the fields (columns) come from

- There is **no field-list endpoint** in the Entity Manager registry API or the generic entity controller (read of `BaseEntityController.cs`, 2026-12-21).
- The engine discovers columns itself from `INFORMATION_SCHEMA.COLUMNS` (Table/View) or the query's result schema (Query).
- Run-time discovery order: (1) check the host's swagger for any column/metadata route and use it if present; (2) call
  `POST /api/v1/entities/{entityName}/list` with `pageSize` 1 and read the keys of `fields` (types inferred from values);
  (3) if the table is empty or types are ambiguous, ask the user for the table DDL (repo path `BizFirstFiDB/.../dbo/Tables/{Table}.sql`) or the column list.
- Say which source you used. Inferred types are marked `needsAsk` by the helper script.

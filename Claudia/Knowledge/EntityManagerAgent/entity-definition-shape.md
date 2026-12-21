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
| `configuration` | JSON text (`excludedColumns`, `defaultSort`, `searchableColumns`, `displayColumn`). Stored, but the engine does not apply it today (see below); treat it as a hint only |
| `typeID`, `categoryID`, `dataServerID`, `forceSecurity` | classification and server; informational for forms |

## Where the fields (columns) come from (RESOLVED 2026-12-21, read from source)

**There is no endpoint that returns an entity's column list.** Checked in full:

- `BaseEntityRegistryController` (`BizFirstPayrollV3/src/mvc-server/NoCode/EntityRegistry/BizFirst.NoCode.EntityRegistry.Api.Base/Controllers/BaseEntityRegistryController.cs`)
  has only list, search, get-by-ID, create, update, delete of the registration row. The get-by-ID response is the `Entity` row above: no columns.
- `BaseEntityController` (`.../NoCode/Entities/BizFirst.NoCode.Entities.Api.Base/Controllers/BaseEntityController.cs`) has only list, search, get-by-ID, create, update, delete of records. No describe or schema route.
- The column list exists only inside the engine: `EntitySourceSchema` / `EntityColumnSchema { ColumnName, SqlDataTypeName, IsNullable, IsPrimaryKey, IsIdentity, MaxLength }`
  (`.../Entities/BizFirst.NoCode.Entities.Domain/Schema/`), filled by `SqlObjectIntrospectionHelper` from `INFORMATION_SCHEMA.COLUMNS` (Table/View) or the query's result schema (Query),
  and held in `EntitySchemaCache`. It is never serialised to a client. Entity Manager's own UI has no column view either (its `api-client` has no column type).

So the discovery order for the agent is fixed (no swagger hunt needed):

1. Read the registration (`POST /api/v1/entity-registry/entities/{id}`) for `entityName`, `schemaName`, `tableName`, `sourceTypeID`, `allow*`.
2. **Primary source: the sample record.** `POST /api/v1/entities/{entityName}/list` with `pageInfo.pageSize` 1. Each row is `{ "fields": { "<ColumnName>": value } }`.
   The keys are the exact SQL column names, every column of the source is present (the engine selects all columns; `configuration.excludedColumns` is not applied), and nulls are returned as `null`.
   Types are inferred from JSON values only (number, string, boolean); dates arrive as ISO strings. Mark inferred types `needsAsk`.
3. **If the table is empty or types are ambiguous:** ask the user for the table DDL (repo path `BizFirstFiDB/.../dbo/Tables/{Table}.sql`) or the column list. Do not invent columns.
4. State which source you used in the plan the user confirms.

## Behaviour of the entity API that the form must respect (read from `DynamicSqlQueryBuilder.cs`)

| Fact | Consequence for the form |
|---|---|
| Update/Delete routes are `{id:int}`; the key is the single column with `IsPrimaryKey` | the entity needs a single integer primary key; otherwise skip Edit/Delete and say so |
| Insert skips identity columns; sets `TenantID`, `CreatedOn`, `LastModifiedOn`, `CreatedBy`, `LastModifiedBy`, `Deleted`, `Archived` itself | omit the standard columns and the identity key from the Edit form (the script does) |
| Update never writes identity or primary-key columns | hidden PK control is only used for the `{{row.fields.<PK>}}` link |
| Delete is a **soft delete** (`Deleted = 1`) and throws if the table has no `Deleted` column | offer Delete only when `allowDelete` is on and a `Deleted` column exists |
| List/search add `TenantID = @TenantID` and `Deleted = 0` automatically when those columns exist | no tenant or deleted filter is needed in the form |
| Search: `filters.SearchText` does `LIKE %text%` over **every** text column (`char/varchar/nchar/nvarchar/text/ntext`); any other key in `filters` is an exact match on a real column name; unknown keys are ignored | one "Search" box is enough; per-column filters are `filters.<ColumnName>` exact match |
| Sort: `pageInfo.sortBy` (a real column) and `sortOrder` (`asc`/`desc`); default is the primary key | optional; the example form does not set it |
| Query-source entities are read-only | no Add/Edit/Delete |

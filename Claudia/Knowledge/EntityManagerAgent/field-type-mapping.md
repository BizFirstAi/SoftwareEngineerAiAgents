# Field type mapping (SQL column to control)

Defaults used by the helper script; confirm with the user for anything marked ask. Rule: the control type must match the column type,
because the generic API stores what it is sent (a `text` control on a `bit` column sends a string and the save fails).

| Column | Edit control | Grid column | Notes |
|---|---|---|---|
| `bit` | `checkbox` | `toggle` | never required |
| `int`, `bigint`, `smallint`, `decimal`, `numeric`, `float`, `money` | `number` | `text` | |
| `int` named `...ID` (not the key) | `number` for now | `text` | ask: replace with `select` + `optionsSource` to the lookup entity; bare IDs are a known regression pattern |
| `nvarchar/varchar` up to 499 | `text` | `text` | `validation.maxLength` from the column |
| `nvarchar(max)` or 500+ or named Description/Notes/Comments | `textarea` | `text` | ask |
| name contains `email` | `email` | `text` | add `validation.pattern` (see validation-rules.md) |
| name contains `phone`/`mobile` | `tel` | `text` | |
| `date` | `date` | `text` | |
| `datetime`, `datetime2` | `datetime` | `text` | ask whether a picker is wanted when editable |
| `uniqueidentifier` | `text`, readonly | `text` | |
| primary key | hidden, readonly `number` | not shown | used in `{{row.fields.<PK>}}` |
| standard columns (Deleted, Archived, CreatedOn/By, LastModifiedOn/By, SourceAppID, ClientAccountID, AppDomainID, DataDomainID, DataSegmentID, TenantID, ResID) | omitted | omitted | set by the platform |
| not null | `required: true` (not for `checkbox`) | | |

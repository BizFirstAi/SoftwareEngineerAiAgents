# Atlas Forms MCP Tools — Current Reference

Verified 2026-12-21 against the code:
the backend module `Ai/Mcp/BizFirst.Ai.Mcp.Tools.AtlasForms/Tools/*.cs` and
`.../Middleware/Mcp/Authorization/McpToolAccessCatalog.cs`. If they differ from this page, the code
wins. Older design docs ([`atlas-forms-design.md`](atlas-forms-design.md),
[`forms-studio/overview.md`](forms-studio/overview.md)) describe the first 8 tools only.

## Connection

| | |
|---|---|
| Endpoint | relative `/mcp` on the platform server (the same endpoint serves App Studio, Workflow and other tools) |
| Auth outside the browser | Bearer JWT, or `X-Api-Key` header, or `X-Mcp-Agent-Id` + `X-Mcp-Agent-Secret` |
| Scopes | `mcp:atlas-forms:read` for read tools, `mcp:atlas-forms:write` for write tools (one pair per module) |
| From Chrome | Form Studio's Build using AI page has **no bridge** and still links to a placeholder agent repo. Use the `window.bizfirstAgent` bridge on **App Studio's or Workflow Studio's** Build using AI page: it calls the same `/mcp`, so the Atlas Forms tools are there too. See [`use-page-mcp-bridge.md`](../../../Procedure/General/use-page-mcp-bridge.md) |

Calling rules:
- Send **every key** in the tool's `inputSchema`. Use `null` for an optional value you do not set
  (`null` = leave unchanged / not used). Non-nullable numbers such as `page`, `pageSize` and
  `displayOrder` must be real numbers.
- A failure comes back as `{ "success": false, "errors": [{ "code", "message", "field" }] }`.
  A success is `{ "success": true, "data": ... }`. Read `errors`; do not retry with guessed values.
- The browser bridge blocks tool names that start with `delete_`, `destroy_`, `purge_` or contain
  `credential`. No Atlas Forms tool matches, so `remove_form_control` and `remove_form_from_group`
  work through the bridge.

## The 15 tools

| Tool | Scope | Parameters (exact names) |
|---|---|---|
| `find_forms` | read | `filter` object (all keys optional; `{}` lists all): `name`, `formCategoryID`, `formCode`, `searchTitle`, `formID`, `isEnabled`, `isSystem`, `page` (default 1), `pageSize` (default 20, max 100). Name wins over category, category over code, else general search |
| `get_form_schema` | read | `formId` — returns `formID`, `version`, `metadata`, `sections`, `controls`, `actions`, `lastModifiedOn` |
| `list_form_categories` | read | `page`, `pageSize` |
| `list_form_types` | read | `page`, `pageSize` |
| `list_form_groups` | read | `filter` object (`{}` lists all enabled groups): `name`, `formGroupCategoryID`, `formGroupTypeID`, `page`, `pageSize` |
| `list_form_group_memberships` | read | `formGroupID` or `formID` (send exactly one, the other `null`), `page`, `pageSize` |
| `create_form` | write | `name`, `schema` (whole FormSchema as a JSON **string**), `formCode`, `title`, `formCategoryID`, `formTypeID` |
| `add_form_control` | write | `formId`, `control` (object with `id` and `type`), `expectedLastModifiedOn`, `sectionKey` (must be an existing `sections[].id`, or `null`), `position` (0-based, `null` = append) |
| `update_form_control` | write | `formId`, `controlKey` (the control's `id`), `patch` (JSON merge-patch; a key set to `null` removes it), `expectedLastModifiedOn` |
| `remove_form_control` | write | `formId`, `controlKey`, `expectedLastModifiedOn` — also cleans rules that pointed at the control |
| `reorder_form_controls` | write | `formId`, `orderedControlKeys` (every key in scope, once each), `sectionKey`, `expectedLastModifiedOn` |
| `set_form_enabled` | write | `formId`, `enabled` |
| `create_form_group` | write | `name`, `title`, `subtitle`, `description`, `formGroupCode`, `formGroupCategoryID`, `formGroupTypeID`, `displayOrder` |
| `add_form_to_group` | write | `formGroupID`, `formID`, `associationName`, `sectionName`, `sequenceName`, `displayName`, `displayOrder` |
| `remove_form_from_group` | write | `formGroupFormID` (get it from `list_form_group_memberships`) |

Concurrency: every control edit needs `expectedLastModifiedOn` = the `lastModifiedOn` from your
latest `get_form_schema` call. If the form changed, the edit is refused and the current schema is
returned; re-read and apply your edit again.

Filter keys are shown in camelCase, as the server's JSON uses; the C# names are PascalCase
(`FormCategoryID`). Confirm with `tools/list` (or the bridge's `listTools()`) before calling.

## Limits (what the tools cannot do)

- **No submit or test tool.** No MCP tool submits form data, fills a form or runs its
  `apiActions`. Test rendering in Form Studio or in an App Studio app.
- **No delete tool** for forms or groups. Use `set_form_enabled` with `enabled: false`.
- No section tools: `add_form_control` never creates a section. To add sections, send them in
  `create_form`'s schema.
- No tool to edit form-level `metadata`, `apiActions` or `styles` after create. Plan them before
  `create_form`.
- To show a form in a website, App Studio places it with a `form` widget that references the
  form's numeric FormID (see [`widgets/form.md`](../../AppAgent/widgets/form.md)).

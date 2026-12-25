# `workflow-template-category` — Workflow Category

A grid of every agent in one `Process_ExecutionTemplateCategories` category — each rendered as its
own card with Execute/Chat Now, same as the singular `workflow-template` widget. **Modal-required.**
Source: `widget-handlers-workflow-template-category-widget\src\
WorkflowTemplateCategoryWidgetConfig.ts`.

## Config

| Field (JSON key) | Type | Required | Default | Notes |
|---|---|---|---|---|
| `executionTemplateCategoryID` | number | **Yes** | — | The one category this widget's grid is scoped to. |
| `showExecuteButton` | boolean | No | `true` | Show the run (Execute) button on every card. |
| `executeButtonLabel` | string | No | `"Execute"` | Run button text. |
| `showExecutions` | boolean | No | `true` | Show the past-runs (Executions) button and list on every card. |
| `executionsLabel` | string | No | `"Executions"` | Past-runs button and heading text. |
| `chatDisplayMode` | `"sidebar"`, `"same-window"` or `"new-window"` | No | `"sidebar"` | Where **Chat Now** opens ChatDesk: a right-hand panel on this page (default), this browser window, or a new popup window (falls back to the sidebar if the popup is blocked). Applies to every chat-type card in the grid. |
| `appearance` | `"card"`, `"inline"`, `"minimal"`, `"banner"`, `"compact"`, `"outlined"` or `"custom"` | No | `"card"` | Card layout template, applied to every card in the grid. `card` is the original framed card. An unknown or missing value falls back to `card`. Other values only change layout and use the app theme. |
| `customTemplate` | string | No | absent | Layout used only when `appearance` is `"custom"`. Placeholders: `{title}` `{description}` `{icon}` `{button}` `{executions}`. Allowed tags: `div span p strong em b i small h1`–`h6 br`, with only a `class` attribute read. Scripts, styles, frames, links, images, `style` and event handlers are dropped. Max 2000 characters, 8 levels deep, 120 nodes. |
| `customClassName` | string | No | absent | Extra class names, used only when `appearance` is `"custom"`. Each name must start with a letter or `_` and use only letters, digits, `_` and `-` (up to 64 characters); at most 12 names are kept, and anything else is dropped. |

## Example

```json
{ "executionTemplateCategoryID": 7, "showExecuteButton": true, "executeButtonLabel": "Run", "appearance": "compact", "chatDisplayMode": "sidebar" }
```

Like every widget type, it also accepts the shared `chrome` key (title, icon, header, image, footer, container); see the `chrome` note in [`workflow-template.md`](workflow-template.md). `resultDisplayMode` and `formDisplayPosition` are **not** available on this widget.

## Gotchas

- Each card in the grid behaves identically to the standalone `workflow-template` widget — see that
  doc for Execute/Chat Now/HIL/Executions-history behavior, which applies per-card here too.

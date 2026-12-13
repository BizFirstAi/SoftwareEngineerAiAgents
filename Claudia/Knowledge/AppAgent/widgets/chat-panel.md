# `chat-panel` — Chat Panel

An embedded chat window for triggering and conversing with one Process — new conversations only;
resuming a past one is read-only for now. **Modal-required** (`processID` has no sensible default —
click-to-configure, never drag-to-instant-place). Source: `widget-handlers-chat-panel-widget\src\
ChatPanelWidgetConfig.ts`.

## Config

| Field (JSON key) | Type | Required | Default | Notes |
|---|---|---|---|---|
| `processID` | number | **Yes** | — | `Process_Processes.ProcessID` — which process a new conversation triggers. |
| `executionTemplateID` | number | No | — | Threaded through to the first `triggerNewConversation` call only; the server hydrates the execution's InputData from this template. |
| `enableConversationList` | boolean | No | `true` | Chrome opt-out for the conversations icon + slide-out panel. |
| `welcomeTitle` / `welcomeSubtitle` | string | No | — | |
| `placement` | object | No | absent = inline | Display mode / placement, see below. Only non-default keys are stored. |

## Placement (`placement` object, all keys optional)

Absent or empty = today's behaviour: the chat sits inline in the page flow. Designer: widget editor, group
"Placement" (fields appear by mode) with sub-group "Advanced location".

| Key | Values / type | Default | Notes |
|---|---|---|---|
| `mode` | `inline` | `floating` | `inline` | `floating` = minimised launcher fixed at a screen corner; click expands it. |
| `inlineExpandTo` | `none` | `panel-right` | `panel-left` | `none` | Inline mode: adds an "Expand to side panel" control; the SAME chat instance moves into the docked panel and back (messages and typed draft kept). |
| `opensAs` | `popup` | `panel-right` | `panel-left` | `bottom-sheet` | `fullscreen` | `popup` | Floating: how the expanded chat looks. |
| `corner` | `bottom-right` | `bottom-left` | `top-right` | `top-left` | `bottom-right` | |
| `offsetX`, `offsetY` | px 0-400 | 20, 20 | Distance from side / edge. |
| `popupWidth`, `popupHeight`, `panelWidth` | px | 380, 560, 420 | |
| `zIndex` | number | 1000 | Layer of launcher and frame. |
| `pushContent` | boolean | false | Docked panel pushes the page (body padding) instead of overlaying it. |
| `defaultOpen` | boolean | false | Floating: start expanded. |
| `rememberState` | boolean | true | Remember open/minimised per visitor (localStorage `appstudio.placement.<appID>.<appWidgetID>`). |
| `mobileBehavior`, `mobileBreakpoint` | `fullscreen` | `same` | `hide`; px | `fullscreen`, 640 | Below the breakpoint. |
| `launcherStyle`, `launcherLabel`, `launcherColor` | `round`|`pill`; text; CSS colour or `var(--token)` | `round`, "Chat", theme primary | |

Rules: several floating launchers on a page line up SIDE BY SIDE along their corner (bottom-right grows leftwards,
bottom-left rightwards, wrapping onto a new row only when the viewport width is exceeded); only one expanded surface
per side (right / left) - opening another minimises the first, its conversation is kept. Escape closes, focus returns
to the opener, `prefers-reduced-motion` disables the animation. In the designer canvas floating mode only shows a
labelled "Preview" note (floating UI never traps the editor). The reusable code is `src/placement` (PlacementHost,
dock layout and registry), importable as `@app-studio/widget-chat-panel/placement`.

## Example

```json
{ "processID": 12, "executionTemplateID": 42, "enableConversationList": true }
```

Floating launcher opening as a right docked panel:

```json
{ "processID": 12, "placement": { "mode": "floating", "opensAs": "panel-right", "pushContent": true } }
```

## Gotchas

- Resuming a past conversation through this widget is read-only today — don't generate a flow
  expecting to continue an old conversation interactively here.

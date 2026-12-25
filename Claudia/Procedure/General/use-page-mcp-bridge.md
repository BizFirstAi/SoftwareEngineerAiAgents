# Use the page's MCP bridge (Claude in Chrome)

**Read this first when you run in a browser extension (e.g. Claude in Chrome) on a studio's
Build using AI page.** It is the way to build through MCP from the browser: no API key, no
connector, no clicking in the studio.

## What it is

While a studio's **Build using AI** page is open, the page provides `window.bizfirstAgent`. It
opens the MCP session itself using the **user's own sign-in**. You never see or handle a key or
token, and you must not ask the user for one when the bridge is available.

| Call | What it does |
|---|---|
| `window.bizfirstAgent.studio` | Which studio this is, e.g. `"App Studio"` |
| `await window.bizfirstAgent.mcp.status()` | `{ connected, toolCount, server, error? }`, read-only |
| `await window.bizfirstAgent.mcp.listTools()` | Every tool with its `inputSchema`. Call it before building; tool names and parameters come from here, not from memory |
| `await window.bizfirstAgent.mcp.call(toolName, args)` | Calls one tool and returns its `data`, or throws an Error with the server's message |

The page also shows an **Agent connection (MCP)** card with the same status for the user.

**Which pages have it (2026-12-21):** App Studio's and Workflow Studio's Build using AI pages (same shared
code, `@bizfirst/build-with-ai-core/studio`). Agent Studio and Form Studio pages have no bridge yet. For a
quick website or workflow, follow [`fast-build.md`](fast-build.md).

**Access is off by default and only a person can turn it on** (App Studio,
`app-studio-designer/src/buildWithAi/`, verified 2026-12-21). `window.bizfirstAgent` exists only
after the user selects **"Enable agent MCP access for this session"** on that card and accepts the
browser's confirmation dialog. Until then the card says **"Not enabled yet"**. Access **resets
every time the page reloads**, and the user can end it with **"Revoke access"**.

## Steps

1. On the Build using AI page, read the **Agent connection (MCP)** card.
   - **"Not enabled yet"** (or `window.bizfirstAgent` is missing while the card is on screen):
     **stop and ask the user** to select "Enable agent MCP access for this session" and confirm
     the browser prompt. **Never select that button yourself** and never try to turn access on in
     any other way; the page blocks synthetic clicks anyway. Wait until the user says it is done.
   - No such card: the user isn't on the Build using AI page. Ask them to open it (the robot button
     in the studio header), keep that tab open, and paste the page's prompt there.
2. Run `await window.bizfirstAgent.mcp.status()` in the page.
   - `connected: true`: the preflight passes. Continue with the agent's procedure.
   - `connected: false`: tell the user the error shown on the card. If it mentions access or
     sign-in, ask them to sign in to the studio again. Don't fall back to anything else.
   - If a later call fails because the bridge is gone (page reloaded), ask the user to enable
     access again. Don't try to restore it yourself.
3. Run `listTools()` once and keep the list. Use only tools that are in it.
4. Build with `call(...)`. Every property listed in a tool's `inputSchema` must be present in
   `args`; use `null` for anything you're not setting (App Studio update tools treat `null` as
   "unchanged", while `0`, `false`, `""` and `"{}"` overwrite).
5. **The bridge refuses destructive and credential tools**, even though `listTools()` lists them:
   any tool named `delete_*`, `destroy_*` or `purge_*`, and any tool whose name contains
   `credential` (`agentMcpBridge.ts`, `DEFAULT_BLOCKED_TOOL_PATTERN`). `call()` throws
   "blocked from the browser agent bridge". So through the bridge you **cannot delete** a widget,
   section, page or app. To correct or remove a section, create the replacement and hide the old
   placement with `update_widget_placement` (`styleConfiguration`
   `{"widgetContainer":{"css":"display:none"}}`, other fields `null`). Never ask the user to delete
   things in the UI for you as a workaround without saying what and why.
6. **Keep this tab on the Build using AI page.** Leaving or reloading it removes the bridge. Show
   results in a second tab (open, reload, scroll to the new part); the browser is only for showing
   results.
7. **Before reporting the build as done**, open the real **App Player** (not only the designer
   canvas) with a hard reload and confirm the styling actually rendered. The page's own prompt
   requires this.

## Rules

- Never create or change anything by clicking or typing in the studio UI. Every write is a `call`.
- Never ask the user to paste an API key or token into the chat when the bridge is available.
- Never grant yourself MCP access. Enabling it is for the person using the page only.
- If the bridge isn't available and can't be made available, stop and say so. Never build,
  publish, keep or **offer** a standalone page, theme, artifact or file instead, not even as an
  option or with the user's approval. The only options you offer are ways to restore the bridge.

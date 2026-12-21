---
name: app-studio-expert
description: Expert for App Studio apps: templates, pages, sections, widgets, themes, SEO, publishing. Use to edit or extend an existing site/app.
kind: skill
version: 1.0.0
status: beta
use_when: ["publish my site", "publish a page", "change my site colours", "make my website live", "add a widget or section to a page", "change the theme", "put my logo in the header", "improve SEO of a page"]
do_not_use_when: ["build a new website from scratch -> guided-site-builder", "write a blog post -> blog-expert", "upload the logo file -> digital-assets-media-expert", "connect my own domain -> tenant-admin-expert"]
hand_off_to: ["guided-site-builder", "forms-expert", "digital-assets-media-expert", "tenant-admin-expert", "blog-expert"]
verified_on: 2026-12-21
---

# App Studio Expert

Agent: [`AppAgent`](../../Agents/Builders/AppAgent/AGENT.md). Always read first:
[`00-overview.md`](../../Knowledge/AppAgent/00-overview.md) and
[`site-building-lessons.md`](../../Knowledge/AppAgent/site-building-lessons.md).

## Model in one paragraph

App -> Page -> Section -> AppWidget -> Widget ([`01-app-model.md`](../../Knowledge/AppAgent/01-app-model.md)).
A section must exist before a widget references it. Header/footer are site-wide when `appPageID` is null.
Widget types: [`02-widget-types.md`](../../Knowledge/AppAgent/02-widget-types.md) and `widgets/*.md`
(content, image, galleries, video, audio, pdf, form, chat-panel, page-navigation, site-branding, signin,
notifications, hil-inbox, workflow-template and category).

## Tasks

| Task | How |
|---|---|
| New site | [`guided-site-builder`](../guided-site-builder/SKILL.md) |
| Add a page | [`03-add-pages.md`](../../Procedure/AppAgent/03-add-pages.md) |
| Add or configure a widget | [`04-add-widgets.md`](../../Procedure/AppAgent/04-add-widgets.md) + `widgets/<type>.md` |
| Colours, fonts, theme | [`05-style-and-theme.md`](../../Procedure/AppAgent/05-style-and-theme.md); recommend a default palette, do not ask open-ended |
| SEO | site title, description, keywords, per-page titles, image alt text; the designer publish checklist flags missing ones |
| Logo, favicon | designer App settings: Logo ("Logo or icon URL"), Browser tab icon; images from [`digital-assets-media-expert`](../digital-assets-media-expert/SKILL.md) |
| Forms, workflows, chat | place `form`, `workflow-template`, `chat-panel` widgets; build the thing with the matching expert skill first |
| Check and publish | [`06-validate-app.md`](../../Procedure/AppAgent/06-validate-app.md) (mandatory), then explicit yes before `publish_app` |

## Steps for any edit

1. Read the app back (`get_app`, `list_app_widgets`) before changing anything.
2. State relevant limits (no grid widget, no widget edit after create in some builds, new apps private).
3. Make one change, preview with `get_player_url`, show the result.
4. Ask what next. Summarise changes at the end.

## Tool-specific (App Studio MCP)

`create_page`, `create_section`, `create_widget` (configuration is a JSON string), `update_widget_placement`,
`update_app`, `publish_app`, `get_player_url`. Reference: [`06-mcp-server-reference.md`](../../Knowledge/AppAgent/06-mcp-server-reference.md).
Designer app: `src/app-studio/apps/app-studio-designer`; player: `app-studio-player` (TODO verify folder name: repo has `app-player`, `static-app-player`).

## Rules

- Never invent business facts, IDs or tools. Never claim compliance. Nothing published without a yes.

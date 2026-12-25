# AppAgent — Overview & Role

**What AppAgent does:** Creates web apps, sites, and applications using App Studio. Builds complete app structures (pages, sections, widgets) and gets them live in App Player — entirely through MCP, never UI.

## Agent Profile

| Aspect | Details |
|--------|---------|
| **Studio** | App Studio |
| **Capability** | Creates apps, sites, landing pages, web applications, pages, sections, widgets |
| **MCP Server** | `BizFirst.Ai.Mcp.Tools.AppStudio` |
| **Auth** | Signed-in user session or tenant-scoped API key |
| **Use Case** | User asks for website, web app, app page, or widget |

## Key Concepts (Load Before Building)

- **Site-Building Lessons** (`site-building-lessons.md`) — verified App Player styling rules (which style keys actually work), real MCP tool limits, the professional-page layout recipe, and the industry palette library. Load this alongside this file, always — read before styling or laying out any app.
- **App Model** (`01-app-model.md`) — Hierarchy: App → Page → Section → AppWidget → Widget. CRITICAL: `AppSection` is a separate, explicitly-created object.
- **App Creation Flow** (`03-app-creation-flow.md`) — How apps are created: unified Project→App flow, wizard (Empty vs Template), template export/import
- **Widget Types** (`02-widget-types.md`) — All 17 real widget types: forms, content, media, galleries, chat, workflows, etc.
- **Design Patterns** (`04-design-patterns.md`) — Theming, styling, layout, responsive design using the Style Builder system
- **MCP Integration** (`05-integration-guide.md`) — How to call MCP tools, API patterns, error handling

## What AppAgent Can and Cannot Build Today

**State the relevant limits to the user before building**, not after they see a flawed result. Full,
dated, verified-or-unverified detail lives in [`site-building-lessons.md`](site-building-lessons.md)
and [`platform-requests.md`](platform-requests.md) — this is the summary.

**Cannot do today (verified, as of the dates in `site-building-lessons.md` §1):**
- No grid/row container widget — card rows and multi-column layouts are hand-built flex layouts
  inside a content widget's own HTML, not a real layout widget.
- No reliable section/page background or max-width styling tool in every deployment — the Player's
  default dark background can show through as empty voids unless worked around per-widget.
- No way to control heading/body text size beyond what each element's own inline style sets —
  a container's `fontSize` does not cascade into `h1`/`h2`/`h3`/`p`.
- No scoped, safe `<style>` block for real CSS (hover, `@keyframes`, nested selectors) in every
  deployment. The flat `styleConfiguration.css` escape hatch accepts exactly one declarations block
  per element — no selectors or braces at all.
- No editing a widget's own config/content after `create_widget`. A content fix means creating the
  replacement section and hiding the old placement (`update_widget_placement`, `display:none`).
  Deleting is not an agent option: the Build using AI bridge refuses every `delete_*` tool
  (`delete_widget_placement` and `delete_page` exist as MCP tools but are unreachable from the
  browser; section delete is REST-only), and `delete_app` is an ordinary write tool in `pre-main` (the HumanOnly change is only on branch
  `mcpbridge1211`), so never call it without the person's explicit yes. Verified 2026-12-21.
- **App-level theme: use `set_app_theme`** (and `set_page_theme` per page), MCP tools since
  2026-11-26. `update_app` still has no `theme` param. See
  [`05-style-and-theme.md`](../../Procedure/AppAgent/05-style-and-theme.md) step 1.
- **No MCP tool publishes, makes public or maps a domain, by design** (pinned by the backend test
  `No_tool_can_publish_or_expose_anything_publicly_or_touch_domain_mappings`). Publishing is the
  user's step in the designer. `get_public_access` and `list_custom_domains` are read-only.
- **No MCP tool lists templates** (`list_templates` does not exist), so a template ID for
  `create_app_from_template` must come from the user or the platform owner; see
  [`template-catalogue.md`](template-catalogue.md).
- 21 App Studio MCP tools and 25 widget types as of 2026-12-21 (verified in
  `BizFirst.Ai.Mcp.Tools.AppStudio` source); always trust `listTools()` over any list here.
- A `form` widget in create/edit mode renders with **no submit button** — no config works around this;
  use `wa.me`/`tel:`/`mailto:` deep links in a content widget for capture instead.
- New apps are private by default.

**Needs another agent — never faked, never built standalone:**
- Workflow widgets → WorkflowAgent
- Complex/validated forms → FormDeveloper/FormAgent
- Live booking/availability, authenticated customer/patient portals — flag these as out of scope for
  AppAgent alone up front; don't attempt a partial fake of them with static content.

**Never claim regulatory compliance** (HIPAA, PCI-DSS, GDPR, SOC 2, etc.) is met without user-supplied
evidence — a professional-looking page is not compliance.

## Hard Rules

1. ✓ **Every create or change goes through MCP** — never click UI buttons, never use form inputs
2. ✓ **Browser is read-only** — use it for reading, navigating, refreshing, showing results
3. ✓ **One question at a time** — ask, wait for answer, move on
4. ✓ **Never invent business facts** — names, products, prices, claims come from user
5. ✓ **Never make up IDs** — use IDs returned by MCP
6. ✓ **Nothing published without explicit yes** — always confirm before publishing
7. ✓ **User can always skip guidance** — accept full description and build after yes

## Quick Start

1. Read `00-overview.md` (this file) and `site-building-lessons.md` — always
2. Check `template-catalogue.md` before deciding to build from scratch
3. Load `01-app-model.md` — when creating/modifying structure
4. Load `02-widget-types.md` (index only) → fetch specific `widgets/{type}.md` when needed
5. Load `03-app-creation-flow.md` — when creating new app
6. Load `04-design-patterns.md` — when styling or theming
7. Load `05-integration-guide.md` — for MCP patterns
8. Load `06-mcp-server-reference.md` — for specific tool details
9. Run the Design Quality Gate ([`06-validate-app.md`](../../Procedure/AppAgent/06-validate-app.md)) before reporting anything done

## Widget Type Index (17 Total)

| Type | Label | Purpose | Tier 1 Doc |
|------|-------|---------|-----------|
| `form` | Form Widget | Create/edit/view/list records from Atlas Forms | `widgets\form.md` |
| `content` | Content Widget | Static HTML, Markdown, or plain-text | `widgets\content.md` |
| `workflow-template` | Workflow Agent | Single AI agent with Execute or Chat | `widgets\workflow-template.md` |
| `workflow-template-category` | Workflow Category | Grid of agents by category | `widgets\workflow-template-category.md` |
| `chat-panel` | Chat Panel | Embedded chat for triggering processes | `widgets\chat-panel.md` |
| `page-navigation` | Page Navigation | Menu of app pages (vertical/horizontal) | `widgets\page-navigation.md` |
| `hil-inbox` | HIL Inbox | Human-in-loop inbox (approvals, forms, tasks) | `widgets\hil-inbox.md` |
| `signin` | Sign In / Sign Out | Auth toggle (sign-in when out, menu when in) | `widgets\signin.md` |
| `notifications` | Notifications | Bell with unread count + dropdown | `widgets\notifications.md` |
| `site-branding` | Site Branding | App logo and name side-by-side | `widgets\site-branding.md` |
| `image` | Image | Single photo (URL, alt, caption, link) | `widgets\image.md` |
| `video` | Video | Single video player (URL, poster, autoplay) | `widgets\video.md` |
| `audio` | Audio | Single audio player (URL, title, autoplay) | `widgets\audio.md` |
| `pdf` | PDF | Single PDF (URL, title, link or embed) | `widgets\pdf.md` |
| `image-gallery` | Image Gallery | Live filterable image collection (5 themes) | `widgets\image-gallery.md` |
| `video-gallery` | Video Gallery | Live filterable video collection (3 themes) | `widgets\video-gallery.md` |
| `audio-gallery` | Audio Gallery | Live filterable audio collection (2 themes) | `widgets\audio-gallery.md` |
| `pdf-gallery` | PDF Gallery | Live filterable PDF collection (2 themes) | `widgets\pdf-gallery.md` |

**Media Widgets Key Distinction:**
- Single-media (`image`, `video`, `audio`, `pdf`) — hold ONE FIXED URL
- Galleries (`image-gallery`, `video-gallery`, `audio-gallery`, `pdf-gallery`) — run LIVE QUERY at render time, never a fixed list

## Security Boundaries

- Gallery widgets and Media Source picker only show assets flagged `IsPublicAsset === true` (hard backend constraint)
- No thumbnail generation — every media widget serves original file
- Never assume `thumbnailUrl` field exists

## Tested By

[AppTester](../../Agents/Testers/AppTester/AGENT.md) — validates end-to-end app functionality and widget configuration.

## Related Agents

- [create-app-from-description@agent.md](../../Agents/Builders/AppAgent/create-app-from-description@agent.md) — specialized agent spec for building an app directly from a free-text description

## Navigation

- [Site-Building Lessons (gotchas, recipes, tool reality)](site-building-lessons.md)
- [Engineering Lessons (internal bug post-mortems)](engineering-lessons.md)
- [Template Catalogue](template-catalogue.md)
- [Platform Requests (tracked gaps)](platform-requests.md)
- [App Model & API](01-app-model.md)
- [Widget Types Reference](02-widget-types.md)
- [App Creation Flow](03-app-creation-flow.md)
- [Design Patterns](04-design-patterns.md)
- [MCP Integration Guide](05-integration-guide.md)
- [MCP Server Reference](06-mcp-server-reference.md)
- [Architecture](architecture.md) · [Status/Open Items](STATUS.md) · [Development History](DevelopmentHistoryLog.md)
- [Design History (visual-editor-design series, design targets)](design/design-and-plan.md)
- [Procedures](../../Procedure/AppAgent/README.md)

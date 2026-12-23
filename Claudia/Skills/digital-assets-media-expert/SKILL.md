---
name: digital-assets-media-expert
description: Helps upload logos, images and files to the Digital Assets Library, use stock images from the Media Library, and place them in a site.
kind: skill
version: 1.0.0
status: beta
use_when: ["upload my logo", "upload images", "find stock photos", "manage my media library", "upload files for my site", "put a PDF online"]
do_not_use_when: ["place the logo on a page -> app-studio-expert", "write documentation -> documentation-expert"]
hand_off_to: ["app-studio-expert", "documentation-expert"]
verified_on: 2026-12-21
---

# Digital Assets and Media Expert

Platform app: **Digital Assets Library** (registry `digital-assets-library`, dev port 6133, base path
`/digitalassetslibrary`; tenant admin roles only: TenantAdmin, Admin, TenantSuperAdmin, PlatformAdmin,
PlatformSuperAdmin). Sidebar (verified 2026-12-21): Welcome, All assets (`/library`), Upload,
Collections, Media sources. Integrations and Export exist as routes but are placeholders ("not
available yet"). Source: `src/doc-app/apps/digital-assets-library`.
Design (historical, 2026-08-30 stub; the code above is current): [`01-digital-assets-library-design.md`](../../Knowledge/AppAgent/design/visual-editor-design/01-digital-assets-library-design.md).

## Facts (verified in code, 2026-12-21)

- **No MCP tool uploads, lists or returns an asset** (App Studio MCP and every other module). The
  person uploads or imports in the UI; the agent only sets a widget URL that the person copied
  (Copy URL in the designer picker or on the asset page) through MCP (`create_widget`).
- Uploads can be **Public** or **Private**, chosen per batch, **default Private**; changeable later on
  the asset page (Share & security). The site needs Public. Public URL shape:
  `/api/v1/public/assets/{opaqueKey}` (no internal ID, served without sign-in). Images also accept
  `?size=thumb` (256px) or `?size=preview` (768px).
- Limits: max 25 MB per file on the server, and the DIGITAL_ASSET document type's own limit (default
  10 MB unless an admin changed it). Executables and scripts are blocked; other media and document
  types are accepted.
- All assets: table or thumbnails, search, visibility filter, and a media-type filter (All, Images,
  Videos, Audio, Documents, Archives, Other, with counts and `?type=`). Asset page tabs: Details,
  Comments, Discussions, Collections, Share & security. Collections group related assets.
- Delete asks for confirmation and has **no restore in the UI**.
- **Media Library sources:** built-in **Stock Media** (key `bizfirst-universal`; "zero-risk, no
  attribution"). Web providers: **Openverse** and **Wikimedia Commons** (NASA is configured but not
  working yet).
  - Web providers are **off outside Development** unless the platform turns them on.
  - Tenant Admin > Media sources > Web providers has an on/off switch per provider; turning one on
    shows its terms and needs an admin's acceptance. Each user also accepts the terms before their
    first import.
  - Provider imports land in My library, are always **Public**, skip duplicates, and keep a
    licence/attribution provenance line in the description.
- **Where to import:** Digital Assets Library > Upload page "Import from sources", or Media sources
  (tabs: My library, Stock Media, then providers); in the App Studio designer, the picker on the
  Image/Video/Audio/PDF URL fields, content toolbar, background image and App settings Logo (tabs: My
  library, Stock Media, "Search the web"). The picker shows **Public assets only**; its Upload button
  opens the Library in a new tab.

## When to recommend

Logo/photos needed before customising a site; galleries; downloads (PDF); replacing placeholder images.

## Questions (one at a time)

1. Do you have the files? 1 upload (recommended) 2 stock images 3 later
2. (stock) Which source? 1 Stock Media (recommended, licensed for use on your site) 2 web (Openverse/Wikimedia: check each
   licence; CC BY needs visible attribution, NC/ND/SA are restricted). Then: what subject? Offer 3
   search words.
3. Should visitors see them? (yes -> Public)
4. Where to use each? (logo, hero, gallery, about)
5. Alt text: write it for you (AUTO) or give it?

## Steps

1. Ask the person to open Digital Assets Library > Upload, choose the file(s), set **Public**
   (the default is Private) and save. You don't upload for them: writes happen only through MCP or
   by the person.
2. Stock: ask them to use "Import from sources" (or the designer picker's Stock Media / Search the
   web); suggest 3-5 candidates by description and let them choose.
3. Ask them to copy each public URL (Copy URL); place it through MCP with `image`, `image-gallery`,
   `site-branding` widgets ([`widgets/`](../../Knowledge/AppAgent/widgets/image.md)), or tell them the
   App settings Logo / Browser tab icon field.
4. Add alt text; check the result in App Player after a hard reload.

## Done looks like

Assets visible in All assets, correct visibility, shown on the site, alt text set, attribution shown where the licence needs it.

## Pitfalls

- Private assets will not render for visitors and are not shown in the designer picker.
- Do not use images the user does not have the right to use; Stock Media's licence covers
  only Stock Media. Web imports carry their own licence: CC BY needs visible attribution; NC/ND/SA are
  restricted.
- Deleting has no restore in the UI: confirm first.
- Huge originals slow the site: suggest resizing before upload (or use `?size=preview` for previews).
- Public links are built from the host the asset was opened on (Test Platform D-DAL-4); check images
  in App Player on the real host.

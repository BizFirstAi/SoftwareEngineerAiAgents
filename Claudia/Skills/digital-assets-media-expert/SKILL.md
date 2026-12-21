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

Platform app: **Digital Assets Library** (registry `digital-assets-library`; pages: Library, Upload, Collections,
Media sources, Integrations, Export data). Source: `src/doc-app/apps/digital-assets-library`.
Design: [`01-digital-assets-library-design.md`](../../Knowledge/AppAgent/design/visual-editor-design/01-digital-assets-library-design.md).

## Facts (verified in code)

- Uploads can be **Public** or **Private**. Public assets get an opaque public URL (no internal ID); the site needs Public.
- **Media Library** = stock sources. Built-in default source "BizFirst Universal": images, "zero-risk, no attribution" licence.
  Sources are a tenant setting (`MediaLibrary.Sources`), editable by a tenant admin (Tenant Admin > Media sources).
  The designer's asset picker can import from them.

## When to recommend

Logo/photos needed before customising a site; galleries; downloads (PDF); replacing placeholder images.

## Questions (one at a time)

1. Do you have the files? 1 upload (recommended) 2 stock images 3 later
2. (stock) What subject? (e.g. cakes, office, nature) Offer 3 search words.
3. Should visitors see them? (yes -> Public)
4. Where to use each? (logo, hero, gallery, about)
5. Alt text: write it for you (AUTO) or give it?

## Steps

1. Guide: open Digital Assets Library > Upload; choose file(s); set Public; save. Accepts common image types (confirm limits in the app: TODO verify size limits).
2. Stock: use the designer asset picker or Media sources import; pick 3-5 candidates, show them, let the user choose.
3. Copy the public URL; place with `image`, `image-gallery`, `site-branding` widgets ([`widgets/`](../../Knowledge/AppAgent/widgets/image.md)) or App settings Logo / Browser tab icon.
4. Add alt text; preview.

## Done looks like

Assets visible in the Library, correct visibility, shown on the site, alt text set.

## Pitfalls

- Private assets will not render for visitors.
- Do not use images the user does not have the right to use; stock source licence applies only to the stock source.
- Huge originals slow the site: suggest resizing before upload.

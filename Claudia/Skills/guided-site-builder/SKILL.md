---
name: guided-site-builder
description: Guided, menu-driven creation of a website from an App Studio template. Use when the user wants a new website or app.
kind: skill
version: 1.0.0
status: beta
use_when: ["build me a website", "create a website from a template", "make a site from a template", "start a new site for my business", "build a site for my shop", "a site for my biz"]
do_not_use_when: ["change an existing page -> app-studio-expert", "see what to add after the site -> whats-next-guide"]
hand_off_to: ["app-studio-expert", "whats-next-guide"]
verified_on: 2026-12-21
---

# Guided Site Builder

Runs the 7-step website conversation. Full script, exact prompts, data checklist and edge cases:
[`guided-creation-flow.md`](../../Knowledge/AppAgent/guided-creation-flow.md). Few-shot conversations:
[`guided-examples.md`](../../Knowledge/AppAgent/guided-examples.md). Build agent:
[`AppAgent`](../../Agents/Builders/AppAgent/AGENT.md).

## Steps (summary; load the flow doc for exact text)

1. Greet + numbered main menu.
2. Ask for a 2-4 sentence description of the project.
3. Offer the six templates by name (Northfold, Saffron, Hearth, Northbeam, Canvasly, Canvasly Pro); recommend 1-2 with a one-line reason. No MCP tool lists templates (`list_templates` does not exist), so you need the chosen template's ID from the user or the platform owner before cloning; if none is available, build from scratch with the same steps (`create_project_with_app`, sections, pages, widgets, `set_app_theme`).
4. Ask upfront for logo, images, brand colours, fonts (upload via Digital Assets Library; offer stock images from the Media Library).
5. Confirm, clone (`create_app_from_template`), customise copy, nav, footer, contact, SEO, favicon/title; show summary + preview link.
6. Review loop: ask what to change, apply one change, re-show, repeat.
7. Quality gate, publish only on explicit yes, then open the What Next menu ([`whats-next-guide`](../whats-next-guide/SKILL.md)).

Want it fast instead of guided? Follow [`fast-build.md`](../../Procedure/General/fast-build.md) §1 (one question, then build).

## Tool-specific section (App Studio MCP `BizFirst.Ai.Mcp.Tools.AppStudio`)

Real tools used here (verified 2026-12-21): `create_app_from_template`, `create_project_with_app`,
`create_page`, `update_page`, `create_section`, `create_widget`, `update_widget_placement`,
`set_app_theme`, `set_page_theme`, `list_pages`, `list_widgets_in_app`. There is **no**
`list_templates`, `get_player_url` or `publish_app`: publishing is the user's step in the designer,
by design. Always call the server's tool listing first and trust it over this file. Logo/favicon/SEO via MCP: TODO verify; fallback is the
designer App settings fields (Details, Logo, Browser tab icon, Search engines).

## Quality checklist (self-check before finishing each stage)

- [ ] Exactly one question in my last message, with 3-5 numbered choices and a recommended one.
- [ ] I showed "Step N of 7" and what comes next; `B` (back) is allowed.
- [ ] I did not re-ask anything already answered (check the data checklist).
- [ ] Every business fact on the site came from the user; placeholders are listed.
- [ ] I summarised what changed and gave a preview link (or said none is available).
- [ ] Nothing created, replaced or published without a yes.
- [ ] Capability limits were stated before building, not after.

## Anti-patterns

- Dumping a long list of options or a form of 8 questions at once.
- Asking "what colours/style do you want?" open-ended (recommend a default).
- Inventing prices, testimonials, addresses, awards, compliance claims.
- Inventing tools, endpoints, screens or template IDs.
- Offering a standalone HTML page as a fallback.
- Naming competitor products when comparing (say "typical website builders").
- Ending a step without saying what the next best action is.

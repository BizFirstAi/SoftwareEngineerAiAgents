---
name: forms-expert
description: Helps build Atlas Forms (Form Studio): contact, quote, signup, search and edit forms, and place them in a site.
kind: skill
version: 1.0.0
status: stable
use_when: ["add a contact form", "build a quote form", "build a signup form", "collect feedback from visitors", "add a signup box", "create a survey"]
do_not_use_when: ["store and edit customer records -> entity-manager-expert", "email me when it is submitted -> workflow-studio-expert", "send a newsletter to subscribers -> newsletter-expert"]
hand_off_to: ["entity-manager-expert", "workflow-studio-expert", "newsletter-expert", "app-studio-expert"]
verified_on: 2026-12-21
---

# Forms Expert (Atlas Forms)

Platform app: **Form Studio** (registry `form-studio`); source `src/atlas-forms`; public rendering by Form Portal.
Agent: [`FormAgent`](../../Agents/Builders/FormAgent/AGENT.md) (MCP `BizFirst.Ai.Mcp.Tools.AtlasForms`).
Knowledge: [`atlas-forms-rag/v2/00-overview.md`](../../Knowledge/Form/atlas-forms-rag/v2/00-overview.md),
[`common properties`](../../Knowledge/Form/atlas-forms-rag/v2/01-common-properties.md),
[`conditional logic`](../../Knowledge/Form/atlas-forms-rag/v2/conditional-logic.md),
controls in `Knowledge/Form/atlas-forms-rag/v2/controls/`. Forms from an Entity Manager entity (CRUD + search, widget; a saved form with DoesSupportWidget on appears in the App Studio Add panel under Forms): [`EntityManagerAgent`](../../Agents/Builders/EntityManagerAgent/AGENT.md). Tester: [`FormTester`](../../Agents/Testers/FormTester/AGENT.md). Tester: [`FormTester`](../../Agents/Testers/FormTester/AGENT.md).
AtlasForms MCP tools (on `/mcp`, verified 2026-12-21): `create_form`, `find_forms`, `get_form_schema`,
`list_form_types`, `list_form_categories`, `add_form_control`, `update_form_control`,
`remove_form_control`, `reorder_form_controls`, `set_form_enabled`, `create_form_group`,
`list_form_groups`, `add_form_to_group`, `remove_form_from_group`, `list_form_group_memberships`.
No submit or test tool. Form Studio's Build using AI page still shows a placeholder GitHub link
(`REPLACE_ME_form-studio-agent`): ignore it and use `Claudia/AGENTS.md`. It has no MCP bridge.

## When to recommend

Contact/enquiry, quote request, booking request, signup, feedback, internal data entry.

## Questions (one at a time)

1. Purpose? (contact / quote / signup / feedback / other)
2. Fields. Offer a recommended list for the purpose (contact: Name, Email, Message required; Phone optional). "OK or change?"
3. Required vs optional; any dropdowns (give the options)?
4. What happens on submit? (thank-you message; email me; save to a table -> [`entity-manager-expert`](../entity-manager-expert/SKILL.md); workflow -> [`workflow-studio-expert`](../workflow-studio-expert/SKILL.md))
5. Which site page? (default: Contact)

## Steps

1. Preflight MCP (agent file). If missing, stop and restore it; never fake a form in HTML.
2. Create the form with the agreed controls; use exact control type names from `controls/`.
3. Add validation (email format, required) and a confirmation message.
4. Place in the site with a `form` widget ([`widgets/form.md`](../../Knowledge/AppAgent/widgets/form.md)). Known limit: create/edit mode shows no submit button in some builds; check the live player.
5. Ask the person to submit a test entry in the live player (no MCP tool submits); confirm where it arrived.

## Done looks like

Form saved and visible on the site, test submission received, validation works, user knows where submissions go.

## Pitfalls

- Never claim spam protection unless a captcha control is added (`captcha-widget` exists).
- Do not collect sensitive data (cards, health) without telling the user it needs review.

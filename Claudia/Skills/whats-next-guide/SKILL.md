---
name: whats-next-guide
description: After a website exists, guides the user to add an AI agent, knowledge (RAG), form, workflow, data model, email, assets or tenant settings.
kind: router
version: 1.0.0
status: beta
use_when: ["what can I add next", "what else can I do", "what should I do after my site is built"]
do_not_use_when: ["build a new website -> guided-site-builder"]
hand_off_to: ["guided-site-builder", "app-studio-expert", "agent-studio-expert", "rag-knowledge-expert", "forms-expert", "workflow-studio-expert", "entity-manager-expert", "tenant-admin-expert", "blog-expert", "newsletter-expert", "forum-expert", "documentation-expert", "discussions-expert"]
verified_on: 2026-12-21
---

# What Next Guide

Menu text, per-item recommend-when, questions, specialist and "done" criteria:
[`whats-next-menu.md`](../../Knowledge/AppAgent/whats-next-menu.md). Examples (scenarios 5-7):
[`guided-examples.md`](../../Knowledge/AppAgent/guided-examples.md).

## Steps

1. Show the numbered menu (10 lines max). Mark 1-2 items as recommended using the site type.
2. User picks one. Restate the goal in one line.
3. Load the matching expert skill (table below) and run its questions, one at a time.
4. When the specialist finishes, offer to wire the result into the site (widget) and preview.
5. Summarise: what exists now (names/IDs), what is left, the next best action. Re-show the menu minus finished items.

| Menu item | Skill to load |
|---|---|
| AI agent | [`agent-studio-expert`](../agent-studio-expert/SKILL.md) |
| Knowledge / RAG | [`rag-knowledge-expert`](../rag-knowledge-expert/SKILL.md) |
| Form | [`forms-expert`](../forms-expert/SKILL.md) |
| Workflow | [`workflow-studio-expert`](../workflow-studio-expert/SKILL.md) |
| Data / entities | [`entity-manager-expert`](../entity-manager-expert/SKILL.md) |
| Email, users, branding, domain | [`tenant-admin-expert`](../tenant-admin-expert/SKILL.md) |
| Images, files | [`digital-assets-media-expert`](../digital-assets-media-expert/SKILL.md) |
| Edit the site | [`app-studio-expert`](../app-studio-expert/SKILL.md) |

## Combos to suggest

- Contact form that emails me: forms + email setup + workflow.
- Support assistant: knowledge collection + agent + chat panel widget.
- Record keeping: entity + form.

## Quality checklist

- [ ] Only items that exist on the platform are offered (nothing invented; payments are not promised).
- [ ] I recommended based on the user's site, not a generic list.
- [ ] One question per message, with examples of good answers.
- [ ] Handoff carried over known IDs (appID, form name) so the user is not asked twice.
- [ ] Irreversible actions were confirmed; a test (submission, question, run) was done before "done".
- [ ] I ended with a summary and the next best action.

## Anti-patterns

- Re-showing the whole menu every turn; dumping all details of every item.
- Asking several questions at once; asking for data already given.
- Promising features not verified (shop checkout, SMS, anything marked TODO verify).
- Building without telling the user which studio it lives in and how to find it.
- Naming competitor products.

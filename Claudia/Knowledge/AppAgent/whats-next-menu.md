# "What Next" Menu (after the website exists)

Shown after publish (or on request: "what else can I do?"). Skill wrapper:
[`Skills/whats-next-guide`](../../Skills/whats-next-guide/SKILL.md). Same turn rules as
[`guided-creation-flow.md`](guided-creation-flow.md): one question at a time, numbered choices,
recommended default, `B` back, summary + next action after each step.

## Menu text

```
Your site is live at <link>. What would you like to add next?
1. AI assistant for your visitors (Agent Studio)
2. Knowledge for the assistant: your documents and FAQs (RAG)
3. Contact / enquiry form (Atlas Forms)
4. Automation, e.g. email me on every submission (Workflow Studio)
5. Data tables: customers, products, bookings (Entity Manager)
6. Email sending setup (Email Server)
7. Photos and files (Digital Assets Library)
8. Users, branding, public access (Tenant Admin)
9. Something else / show all skills
0. I am done for now
```

Recommend by site type: service/lead-gen -> 3 then 4; shop -> 5 then 3; content/consultant -> 1+2; any -> 6 before 4 if email is wanted.

## Items

Verified platform apps (names from the app registry in BizFirstAiStudio): Agent Studio, Workflow Studio, Form Studio, Entity Manager, Knowledge App, Digital Assets Library, Email Server, SaaS Tenant Administration, Passport (login, users). Specialist column: "agent" = a Claudia agent that exists; "skill" = guidance file only (no dedicated agent yet, work via the studio or its MCP if connected: TODO verify MCP coverage).

| # | Item | Recommend when | Questions to ask (one at a time) | Takes over | Done looks like |
|---|---|---|---|---|---|
| 1 | AI agent (Agent Studio: "AI agents", "MCP servers", "AI functions") | visitors ask repeated questions; support/FAQ/sales | What should it help with? Tone? Which knowledge should it use (item 2)? Which tools (if any)? Where should it appear (site chat panel)? | skill [`agent-studio-expert`](../../Skills/agent-studio-expert/SKILL.md) | agent exists, answers 3 test questions correctly, optionally placed in site via `chat-panel` widget ([`widgets/chat-panel.md`](widgets/chat-panel.md)) |
| 2 | RAG / knowledge (Knowledge App "Collections") | the agent must answer from user documents | Which documents (PDF, docs, URLs)? One collection or several? Public or private? | skill [`rag-knowledge-expert`](../../Skills/rag-knowledge-expert/SKILL.md) | collection with documents indexed; test question returns an answer citing them |
| 3 | Form (Atlas Forms) | contact, quote, booking-request, signup | What fields? Required ones? Where shown? Where do submissions go? | agent [`FormAgent`](../../Agents/Builders/FormAgent/AGENT.md) / skill [`forms-expert`](../../Skills/forms-expert/SKILL.md) | form saved, placed in site with `form` widget ([`widgets/form.md`](widgets/form.md)), test submission works |
| 4 | Workflow (Workflow Studio) | something should happen automatically (email, notify, approval) | What triggers it? What should happen? Who is notified? What if it fails? | agent [`WorkflowAgent`](../../Agents/Builders/WorkflowAgent/AGENT.md) / skill [`workflow-studio-expert`](../../Skills/workflow-studio-expert/SKILL.md) | workflow saved, test run succeeded, trigger wired |
| 5 | Entity / data model (Entity Manager "Entities") | store customers, products, orders, bookings | What things do you track? Fields each? Relations? | skill [`entity-manager-expert`](../../Skills/entity-manager-expert/SKILL.md) | entity defined with fields; one sample record saved |
| 6 | Email / SMTP (Email Server app; roles TenantAdmin/Admin) | any email notification or form reply | Own domain or shared sender? Sender address? | skill [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md) (email section) + credentials via [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md) | test email delivered. TODO verify exact setup screens |
| 7 | Media / assets | more or better images, downloads | Upload or stock? Public or private? | skill [`digital-assets-media-expert`](../../Skills/digital-assets-media-expert/SKILL.md) | assets in library, used on a page |
| 8 | Tenant admin (SaaS Tenant Administration: Edit tenant details, Tenant appearance, App Studio theme, Media sources, Public access, Custom web domains; Users & roles, API keys, Audit log open Passport admin) | brand consistency, team members, custom domain | Who needs access? Which role? Own domain? | skill [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md) | users invited / branding saved / domain set |
| 9 | Members login / authentication | members-only pages | Who may sign in? | `signin` widget ([`widgets/signin.md`](widgets/signin.md)) + Passport | sign-in works for a test user |
| 10 | Payments | user wants to sell | The Tenant Admin "Billing" page is behind a feature flag (platform billing, not shop checkout). Shop checkout: TODO verify; do not promise | none | say what exists; log the request in [`platform-requests.md`](platform-requests.md) |

## Handoff protocol

1. Confirm the choice and restate the goal in one line.
2. Save the IDs already known (appID, page names) in the conversation recap; pass them to the specialist.
3. Specialist builds; when done it returns the new ID (formID, workflowID, agentID, entity name).
4. Offer to wire it into the site (widget), re-run a quick preview check, then re-show the menu minus finished items.

## Cross-links worth suggesting

- Form + Email + Workflow: "contact form that emails me" (items 3, 6, 4).
- Agent + Knowledge + chat widget: "support assistant" (items 1, 2, site chat panel).
- Entity + Form: "collect records" (items 5, 3).

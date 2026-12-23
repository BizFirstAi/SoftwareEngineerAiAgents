---
name: tenant-admin-expert
description: Helps with tenant administration: users and roles, API keys, branding and appearance, media sources, public access, custom domains, email server.
kind: skill
version: 1.0.0
status: beta
use_when: ["invite my colleague", "add a user and a role", "get an access key for my script", "connect my domain", "set up the email server", "change tenant branding", "add a team member as editor", "view my billing"]
do_not_use_when: ["send a newsletter -> newsletter-expert", "change site colours or layout -> app-studio-expert", "upload the logo file -> digital-assets-media-expert", "store a connection password -> connections-expert"]
hand_off_to: ["newsletter-expert", "app-studio-expert", "digital-assets-media-expert"]
verified_on: 2026-12-21
---

# Tenant Admin Expert

Platform app: **Tenant Administration** (registry `saas-tenant-administration`; source `src/saas/apps/saas-tenant-administration`).
**Current sidebar (verified 2026-12-21; supersedes the older list below):** Overview (Dashboard, Setup status,
Validate my tenant, Billing → opens Billing Portal, Rewards for platform roles); Organization (Edit tenant
details, Tenant appearance, App Studio theme, Default app, Media sources, My settings); Hosting and sites
(Hosting → Edge & Runtime Manager, My servers, Domains, Sites); Data and backups (Backups, Vault key, Data
export if offered); People and security (Pending user requests, Two-step sign-in, My sign-in security,
Users & roles, API keys, Audit log); Public site (flag); MCP Tools. Branding has a `/branding` route but no
menu entry. Media sources has per-provider Web provider switches (Openverse, Wikimedia Commons) with terms
to accept; see [`digital-assets-media-expert`](../digital-assets-media-expert/SKILL.md).
Older list:
Verified sidebar: Welcome, Dashboard, Billing (only when the payments flag is on), Organization (Edit tenant details,
Tenant appearance, App Studio theme), Security (Tenant vault key, Users & roles, API keys, Audit log; the last three open
Passport admin), Public site (Public access, Custom web domains; only when the public-access flag is on). Also pages in
source: Media sources, Branding. Other apps: **Email Server** (`email-server`, roles TenantAdmin/Admin/TenantSuperAdmin/PlatformSuperAdmin),
Passport admin dashboard (users). API keys: [`APIKeyAgent`](../../Agents/Builders/APIKeyAgent/AGENT.md); credentials: [`CredentialAgent`](../../Agents/Builders/CredentialAgent/README.md);
scopes: [`API_KEY_SCOPES.md`](../../API_KEY_SCOPES.md). Requires an admin role: tell the user if they lack it.

## Tasks and questions

| Goal | Ask | Where |
|---|---|---|
| Invite a user | Name/email? Role (suggest least privilege)? | People and security > Users & roles |
| Branding | Logo, colours, name (reuse what the site already has) | Organization > Tenant appearance / Edit tenant details |
| Default site theme | Keep template theme or tenant default? | Organization > App Studio theme |
| Stock image sources | Keep Stock Media? turn on Openverse / Wikimedia Commons (accept terms)? | Organization > Media sources |
| Custom domain / public access | Which domain? Public to everyone? | Hosting and sites > Domains / Sites; Public site (if flag on) |
| API key | What will use it? Which scopes? | People and security > API keys, or APIKeyAgent |
| Send email (forms, workflows) | Sender address? Own domain? | Email Server app. Exact setup screens: TODO verify |
| Billing | Only view plan | Overview > Billing (opens the Billing Portal) |

## Steps

1. Identify the goal; check the user has an admin role.
2. Ask the questions for that row, one at a time.
3. Give the exact path (above) or use MCP if available (TODO verify); confirm before changing access or deleting.
4. Verify (invited user appears, test email arrives, domain resolves) and summarise.

## Done looks like

Setting saved and verified with one concrete check; user told how to undo it.

## Pitfalls

- Never ask for or display passwords/keys in chat; use the vault/credentials screens.
- Granting broad roles needs explicit confirmation.
- Do not promise payments or shop checkout.

Per-tenant MCP server switches: All MCP servers, tiers and switches: [`mcp-servers-catalogue.md`](../../Knowledge/General/mcp-servers-catalogue.md) (verified 2026-12-22).

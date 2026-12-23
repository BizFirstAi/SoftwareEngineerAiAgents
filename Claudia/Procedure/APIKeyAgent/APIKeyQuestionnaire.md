# API Key Questionnaire

> **Correction 2026-12-21 (checked against the code).** Where the screen is: Tenant Administration > People and security > API keys.
> It opens the Passport admin dashboard, **Access > API keys** (path `/passportadmindashboard/api-keys` on the tenant host). Button **+ Generate API Key**;
> fields Name (required), Scopes (tick boxes), Expires On (optional). The key is shown once. All API key actions need a TenantAdmin (or Admin) sign-in.
> - Send a key **only** in the `X-Api-Key` header. Any example here that sends it as `Authorization: Bearer` is wrong.
> - Keys are 32 random bytes in Base64; only a hash is stored; the list shows an 8-character hex prefix. There is no `sk_dev_` / `sk_prod_` format and no environment inside a key. Example values here are placeholders.
> - Real scopes are listed in [`API_KEY_SCOPES.md`](../../API_KEY_SCOPES.md) (for example `mcp:servers:read`), not `read` / `write` / `admin` / `execute:workflows`.
> - Real REST base: `api/v1/iam/api-keys` (`POST list`, `generate`, `revoke`, `rotate`, `validate`, `GET scopes`, ...). Paths such as `/api/apikeys` or `/api/v1/auth/validate` do not exist.
>   `rotate` does not return the new key, so to replace a key: generate a new one, then revoke the old one.
> - The agent never creates, types, reads back, shows, stores or puts in a URL a key value. The person does every key step on the screen.
> - MCP auth (API key, JWT, agent ID + secret), human-only tools and the per-tenant switch: [`MCP_SERVER_CONFIG.md`](../../MCP_SERVER_CONFIG.md).

Interactive questionnaire for creating API keys. Guides users through configuration.

## Phase 1: Purpose & Environment

**Question 1: Why do you need an API key?**
- Session authentication (this session only)
- Service-to-service integration (backend API)
- Third-party integration (Salesforce, Slack)
- Development/Testing (temporary)
- Production deployment (long-term)

**Question 2: Which environment?**
- **Development** — High flexibility, no expiration recommended
- **Staging** — 6-month expiration, production scopes
- **Production** — 90-day expiration, minimal scopes (RECOMMENDED)

## Phase 2: Scope & Permissions

**Question 3: What operations?**
- Read (fetch data, query, status)
- Write (create, update, modify)
- Delete (remove data)
- Admin (full control)

> **Recommendation:** Start with minimal scope

**Question 4: Specific scopes?**
Common combinations:
- API monitoring: `api:read`
- Data sync: `data:read`, `data:write`
- Admin panel: `admin:*`
- Webhook receiver: `events:read`, `data:write`

## Phase 3: Expiration & Security

**Question 5: Expiration?**
- Never (Dev only)
- 1 Month (Recommended for dev)
- 3 Months (Recommended for prod)
- 6 Months (Recommended for staging)
- 1 Year (Limited use)
- Custom date

**Question 6: Expiration reminder?**
- Email 2 weeks before (Recommended)
- Email 1 week before
- Email 1 day before
- No reminder (manual rotation)

## Phase 4: Integration Details

**Question 7: How will this key be used?**
- Direct API calls (curl, HTTP requests)
- SDK/Library (programmatic access)
- Workflow integration (BizFirst workflows)
- Third-party service (automation tools, etc.)
- Webhook/Callback (incoming events)

**Question 8: Will this key be shared?**
- Personal only (just for me)
- Team access (multiple members)
- Public/Webhook (external systems)

> **⚠️ Security:** Personal → password manager; Team → vault; Public → minimal scopes

## Phase 5: Special Requirements

**Question 9: Special options?**
- IP whitelisting (restrict to specific IPs)
- Rate limiting (requests per minute)
- Webhook signing (HMAC signatures)
- Audit logging (track all usage)

## Phase 6: Review & Confirmation

**Summary:**
```
Purpose: [User's selection]
Environment: [Dev/Staging/Prod]
Scopes: [read, write, ...]
Expiration: [90 days]
Shared: [Personal only]
Security: 🟢 Good

Ready to create? [Yes] [Edit] [Cancel]
```

## Phase 7: Key Creation (Passport Dashboard)

Agent guides:
1. Navigate to: https://dev.grippingly.com/passportadmindashboard/api-keys
2. Click "Generate New Key"
3. Enter name (example: prod-data-sync-90d)
4. Select scopes (matching questionnaire)
5. Set expiration
6. Click "Create"
7. Copy key immediately (shown once only!)

## Phase 8: Post-Creation

✅ Key created successfully!

Key: `{YOUR_API_KEY}` (shown once, must copy now!)
ID: `key_abc123...`
Expires: 2026-12-28

Next steps:
1. Store securely (password manager/vault)
2. Add to application config
3. Test with sample request
4. Set renewal reminder (2 weeks before expiry)
5. Document where using it

Test key? [Test] [Done]

---
**Time:** 5-10 minutes | **Security:** High

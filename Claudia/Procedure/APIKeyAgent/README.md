# APIKeyAgent Procedures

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

Step-by-step guides for managing API keys through the APIKeyAgent.

## Quick Navigation

- **create-api-key.md** — Create a new API key (step-by-step)
- **validate-api-key.md** — Validate an existing key
- **rotate-api-key.md** — Rotate to a new key
- **revoke-api-key.md** — Revoke/delete a key
- **APIKeyQuestionnaire.md** — Interactive questionnaire for key creation

## Getting Started

### For New Users
1. Start with **APIKeyQuestionnaire.md** (guides you through questions)
2. Follow **create-api-key.md** (step-by-step dashboard walkthrough)
3. Test with your key (follow verification steps)

### For Existing Keys
1. Use **validate-api-key.md** (check if key still works)
2. If expired, follow **rotate-api-key.md** (create replacement)
3. Use **revoke-api-key.md** to clean up old keys

## Key Concepts

**API Key:** Secure token for API authentication. Never share. Store securely.

**Scopes:** Permissions (read, write, admin). Start with minimal needed.

**Expiration:** When key stops working. Production: 90 days recommended.

**Rotation:** Creating new key, revoking old. Do every 90 days for security.

## Common Scenarios

| Need | Procedure |
|------|-----------|
| Create key for new app | APIKeyQuestionnaire → create-api-key.md |
| Key expired or lost | rotate-api-key.md |
| Key not working | validate-api-key.md → troubleshoot |
| Done with key | revoke-api-key.md |
| Team member left | rotate-api-key.md (for security) |

## Security Reminders

✅ **DO:**
- Store key in password manager
- Use environment variables (not hardcoded)
- Rotate every 90 days
- Use minimal required scopes
- Document where you're using it

❌ **DON'T:**
- Share keys via email/chat
- Commit keys to code
- Use unlimited-scope keys for simple tasks
- Ignore expiration dates
- Share production keys casually

## Getting Help

Need help? Check Knowledge/APIKeys/ for detailed explanations:
- 00-overview.md — Key concepts
- 01-key-types.md — Different key types
- 02-security-model.md — Security best practices
- 03-passport-dashboard.md — Dashboard walkthrough
- 04-api-reference.md — API reference
- 05-integration-patterns.md — How to use keys
- 06-troubleshooting.md — Common issues & solutions

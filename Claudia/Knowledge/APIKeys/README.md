# APIKeys Knowledge Base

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

Comprehensive documentation about API keys, security, and integration patterns.

## Quick Navigation

### For Different Needs

| You want to... | Read this |
|---|---|
| Understand what API keys are | 00-overview.md |
| Learn about different key types | 01-key-types.md |
| Understand security best practices | 02-security-model.md |
| Create a key in Passport Dashboard | 03-passport-dashboard.md |
| Call APIs with your key | 04-api-reference.md |
| Integrate keys into your system | 05-integration-patterns.md |
| Fix problems with keys | 06-troubleshooting.md |

### Files

- **00-overview.md** (800 words)
  What API keys are, how they work, security model overview

- **01-key-types.md** (600 words)
  Session, Integration, Personal, Service, Webhook keys with use cases

- **02-security-model.md** (800 words)
  Storage, access control, rotation policies, compliance

- **03-passport-dashboard.md** (600 words)
  Step-by-step guide to Passport Admin Dashboard key creation

- **04-api-reference.md** (500 words)
  REST endpoints, request formats, error codes

- **05-integration-patterns.md** (700 words)
  How to use keys in apps, workflows, third-party services

- **06-troubleshooting.md** (400 words)
  Common issues and solutions

## Key Concepts Explained

### API Key
Secure token proving your identity to an API. Example: `{YOUR_API_KEY}`

### Scope
Permissions the key has. Examples: read, write, admin.

### Expiration
When the key stops working. Production keys: rotate every 90 days.

### Rotation
Creating a new key, revoking the old. Regular rotation improves security.

### Audit Log
Record of all actions using the key (who, when, what).

## Common Scenarios

### Scenario 1: New API Integration
1. Read: 00-overview.md (understand concepts)
2. Read: 01-key-types.md (choose right type)
3. Read: 02-security-model.md (security requirements)
4. Go to: Procedure/APIKeyAgent/APIKeyQuestionnaire.md (interactive setup)
5. Read: 05-integration-patterns.md (how to use it)

### Scenario 2: Key Not Working
1. Read: 06-troubleshooting.md (diagnose)
2. Go to: Procedure/APIKeyAgent/02-validate-api-key.md (verify key)
3. Read: 02-security-model.md (security check)

### Scenario 3: Need to Rotate Key
1. Read: 02-security-model.md (rotation policy)
2. Go to: Procedure/APIKeyAgent/rotate-api-key.md (step-by-step)

## Learning Path

**Beginner (understanding basics):**
1. 00-overview.md
2. 01-key-types.md
3. Procedure/APIKeyAgent/APIKeyQuestionnaire.md

**Intermediate (using keys):**
1. 02-security-model.md
2. 03-passport-dashboard.md
3. 04-api-reference.md

**Advanced (integrations):**
1. 05-integration-patterns.md
2. 06-troubleshooting.md
3. Procedure/APIKeyAgent/ (all procedures)

## Key Takeaways

✅ **Do:**
- Use minimal required scopes
- Rotate every 90 days (production)
- Store in secure location (password manager/vault)
- Document where keys are used
- Monitor expiration dates
- Use environment variables (not hardcoded)

❌ **Don't:**
- Hardcode keys in source code
- Commit keys to version control
- Share keys via email/chat
- Use unlimited scope for simple tasks
- Log full API keys
- Ignore expiration dates

## Related Resources

- **Procedure/APIKeyAgent/** — Step-by-step guides
- **Agents/Builders/APIKeyAgent/AGENT.md** — APIKeyAgent specification
- **CLAUDE.md** — Project guidelines
- **index.md** — Root navigation

## Questions?

- Consult the appropriate knowledge file above
- Follow the step-by-step procedures
- Contact APIKeyAgent for interactive guidance
- Check troubleshooting guide for common issues

---

**Status:** Complete knowledge base ready for use
**Last updated:** 2026-09-29
**Audience:** Developers, integrators, administrators

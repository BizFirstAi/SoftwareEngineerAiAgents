# Check Existing API Key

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
> - Check existing keys by Name, Prefix, Status and Expires in the table. Never ask the person to paste a key.

**Purpose:** Procedure to verify if user has an existing valid API key before creating a new one.

## Overview

Before creating a new API key, check if user already has one stored somewhere. This saves time and prevents key proliferation.

---

## Step 1: Ask User

**Agent:** "Do you have an API key already? Where would it be stored?"

**User's options:**
- Password manager (1Password, LastPass, Bitwarden, KeePass)
- Environment file (.env, .env.local)
- Secure note (OneNote, Apple Notes)
- Email (saved from previous generation)
- Code repository (git secrets warning!)
- Other location

---

## Step 2: Retrieve Key

**If user has key:**

**Agent:** "Please provide your existing API key. I'll validate it and use it for this session."

Input: Text field (masked, shows only last 4 characters)

Example input:
```
sk_dev_****7a9b
```

---

## Step 3: Validate Key Format

Check key matches expected format:

```
sk_[env]_[32-char-alphanumeric]
```

Examples:
- ✅ `{YOUR_API_KEY}`
- ✅ `{OTHER_API_KEY}`
- ❌ `my_api_key_12345` (wrong format)
- ❌ `sk_dev_short` (too short)

**If invalid format:**
- Error: "This doesn't look like a valid API key format. API keys start with 'sk_'"
- Suggest: "Let me help you create a new one instead" → Create new key

---

## Step 4: Validate Key via API

**Agent:** "Testing your key... please wait."

Make test API call with key to verify:
- ✅ Key is valid (not revoked)
- ✅ Key has required scopes
- ✅ Key not expired
- ✅ Rate limits not exceeded

**Request example:**
```
GET https://dev.grippingly.com/api/v1/auth/validate
Headers: X-Api-Key: {apikey}
```

**Response: Valid**
```
{
  "valid": true,
  "name": "ChatBot-Development-2026-09",
  "scopes": ["read", "write"],
  "expires": "2026-09-30",
  "created": "2026-03-30",
  "last_used": "2026-09-29 14:32:00"
}
```

---

## Step 5: Check Key Status

**Valid key indicators:**
- ✅ Key recognized by system
- ✅ Expiration date in future
- ✅ Not revoked
- ✅ Required scopes available

**Invalid key indicators:**
- ❌ **Revoked** — Key was manually disabled
  - **Recovery:** Create new key
- ❌ **Expired** — Expiration date passed
  - **Recovery:** Create new key with longer expiration
- ❌ **Insufficient scopes** — Key lacks required permissions
  - **Recovery:** Create new key with needed scopes
- ❌ **Rate limited** — Too many requests in short time
  - **Recovery:** Wait 1 minute, try again

---

## Step 6: Summary

**If key is valid:**
```
✅ API Key Validated
Name:        ChatBot-Development-2026-09
Status:      Active
Expires:     2026-09-30 (62 days remaining)
Scopes:      Read, Write
Last used:   2026-09-29 14:32:00
```

**Agent:** "Your API key is valid and ready to use! Using this key for your session."

**Next:** Proceed to [use-apikey-in-session.md](use-apikey-in-session.md)

---

**If key is invalid:**

**Agent:** "This key isn't valid. Let's create a new one instead."

Reasons displayed:
- "Key revoked on {date}"
- "Key expired on {date}"
- "Key missing required scopes: {scopes}"
- "Key is rate-limited (try again in 1 minute)"

**Next:** Proceed to [APIKeyQuestionnaire.md](APIKeyQuestionnaire.md) to create new key

---

## Error Handling

| Error | Cause | Recovery |
|-------|-------|----------|
| API validation timeout | Network issue | Retry after 5 seconds |
| 401 Unauthorized | Invalid/revoked key | Create new key |
| 403 Forbidden | Insufficient scopes | Revoke and create new key with more scopes |
| 429 Too Many Requests | Rate limited | Wait 1 minute, retry |
| Format error | Malformed input | Ask user to double-check key |

---

## Security Considerations

- 🔐 Never log full API key (only last 4 chars)
- 🚫 Never send key over unencrypted connection
- 📝 Never store key in version control
- ⏰ Validate key freshness (max age: 90 days)
- 🔄 Suggest rotation every 90 days
- 🛡️ Use HTTPS for all validation requests

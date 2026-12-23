# Validating an API Key — Step-by-Step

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
> - Check a key by its Status, Last Used and Usage in the table, or by the person calling a read MCP tool with it. `POST api/v1/iam/api-keys/validate` needs a TenantAdmin sign-in.

Guide to verify an API key is working and active.

## When to Validate

- After creating a new key (verify it works)
- Before relying on a key for production
- If a request is failing with auth errors
- Before sharing a key with others
- Regularly (monthly) for production keys

## Method 1: Quick Test with curl

```bash
curl -H "X-API-Key: YOUR_API_KEY" \
  https://api.example.com/test

# Success: Returns 200 OK
# Failure: Returns 401 Unauthorized or 403 Forbidden
```

## Method 2: Test in Passport Admin

1. Navigate to: https://dev.grippingly.com/passportadmindashboard/api-keys
2. Find your key in the list
3. Click on the key row
4. Look for:
   - ✅ **Status: Active** (key is working)
   - ❌ **Status: Expired** (key expired, needs rotation)
   - ❌ **Status: Revoked** (key deleted, cannot be recovered)

## Method 3: Test Programmatically

### JavaScript
```javascript
const apiKey = '{YOUR_API_KEY}';

fetch('https://api.example.com/test', {
  headers: {
    'X-API-Key': apiKey
  }
})
.then(res => {
  if (res.status === 200) {
    console.log('✅ Key is valid!');
  } else if (res.status === 401) {
    console.log('❌ Key is invalid or expired');
  }
});
```

### Python
```python
import requests

api_key = '{YOUR_API_KEY}'

response = requests.get(
    'https://api.example.com/test',
    headers={'X-API-Key': api_key}
)

if response.status_code == 200:
    print('✅ Key is valid!')
else:
    print(f'❌ Error: {response.status_code}')
```

## Interpreting Results

| Response | Meaning | Action |
|----------|---------|--------|
| **200 OK** | Key is valid and working | Continue using |
| **401 Unauthorized** | Key invalid, expired, or wrong | Check key value, check expiration, rotate if expired |
| **403 Forbidden** | Key valid but lacks permission | Check scopes, may need admin approval |
| **429 Too Many Requests** | Rate limit exceeded | Wait and retry, check rate limit setting |
| **500 Server Error** | Server problem, not key issue | Retry later, contact support if persists |

## Step-by-Step Validation

### 1. Verify Key Format

API keys should look like:
```
{YOUR_API_KEY}    (production)
{DEV_API_KEY}     (development)
{STAGING_API_KEY}   (staging)
```

❌ **Red flags:**
- Doesn't start with `sk_`
- Contains spaces or special characters
- Very short (less than 20 characters)

### 2. Check Expiration

In Passport Admin:
1. Find your key in the list
2. Look at "Expires" column
3. Check if date has passed

```
Today: 2026-09-29
Expires: 2026-12-28 ✅ Still valid
Expires: 2026-09-15 ❌ Expired, needs rotation
```

### 3. Verify Scopes

Check your key has required permissions:

For **read operations**, need:
- ☑ `read` scope

For **write operations**, need:
- ☑ `write` scope

For **admin operations**, need:
- ☑ `admin` scope

If scope missing, rotate with correct scopes.

### 4. Test API Call

```bash
# Replace with your actual key
API_KEY="{YOUR_API_KEY}"

curl -v \
  -H "X-API-Key: $API_KEY" \
  https://api.example.com/test
```

Check response:
- **Success:** Status 200, returns data
- **Failed:** Status 401/403, error message

### 5. Check Audit Logs

In Passport Admin, view recent activity:

1. Click on your key
2. Click "Activity" or "Logs"
3. Check recent usage:
   - Timestamp of last use
   - Status (success or error)
   - What operation was attempted

If no activity for months, key might be forgotten or unused.

## Troubleshooting

### "401 Unauthorized"

**Possible causes:**
1. Key value is wrong (typo)
   → Double-check the key value
2. Key is expired
   → Check expiration date, rotate if needed
3. Using wrong format
   → Use `X-API-Key: {key}` header format
4. Key never existed
   → Create a new key

**Solution:**
```bash
# Verify key format
echo $API_KEY  # Should show sk_prod_...

# Check key in dashboard
# Navigate to https://dev.grippingly.com/passportadmindashboard/api-keys
# Verify key is in the list and status is Active
```

### "403 Forbidden"

**Cause:** Key valid but doesn't have required permission

**Solution:**
1. Check what scope you need (read/write/admin)
2. Check your key has that scope (in dashboard)
3. If scope missing:
   - Option A: Create new key with correct scopes
   - Option B: Ask admin to add scope to key

### "429 Too Many Requests"

**Cause:** Hit rate limit (too many requests too fast)

**Solution:**
1. Wait a few minutes
2. Check rate limit setting (in dashboard)
3. Increase rate limit if needed (contact admin)
4. Reduce request frequency in your code

## Validation Checklist

- ☑ Key format is correct (starts with `sk_`)
- ☑ No typos in key value
- ☑ Key status is "Active" (not Expired/Revoked)
- ☑ Key hasn't expired (check date)
- ☑ Key has required scopes
- ☑ Test API call returns 200 OK
- ☑ No rate limit errors
- ☑ Key usage shows in audit logs

**If all checks pass:** Key is valid and ready to use!

---

## Best Practices

**Regular validation:**
- After creation: Test immediately
- Monthly: Check status in dashboard
- Quarterly: Rotate before expiration
- On errors: Validate before assuming other issues

**Team keys:**
- Validate after sharing with new person
- Check audit logs for unexpected usage
- Validate before production deployment

**Production:**
- Always validate before relying on a key
- Test with actual production data
- Monitor logs for auth failures
- Rotate quarterly (every 90 days)

---

**Time:** 2-5 minutes
**Difficulty:** Easy
**Frequency:** Monthly recommended, always after creation

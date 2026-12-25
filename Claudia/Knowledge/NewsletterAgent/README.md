# NewsletterAgent knowledge

Status: beta. Not verified on a live host (verified_on 2026-12-21, from source reading only).

| File | Read when |
|---|---|
| [`tool-map.md`](tool-map.md) | choosing MCP or the admin browser UI for a step |
| [`mcp-tools.md`](mcp-tools.md) | exact tool names, parameters, scopes, reachability, admin app routes |
| [`consent-and-compliance.md`](consent-and-compliance.md) | any import, signup, or before a send |
| [`deliverability.md`](deliverability.md) | sender domain, bounces, complaints |
| [`issue-lifecycle-and-roles.md`](issue-lifecycle-and-roles.md) | who may do the next step |

Open items (discover at run time, never guess):
- Resolved from source: imported and added contacts start Pending until they confirm.
- Meaning and default of the Email Delivery approval setting. Correction 2026-12-22: it is "Approver must differ from requester" (tenant admin only); default TODO verify.
- Exact sender-identity verification fields shown in the UI. Correction 2026-12-22: Identities page has a Verification column and Verified on date ([`mcp-tools.md`](mcp-tools.md)).
- Resolved from source: the Newsletters issue editor has a Test send button (shown only to roles allowed to test send). Correction 2026-12-22: its label is "Send test to me".
- How a tenant admin issues an agent credential with the exact write grants.
- Import body shape (the MCP tool takes csv text).

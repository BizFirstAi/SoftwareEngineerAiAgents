# NewsletterAgent knowledge

Status: beta. Not verified on a live host (verified_on 2026-12-21, from source reading only).

| File | Read when |
|---|---|
| [`tool-map.md`](tool-map.md) | choosing MCP or the admin browser UI for a step |
| [`consent-and-compliance.md`](consent-and-compliance.md) | any import, signup, or before a send |
| [`deliverability.md`](deliverability.md) | sender domain, bounces, complaints |
| [`issue-lifecycle-and-roles.md`](issue-lifecycle-and-roles.md) | who may do the next step |

Open items (discover at run time, never guess):
- Resolved from source: imported and added contacts start Pending until they confirm.
- Meaning and default of the Email Delivery approval setting.
- Exact sender-identity verification fields shown in the UI.
- Resolved from source: the Newsletters issue editor has a Test send button (shown only to roles allowed to test send).
- How a tenant admin issues an agent credential with the exact write grants.
- Import body shape (the MCP tool takes csv text).

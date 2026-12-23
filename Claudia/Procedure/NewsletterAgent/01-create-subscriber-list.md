# 01 Create a subscriber list

Goal: one named list with a consent sentence, ready for signups or an import. Reversible: a list can be changed; creating it sends nothing.

Tools: `audience_list_lists`, `audience_create_list` (agent quota 10 per hour). Otherwise the Audience Manager app in the signed-in browser. See [`tool-map.md`](../../Knowledge/NewsletterAgent/tool-map.md).

## Steps

1. Confirm host and tenant. Ask: what is the list for and who is on it? Offer: (1) customers who asked for updates, (2) a public signup list, (3) a trade or wholesale group. Recommend (2) for a new audience.
2. Check for duplicates: `audience_list_lists`; if a similar name exists, ask whether to reuse, rename, or stop.
3. Propose, as a small table, and wait for a yes: name (plain, e.g. "Regulars"), slug (lowercase, hyphens), description, isPublic (default no; yes only if people may sign themselves up), consentText.
4. consentText is the sentence signup forms show. Draft it with the user in plain words: what they get, how often, who sends it, how to leave. Example: "Send me the monthly Riverside news. I can unsubscribe at any time." Do not claim it satisfies any law; say to consult a legal adviser.
5. Create the list with `audience_create_list`. Read it back with `audience_read_list`.
6. Tell the user: list ID, name, count (0), and the next step: a signup form ([`forms-expert`](../../Skills/forms-expert/SKILL.md)) or an import with consent ([02](02-import-subscribers-with-consent.md)).

## Done looks like

The list shows in Audience Manager with the agreed name and consent text, count 0.

## Symptom, cause, fix

| Symptom | Cause | Fix |
|---|---|---|
| Quota refusal | more than 10 creates this hour | wait; do not loop |
| Tool not listed | agent credential lacks the write grant | use the browser, or ask a tenant admin for the grant |
| 401 or 403 | account is not an admin | stop and tell the user |

## Corrections 2026-12-22

- Correction 2026-12-22: `audience_create_list` needs scope `mcp:audience:write` and a verified agent; `audience_read_list` returns counts per state, not addresses. From Claude in Chrome the MCP tools are not reachable today; use Audience Manager (`/audience-administration/lists`) with the user watching. Exact parameters: [`mcp-tools.md`](../../Knowledge/NewsletterAgent/mcp-tools.md).

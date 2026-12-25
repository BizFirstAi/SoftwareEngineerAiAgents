# Tool map: what each step uses

Source: product source read 2026-12-21. Trust the live tool list over this table. Never invent a tool.

| Step | MCP tool (scope) | Otherwise |
|---|---|---|
| List publications, issues, read an issue | `newsletters_list_publications`, `newsletters_list_issues`, `newsletters_read_issue` (read) | |
| Create or change a publication | `newsletters_manage_publication` (manage) | Newsletters app. `newsletters_manage_publication` takes only publicationID, name, slug, description, fromName. It does not set audience list, sender identity or footer text: the user (tenant admin) sets those in Newsletters > Publication edit. an agent cannot flip archive-public or knowledge-indexing settings. Sender identity selection in Publication edit may show "not available" (no server for it yet): report that note and stop; do not wait for a sender to be set |
| Create or edit an issue draft | `newsletters_create_issue_draft`, `newsletters_update_issue_draft` (write; fields publicationID, subject, title, preheader, bodyHtml) | Newsletters app editor |
| Preview | none | browser, Preview in the editor |
| Test send (to the signed-in user only) | none | the Test send button in the issue editor (mails the signed-in user only) |
| Review status (InReview, Approved) | none | a person with the Approver role in the Newsletters app |
| Submit issue for send | `newsletters_submit_issue_for_send` (publish; issue must be Approved; optional scheduledOn, a requested time only) | browser: issue > Choose audience > Submit for send, only after the same named yes |
| Approve, start, schedule, pause, cancel a send | none, ever | a person with Approver role in Email Delivery |
| Publish to web archive, delete issue | none | admin in the Newsletters app |
| Create list | `audience_create_list` (name, slug, description, isPublic, consentText) | Audience Manager |
| Count recipients | `audience_count_audience` (read; arguments listIDs, containerIDs, groupIDs, purpose; excludes unconsented and suppressed people) | Audience Manager list summary |
| Add one subscriber | `audience_add_subscriber` (listID, email, displayName; becomes Pending and a confirmation mail goes out to that person, so it needs a named yes with the address shown first) | |
| Import subscribers | `audience_import_subscribers` (listID, csv, attested, attestationText, sourceName; manage scope) | Audience Manager import |
| Add to suppression | `audience_manage_suppression` action `add` only | |
| Remove from suppression or list | refused for agents | the user, in Audience Manager |
| Sender identities and verification | none | Email Delivery app (identities); verification test is a tenant admin action |
| Read send status or delivery log | `email_delivery_list_sends`, `email_delivery_read_send`, `email_delivery_read_delivery_log` (hashes only) | |
| Issue report (delivered, bounced, complaints, unsubscribed, opens, clicks) | none (`newsletters_read_issue` has no report) | the issue report page in the Newsletters app |

Agent quotas (per hour/day): create list 10/h; add subscriber 10 per 10 min and 50/day; import 3/h and 10/day; suppression 20/h and 100/day. If a call is refused for quota, say so and wait; do not retry in a loop.

The Email Delivery tools `email_delivery_create_draft_send`, `email_delivery_submit_for_approval` and `email_delivery_schedule_send` exist, but this agent uses `newsletters_submit_issue_for_send` so the send stays tied to its issue. `email_delivery_schedule_send` only records a time and submits for approval; nothing is scheduled until a person approves.

REST routes exist for engineers with their own key; they are reference only. The agent never calls them and never reads a token from the browser.

## Corrections 2026-12-22 (source re-read; exact parameters in [`mcp-tools.md`](mcp-tools.md))

- Correction 2026-12-22: tool names, parameters and scopes in the table above match the code. Counts per route: `/mcp/audience` 7, `/mcp/email-delivery` 6, `/mcp/newsletters` 9. Not listed above: `search_newsletters` and `fetch_newsletter` (read; public web-archive issues only). Scopes: `audience_create_list` and `audience_add_subscriber` need `mcp:audience:write`; `audience_manage_suppression` needs `mcp:audience:manage`; issue drafts `mcp:newsletters:write`; `newsletters_manage_publication` `mcp:newsletters:manage`; submit `mcp:newsletters:publish`; Email Delivery reads `mcp:email-delivery:read`.
- Correction 2026-12-22: the three routes are off by default and are not reachable from Claude in Chrome today (the Build using AI bridge calls only `/mcp`). In Chrome, every step in this table uses the "Otherwise" column. Every write, manage and publish tool, and every Newsletters tool including reads, needs a verified agent (`X-Mcp-Agent-Id` plus secret); a person's session cannot call them.
- Correction 2026-12-22: `newsletters_manage_publication` also has `archiveIsPublic`, `ragIndexingEnabled` and `ragCollectionID` parameters; an agent cannot change them, so leave them out. `slug` applies to a new publication only.
- Correction 2026-12-22: the test-send button is labelled "Send test to me" (card "Save and test" in the issue editor, Editor or Admin). Review buttons are "Send for review", "Approve issue" and "Back to draft" in the "Review and approval" card (Approver or Admin). A send is approved or rejected in Email Delivery > Approvals or on the send's page. Routes: [`mcp-tools.md`](mcp-tools.md) ("Admin app routes").
- Correction 2026-12-22: no control to publish an issue to the web archive or delete an issue was found in the Newsletters admin front end (the role table keeps both for Admin). TODO verify; if absent, say so and stop.
- Correction 2026-12-22: `newsletters_submit_issue_for_send` mails only the publication's subscriber list (Marketing, no extra sources), even if a person ticked more sources on Choose audience. After submit the issue shows Scheduled. A second submit is refused while the first send is not Cancelled or Failed.
- Correction 2026-12-22: `newsletters_list_publications` does not return the publication's subscriber list or sender identity; read them in Newsletters > Publication edit.
- Correction 2026-12-22: in Email Delivery > Identities, "Verified" means a test message was accepted by the mail server; the app says it does not prove SPF, DKIM or DMARC.
- Correction 2026-12-22: agent-added suppression entries are Manual; in Audience Manager > Suppression an admin may remove Manual entries only.

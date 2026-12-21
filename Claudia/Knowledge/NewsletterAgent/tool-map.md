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

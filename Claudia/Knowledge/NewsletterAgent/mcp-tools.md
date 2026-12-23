# Newsletter family MCP tools: exact reference

Names, parameters and scopes read from the product source on 2026-12-22 (tool modules Audience, EmailDelivery and
Newsletters under `Ai/Mcp/`, the NewsletterFamily MCP host, and the MCP tool access catalogue). Not run on a live host.
Call `tools/list` first and trust it over this page. Never invent a tool. `?` = optional. Which step uses which tool:
[`tool-map.md`](tool-map.md).

## Reaching the tools

- Three routes, each separate from `/mcp`: `/mcp/audience` (7 tools), `/mcp/email-delivery` (6), `/mcp/newsletters` (9).
  A tool is listed only on its own route, never on `/mcp`.
- All three are **off by default** (file switches `Mcp:NewsletterFamily:Audience:Enabled`, `...:EmailDelivery:Enabled`,
  `...:Newsletters:Enabled`; off = no tools and no route). A per-tenant MCP server switch (`audience`,
  `email-delivery`, `newsletters`) can also turn one off. `/mcp/newsletters` also needs the Discussions MCP services on,
  because it shares their agent caller; without them every Newsletters tool is refused.
- **Claude in Chrome cannot reach these routes today.** The App Studio Build using AI bridge calls only `/mcp`, with the
  signed-in person's token, not agent headers. In Chrome, use the signed-in admin apps (routes below) with the user watching.
- Outside the browser: an MCP client pointed at the tenant's host plus the route, with agent headers (see
  [`MCP_SERVER_CONFIG.md`](../../MCP_SERVER_CONFIG.md)). Keep the agent secret in the Credential Vault, never in a prompt.

## Who can call what

- Every write, manage and publish tool is **agent-write**: only a verified platform agent (`X-Mcp-Agent-Id` plus
  `X-Mcp-Agent-Secret`) with the exact scope. A person's token or an API key is refused; a `*` grant never opens them.
- Every Newsletters tool, reads included, also requires a verified, active agent.
- Audience and Email Delivery reads need the module read scope (TODO verify end to end for non-agent callers).
- **No tool approves, starts, schedules for real, pauses, resumes, cancels or rejects a send, and no tool moves an
  issue to InReview or Approved.** Submit tools only create or move a send to PendingApproval.

## Audience: `/mcp/audience`

| Tool | Parameters | Scope |
|---|---|---|
| `audience_list_lists` | `skip?` (default 0), `take?` (1-100, default 50) | `mcp:audience:read` |
| `audience_read_list` | `listID` | read. Counts per state (Pending, Confirmed, Unsubscribed, Bounced, Suppressed); no addresses |
| `audience_count_audience` | `listIDs?`, `containerIDs?`, `groupIDs?` (int arrays), `purpose?` (`Marketing` default, needs consent; or `Service`) | read. Unique count without suppressed or unconsented people; nothing stored |
| `audience_create_list` | `name` (up to 200), `slug` (lower case, digits, single hyphens, unique), `description?`, `isPublic?` (default false), `consentText?` | `mcp:audience:write`. Quota 10/hour |
| `audience_add_subscriber` | `listID`, `email`, `displayName?` | write. Adds as Pending and mails the confirmation at once. Quota 10 per 10 min, 50/day |
| `audience_import_subscribers` | `listID`, `csv` (header with `email`, optional `name`), `attested` (must be true), `attestationText`, `sourceName?` | `mcp:audience:manage`. Imported people are Pending; suppressed addresses skipped; counts only. Quota 3/hour, 10/day |
| `audience_manage_suppression` | `action` (`add`; `remove` is refused for agents), `email`, `detail?` | manage. Adds a Manual entry. Quota 20/hour, 100/day |

## Email Delivery: `/mcp/email-delivery`

| Tool | Parameters | Scope |
|---|---|---|
| `email_delivery_list_sends` | `state?` (Draft, PendingApproval, Approved, Scheduled, Sending, Paused, Completed, Cancelled, Failed), `page?` (default 1), `pageSize?` (1-100, default 20) | `mcp:email-delivery:read` |
| `email_delivery_read_send` | `sendID` | read. Delivery counts (queued, sent, bounced, complained, failed, suppressed) |
| `email_delivery_read_delivery_log` | `sendID`, `state?` (Queued, Sent, Bounced, Complained, Failed, Suppressed), `page?`, `pageSize?` (1-100, default 20) | read. Recipients as a hash only; no address, subject or body |
| `email_delivery_create_draft_send` | `messageID`, `recipientSetRef` (GUID of a resolved audience snapshot), `scheduledOn?` (UTC ISO 8601), `idempotencyKey?` (up to 100) | `mcp:email-delivery:write`. A draft sends nothing |
| `email_delivery_schedule_send` | `sendID` (a Draft send), `scheduledOn` (UTC ISO 8601, future) | `mcp:email-delivery:publish`. Records the time and submits for approval |
| `email_delivery_submit_for_approval` | `sendID` (a Draft send) | publish. Send becomes PendingApproval |

This kit does not use the three Email Delivery write tools; it submits through `newsletters_submit_issue_for_send`.

## Newsletters: `/mcp/newsletters`

| Tool | Parameters | Scope |
|---|---|---|
| `newsletters_list_publications` | `text?`, `page?` (default 1), `pageSize?` (1-25, default 10) | `mcp:newsletters:read`. Returns ID, name, slug, description, archive and indexing state, status; **not** the subscriber list or sender |
| `newsletters_list_issues` | `publicationID?`, `status?` (Draft, InReview, Approved, Scheduled, Sent, Archived), `page?`, `pageSize?` (1-25) | read |
| `newsletters_read_issue` | `issueID` | read. Body as **plain text** (tags and attributes removed), status, revision; never recipients or delivery data |
| `search_newsletters` | `query` (2-200 chars), `topK?` (1-25, default 10), `sourceID?` | read. Public web-archive issues only |
| `fetch_newsletter` | `sourceID` (publication), `itemID?` (issue) | read. Public web-archive issues only |
| `newsletters_create_issue_draft` | `publicationID`, `subject?` (up to 300), `title?` (up to 300), `preheader?` (up to 300), `bodyHtml?` | `mcp:newsletters:write`. Draft, never sent |
| `newsletters_update_issue_draft` | `issueID`, `title?`, `subject?`, `preheader?`, `bodyHtml?` | write. A changed issue returns to Draft |
| `newsletters_manage_publication` | `publicationID?` (leave out to create), `name?` (required when creating), `slug?` (new only), `description?`, `fromName?`, `archiveIsPublic?`, `ragIndexingEnabled?`, `ragCollectionID?` (last three: an agent cannot change them; leave out) | `mcp:newsletters:manage`. No audience list, sender or footer parameter |
| `newsletters_submit_issue_for_send` | `issueID` (an Approved issue), `scheduledOn?` (UTC, not in the past), `idempotencyKey?` (ignored) | `mcp:newsletters:publish`. See below |

`newsletters_submit_issue_for_send`, from source: refused unless the issue is Approved, the publication is Active and has
a subscriber list and a sender identity. It mails the publication's list only (purpose Marketing, no extra sources),
refuses an empty audience, and refuses while an earlier send of the same issue is not Cancelled or Failed. It returns
`sendID`, `sendStatus` (PendingApproval), `recipientCount`, and the issue's new status **Scheduled**. Nothing is sent.

## Send checks that matter to drafts

- A Marketing send needs a postal address and `{{UnsubscribeUrl}}` in its HTML body.
- On the newsletter path the postal address passed to Email Delivery is the **publication's Footer text**. The
  Publication edit page says the postal address comes from the sender identity; TODO verify on a live host which one
  the send uses. Until then ask the tenant admin to fill both.
- The issue renderer adds an unsubscribe link when the body has none. Still put `{{UnsubscribeUrl}}` in the body.
- Because `newsletters_read_issue` strips tags, a token used only inside `href` does not show in the read-back. Also
  put it in visible text, or check it in the editor.

## Admin app routes for steps the agent cannot do (front end, read 2026-12-22)

| App | Route | What a person does there |
|---|---|---|
| Newsletters | `/newsletters-administration/issues/{issueID}` | "Review and approval" card: Send for review, Approve issue, Back to draft (Approver, Admin). "Save and test" card: Send test to me (Editor, Admin). Preview card |
| Newsletters | `/newsletters-administration/issues/{issueID}/audience` | Choose audience: recipient sources, Count unique recipients, Recipient count, Submit for send |
| Newsletters | `/newsletters-administration/issues/{issueID}/report` | Issue report (Report link on Sent issues) |
| Newsletters | `/newsletters-administration/publications/{publicationID}` | "Audience and sender" card: Subscriber list, Sender identity (may say "not available yet"), Footer text; public archive switch |
| Email Delivery | `/email-delivery/approvals`, `/email-delivery/sends/{sendID}` | Approve or Reject a send (Approver, Admin) |
| Email Delivery | `/email-delivery/identities` | Sender identities, Verification column, postal address |
| Email Delivery | `/email-delivery/identities#approval-rule` | Approval rule card: "Approver must differ from requester" (tenant admin only; default from server settings, TODO verify) |
| Audience Manager | `/audience-administration/lists/{listID}`, `/audience-administration/subscribers/{subscriberID}`, `/audience-administration/suppression` | List detail and import, subscriber detail, suppression (admins may remove Manual entries only) |
| Newsletter Player | `/newsletter-player/{publicationSlug}/subscribe`, `/confirm`, `/unsubscribe`, `/archive` | Public sign-up, confirm, unsubscribe, archive |

No control to publish an issue to the web archive or delete an issue was found in the Newsletters admin front end,
although the role table reserves both for Admin. TODO verify; if absent, say so and stop.

## App Studio widgets

`newsletter-subscribe` (required `publicationSlug`; `mode` anonymous or signed-in, `apiBaseUrl`, `heading`,
`consentText`, `buttonLabel`, `successMessage`) and `newsletter-unsubscribe` (required `publicationSlug`; `apiBaseUrl`,
`tokenParam` default `token`, `heading`, `buttonLabel`, `successMessage`) exist in the front-end widget manifests.
App Studio's MCP `create_widget` **rejects both**: they are not in its widget type catalogue (re-checked 2026-12-22).
Tell the person which widget to add in the App Studio designer, with the slug and texts. Never fake a sign-up form
with another widget type and never build a standalone page.

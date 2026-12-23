# 06 Read an issue report

Goal: tell the user honestly how a sent issue did. Read-only.

Tools: `newsletters_list_issues`, `newsletters_read_issue`, `email_delivery_read_send`, `email_delivery_read_delivery_log` (hashes only, no addresses). The full report (recipients, delivered, bounced, complaints, unsubscribed, unique clickers, clicks, opens) is on the issue report page in the Newsletters app (use its refresh control if present). No MCP report tool.

## Steps

1. Find the issue and its send. Confirm the send status is Sending or Completed; if PendingApproval, say it has not gone out.
2. Open the report in the browser and read the numbers as shown. Do not estimate.
3. Present a short table: recipients, delivered, bounced, complaints, unsubscribed, clicks, opens. Note that opens are approximate.
4. Flag, plainly: bounces or complaints higher than the user expects (see [`deliverability.md`](../../Knowledge/NewsletterAgent/deliverability.md)); offer to add bounced addresses to suppression (needs a named yes; allowed for agents), never to remove.
5. Report what was not available.

## Done looks like

The user has the numbers, the send status, and one suggested next step.

## Corrections 2026-12-22

- Correction 2026-12-22 (step 2): the report is at `/newsletters-administration/issues/{issueID}/report` (the Report link on a Sent issue in the issues list). `email_delivery_read_send` gives queued, sent, bounced, complained, failed and suppressed counts; it has no opens or clicks.

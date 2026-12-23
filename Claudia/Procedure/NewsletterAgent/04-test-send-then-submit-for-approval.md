# 04 Test send, then submit for approval

Goal: the user reads a real copy in their own inbox, then the issue is submitted so a person can approve the send. **This agent never approves, starts, schedules or cancels a send.** Irreversible stage: after a person approves, mail goes to real people.

Tools: browser (Newsletters app) for test send and review status; `audience_count_audience`, `newsletters_read_issue`, `email_delivery_list_sends`, `newsletters_submit_issue_for_send`. See [`tool-map.md`](../../Knowledge/NewsletterAgent/tool-map.md).

## Steps

1. Preconditions, all must hold, else stop and say which: issue is saved and read by the user ([03](03-draft-an-issue.md)); sender identity verified ([05](05-sender-domain-check.md)); consent evidence recorded for the list ([02](02-import-subscribers-with-consent.md)).
2. Test send. No MCP tool exists. In the signed-in browser, open the issue in the Newsletters editor and press Test send (it mails only the signed-in user). Say which address that is. If the button is missing for this account, stop and say a person with the Editor role must do it; do not skip it.
3. Ask the user to read the test mail and answer: subject right, links work, unsubscribe and address visible, nothing wrong. Wait for yes. Do not go on without it.
4. Review gate. The issue must be Approved before submission. The agent must not set InReview or Approved, in MCP or in the browser, even if the signed-in user could. Tell the user: "A person with the Approver role sets the issue to Approved in the Newsletters app." Wait; re-read the issue with `newsletters_read_issue` and confirm status Approved.
5. Find the audience: the publication's subscriber list (read the publication with `newsletters_list_publications`; if the list ID is not shown, ask the user to read it from Newsletters > Publication edit). Count with `audience_count_audience` using that list ID as listIDs and purpose Marketing. Show: "At least N people on list X (estimate; the exact figure is fixed when the send is created and shown to the approver in Email Delivery)." Then open the issue in the browser, go to Choose audience, and compare the sources ticked, the purpose and the "Recipient count" card (a person may have ticked extra sources there). If the sources or the count differ from the list count, show both figures and stop. If the submit result later shows a different number, tell the user and stop.
6. Check for an existing send: `email_delivery_list_sends`. If one is already pending for this issue, do not submit again.
7. Final confirmation. First re-read the issue with `newsletters_read_issue` and confirm the `{{UnsubscribeUrl}}` token is still in the body. Then show in full and answered by the user with a named yes: publication, exact subject, preheader, the full body text, recipient count N, requested send time (scheduledOn) or "no time set", "a person must still approve this in Email Delivery". If the user says "just send it", answer that you can only submit, and that approval is theirs.
8. Submit with `newsletters_submit_issue_for_send` (issueID, optional scheduledOn in UTC, future; scheduledOn is only a requested send time, a person still approves). It creates a send in PendingApproval. If that tool is not in the tool list, use the browser: open the issue, go to Choose audience, tick the same sources and purpose, press Count unique recipients (the count must match what the user confirmed), then press Submit for send in the Submit for send card. Only after the same named yes from step 7. Same result: PendingApproval, nothing sent.
9. Report: "Submitted. Status PendingApproval. Nothing has been sent. A person with the Approver role approves or rejects it in Email Delivery > Sends." Give the send ID. Do not press Approve, even when the signed-in user is an Approver; the user does it themselves.
10. Later, say "sent" only after `email_delivery_read_send` shows Sending or Completed.

## Done looks like

A send in PendingApproval for the right issue, count shown and confirmed, test mail read by the user, no send started by the agent.

## Symptom, cause, fix

| Symptom | Cause | Fix |
|---|---|---|
| Submit refused | issue not Approved, or role/scope missing | get the person review; check the credential grant |
| Count 0 | list empty or all Pending (only confirmed people count) | confirm subscribers in Audience Manager |
| Submit says no subscriber list or sender identity | publication audience or sender not set | tenant admin sets it in Publication edit; stop |
| Send stays PendingApproval | nobody approved | tell the user who can; do not nudge by approving |
| Edited after Approved | content change reset to Draft | repeat steps 3 to 4 |

## Corrections 2026-12-22

- Correction 2026-12-22 (step 2): the button is "Send test to me" in the "Save and test" card of the issue editor (`/newsletters-administration/issues/{issueID}`), Editor or Admin only.
- Correction 2026-12-22 (step 4): the person uses "Send for review", then "Approve issue", in the "Review and approval" card of the same page (Approver or Admin).
- Correction 2026-12-22 (step 5): `newsletters_list_publications` never shows the subscriber list; read it in Publication edit. `newsletters_submit_issue_for_send` mails the publication's list only (Marketing, no extra sources), even if a person ticked more sources on Choose audience; compare the "at least N" count with that list alone. Extra sources apply only to the browser submit.
- Correction 2026-12-22 (step 6): a second submit is refused while the issue's earlier send is not Cancelled or Failed, and after submit the issue shows Scheduled (not Approved), so the tool refuses it anyway. Still check first.
- Correction 2026-12-22 (step 7): the plain-text read-back drops attributes, so a token only inside `href` will not show; see procedure 03 corrections.
- Correction 2026-12-22 (step 9): a person approves or rejects at `/email-delivery/approvals` or on `/email-delivery/sends/{sendID}`. If "Approver must differ from requester" is on, the requester cannot approve their own send.
- Correction 2026-12-22 (step 8): from Claude in Chrome the MCP tools are not reachable today, so the browser path (Choose audience at `/newsletters-administration/issues/{issueID}/audience`) is the one used there. Exact tools: [`mcp-tools.md`](../../Knowledge/NewsletterAgent/mcp-tools.md).

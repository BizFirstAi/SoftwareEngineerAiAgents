# Issue lifecycle, send lifecycle and roles

Source: product source read 2026-12-21.

## Issue status (Newsletters)

Draft -> InReview -> Approved -> Scheduled -> Sent; Archived is reachable only from Draft, InReview, Approved or Sent (a Scheduled issue can only go back to Approved or on to Sent); Archived -> Draft. Editable in Draft, InReview, Approved. Any content change adds a revision and sends a reviewed issue back to Draft, so an issue edited after review needs review again. Only Approved, Scheduled or Sent issues may be published to the web archive.

## Send status (Email Delivery)

Draft, PendingApproval, Approved, Scheduled, Sending, Paused, Completed, Cancelled, Failed. Submitting for send creates a send in PendingApproval. Nothing leaves until a person with the Approver role (or tenant admin) approves it in Email Delivery.

## Who may do what

| Action | Role |
|---|---|
| Edit draft, preview, test send, submit for send | Editor and admins |
| Move issue to InReview or Approved | Approver and admins |
| Approve, reject, schedule, pause, resume, cancel a send | Approver and admins, never an agent |
| Publish to web archive, delete issue, manage publications and templates | tenant admin or above |
| Change the approval setting, verify sender identity, set a publication's audience list, sender identity and footer | tenant admin |

An agent credential sits in none of the newsletter role rows: it can draft and submit only. It must not set InReview or Approved even in the browser, where a signed-in Approver could.

## Two human gates

An issue needs a person to mark it Approved (review gate), then a person to approve the pending send (send gate). These may be the same person if they hold both roles. The agent tells the user which gate is next and where the button is; it never presses either.

## Idempotency

`newsletters_submit_issue_for_send` derives its idempotency key server side, so a repeated call for the same issue should not create a second send. Still, before submitting, list sends for the issue and do not submit twice. TODO verify on a live host.

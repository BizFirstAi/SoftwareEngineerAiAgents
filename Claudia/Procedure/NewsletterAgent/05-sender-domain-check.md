# 05 Sender domain check

Goal: know whether the From address belongs to a verified sender identity before any submit. Read-only; this agent never edits DNS or identities. Background: [`deliverability.md`](../../Knowledge/NewsletterAgent/deliverability.md).

Tools: none in MCP. Use the signed-in browser in the Email Delivery app (Identities).

## Steps

1. Open Email Delivery > Identities. Note each identity: address, default or not, active, verified or not. Report the fields exactly as the UI shows them.
2. Compare with the publication's sender identity (Newsletters > Publication edit; if it points elsewhere, a tenant admin changes it, not you). The publication must point at a verified, active identity.
3. Cases:
   - Verified and active: say "the identity shows as verified". Do not say mail will reach inboxes.
   - Not verified, or address on a free webmail domain, or no identity: stop the send path. Hand off to [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md) for the email server and DNS (SPF, DKIM, DMARC). The verification test is a tenant admin action; tell the user, do not run it for them.
4. Ask the user to confirm the From name and address read as they intend, and that a person can reply or reach them.
5. Report: identity, status, what you could not check (DNS records themselves).

## Done looks like

The user has seen the identity status and either has a verified identity or knows the hand-off.

## Symptom, cause, fix

| Symptom | Cause | Fix |
|---|---|---|
| No identities | email server not set up | tenant-admin-expert |
| Identity unverified | DNS not published or not yet propagated | tenant admin re-runs the verification test later |
| Submitted mail bounces | domain not authenticated | stop, re-check here |

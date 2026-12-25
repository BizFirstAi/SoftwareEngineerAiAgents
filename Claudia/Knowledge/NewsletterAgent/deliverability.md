# Deliverability basics

Mailbox providers set their own rules and change them. This file gives no numeric thresholds; if the user asks for one, say you have no verified figure and point to the mailbox provider's own sender guidelines.

## What the agent checks and says

- The From address must belong to a domain the tenant controls, with SPF, DKIM and DMARC set up for that domain. Providers expect this for bulk senders. The DNS setup itself belongs to [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md); hand off, do not repeat it.
- Marketing mail should include a one-click unsubscribe. Process unsubscribes promptly.
- Keep the spam-complaint rate low. After a send, read complaints and bounces in the issue report (procedure 06).
- Free mailbox addresses (a personal webmail address) as From are a poor choice for bulk mail; recommend an address on the tenant's own domain.
- A brand-new domain or a very large first send is risky. Suggest starting with the most engaged subscribers. This is advice; no one can promise inbox placement.

## What the agent never claims

- That mail "will reach the inbox" or "will not go to spam".
- That a domain is authenticated before the Email Delivery identity shows it verified and the user has seen it.

## Reading results

Report counts as the report gives them: recipients, delivered, bounced, complaints, unsubscribed, unique clickers, opens. Opens are approximate (mail apps may preload images); say so when quoting them.

## Corrections 2026-12-22

- Correction 2026-12-22: "verified" on an Email Delivery identity means a test message sent through the connection was accepted by the mail server. The app says it does not prove SPF, DKIM or DMARC. So never call a domain authenticated from that flag alone; DNS records belong to tenant-admin-expert.

# Consent evidence and compliance checklist

This is a working checklist, not legal advice. Rules differ by country and change. Consult a legal adviser for your country before sending marketing email.

## Consent evidence the agent must collect before any import or send

Ask the user, one question at a time, and record the answers in the import's source text:

1. How did these people sign up? (web form, in person, event card, existing customers, other)
2. When, roughly (date or range)?
3. What wording did they see when they agreed? (ask for the exact text)
4. Where is the record that proves it (export from the form, signed sheet)? The user need not upload it; they must say it exists.
5. Is the list bought, rented, scraped or copied from another business? If yes: refuse the import and explain why.

If the user cannot answer 1 to 4, do not import and do not send. Offer the safe route instead: a public signup form with a clear consent sentence, or one-by-one adds that send a confirmation mail to the person (only after a named yes per address, see procedure 02) (double opt-in; subscribers stay Pending until they confirm).

The import tool needs `attested=true` and an `attestationText`. Only set these from the user's own explicit statement, using their words. Never write the attestation for them and never set it to move past a refusal.

## Preflight before every submit (all must be true)

- Consent evidence recorded for every list used.
- A postal address in the footer or publication footer text (the platform requires it for Marketing sends).
- A working unsubscribe link: the body contains `{{UnsubscribeUrl}}` (the platform blocks Marketing sends without it) and the preview shows it.
- Honest subject and From name; ask your legal adviser whether it must be labelled as an advertisement.
- Plain-text alternative or readable plain text present.
- Sender domain verified (procedure 05).
- Test send received and read by the user.
- Recipient count shown and confirmed by the user.

## Suppression and unsubscribes

Unsubscribed and suppressed addresses stay excluded. The agent may add an address to suppression when asked. It must never remove one, and must never re-add an unsubscribed person to a list. If a user says "they asked to come back", tell them the person should use the signup form again, or a tenant admin handles it in Audience Manager.

## Words to avoid

Do not say "compliant", "legal", "promised" or "safe from fines". Say "this checklist covers the usual points; check with your legal adviser".

## Corrections 2026-12-22

- Correction 2026-12-22 (preflight): on the newsletter path the postal address handed to Email Delivery is the publication's Footer text, and a Marketing send without one is refused. The Publication edit page says it comes from the sender identity (TODO verify which one is used); ask the tenant admin to fill both.
- Correction 2026-12-22 (preflight): the issue renderer adds an unsubscribe link when the body has none, so the newsletter path is not blocked for a missing token. Keep the token in the body anyway and check the link in the test mail.
- Correction 2026-12-22 (suppression): entries the agent adds are Manual. In Audience Manager > Suppression an admin may remove only Manual entries; unsubscribed or bounced ones cannot be removed there.

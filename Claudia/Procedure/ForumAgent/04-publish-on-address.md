# 04 Publish on an address

Goal: the forum readable by the public on a platform address or the tenant's own domain. Status beta; the publish steps are not verified on a live host.

## Address kinds
1. Platform name under the platform domain (no domain setup needed).
2. Tenant-owned domain: connecting it is tenant-admin-expert's job (domains). Hand off, return when the host is Active.

## Steps
1. Pre-check: procedures 01 and 03 done (forum exists, boards present, safeguards reviewed). The welcome topic does not exist yet: it is posted afterwards in procedure 02. If a pre-check fails, stop.
2. Show the user: forum name, address, "anyone can read; posting needs sign-up (guests Off); the forum has boards but no topics until you post the first one". Ask for a named yes.
3. Open Settings > Web address in Forum Administration (workspace admins only). Read the panel, pick the name and address forms the user chose, and publish there. Do not call the REST publish route: it only turns public read on and creates no address. The Site service may need to be running: UNKNOWN.
4. Open the address in the browser. Say "live" only if the page loads and shows the boards. If the host is not Active or the page fails, say it is not live yet and why.
5. Unpublish path: Settings > Web address, same panel; tell the user.

## Checklist
- Public read on only after the user's yes; address loads and shows the boards. Next: [`02-seed-first-topics.md`](02-seed-first-topics.md).
- Report: container ID, address, what was NOT verified.

## Symptoms
| Symptom | Likely cause | Fix |
|---|---|---|
| Address does not load | host not Active or site not built | tenant-admin-expert for the host; recheck publish |
| Forum shows empty | boards inactive | activate boards (01) |

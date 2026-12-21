# Publish gate

What the app does when a version is published (read from source, not run on a live host).

1. **Preview and exposure diff** show what becomes public. Read both to the user.
2. **Safety checks** block publishing on: secret findings, the kill switch, publishing paused, held or unreviewed revisions, first public exposure, and a space whose audience ceiling is not Public (symptom: public publishing is switched off for this space; a tenant admin changes the space setting, the agent stops).
3. **First public exposure** answers "second approval required" until a second Admin (not the one who started the run) approves the exposure diff.
4. **Publish run** records mode, reason text and the exposure diff hash. A run can be cancelled before it finishes and rolled back after.
5. **Page status Publish is not the public publish run.** The page action Publish only sets a page to Published inside its version. Exposure to the public site is the publish run in steps 1 to 4.
6. **Site publication** (public read on/off) and **unpublish** are separate admin actions and are reversible by an admin.

## What the agent does

- Shows each result, never skips a block, never tries to approve its own run.
- Says "live" only after the public page loads.
- A custom address is a different task: hand off to `tenant-admin-expert`; the host must be Active first.

## Redirects

Renaming or moving a published page needs a redirect from the old path. Suggest it; the user decides.

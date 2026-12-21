# Roles and statuses

## Space roles (from the app source)

Reader, Author, Reviewer, Approver, Publisher, Admin.

| Action | Roles that may |
|---|---|
| Edit a page | Author, Publisher, Admin |
| Comment / review | Reviewer, Approver, Publisher, Admin |
| Decide a review | reviewers named on the page; the author cannot approve their own page |
| Approve first public exposure | an Admin who did not start the publish run |

The role gate sits inside each action. The exact role per action is UNKNOWN (the Edit and Comment rows above were not confirmed in source): if an action is refused, report which one and stop.

## Page statuses

Draft, InReview, Approved, Published, Deprecated, Archived (read from the product source).

| Page action | Moves |
|---|---|
| SubmitForReview | Draft to InReview |
| RequestChanges | InReview back to Draft |
| Approve | InReview to Approved |
| Publish | Approved to Published (the page status only; making it public is a separate publish run, see [`publish-gate.md`](publish-gate.md)) |
| Revise | back to Draft to edit again |
| Deprecate | Published to Deprecated |
| Archive | Draft or Deprecated to Archived |
| Restore | Archived back to Draft |

Review decisions: Approve, Request changes, Comment. Quote the status the app shows.

## Space setting: Agents

Settings has an "Agents" choice: Off (agents may not propose changes) or PreModerated (agent proposals are held for a person). Read it and report it; never change it. If agent proposals are needed, tell the user an admin sets it.

## Edit lease

Opening the editor takes an edit lease; its length is a setting of the space. Autosave keeps a draft. Another holder blocks you. Never force or steal a lease (an Admin may take one over; the agent does not).

## Version kinds

Versions can be frozen, deprecated, set as default, rebased, released, and compared. Never set a default or release a version without an explicit yes.

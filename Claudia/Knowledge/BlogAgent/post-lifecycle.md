# Post lifecycle and routes

Reference for engineers calling REST with their own API key. NOT an agent step: the agent works only through the Blog Administration screens and never reads a token from the browser. Prefix for every route: `/api/v1/discussions` (bearer token, on a different origin from the admin app). Writes need `If-Match` (row version) and an `Idempotency-Key`; see the shared contract in [`../DiscussionsAgent/discussions-api.md`](../DiscussionsAgent/discussions-api.md).

## Statuses

For the BlogPost type: Draft, Scheduled, Published, Closed (Closed means comments are closed). Publicly readable: Published and Closed, and only when the blog's public read is on.

## Actions

| Action code | From, to | Meaning |
|---|---|---|
| Schedule | Draft to Scheduled | publish at a set time |
| Unschedule | Scheduled to Draft | cancel the schedule |
| Publish | Draft or Scheduled to Published | goes public now |
| Unpublish | Published to Draft | public reading stops; to go public again use Publish |
| Close | Published to Closed | label "Close comments" |
| Republish | Closed to Published | label "Reopen comments"; it does NOT mean publish again after Unpublish |

There is no Archive or Restore for a blog post. Delete is soft.

`GET /discussions/{id}/transitions` lists the actions allowed for this user right now. Trust it over this table.

## Routes (reference only)

| Intent | Route |
|---|---|
| List posts | `GET /discussions?containerID=&typeCode=BlogPost&statusCode=&q=` |
| Create draft | `POST /discussions` (containerID, typeCode, title, body; optional slug, metaDescription, tags) |
| Read | `GET /discussions/{id}` (fields incl. statusCode, slug, rowVersion, rootMessageID, scheduledPublishOn) |
| Change title, series, pin, lock | `PATCH /discussions/{id}` |
| Change body | `PATCH /messages/{rootMessageID}`; history `GET /messages/{id}/revisions` |
| Slug, meta description, tags later | `PUT /discussions/{id}/extensions/blogs` (PATCH rejects them) |
| Publish, unpublish, close, reopen comments | `POST /discussions/{id}/transitions` |
| Schedule | `PUT /discussions/{id}/schedule` (`scheduledPublishOn` UTC, or `publishNow`) |
| Delete (soft) | `DELETE /discussions/{id}` |
| Preview | `POST /markdown/preview` (rendered text only) |

## Notes

- There is no dry-run for publish. The preview is the rendered Markdown, not a staging site.
- Changing a slug creates a redirect (Settings, Redirects).
- Revisions are kept; a bad edit can be compared in the Revisions page.

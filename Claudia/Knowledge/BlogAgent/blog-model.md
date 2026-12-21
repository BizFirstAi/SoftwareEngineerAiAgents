# Blog model

Source of truth: the Discussions module. The Blog is not a separate back end.

## Nouns

| Noun | What it is |
|---|---|
| Blog | a container of kind Blog (name, slug, description, `publicReadEnabled`, `authorsMayPublish`, guest and agent posting modes) |
| Post | a discussion with `typeCode` `BlogPost` inside the blog container; the body is Markdown held in its root message |
| Series | a category of kind Series in the blog; a post has at most one `categoryID` |
| Tag | a `tagKey` plus label on the blog; a post can carry several |
| Author | a blog member with role Author, Editor, Moderator or Admin |
| Comment | a message under the post; may be held for a moderator (moderation is discussions-expert's) |
| Blog site | the public Blog Player (article pages, search, RSS, sitemap), on when `publicReadEnabled` is on |

## Apps

| App | Who | Use |
|---|---|---|
| Blog Administration | the app opens for TenantAdmin, Admin, TenantSuperAdmin, PlatformSuperAdmin (the launcher also lists PlatformAdmin; trust the access-denied page) | write and publish; pages: Posts, New post, Editor, Revisions, Comments queue, Series, Tags, Authors, Settings (Access, Audit, Redirects, MCP tools, Web address) |
| Blog Player | the public, no sign-in | read posts, search, RSS, sitemap |

## Where the shared contract lives

Headers (`If-Match`, `Idempotency-Key`), keyset paging and error shapes (reference for engineers with their own API key, not an agent step) are in [`../DiscussionsAgent/discussions-api.md`](../DiscussionsAgent/discussions-api.md). Do not restate them here.

## Blog versus the neighbours

A blog post is authored content with a publish step. A community board is the forum (forum-expert). Comment threads on records or documents belong to discussions-expert. Emailing a post is newsletter-expert.

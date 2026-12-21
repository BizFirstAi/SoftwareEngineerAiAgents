# 02 Series (categories) and tags

Goal: organise posts into series and tags. Agent: [`BlogAgent`](../../Agents/Builders/BlogAgent/AGENT.md). Path: signed-in browser in Blog Administration (pages Series and Tags), the only agent path. No MCP tool exists for this. Never read a token from the browser.

In this app a **series** is a category of kind Series; a **tag** is a short key with a label.

## Steps

1. **Ask** what groups the user wants (3 to 5 series at most to start, for example "Behind the Counter", "Seasonal Menus"). Offer a recommended small starter set.
2. **Read existing.** UI: Series page and Tags page. Skip anything that already exists (match by name or tagKey).
3. **Show the plan** as a small table (series name, tags) and wait for a yes.
4. **Create series.** UI: Series, New.
5. **Create tags.** UI: Tags, Add (a key and a label). Keep keys lowercase and short.
6. **Assign to a post.** Series: the post's series field in the editor. Tags: the tags field in the editor. Changing the series of a Published post changes a public page: show the change and get a named yes first.
7. **Read back** the lists and one post; report names and IDs.

## Irreversible

Renaming a series or deleting a tag changes public pages and links. Delete: echo the name, get a named yes. Slug changes create redirects automatically; check the Redirects settings page after a rename.

## Errors

| Symptom | Cause | Fix |
|---|---|---|
| Tag not on post | tags are set in the editor | set tags there |
| Save refused as out of date (412) | post changed meanwhile | reload, retry once |
| Duplicate tag | key already exists | reuse it |

## Checklist

- [ ] Existing series and tags read first
- [ ] Plan approved
- [ ] Read back after creating

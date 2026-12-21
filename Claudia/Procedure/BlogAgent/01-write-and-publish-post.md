# 01 Write and publish a blog post

Goal: a post exists as a draft, the user approves the exact text, then it is published or scheduled. Agent: [`BlogAgent`](../../Agents/Builders/BlogAgent/AGENT.md).

Path: the signed-in browser in Blog Administration is the only agent path. No MCP tool exists for authoring. REST notes are reference for engineers with their own API key, not an agent step; never read a token from the browser.

## Steps

1. **Pick the blog.** UI: Blog Administration, choose the blog (page `/blog-administration/<containerID>/posts`). No blog yet: tell the user one must be created first (Welcome or New blog page) and ask for name and slug. Do not create it without a yes.
2. **Brief.** Ask one question at a time: topic, audience, tone, length. Offer 3 numbered tone choices with a recommended default.
3. **Duplicate check.** UI: Posts list, search the title. Found: ask update that post, make a new one, or stop.
4. **Draft the text** in Markdown (title, short intro, headings, close). Self-check: no secrets, no personal data, no competitor names, no unverifiable claims, no copied text.
5. **Show the draft** exactly as it will be saved. Wait for a yes. Images: hand off to digital-assets-media-expert; upload route for posts is UNKNOWN (see [`unknowns.md`](../../Knowledge/BlogAgent/unknowns.md)).
6. **Save as Draft.** UI: New post, paste title and body, Save. The post starts as Draft; read it back and report the post ID.
7. **Slug and meta description.** UI: post editor fields (slug, meta description, tags).
8. **Preview.** UI: Markdown preview in the editor. There is no publish dry-run; the preview is the rendered text only.
9. **Choose** with the user (3 numbered options, recommend "keep draft" if unsure): (1) keep as draft, (2) publish now, (3) schedule.
10. **Check who may publish.** If the user is an Author and the blog setting `authorsMayPublish` is off, the Publish action will be absent. Say so and ask an Editor or Admin to publish; do not work around it.
11. **Publish or schedule** only after the named yes from the irreversible table. UI: Publish, or Schedule with date and time.
12. **Verify.** Re-open the post: status Published or Scheduled. If published, open the public address (procedure 04). Report honestly if the blog site is not public yet.
13. **Offer next:** email it (newsletter-expert), add to a series (procedure 02).

## Errors

| Symptom | Likely cause | Fix |
|---|---|---|
| Save or publish refused as out of date (412) | someone else changed the post | reload the post, retry once, tell the user what changed |
| Publish button missing | `authorsMayPublish` off, or role is Author | ask an Editor or Admin |
| Schedule refused | no date and time given | enter the date and time |
| Published but page does not load | blog site not public, host not Active | procedure 04 |

## Checklist

- [ ] Duplicate check done
- [ ] Exact text shown and approved
- [ ] Saved as Draft first
- [ ] Named yes before publish or schedule
- [ ] Status re-read after the change
- [ ] "Live" claimed only after the address loads

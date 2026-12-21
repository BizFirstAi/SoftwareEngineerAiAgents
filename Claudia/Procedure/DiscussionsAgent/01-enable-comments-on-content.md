# 01 Enable comments on content

Goal: give a record or a piece of content a discussion thread people can reply to, using only screens that exist. Discussions Administration is a maintenance console: it has NO "new discussion" screen. Agent: [`DiscussionsAgent`](../../Agents/Builders/DiscussionsAgent/AGENT.md). API facts: [`discussions-api.md`](../../Knowledge/DiscussionsAgent/discussions-api.md). Status: beta, not verified on a live host.

## Inputs to confirm (one question at a time)

1. What is the thread attached to? A record (entity and record ID, for example customer "Harbour Bakery"), or a Blog or Forum container.
2. Who may reply: signed-in staff only, or the public? Recommended default: staff only.
3. Should agents be allowed to submit comments? Recommended default: no (see procedure 02).

## What is possible

- Blog post comments: they live on the post's discussion; the Blog app creates it when the post is saved ([`blog-expert`](../../Skills/blog-expert/SKILL.md)). Nothing to do here.
- Forum topics: created by members in the Forum Player ([`forum-expert`](../../Skills/forum-expert/SKILL.md)).
- A thread on a record: only from a screen that shows that record and offers a discussions panel (App Studio and Form Studio have one). No such panel is verified for a customer record. If none is open, say: "not available to the agent yet; an engineer with an API key can create it". Stop.

## Steps

1. Sign in: the user signs in themselves in the browser. Path: signed-in browser (Claude in Chrome) in the admin app. Confirm host and tenant.
2. Find the target. Record: open the screen that shows the record and look for its discussions panel; the entity ID can be read from Entity Manager ([`entity-manager-expert`](../../Skills/entity-manager-expert/SKILL.md)); never guess. Container: open the Blog or Forum app and pick by name.
3. Check for an existing thread: the record's panel, or the Discussions Administration global board (read only), filtered by title. If one exists, show it and ask: reuse, or start another. Do not create a duplicate.
4. Draft the thread: title, first message (Markdown), visibility. Show the exact text to the user.
5. On a named yes, create it in the record's own discussions panel. If the screen has no such panel, stop with the "not available to the agent yet" line above; never look for a "new discussion" button in Discussions Administration, and never use REST.
6. Read it back (panel, or the global board) and show status, container and the first message.
7. Blog posts: comments on a post live on the post's discussion; creating or publishing the post is [`blog-expert`](../../Skills/blog-expert/SKILL.md), not this procedure.

## Checklist

- Exactly one thread per target.
- Visibility matches what the user asked (staff only by default).
- Nothing was posted as a person other than the user.

## Symptom, cause, fix

| Symptom | Cause | Fix |
|---|---|---|
| Save refused | the panel says the record or container is missing | open it from the record itself |
| Stale page message | the thread changed meanwhile | reload, retry once |
| 401 or 403 | not signed in, or role too low | stop, tell the user which role |
| Thread not visible to the public | container public read is off | see procedure 02; do not turn it on without a yes |
| No discussions panel on the screen | not available to the agent yet | stop; an engineer with an API key can create it |

## Report

Thread ID, target, visibility, and what was NOT verified (live host, role per verb).

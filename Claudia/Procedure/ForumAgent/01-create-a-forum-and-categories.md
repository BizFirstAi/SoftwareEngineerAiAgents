# 01 Create a forum and its boards

Goal: find the forum and give it 3-5 boards, not yet public. The agent cannot create the forum itself. Status beta: not run on a live host.
Path per step: no MCP tool; use the signed-in admin app (Claude in Chrome). Never call REST or read a token from the browser.

## Steps
1. Ask one at a time: forum name; who it is for; 3-5 board names (recommend: Announcements, Help, General). Show the plan as a table, get a yes.
2. Open Forum Administration, Welcome. If the forum is listed, use it. If not: say "not available to the agent yet: no admin screen creates a forum. A platform operator or an engineer with an API key must create the forum container (kind Forum, public reading off). Tell me when it exists." Then stop; the board plan from step 1 stays ready.
3. Open Settings and read, without changing: public reading should be off until procedure 04 (a change needs a named yes and the confirm box).
4. Create each board on the Boards page (Welcome > Create > New board): name, address (slug), order. Show each before saving.
5. Agent replies stay Off. That switch is not set by the agent: a tenant admin or platform operator sets it. If the user wants agent replies, say so and stop on that point.
6. Read back: reload Boards and confirm the names and order.

## Checklist
- Forum visible in Forum Administration, public read off.
- Each board listed once, active.
- No password, token or key typed or stored.

## Symptoms
| Symptom | Likely cause | Fix |
|---|---|---|
| 401/403 | not a tenant admin | stop, ask for an admin sign-in |
| Stale page message on save | page out of date | reload, retry once |
| Forum not listed | no forum exists yet, or not your forum | not available to the agent yet: say who can create it |
| Duplicate slug | name already used | pick another slug, ask the user |

Next: [`03-moderation-rules.md`](03-moderation-rules.md). Own domain: hand off to tenant-admin-expert.

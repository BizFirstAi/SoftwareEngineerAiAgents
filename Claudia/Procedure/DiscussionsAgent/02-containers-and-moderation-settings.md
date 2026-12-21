# 02 Containers and moderation settings

Goal: review or change the settings that decide who can read, post and who is held for review. Discussions Administration has no container settings page: use Blog Settings or Forum Settings (the app that owns the container). Agent: [`DiscussionsAgent`](../../Agents/Builders/DiscussionsAgent/AGENT.md). API facts: [`discussions-api.md`](../../Knowledge/DiscussionsAgent/discussions-api.md). Status: beta, not verified on a live host.

## Settings and safe defaults

| Setting | Where | Safe default |
|---|---|---|
| `publicReadEnabled` | container | off until the user asks |
| `guestPostingModeCode` | container | Off |
| `authorsMayPublish` | container (Blog) | false |
| Agent posting mode | container; not visible in any screen; not for the agent | `Off` (other value `PreModerated`); set by a tenant admin or platform operator, not by the agent |
| `Discussions.AgentWritesEnabled` | tenant switch; not visible in any screen; not for the agent | off; set by a tenant admin or platform operator |
| Member trust level, ban | container members | leave unchanged unless asked |

## Steps

1. Sign in: the user signs in. Path: signed-in browser (Claude in Chrome) in the Blog or Forum app, Settings page (Discussions Administration has none). The agent uses the screens only; REST is reference for engineers, never an agent step.
2. Read the current values and show them in a small table. Change nothing yet.
3. Ask what the user wants, one setting at a time, with a recommended default and what it costs (more review work vs risk).
4. Show the exact before and after values. Wait for a named yes.
5. Apply in the Blog or Forum Settings page. A setting that page does not show (for example guest posting in Forum Settings is read only text) is not available to the agent yet: say so and name who can change it (tenant admin or an engineer). Read back and compare.
6. Agent comments: the agent never turns these on. Explain that BOTH the tenant switch `Discussions.AgentWritesEnabled` and the container agent posting mode `PreModerated` must be on, that a tenant admin or platform operator sets them (no screen shows or sets them), that every agent comment is then held for a person, and that the agent also needs an agent credential. When off, the agent sees its submit-comment tool refused. Report the gates as closed and stop.
7. Going public is Settings > Web address (workspace admins), outward facing. Read the panel to the user, then say "this makes <name> readable by anyone", name the address (platform name or own domain; "live" only after the host is Active and the page loads), then use the panel on a yes. Do not call the publish route directly: it creates no address. For your own domain hand off to [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md).

## Checklist

- Before and after values shown and confirmed.
- Nothing was loosened without a named yes.
- Read-back matches.

## Symptom, cause, fix

| Symptom | Cause | Fix |
|---|---|---|
| Agent comment rejected | tenant switch off, or posting mode `Off`, or no agent credential | tell the user which gate is closed; a tenant admin or platform operator opens it |
| 412 on save | stale row version | re-read, retry once |
| 403 | role too low | ask an admin of the container |
| Page still not public | host not Active or publish not done in Web address | check the address, then publish step |

## Report

Settings changed (before and after), gates still closed, and what was NOT verified.

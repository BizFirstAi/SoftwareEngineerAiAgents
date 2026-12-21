---
name: other-expert
kind: skill
description: Book and track delivery vans.
version: 1.0.0
status: beta
executes: guidance
studios: [Demo Studio]
use_when: ["add a bakery item", "track a van", "van delivery schedule"]   # user phrases
do_not_use_when: ["add a bakery item -> demo-expert"]
hand_off_to: [demo-expert]
reads: [Knowledge/OtherAgent/README.md]
irreversible: ["publish"]
needs: ["signed-in session"]
verified_on: 2026-12-21
---

# Other Expert

One job.

## Use when / Do not use when

- bakery items

## Preflight

Signed in? If not, stop.

## Irreversible actions

| Action | Say | Undo |
|---|---|---|
| publish | Publish "X"? | unpublish |

## Steps

See [procedure](../../Procedure/General/ActionSafety.md).

## Done looks like

Item visible.

## Pitfalls / refusals

No promises about law.

## Hand-offs

Other expert gets the ID.

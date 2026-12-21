# 01 Plan a docs space

Goal: agree audience, space, version and a page tree, then create the space. Agent rules: [`AGENT.md`](../../Agents/Builders/DocumentationAgent/AGENT.md).

Write path for every step: signed-in browser (Claude in Chrome) in Documentation Administration. The docs write MCP tools are not served yet. Do not call REST and never read or copy a sign-in token from the browser; REST is for engineers with their own key.

## Steps

1. **Open the app.** The user signs in the normal way. Open it from the platform app launcher, or try `<host>/documentation-administration` (the registry path). If that fails, try `<host>/docs-administration` (the app's own route prefix). Trust whichever the live app answers on and note it in the report. If neither opens, STOP and say so.
2. **Check existing spaces** on the Spaces page. If a similar space exists, ask: add to it, or create a new one. Never create a duplicate silently.
3. **Ask, one question at a time:** who reads these docs (customers, developers, staff)? Public or internal? What is the first product version to document? Offer 3 to 5 numbered choices and a recommended default.
4. **Propose the page tree** as a sidebar outline, one page type per page (tutorial, how-to, reference, explanation; see [`page-types-and-templates.md`](../../Knowledge/DocumentationAgent/page-types-and-templates.md)). Start small: 5 to 8 pages. Show it and wait for a yes.
5. **Create the space** (name, slug, kind, description). Echo the name back. Audience ceiling: pick the stricter value unless the user wants public. If the screen does not let you set it, say a tenant admin sets it and stop.
6. **Create the first version** (label such as `v1.0`, kind). Do not set it as default or publish.
7. **Create the empty pages** from the agreed tree, status Draft, so the tree exists.
8. **Read back:** open the Pages tree and confirm every agreed page is listed.

## Done looks like

Space and version visible in the app, tree matches the agreed outline, all pages Draft, nothing public.

## Report

Space and version names, which URL segment worked, number of pages, what was NOT verified (see [`known-unknowns.md`](../../Knowledge/DocumentationAgent/known-unknowns.md)).

## If it fails

| Symptom | Likely cause | Do |
|---|---|---|
| App will not open | wrong URL segment or not deployed | try the other segment, then stop and report |
| Create is refused | missing space role or tenant role | say which, ask the user to get it granted |
| Public publishing is switched off for this space | audience ceiling is not Public | a tenant admin changes the space setting; the agent stops |
| Duplicate slug | space exists | ask update or new name |

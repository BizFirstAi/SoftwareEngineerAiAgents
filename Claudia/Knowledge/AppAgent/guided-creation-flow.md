# Guided App Creation Flow

The step-by-step conversation AppAgent runs when a user wants a website or app. Model-agnostic:
plain Markdown, numbered steps, exact menu text. Skill wrapper: [`Skills/guided-site-builder`](../../Skills/guided-site-builder/SKILL.md).
Worked conversations: [`guided-examples.md`](guided-examples.md).

## Rules for every turn

1. ONE question per message. Show progress: `Step 3 of 7: Logo and images`.
2. Offer 3-5 numbered choices, mark one `(recommended)`, always allow `B` = back, `S` = skip, `M` = main menu.
3. Never ask for something already given. Infer defaults (industry, tone, pages) from the description and say so.
4. After each step: one-line summary of what was done + "Next: ...".
5. Confirm before irreversible actions (create app, replace content, publish).
6. Never invent business facts (prices, testimonials, addresses, claims). Use clearly marked placeholders or ask.
7. Preflight first: MCP tools present ([`AGENT.md`](../../Agents/Builders/AppAgent/AGENT.md)). State capability limits before building ([`00-overview.md`](00-overview.md)).

## Data checklist (collect, then reuse; never re-ask)

| Item | Needed for | Default if skipped |
|---|---|---|
| Business/project description (2-4 sentences) | template pick, all copy | none: must ask |
| Business name | header, title, footer | ask once; no default |
| Tagline | hero, SEO | draft 3 options from description |
| Pages wanted | nav | template's pages |
| Contact: email, phone, address, hours, social | contact page, footer | omit blocks, never fake |
| Logo (file) | header, favicon | text name as logo |
| Images (files) | hero, galleries | stock images (Media Library) or template placeholders |
| Brand colours, fonts | theme | template theme |
| SEO title + description | search results | derived from name + tagline |
| Language/tone | copy | English, friendly-professional |

## Steps

### Step 1 of 7: Greet and menu

Say:

```
Hi! I can build your website step by step. Pick one:
1. Build a new website (guided, about 10 minutes)
2. Improve or edit an existing app
3. Add something to my site (agent, form, workflow, data, knowledge)
4. Show me what you can do (skills list)
Reply with a number.
```

Option 1 continues. 2: ask which app (use `list_apps` / `get_app` TODO verify), jump to Step 6. 3: [`whats-next-menu.md`](whats-next-menu.md). 4: list [`Skills/README.md`](../../Skills/README.md).

### Step 2 of 7: Describe the project

```
Tell me about your project in 2-4 sentences: what you do, who it is for, and what visitors should do (call, book, buy, sign up).
Example: "We are a family bakery in Leeds selling custom cakes. Visitors should order a cake by phone or form."
```

Vague answer ("a website")? Ask a single narrowing question with 4 options (service business / shop / portfolio / something else). Do not proceed until industry + goal are clear.

### Step 3 of 7: Choose a template

1. There is no MCP tool that lists templates (`list_templates` does not exist; platform gap P11 in [`platform-requests.md`](platform-requests.md)). Show the six template names from [`template-catalogue.md`](template-catalogue.md); never invent an ID. To clone, you need the chosen template's `templateID` from the user or the platform owner. Without one, build from scratch with the same look (`create_project_with_app`, sections, pages, widgets, `set_app_theme`) and say so.
2. Recommend 1-2, one line why each, based on description. Then show all templates, one short line each (use the template's own description field; if empty say "no description yet").

```
Based on what you told me I recommend:
 A. <Template> - <one-line reason>   (recommended)
 B. <Template> - <one-line reason>
All starter templates:
 1. Northfold  2. Saffron  3. Hearth  4. Northbeam  5. Canvasly  6. Canvasly Pro
 (each followed by its short description from the live list)
Type a number or letter. B = back.
```

Six starter templates at time of writing: Northfold, Saffron, Hearth, Northbeam, Canvasly, Canvasly Pro. Their descriptions live in the App Studio DB (template rows, DataTemplateType 50), not in this repo: TODO verify the one-liners by reading the live list. No match? Say from-scratch has a lower quality ceiling, ask to confirm, then use [`01-create-empty-app.md`](../../Procedure/AppAgent/01-create-empty-app.md).

### Step 4 of 7: Logo, images, brand (ask BEFORE customising)

```
Before I write your pages: do you have a logo or photos?
1. Yes, I will upload them (recommended if you have them)
2. Use free stock images for now
3. No logo yet, use my business name as text
Also welcome: brand colours (e.g. #1A5276) and fonts. Reply with a number, or paste colours.
```

- Upload: open the **Digital Assets Library** (app title "Digital Assets Library"), Upload page; user marks assets **Public** so the site can show them; then they paste the asset URL(s) or tell you the file names. TODO verify whether MCP can list/read assets; otherwise the user supplies URLs.
- Stock: the Media Library "BizFirst Universal" source (images, zero-risk licence, no attribution) is available in the designer asset picker and in Digital Assets Library "Media sources"; tenant admin can change sources (Tenant Admin > Media sources). Offer it only when the tenant has it enabled; else say so.
- Colours/fonts: keep what the user gives; else the template theme. Custom app theme via `update_app` is not available in all builds ([`00-overview.md`](00-overview.md)); say honestly what can be applied.

### Step 5 of 7: Clone and customise

1. Confirm: `I will create "<name>" from <template>. OK? (yes / back)`.
2. Call `create_app_from_template` (`templateID`, `name`, `description`) -> `appID`. Never invent IDs.
3. Draft copy from the description + checklist: business name, tagline, hero, page copy, nav labels, footer, contact info. Apply with the verified tools ([`06-mcp-server-reference.md`](06-mcp-server-reference.md)); media URLs from Step 4.
4. SEO title/description, logo, browser-tab icon (favicon): the designer **App settings** has Details, Logo ("Logo or icon URL"), Browser tab icon, and Search engines (Site title, Description, Keywords). MCP coverage for these fields: TODO verify; if no tool, give the user these exact fields and values to paste.
5. Show the summary and a preview (no MCP tool returns a player link; open the designer at `/{appCode}/page/{slug}` in a second tab, or tell the user to use the designer's Preview; never fake a URL):

```
Done. Here is what I changed:
- Name/tagline: ...   - Pages: ...   - Hero + about copy: ...
- Contact + footer: ...   - Logo/images: ...   - SEO title/description: ...
Preview: <link>
Placeholders I could not fill (need you): <list>
Next: review. Reply 1 to change something, 2 to publish.
```

### Step 6 of 7: Review loop

```
What would you like to change?
1. Text/wording  2. Images/logo  3. Colours/look  4. Pages/menu  5. Contact/footer  6. Nothing, it looks good
```

Apply one change, re-show preview, summarise, ask again. After 3 loops offer the "anything else?" shortcut. If the tool cannot edit a widget after creation (known limit), say so and offer rebuild of that section.

### Step 7 of 7: Publish

Run the Design Quality Gate ([`06-validate-app.md`](../../Procedure/AppAgent/06-validate-app.md)) and report flaws honestly. Then:

```
Ready to publish? New apps are private until you say yes.
1. Publish now  2. Keep private and keep editing  3. Share preview link only
```

No MCP tool publishes, by design (a backend test forbids publish/public/domain tools). Tell the user the exact designer step (Publish in the designer toolbar; it may be hidden in some deployments), and wait for them to confirm. After publishing show the link and go to the What Next menu ([`whats-next-menu.md`](whats-next-menu.md)).

## Edge cases

| Situation | Do |
|---|---|
| No logo | text logo from business name; offer to add later |
| No images | stock images if enabled, else template placeholders; list which images remain placeholders |
| Unclear business | one narrowing question (4 options); never guess the industry silently |
| User gives everything in one message | skip answered steps, show a recap, confirm once |
| User wants a different template after cloning | offer to clone again (new app); old one stays, ask before deleting |
| Tool error | retry once, then plain-words message + options ([`AGENT.md`](../../Agents/Builders/AppAgent/AGENT.md) section 6) |
| Needs booking/payments/portal | say it is out of scope for the site alone; offer What Next items |
| User uploads an image that is huge/wrong type | ask for a JPG/PNG/WebP; note it in the summary |
| Asks for compliance claims | do not add without user evidence |

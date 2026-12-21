# 04 Put the blog on an address

Goal: the blog is readable at a real address and you only say "live" once it loads. Agent: [`BlogAgent`](../../Agents/Builders/BlogAgent/AGENT.md).

Two address kinds: (a) a **platform name** under the platform domain, (b) a **tenant-owned domain** the customer owns. Registering and verifying the domain (b) belongs to [`tenant-admin-expert`](../../Skills/tenant-admin-expert/SKILL.md); binding that domain to the blog is done here, in the blog's own Settings, Web address, "Tenant domain form".

## Steps

1. **Ask** which address kind the user wants (1 platform name, recommended to start; 2 own domain). For an own domain, first hand off to tenant-admin-expert to register and verify it, and come back once its host shows Active (step 5).
2. **Open Settings, Web address** in Blog Administration (only workspace admins can use it). Read what it shows (name, address forms, published or not) and report it.
3. **Check content.** At least one post must be Published (procedure 01). A blog with only drafts shows nothing.
4. **Publish the blog site** (public, reversible by unpublishing). Say, naming the chosen address: "This makes the whole blog readable by anyone at <address>. Go ahead?" Wait for a named yes. UI: Settings, Web address: pick a name, choose the address forms, publish. That page creates the address; the raw site-publication REST call only switches public read on and creates no address, so it is not a step.
5. **Own domain:** once the domain host is Active, return to Settings, Web address, tick the "Tenant domain form", pick that domain in the Tenant domain list (only active domains can be chosen), then publish with the named yes in step 4 (the address named is the domain).
6. **Verify.** Open the address in the browser. It must show the blog title and a published post. A post page, the RSS feed and the sitemap are served by the Blog Player; check the post page at least.
7. **Report** the address, published state, and what you did not check (search indexing, feed readers, DNS from other networks).

## Undo

Unpublish the site: Settings, Web address. Posts keep their status; only public reading stops.

## Errors

| Symptom | Cause | Fix |
|---|---|---|
| Page not found on the address | host not Active, or site not published | check host with tenant-admin-expert; publish site |
| Page loads but empty | no Published post | publish one |
| Works on platform name, not own domain | domain not verified, or Tenant domain form not ticked | tenant-admin-expert to verify; tick the form here |

## Checklist

- [ ] User confirmed publishing the site
- [ ] Address opened and showed the blog
- [ ] Domain work left to tenant-admin-expert

# Procedure: Validate and Test App Before Publishing

Final verification that the app works correctly before publishing.

## When to Use

- Before publishing (required step)
- After major changes (pages, widgets, styling, content)
- When user reports issues rendering or navigating

## Design Quality Gate (mandatory — run after EVERY page, before reporting ANY page or the app as done)

A real build (Clarity Mind Health, AppID 1122) followed every other step in this procedure correctly
and still produced an unprofessional site — header/menu/footer only on Home, dark navy voids above
and below content, a stray strip on card rows, text too small to read comfortably — while the agent
reported it as "clean" and "done." **"Styling rendered without an error" is not a pass.** This gate
exists so that never happens again.

**Steps, every time, no exceptions:**

1. Hard-reload the real App Player (not the Designer canvas — Designer and Player can render
   differently; see [`site-building-lessons.md`](../../Knowledge/AppAgent/site-building-lessons.md)).
2. Take a screenshot at desktop width (~1440px) and at mobile width (~390px).
3. Review **every page**, not just the one you just changed — a site-wide widget placement mistake
   (see the `appPageID` gotcha in `site-building-lessons.md` §1) can silently break pages you didn't
   touch.

**Checklist — every item must pass:**

- [ ] Header, menu, sign-in, and footer appear on **every page**, not just Home
- [ ] No dark or empty bands where the Player's default background shows through
- [ ] No stray strips, overlaps, or horizontal scroll at either width
- [ ] Body text is readable (≥16px effective size)
- [ ] There is a clear visual hierarchy (headings read as headings, not same-size-as-body text)
- [ ] Every page has a visible call-to-action
- [ ] Imagery or another intentional visual element is present — not just text in colored boxes
- [ ] The color palette is consistent across the whole site
- [ ] Nothing overlaps anything else

**If any item fails:** fix it using the recipes and gotchas in
[`site-building-lessons.md`](../../Knowledge/AppAgent/site-building-lessons.md), and re-run the gate.
If a failure is a known tool limitation (see that file §1–§3, or
[`platform-requests.md`](../../Knowledge/AppAgent/platform-requests.md)), you may stop trying to
work around it — but you must **tell the user plainly** what's wrong and why it's a tool limitation,
not a vague caveat buried in a longer message.

**Never** describe a result that fails this gate as "clean," "professional," or "done." When the gate
passes, give a short, honest report that also lists any remaining known flaws (even minor ones) —
not just a success statement.

## Test Checklist

### 1. Navigation & Structure

- [ ] All pages appear in page menu (`page-navigation` widget)
- [ ] Clicking page links navigates to correct page
- [ ] Default page loads when app first opens
- [ ] Back button works between pages
- [ ] Nested pages (if any) show correctly in tree menu

### 2. Widget Rendering

- [ ] All widgets render (not blank/missing)
- [ ] Content widgets show user's content
- [ ] Form widgets load their forms
- [ ] Media widgets (image, video, audio, pdf) show their content
- [ ] Galleries show items (live query working)
- [ ] Chat/workflow widgets have Execute/Chat buttons
- [ ] Auth widgets show sign-in when logged out, user menu when in

### 3. Styling & Theme

- [ ] Colors match chosen palette
- [ ] Fonts are readable (size, weight, spacing)
- [ ] Layout is clean (not cramped or too spread out)
- [ ] Sections have proper spacing (padding/margin)
- [ ] Background images/colors show correctly

### 4. Responsive Design

- [ ] Test on mobile width (320px)
- [ ] Test on tablet width (768px)
- [ ] Test on desktop width (1024px+)
- [ ] Layout doesn't break at any width
- [ ] Touch targets are large enough (mobile)
- [ ] Text doesn't overflow its container

### 5. Interactions (if applicable)

- [ ] Forms can be submitted
- [ ] Workflows can be triggered
- [ ] Chat can send messages
- [ ] All buttons/links work
- [ ] No JavaScript errors in console

### 6. Performance

- [ ] App loads quickly
- [ ] No memory/CPU warnings
- [ ] Images are optimized (not huge files)
- [ ] No network errors in Dev Tools

## Test Steps

1. **Open app in App Player** (not Designer canvas)
   - Use real Player URL: `/{appID}?tenantID=...`
   - OR via explicit page: `/​{appID}/page/{slug}`
   - NOT the Designer preview (different rendering path)

2. **Hard reload** (F5, not just refresh)
   - Clears cached CSS/JS
   - Ensures you're testing actual live data

3. **Check console** (DevTools)
   - Any errors? Fix them before publishing
   - Any warnings? Evaluate if they matter

4. **Test on different devices**
   - Use DevTools device emulation
   - Or test on actual phone/tablet if possible

5. **Ask user to review**
   - Show them the live app
   - Does it match what they wanted?
   - Any changes needed before publish?

## Common Issues & Fixes

| Issue | Likely Cause | Fix |
|-------|---|---|
| Widgets don't appear | Section doesn't exist | Create section before widgets |
| Content is blank | Config shape is wrong | Check widget config doc, verify `content`/`format` fields match |
| No page content on Player | Widget in non-primary section | Check `layout.appSections` for `isPrimaryContentSection: true`, move widget to that section |
| Styles missing | Styling was put in content (`<style>`/`style=""`), which `create_widget` rejects or the sanitizer strips | Style the section with `update_widget_placement` (`styleConfiguration`/`widgetCss`) and the palette with `set_app_theme`; check in App Player after a hard reload |
| Page doesn't load from menu | Page not set as default or menu widget not linked | Check `isDefault` flag, verify `page-navigation` widget config |
| Media doesn't show | URL is wrong or asset not public | Verify `IsPublicAsset: true`, check URL is accessible |

## Publishing Checklist

Before asking the user to press Publish in the designer (no MCP tool publishes; `publish_app` does
not exist, verified 2026-12-21):

- [ ] All pages tested and working
- [ ] All widgets rendering correctly
- [ ] Styling looks good on mobile, tablet, desktop
- [ ] No console errors
- [ ] User has reviewed and approved
- [ ] User gave explicit yes to publish

## Knowledge

- [site-building-lessons.md](../../Knowledge/AppAgent/site-building-lessons.md) — verified gotchas, recipes, and the full reasoning behind the Design Quality Gate above
- [01-app-model.md](../../Knowledge/AppAgent/01-app-model.md) — Section scoping, page defaults, primary content
- [02-widget-types.md](../../Knowledge/AppAgent/02-widget-types.md) → specific widget docs for widget-specific testing
- [04-design-patterns.md](../../Knowledge/AppAgent/04-design-patterns.md) — Style issues, theme testing
- [05-integration-guide.md](../../Knowledge/AppAgent/05-integration-guide.md) — API patterns
- [platform-requests.md](../../Knowledge/AppAgent/platform-requests.md) — known tool limitations that are not agent-fixable

## After Publishing

1. Confirm with the user that they published, then hard-reload the App Player link
2. Show user final published URL
3. Celebrate! 🎉

---

**See Also:** [Create Empty App](01-create-empty-app.md) | [Add Widgets](04-add-widgets.md) | [Style & Theme](05-style-and-theme.md)

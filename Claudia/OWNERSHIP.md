# Ownership: one owner skill per noun

Rule: every noun (thing a user talks about) has exactly one owner skill. Other skills link to the owner and hand off; they never repeat its steps. `tools/check-kit.mjs` fails on a duplicate noun or an unknown owner. Add a row here in the same change that adds or moves a skill.

| Noun | Owner skill | Others do this |
|---|---|---|
| new website (first build) | guided-site-builder | whats-next-guide offers it |
| site page, widget, template, publish site | app-studio-expert | forms-expert and others hand over the ID to place |
| theme and site colours | app-studio-expert | |
| logo upload (the file) | digital-assets-media-expert | |
| logo placement on a page | app-studio-expert | |
| images, stock photos, media library | digital-assets-media-expert | |
| form, form submit action | forms-expert | |
| entity, stored records, list-and-edit screen | entity-manager-expert | forms-expert hands over |
| workflow, automation, schedule, approval step | workflow-studio-expert | |
| AI chatbot, agent | agent-studio-expert | |
| knowledge base from documents (RAG) | rag-knowledge-expert | agent-studio-expert links |
| blog, blog post | blog-expert | uses discussions-expert's API file |
| newsletter, subscriber list, audience | newsletter-expert | |
| newsletter sender domain and delivery settings | newsletter-expert | |
| comment thread on content, discussion container and moderation settings | discussions-expert | blog-expert and forum-expert link to its API file |
| forum, forum topic, forum membership and moderation | forum-expert | |
| documentation space, documentation page, API reference | documentation-expert | |
| collecting email addresses for a mailing list | newsletter-expert | forms-expert builds the signup form when asked |
| approve posts, comments or topics before they appear (pre-moderation) | discussions-expert | blog-expert and forum-expert link to its settings |
| visitor feedback form, survey | forms-expert | |
| users, roles, invitations | tenant-admin-expert | |
| API key | tenant-admin-expert | |
| credential (saved sign-in a workflow node, agent or server uses to reach an outside system) | connections-expert | workflow-studio-expert and agent-studio-expert hand over to attach the CredentialID; API keys stay with tenant-admin-expert |
| registered server (database, API, storage, email connection record in the Server Registry) | connections-expert | workflow-studio-expert points nodes at the ServerID |
| tenant email server (mail setup for the tenant) | tenant-admin-expert | |
| domain connection (connect my own domain, host status) | tenant-admin-expert | blog, newsletter, discussions, documentation and forum experts hand off here |
| tenant branding and billing | tenant-admin-expert | |
| what to do next (menu) | whats-next-guide | router, not matched by intent |

Boundary notes: Blog = authored posts with a publish step. Forum = a standalone community board. Discussions = comment threads on other content plus the container settings shared by all three. A request "connect my own domain" always goes to tenant-admin-expert, whichever product the site is for.

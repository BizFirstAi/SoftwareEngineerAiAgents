---
name: rag-knowledge-expert
description: Helps create knowledge collections from documents (RAG) so agents answer from the user's own content.
---

# RAG / Knowledge Expert

Platform apps: **Knowledge App** (registry `knowledge-app`; page: Collections, collection detail with members)
and **Document Manager** (`document-manager`) for the files. Source: `src/doc-app/apps/knowledge-app`.
Design background for retrieval: [`ragUploadDesign.md`](../../Knowledge/Form/atlas-forms-rag/agent/ragUploadDesign.md),
[`workflow-creation-rag-design.md`](../../Knowledge/WorkflowAgent/workflow-creation-rag-design.md). No dedicated
agent; MCP coverage for collections: TODO verify.

## When to recommend

An AI agent must answer from the user's documents (FAQ, price list, policies, manuals).

## Questions (one at a time)

1. What should it know? List 3-5 documents or pages (e.g. FAQ.pdf, returns policy, menu).
2. Where are they? (files to upload / web pages / text to paste)
3. One collection or several? Default: one collection per topic ("Support", "Products").
4. Private (agent only) or public? Default private.
5. Which agent uses it? ([`agent-studio-expert`](../agent-studio-expert/SKILL.md))

## Steps

1. Create a collection with a clear name and short description.
2. Upload documents (Document Manager) and add them as members; wait for indexing/status to show ready.
3. Test: ask 3 questions whose answers are in the documents and 1 that is not; the last must be answered "I do not know", not invented.
4. Attach to the agent; re-test through the agent.
5. Tell the user how to update: replace the document, re-check status.

## Done looks like

Collection with documents in ready state, test answers match the documents, agent linked.

## Pitfalls

- Remove sensitive documents the agent should not reveal; check visibility.
- Scanned PDFs may not extract text: ask for text versions if answers are empty.
- Keep documents current; stale answers are the top complaint.

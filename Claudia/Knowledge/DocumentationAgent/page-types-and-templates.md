# Page types and templates

Four page types (the widely used Diataxis framework). Classify with two questions, then use one template. Never mix types in a page.

| | Learning a skill | Applying a skill |
|---|---|---|
| **Doing** (direction) | Tutorial | How-to guide |
| **Describing** (information) | Explanation | Reference |

Q1: does the reader want to do something, or understand/look up something? Q2: is the reader learning, or already working?

Suggested sidebar order: Getting started (tutorial), How-to guides, Reference, Concepts (explanation).

## Tutorial

```
# <Learn to ...>
What you will build, time needed.
## Before you start
## Step 1 ... (small, each with a visible result)
## What you learned
## Next steps
```

## How-to guide

```
# <Do one goal>
## Prerequisites
## Steps (numbered, one action each)
## Expected result
## If it does not work (symptom, cause, fix)
```

## Reference

```
# <Thing name>
One-sentence description.
## Fields / options (table: name, type, required, meaning)
## Limits and defaults
## Examples (neutral fictional data)
```

## Explanation

```
# <Concept>
## Why it exists
## How it works (no step lists)
## Trade-offs and alternatives
## Related pages
```

## Quality checks

One H1, no skipped heading levels, links resolve inside the tree, alt text on images, a "last reviewed" note when the space asks for one, unverified facts marked `TODO verify`. Product facts come only from the live app or a source the user supplies.

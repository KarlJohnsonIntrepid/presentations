  ---
name: deck-author
description: Create, revise, validate, and export Markdown-based presentation decks in this repo. Use when Codex is asked to add a new presentation, add or edit slides, generate speaker notes, create Mermaid diagrams, prepare training or technical decks, validate deck source files, or export deck PDFs.
---

# Deck Author

## Workflow

1. Read `docs/build-plan.md`, the target `decks/<slug>/deck.json`, and nearby slide files before editing.
2. Keep one slide per Markdown file under `decks/<slug>/slides/`.
3. Update `deck.json` whenever adding, removing, or reordering slides.
4. Keep assets under `decks/<slug>/assets/` and reference them with deck-relative paths.
5. Run `npm run validate -- --deck <slug>` after slide edits.
6. Run `npm run build` after renderer, theme, or build-script edits.
7. Run `npm run export:pdf -- --deck <slug>` only when a PDF is requested.

## Slide Format

Use YAML frontmatter followed by Markdown:

```md
---
layout: content
title: Slide title
---

# Slide title

- Keep text short.
- Prefer concrete examples.

:::notes
Speaker notes go here.
:::
```

Supported layouts: `title`, `section`, `content`, `two-column`, `code`, `diagram`.

## Authoring Rules

- Write for training delivery: clear slide headline, concise body, useful speaker notes.
- Use `diagram` slides for Mermaid flowcharts, sequence diagrams, architecture flows, and timelines.
- Keep technical decks practical: examples, tradeoffs, failure modes, and checks beat abstract claims.
- Keep business-facing slides outcome-oriented: decisions, risks, impact, and next steps.
- Do not add UNSW logos or protected assets unless they already exist in the deck assets or the user provides them.
- Prefer Markdown and Mermaid over screenshots unless the image itself is the subject.

## Density Checks

Before finishing, scan each changed slide:

- A normal content slide should usually have 3-6 bullets.
- Avoid more than one primary idea per slide.
- Code blocks should fit on one projected slide.
- Speaker notes should explain what to say, not repeat every bullet.

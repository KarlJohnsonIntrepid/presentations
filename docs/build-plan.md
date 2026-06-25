# Presentation App Build Plan

## Goal

Build a local-first presentation workspace where each presentation is stored as Markdown files in git, rendered by a shared static app, and published to GitHub Pages or a similar static host.

The app is not a visual slide editor. Slides are authored by editing Markdown directly, including via Codex skills and normal IDE previews.

## Repository Shape

```text
presentations/
  package.json
  vite.config.ts
  src/
    app/
    renderer/
    themes/
    lib/
  decks/
    example-training/
      deck.json
      slides/
        001-title.md
        002-overview.md
      assets/
  scripts/
    generate-deck-data.mjs
    validate-deck.mjs
    export-pdf.mjs
  docs/
  .github/
    workflows/
      pages.yml
```

## Deck Format

Each deck lives under `decks/<deck-slug>/`.

Each deck has a `deck.json` manifest:

```json
{
  "title": "Example Training Deck",
  "slug": "example-training",
  "theme": "unsw",
  "slides": [
    "slides/001-title.md",
    "slides/002-overview.md"
  ]
}
```

Slides are one Markdown file each, with YAML frontmatter:

```md
---
layout: title
title: Building Reliable APIs
---

# Building Reliable APIs

## Technical training for engineering teams

:::notes
Set context and explain the local-first repo workflow.
:::
```

## MVP Features

1. Vite React TypeScript app.
2. Deck discovery from `decks/<slug>/deck.json`.
3. Markdown slide parsing with YAML frontmatter.
4. Keyboard slide navigation.
5. Initial layouts: `title`, `section`, `content`, `two-column`, `code`, `diagram`.
6. UNSW-style theme using public colour/layout cues, with optional logo path for approved local assets.
7. Mermaid diagram rendering.
8. Validation command for missing slides, bad frontmatter, unknown layouts, and missing assets.
9. Static build suitable for GitHub Pages.
10. PDF export using Playwright after the renderer is stable.
11. Codex skill/instructions for generating and revising decks.

## Commands

```bash
npm run dev -- --deck example-training
npm run validate -- --deck example-training
npm run build
npm run export:pdf -- --deck example-training
```

## First Milestone

Build the smallest useful vertical slice:

- one example deck
- Markdown slide parsing
- UNSW-style theme
- browser presentation mode
- deck validation
- static build

PDF export and GitHub Pages workflow come after the renderer can reliably display the example deck.

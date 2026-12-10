# Tejas Shandilya — Personal Website & Technical Writing Hub

Static personal website, architectural essay hub, and annotated bookshelf built with **Astro 5**, **MDX**, **Tailwind CSS v4**, and **TypeScript**.

## Highlights

- **3-State Theme Cycle:** Precision Light (`#FBFBFC`) → Warm Paper (`#FAF9F5`) → Precision Dark (`#111113`), unified by editorial blue accents (`#1D4ED8` / `#60A5FA`) and an inline `<head>` bootstrap with zero flash on reload.
- **Self-Hosted Typography:** Latin `.woff2` subsets of **IBM Plex Sans**, **Newsreader Italic**, and **IBM Plex Mono** via `@fontsource` (zero third-party font CDNs).
- **Progressive Disclosure Architecture:** Compact homepage (`/`) + `/projects`, `/writing`, `/bookshelf`, and `/gpg`.
- **Theme-Aware Architectural SVGs:** Inline `<Diagram />` MDX figures re-theme automatically across Light, Paper, and Dark with zero client JS.
- **AI-Native & Static Endpoints:** Build-time `/llms.txt`, `/llms-full.txt`, `/rss.xml`, `/sitemap-index.xml`, `/gpg.asc`, and `/search-index.json`.
- **Lazy `⌘K` Command Palette:** Native `<dialog>` fuzzy search (`MiniSearch`) plus **Ask Claude / ChatGPT** context launchers, theme cycling, and quick copy actions—deferred until first open (`< 4 kB` gzipped initial JS).

---

## Local Development

```bash
npm install
npm run dev       # Local dev server (http://localhost:4321)
npm run preview   # Preview static dist/ build locally
npm run verify    # astro check + astro build + dist/link verification
```

---

## Content Authoring Guide

All content is strictly validated at build time via Zod schemas in `src/content.config.ts`.

### 1. Add a Writing Essay (`src/content/writing/<slug>.mdx`)

```mdx
---
title: "Your Essay Title"
description: "One crisp sentence summarizing the hook."
publishedAt: 2026-12-15
# updatedAt: 2026-12-20
tags: ["Systems & AI"] # Systems & AI | Hardware | History | Urbanism | Economics | Notes
draft: false
featured: true
---

import Diagram from '@/components/mdx/Diagram.astro';
import Callout from '@/components/mdx/Callout.astro';

Your prose here...
```

**Theme-aware SVG classes inside `<Diagram>`:**
- `.svg-node` / `.svg-node-accent` — box fills & borders
- `.svg-text` / `.svg-text-muted` / `.svg-text-accent` — monospace labels (`font-size="12"` minimum)
- `.svg-line` / `.svg-line-accent` — connector paths
- `.svg-arrow` / `.svg-arrow-accent` — `<marker>` arrowheads

### 2. Add a Software or Hardware Project (`src/content/projects/<slug>.mdx`)

```mdx
---
title: "Project Name"
tagline: "Concise one-line summary of what it does."
category: "Hardware & Electronics" # or "Software & Systems"
stack: ["STM32", "C", "KiCad"]
year: "2026"
repoUrl: "https://github.com/xt3jas/..."
# liveUrl: "https://..."
featured: true
order: 5
hasWriteup: true # Set false for a 1-line archive entry linking directly to repoUrl
---
```

Empty categories (e.g., `Hardware & Electronics` before your first hardware entry) are automatically hidden on `/projects`.

### 3. Update Your Bookshelf (`src/content/bookshelf.yaml`)

```yaml
- id: unique-slug
  title: Book Title
  author: Author Name
  status: reading # reading | read
  recommended: true
  category: History # Systems & Tech | History | Urbanism | Economics | Other
  yearRead: 2026 # optional
  review: Brief 1-3 sentence personal takeaway.
```

---

## Pre-Launch Checklist

1. **Resume PDF:** Drop your final resume at `public/resume.pdf`.
2. **GPG Public Key:** Export your key via:
   ```bash
   gpg --armor --export YOUR_KEY_ID > public/gpg.asc
   ```
   Then update `SITE.gpg.fingerprint` and set `isPlaceholder: false` in `src/data/site.ts`.
3. **Final Domain:** Update the single site URL in:
   - `astro.config.mjs` (`site`)
   - `src/data/site.ts` (`SITE.url`)
   - `public/robots.txt` (`Sitemap`)
4. **Replace Scaffolds:** Edit/replace the starter files in `src/content/writing/`, `src/content/projects/`, and `src/content/bookshelf.yaml`.

---

## Deployment

Outputs a 100% static site to `dist/` with zero server runtime dependencies:

- **Cloudflare Pages:** Build command `npm run verify`, output directory `dist`, Node version `22`.
- **Vercel:** Framework preset `Astro`, build command `npm run verify`, output directory `dist`.

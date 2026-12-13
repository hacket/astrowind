# AstroWind Agent Instructions

## Project Overview

AstroWind is a free, open-source website template built with **Astro v7** and **Tailwind CSS v4**. It generates a fully static site optimized for performance, SEO, and accessibility.

**Stack:** Astro v7 | Tailwind CSS v4 | TypeScript 5.9 | MDX | Sharp

## Skills

Before implementing a project-specific task (disabling the blog, Open Graph images, base paths, CMS, deployments, header customisation…), check `.agents/skills/` for an existing skill and follow it.

## Quick Reference

| Command           | Purpose                             |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start dev server at localhost:4321  |
| `npm run build`   | Production build to `./dist/`       |
| `npm run preview` | Preview production build locally    |
| `npm run check`   | Run astro check + ESLint + Prettier |
| `npm run fix`     | Auto-fix ESLint + Prettier issues   |

**Node.js requirement:** >= 22.22.3

## Architecture

### Directory Structure

```
src/
  assets/styles/tailwind.css      # Tailwind v4 config (themes, utilities, plugins)
  assets/styles/hacket-theme.css  # Hacket theme: CSS variables for colors and fonts
  assets/styles/hacket-*.css      # Hacket homepage components: dashboard shell, widgets, nav
  components/
    common/        # Shared: Image, Metadata, Analytics, ToggleTheme
    ui/            # Primitives: Button, Form, Headline, Timeline, WidgetWrapper
    widgets/       # Page sections: Hero, Features, Bento, Pricing, Comparison, FAQs, Team, Gallery…
    blog/          # Blog: SinglePost, List, Pagination, Tags
    hacket/        # Homepage: GlanceDashboard.astro and its client scripts
  content.config.ts    # Content Collections schema (Astro 5+ location)
  data/post/           # Blog posts (.md, .mdx)
  data/hacket-nav.json # Homepage navigation: groups and items
  layouts/             # Layout.astro, PageLayout.astro, MarkdownLayout.astro
  pages/               # File-based routing
  utils/               # blog.ts, images.ts, permalinks.ts, frontmatter.ts
  config.yaml          # Site configuration (loaded as virtual module)
  navigation.ts        # Navigation structure
  types.d.ts           # TypeScript type definitions
vendor/integration/    # Custom Astro integration for config loading
```

### Path Aliases

Use `~/` to import from `src/`:

```typescript
import Image from '~/components/common/Image.astro';
import { SITE } from 'astrowind:config';
```

### Configuration System

Site config lives in `src/config.yaml` and is loaded as a Vite virtual module `astrowind:config` by the custom integration in `vendor/integration/`. Exports: `SITE`, `I18N`, `METADATA`, `APP_BLOG`, `UI`, `ANALYTICS`.

## Tailwind CSS v4

Configuration is CSS-first in `src/assets/styles/tailwind.css`:

- **Theme tokens:** `@theme { --color-primary: var(--aw-color-primary); ... }`
- **Custom utilities:** `@utility bg-page { ... }`
- **Dark mode:** Class-based via `@variant dark (&:where(.dark, .dark *))`
- **Plugins:** `@plugin "@tailwindcss/typography"`
- **Custom variant:** `@custom-variant intersect (&:not([no-intersect]))`

CSS variables for colors/fonts are defined in `src/assets/styles/hacket-theme.css` with light/dark theme variants. `tailwind.css` imports it right after `shadcn.css`; keep that order, because it overrides `--primary-foreground` at the same specificity.

The palette follows the treasure basin icon: gold `--aw-color-primary` and teal `--aw-color-secondary`, a warm off-white page in light mode and `#070a12` in dark mode. `--aw-color-accent` is rose, and the `--group-*` variables colour the navigation groups. Change the palette in that file only; the components and the blog read the tokens.

The default colour mode is `ui.theme` in `src/config.yaml` (currently `dark`). Visitors can still switch with the theme toggle.

**Hacket homepage:** the component classes (`.hk-*`) live in `hacket-dashboard.css` (page shell, cards, buttons), `hacket-widgets.css` (clock, search) and `hacket-nav.css` (group tabs, link tiles). `tailwind.css` imports them into `@layer components`, so single-class utilities such as `hidden` and `flex-1` keep overriding them. A navigation group with no items gets no tab; it appears once an item in `hacket-nav.json` uses it.

The Vite plugin `@tailwindcss/vite` is configured in `astro.config.ts` (not as an Astro integration).

### Class Merging

Components use `twMerge` from `tailwind-merge` v3 for conditional class composition.

## Content Collections

Defined in `src/content.config.ts` using Astro's Content Layer API with `glob()` loader. Posts are in `src/data/post/` as `.md` or `.mdx` files.

Post frontmatter: `title` (required), `publishDate`, `updateDate`, `draft`, `excerpt`, `image`, `category`, `tags`, `author`, `metadata`.

## Component Patterns

- Props extend interfaces from `~/types`
- Use `class:list` for conditional classes
- Use `twMerge()` when accepting className overrides
- Use named slots for layout composition
- Widget components accept standardized props (see `~/types`)

## Image Handling

`src/components/common/Image.astro` supports:

- Local images via `astro:assets` (optimized by Sharp)
- Remote images via Unpic CDN
- Allowed domains (for providers Unpic can't detect, processed by Sharp): `cdn.pixabay.com`

Hero images use `loading="eager"` and `fetchpriority="high"`.

## Fonts

Fonts are handled by Astro's native **Fonts API**, configured in `astro.config.ts` under the `fonts` key (provider, family, `cssVariable`) and injected via the `<Font />` component in `src/layouts/Layout.astro`. Astro self-hosts, subsets, preloads, and generates metric-adjusted fallbacks. The site ships Inter (UI text) and JetBrains Mono (numerals, labels, code; exposed as the `font-mono` utility). To change the typeface, edit the `fonts` entry and point `--aw-font-*` in `hacket-theme.css` at the new `cssVariable`.

## Brand Icon

`src/assets/favicons/` holds the site icon, a treasure basin. `favicon.ico` (16/32/48) serves the browser tabs and `apple-touch-icon.png` (180) the iOS home screen. `safari-pinned-tab.svg` is the monochrome copy behind the `mask-icon` link. `basin.png` (128, transparent rounded corners) is the artwork that `BrandMark.astro` renders as the logo mark in the blog header and the dashboard header, through `astro:assets`. The files are exports of one artwork and are not generated from one another, so replace the whole set together.

`public/site.webmanifest` and the three PNGs in `public/icons/` make the site installable (Android home screen, PWA). Chrome requires the manifest's `start_url` for that, so keep it. The manifest repeats the site name: update it when `site.name` changes.

## Third-party Scripts (Partytown)

`@astrojs/partytown` is wired as an **opt-in** in `astro.config.ts`, gated behind `const hasExternalScripts = false`. Set it to `true` to offload third-party scripts (e.g. Google Analytics via `analytics.vendors.googleAnalytics.partytown`) to a web worker. It is disabled by default so the base template ships no external scripts.

## Content Security Policy

Astro's native CSP is intentionally **not** enabled in this version: it is incompatible with `<ClientRouter />` view transitions (shipped on by default) and would break the arbitrary third-party scripts a template user typically adds. CSP is deferred to AstroWind v2, where the component model (and optional SSR) make it clean and opt-in.

## Verification Checklist

After changes, always verify:

1. `npm run build` succeeds
2. `npm run check` passes (astro check + ESLint + Prettier)
3. Visual check in browser: homepage, blog, dark mode, mobile menu
4. Structured data describes the site it is on: blog posts emit `BlogPosting` and `BreadcrumbList` from their frontmatter, and the home page emits none (see `.agents/skills/add-structured-data.md`); anything you add must be true for your site

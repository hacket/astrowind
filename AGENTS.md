# Hacket Site Agent Instructions

## Project Overview

Hacket is a personal start page and blog, forked from the AstroWind template and built with **Astro v7** and **Tailwind CSS v4**. It is a fully static site, live at `https://home.hacket.app`. The blog is currently switched off in `src/config.yaml` (`apps.blog.isEnabled` and `apps.blog.list.isEnabled` are both `false`) because it has no posts of its own yet. The blog list, post, category and tag pages and `rss.xml` are not built, and the header and footer show no blog or RSS links. Turn both flags back on together to bring the blog back.

**Stack:** Astro v7 | Tailwind CSS v4 | TypeScript 5.9 | MDX | Sharp. There is no UI framework: the only client scripts are Astro's `<ClientRouter />` and two small TypeScript modules.

The design decisions are recorded in `docs/adr/`. Read ADR 0002 before changing the styling, the page layouts or the client scripts.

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
  assets/styles/tailwind.css      # Tailwind v4 config, plus site-wide rules that sit outside the cascade layers
  assets/styles/hacket-theme.css  # Design tokens: CSS variables for colors and fonts
  assets/styles/hacket-*.css      # Component classes (.hk-*): site shell, dashboard widgets, nav, blog
  components/
    common/        # Shared: Image, Metadata, Analytics, ToggleTheme, Breadcrumbs, SocialShare
    ui/            # Primitives: Button, Form, Headline, Timeline, WidgetWrapper
    widgets/       # Upstream AstroWind page sections. Kept for future landing pages; no page renders them
    blog/          # Blog: List, ListItem, PostMeta, SinglePost, Pagination, Tags
    hacket/        # Site chrome, homepage and table of contents, with their client scripts
  content.config.ts    # Content Collections schema (Astro 5+ location)
  data/post/           # Blog posts (.md, .mdx)
  data/hacket-nav.json # Homepage navigation: groups and items
  layouts/             # Layout.astro (document shell), PageLayout.astro (header + main + footer)
  pages/               # File-based routing
  utils/               # blog.ts, images.ts, permalinks.ts, frontmatter.ts
  config.yaml          # Site configuration (loaded as virtual module)
  navigation.ts        # Upstream header navigation; only widgets/Header.astro reads it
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
- **Custom variant:** `@custom-variant intersect (&:not([no-intersect]))`. Only upstream widgets use it. The reveal controller that drives it (`components/common/Intersect.astro`) is not rendered by `Layout.astro`; add `<Intersect />` back before using a widget with `intersect:` classes

CSS variables for colors/fonts are defined in `src/assets/styles/hacket-theme.css` with light/dark theme variants. `tailwind.css` imports it right after `shadcn.css`; keep that order, because it overrides `--primary-foreground` at the same specificity.

The palette is neutral and low-saturation, in the manner of Linear and Vercel Geist: an off-white page (`#fafaf9`) in light mode and near-black (`#09090b`) in dark mode, three text greys, and one border colour per surface. Gold (`--aw-color-primary`) and teal (`--aw-color-secondary`) are accents for the few places that need focus; `--aw-color-accent` is rose, and the `--group-*` variables colour the navigation groups. Change the palette in that file only; the components and the blog read the tokens.

Every text token reaches WCAG AA on the page, card and hover surfaces. The muted grey falls short on the translucent `--hacket-subtle*` fills in some combinations, so check the contrast before putting muted text on one of them.

The default colour mode is `ui.theme` in `src/config.yaml` (currently `dark`). Visitors can still switch with the theme toggle.

**Hacket components:** the component classes (`.hk-*`) live in `hacket-dashboard.css` (site shell, header, footer, buttons, 404 page), `hacket-widgets.css` (clock, search), `hacket-nav.css` (group tabs, link tiles) and `hacket-blog.css` (post lists, article, table of contents). `tailwind.css` imports them into `@layer components`, so single-class utilities such as `hidden` and `flex-1` keep overriding them. That also means a rule in these files cannot override a utility on the same element. Rules that must win over everything are written outside the layers in `tailwind.css`: the keyboard focus ring, the `prefers-reduced-motion` fallbacks and the colours of the article body.

**Site chrome:** `PageLayout.astro` wraps every page but the homepage in `SiteHeader.astro` (brand, link to the blog, RSS, theme toggle) and `SiteFooter.astro`. The homepage renders the same two components inside `GlanceDashboard.astro`.

**Client scripts:** there are two, `glanceClient.ts` (clock, filtering, search) and `tocClient.ts` (table of contents). Each runs once when its module loads and then again on every `astro:after-swap`, and cleans up on `astro:before-swap`. Keep that split: `astro:page-load` only fires after the page transition has finished, so the clock and the contents would be blank during the transition.

**Layouts:** the homepage is a two-pane dashboard with the group tabs on the left. The blog is a list of text rows without cover images. An article is a single 65ch column; from 80rem a sticky table of contents appears on the right, built from the `h2` and `h3` of the body. A post with fewer than two headings gets no table of contents, and the column stays centred. A navigation group with no items gets no tab; it appears once an item in `hacket-nav.json` uses it.

The Vite plugin `@tailwindcss/vite` is configured in `astro.config.ts` (not as an Astro integration).

### Class Merging

Components use `twMerge` from `tailwind-merge` v3 for conditional class composition.

## Content Collections

Defined in `src/content.config.ts` using Astro's Content Layer API with `glob()` loader. Posts are in `src/data/post/` as `.md` or `.mdx` files.

Post frontmatter: `title` (required), `publishDate`, `updateDate`, `draft`, `excerpt`, `image`, `category`, `tags`, `author`, `lang`, `metadata`.

`lang` is the language of the post (BCP 47). The site language is `zh-CN`, so a post written in another language must set it, for example `lang: en`; it is emitted as the `lang` attribute of the article, which is what screen readers and search engines use. Leave it out for posts written in the site language.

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

`src/assets/favicons/` holds the site icon. `favicon.ico` (16/32/48) serves the browser tabs and `apple-touch-icon.png` (180) the iOS home screen. `safari-pinned-tab.svg` is the monochrome copy behind the `mask-icon` link. `basin.png` (128, transparent rounded corners) is the artwork that `BrandMark.astro` renders as the logo mark in the site header, through `astro:assets`. The files are exports of one artwork and are not generated from one another, so replace the whole set together.

`public/site.webmanifest` and the three PNGs in `public/icons/` make the site installable (Android home screen, PWA). Chrome requires the manifest's `start_url` for that, so keep it. The manifest repeats the site name: update it when `site.name` changes.

## Third-party Scripts (Partytown)

`@astrojs/partytown` is wired as an **opt-in** in `astro.config.ts`, gated behind `const hasExternalScripts = false`. Set it to `true` to offload third-party scripts (e.g. Google Analytics via `analytics.vendors.googleAnalytics.partytown`) to a web worker. It is disabled by default so the base template ships no external scripts.

## Deployment

The site is deployed by Cloudflare Workers Builds: pushing to `main` builds and deploys it, usually within two or three minutes. `wrangler.jsonc` describes the Worker, which only serves `dist/` as static assets.

- The custom domain is the `routes` entry in `wrangler.jsonc` (`home.hacket.app`, `custom_domain: true`). The canonical site URL is `site.site` in `src/config.yaml`; canonical links, the sitemap, the RSS feed and Open Graph tags all derive from it. Change both together.
- Keep `"workers_dev": true`. As soon as `routes` is present, Wrangler turns the `workers.dev` address off unless this is set, and the old link stops working.
- `public/_headers` holds the response headers for the static assets.
- Validate a change to `wrangler.jsonc` with `npx wrangler@4 deploy --dry-run` and delete the `.wrangler/` folder it leaves behind.

## Content Security Policy

Astro's native CSP is **not** enabled. The site ships its policy as a response header instead: the `Content-Security-Policy` line in `public/_headers`. It allows scripts, styles, fonts and connections from this origin only, images from any HTTPS host, and frames from YouTube (privacy-enhanced) and Vimeo, which is what the `astro-embed` components use. One script host is allowed from outside: `https://static.cloudflareinsights.com`. Cloudflare injects a Web Analytics beacon from there into every HTML response as long as the zone has Web Analytics automatic setup on (it only shows up for browser requests, so a `curl` of the page never reveals it). List the host, not the file: the injected URL is `beacon.min.js/<version>`, and a CSP path has to match exactly. The beacon reports back to this origin's `/cdn-cgi/rum`, which `connect-src 'self'` covers. If you turn automatic setup off, remove the entry.

- `'unsafe-inline'` stays for scripts and styles. Astro inlines the theme bootstrap and the small client scripts, and a `_headers` file cannot carry hashes that change with every build.
- When you add a script, font, request or embed from another host, add the host to the matching directive, then check the browser console for `Content Security Policy` errors. Google Analytics, for instance, needs `https://www.googletagmanager.com` in `script-src` and `https://*.google-analytics.com` in `connect-src`.

## Verification Checklist

After changes, always verify:

1. `npm run build` succeeds
2. `npm run check` passes (`astro check`, ESLint and Prettier). `.prettierrc.mjs` sets `endOfLine: 'auto'`, so Prettier accepts the CRLF line endings that a Windows checkout produces
3. Pages render within the viewport from 320px to 1920px wide, in both dark and light mode: homepage, blog list, a post, category, tag and the 404 page. While the blog is switched off, the blog list, post, category and tag pages are not generated, so only the homepage and the 404 page are checked
4. Run axe (WCAG 2.0/2.1 A and AA, plus best-practice rules) on those pages and on the interactive states of the homepage (typed query, empty result, hover, keyboard focus). The homepage has transient states that only appear after typing
5. Move between pages with the client router (homepage, blog list, a post and back) and check that the clock restarts, the table of contents is rebuilt and no listener accumulates. While the blog is switched off, the only in-site link is the 404 page's link back to the homepage
6. Structured data describes the site it is on: blog posts emit `BlogPosting` and `BreadcrumbList` from their frontmatter, and the home page emits none (see `.agents/skills/add-structured-data.md`); anything you add must be true for your site
7. After a deploy, fetch the live HTML and look for a marker that only the new build has; do not poll for hashed asset file names

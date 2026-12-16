import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import yaml from 'js-yaml';

import { defineConfig, fontProviders } from 'astro/config';

import { unified } from '@astrojs/markdown-remark';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';

import astrowind from './vendor/integration';

import { readingTimeRemarkPlugin, responsiveTablesRehypePlugin } from './src/utils/frontmatter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Pages served as noindex must stay out of the sitemap. The sitemap integration cannot
// see a page's robots meta tag, so both sources are read here: the tag route in
// src/config.yaml ('astrowind:config' only exists once the integration has started)
// and `metadata.robots.index: false` in a post's front matter.
const siteConfig = yaml.load(fs.readFileSync(path.join(__dirname, 'src/config.yaml'), 'utf8')) as {
  apps?: { blog?: { tag?: { pathname?: string; robots?: { index?: boolean } } } };
};
const tagConfig = siteConfig.apps?.blog?.tag;
const tagNoindex = Boolean(tagConfig && tagConfig.robots?.index === false);
const tagPath = `/${tagConfig?.pathname ?? 'tag'}/`;
const postDir = path.join(__dirname, 'src/data/post');
const noindexPostSlugs = fs
  .readdirSync(postDir)
  .filter((file) => {
    if (!/\.mdx?$/.test(file)) return false;
    const frontmatter = fs.readFileSync(path.join(postDir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
    return Boolean(frontmatter && /^\s*index:\s*false\s*$/m.test(frontmatter));
  })
  .map((file) => file.replace(/\.mdx?$/, '').toLowerCase());

const hasExternalScripts = false;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

export default defineConfig({
  output: 'static',

  // Prefetch links as they enter the viewport for snappier navigations
  // (works together with <ClientRouter />, which enables prefetch by default).
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  // Native Fonts API: self-hosts + subsets + preloads Inter and JetBrains Mono and
  // generates metric-adjusted fallbacks. Injected via <Font /> in Layout.astro and
  // consumed through the `--font-inter` and `--font-jetbrains-mono` CSS variables in
  // `src/assets/styles/hacket-theme.css`.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: ['100 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],

  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.toLowerCase();
        const isNoindexPost = noindexPostSlugs.some((slug) => pathname.endsWith(`/${slug}`));
        return !isNoindexPost && !(tagNoindex && pathname.startsWith(tagPath));
      },
    }),
    mdx(),
    icon({
      // Local SVG icons (used as <Icon name="file-name" />) live next to the other assets.
      iconDir: 'src/assets/icons',
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),

    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push'] },
      })
    ),

    compress({
      // csso off on purpose: its parser doesn't understand the media range
      // syntax Tailwind v4 emits for breakpoints (`@media (width>=48rem)`) and
      // silently drops every one of those blocks — the site then renders as if
      // all `md:`/`lg:` classes were missing. lightningcss parses it correctly.
      CSS: { csso: false, lightningcss: { minify: true } },
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),
  ],

  image: {
    // Astro's default Sharp service handles local images.
    //
    // Most remote CDN images (Unsplash, Cloudinary, Imgix…) are routed by
    // src/components/common/Image.astro through `unpic`, which rewrites the
    // URL with CDN-side query parameters and serves it straight from the
    // provider — Astro never downloads it, so they don't need to be listed.
    //
    // `domains` only matters for remote URLs that fall through to Astro's
    // native <Image /> (i.e. providers Unpic can't detect, like Pixabay).
    // Listed entries are authorized to be processed by Sharp.
    // Unsplash is listed so post covers can be rendered as real 1200×626 Open Graph images.
    domains: ['cdn.pixabay.com', 'images.unsplash.com'],

    // Emit responsive styles for the native <Image layout=…> used by
    // src/components/common/Image.astro (local images). Utility classes on
    // each usage still win, since these styles use low-specificity selectors.
    responsiveStyles: true,
  },

  markdown: {
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [responsiveTablesRehypePlugin],
    }),
    shikiConfig: {
      // Code blocks follow the site theme; see the `.astro-code` rules in tailwind.css.
      // The `-default` GitHub themes are the pair closest to the old one whose every
      // token passes WCAG AA on the posts' code blocks: comments and CSS custom
      // properties fall below 4.5:1 in `github-light` / `github-dark`.
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
    },
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});

# Customize the Header

Files: `src/components/hacket/SiteHeader.astro` (markup), `src/components/BrandMark.astro` (logo and site name), `src/assets/styles/hacket-dashboard.css` (the `.hk-header*`, `.hk-brand`, `.hk-icon-btn` rules), `src/components/common/ToggleTheme.astro`.

The site header replaced the upstream AstroWind header. `PageLayout.astro` renders `<SiteHeader />` above every page but the homepage; `GlanceDashboard.astro` renders it on the homepage. `SiteFooter.astro` next to it works the same way.

## What it shows

- The brand (logo mark and `SITE.name`), linking to the home page.
- A link to the blog and an RSS link. Both appear only when the blog list route is enabled (`apps.blog.list.isEnabled` in `src/config.yaml`).
- The theme toggle, hidden when `ui.theme` ends with `:only`.

## How to change it

- Add a link: put an `<a class="hk-header-link">` (text) or an `<a class="hk-icon-btn">` (icon) inside `<nav class="hk-header-nav">`.
- Colours, sizes and the hover state: the `.hk-*` rules in `hacket-dashboard.css`.
- The header is sticky, 48px tall, with a translucent page background and a blur. `z-index: 40` keeps it above the page; the sticky table of contents on posts starts below it (`top: 5rem`).
- It has no mobile menu because it has too few links to need one. Keep it that way unless the header grows.
- The links have no "current page" style. Add one only if the header gains enough links to make it useful.

## Upstream header

`src/components/widgets/Header.astro` and `src/navigation.ts` are still in the repository, and only `LandingLayout.astro` uses them. Their styles (`#header.scroll …`, `#header.expanded …`, `.dropdown-menu …`, `[data-aw-toggle-menu] …`) stay in `tailwind.css` for that layout.

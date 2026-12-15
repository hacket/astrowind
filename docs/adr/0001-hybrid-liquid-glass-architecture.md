---
status: superseded by 0002-pure-astro-neutral-design-system.md
date: 2026-12-13
---

# 混合 Liquid Glass 架构：首页接入 React + Glisse，静态页 CSS 对齐

为全站引入类似 iOS 26 / macOS Tahoe 的 Liquid Glass（水玻璃）视觉与交互体验，同时控制博客等静态页面的运行时开销，我们在首页引入 `@astrojs/react` 与官方 `glisse` 组件库，而博客列表、文章详情、Category / Tag 与 404 等静态页面则保持纯 Astro + CSS 实现，共享同一套设计 token 与本地同源壁纸。

## Considered Options

1. **全站接入 React + `glisse`**：首页与博客的顶栏、按钮、标签、卡片全部使用 React island 渲染 `glisse` 组件。视觉与光学交互完全一致，但静态博客页面必须加载 React runtime 与 `glisse` 光学脚本，违背 Astro 静态内容页零框架开销的优势。
2. **纯 Astro / CSS / TS 自研复刻**：不引入 React，通过 CSS `backdrop-filter`、高光边框和轻量脚本模拟水玻璃。包体最小，但无法复刻 `glisse` 约 4000 行光学引擎提供的实时边缘折射、色散、跨浏览器 backdrop 像素采样及弹簧按压物理，维护成本高且效果差距明显。
3. **混合架构（当时采纳）**：仅首页 `GlanceDashboard` 迁移为 React island 并使用官方 `glisse` 组件；博客与 404 页面使用对齐 `--lg-*` / `--hacket-*` token 的纯 CSS 水玻璃样式。

## Consequences

- **主题属性双轨同步**：`glisse` 通过 `[data-theme="dark" | "light"]` 切换暗亮色，Tailwind 与现有样式通过 `html.dark` 切换。`ApplyColorMode.astro` 与主题切换控件必须同时维护 `class="dark"` 与 `data-theme`，并在 Astro `<ClientRouter />` 的 `astro:after-swap` 时重放以防 FOUC。
- **壁纸必须同源本地化**：`glisse` 依赖 `data-glisse-backdrop` 读取背景像素以在 Safari / Firefox 实现折射，因此内置多套（首版 2 套，由脚本程序化生成）暗/亮壁纸必须作为本地静态资源提供，避免跨域 CORS 限制；用户选择的壁纸偏好通过 `localStorage` 持久化并全站共享。
- **样式边界清晰**：首页交互控件改由 `glisse` 原生组件承担，不再重复手写 `backdrop-filter` 与无障碍降级媒体查询；静态博客页文章正文包裹在高对比度磨砂水玻璃容器中，确保长文与 Shiki 代码块满足 WCAG AA。

## 为什么被取代

这一版上线后站主否决了方向。调研（`discuss/astrowind-style-research.md`）的结论与 Apple HIG 一致：Liquid Glass 只适合浮在内容之上的导航层，不适合装正文。后继决定见 [ADR 0002](0002-pure-astro-neutral-design-system.md)。

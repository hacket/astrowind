---
status: accepted
date: 2026-12-14
supersedes: 0001-hybrid-liquid-glass-architecture.md
---

# 纯 Astro 的中性设计系统：首页是命令面板，博客是文字列表加目录

Liquid Glass 版本（[ADR 0001](0001-hybrid-liquid-glass-architecture.md)）被站主否决。重新调研后，全站改成 Linear 和 Vercel Geist 的做法：中性、低饱和的底色分三级海拔，每级配一级描边，强调色只点在焦点处。整站只用 Astro 和少量原生 TypeScript，不引入任何 UI 框架。

## Considered Options

1. **保留 Liquid Glass，只调细节**：继续用 React 和 `glisse`。改动最小，但方向本身有问题。磨砂容器包住正文，和长文阅读、代码块天然冲突；静态博客页还要为一个视觉外壳加载 React runtime。
2. **换一套现成的 Astro 主题或组件库**：调研过一批主题和库，多数是营销落地页风格，带各自的字体、配色和图片素材，和「个人导航起始页加博客」的用途对不上，迁移成本接近重做。
3. **纯 Astro 重写设计系统（已采纳）**：撤掉 React、`glisse` 和壁纸，自己写一套很小的 token 和组件类。首页布局和博客布局都重做，不保留原来的版式。

## Consequences

- **零框架运行时**：页面上只有 Astro 的 `<ClientRouter />` 和两份很小的客户端脚本（首页的 `glanceClient.ts`、文章的 `tocClient.ts`）。构建产物里没有 `astro-island`。
- **配色只有一个来源**：所有颜色都在 `hacket-theme.css` 的 CSS 变量里，组件和博客正文都读 token。typography 插件自带的调色板由 `tailwind.css` 里的 `.hk-prose` 覆盖掉。
- **层叠顺序有约定**：`hacket-*.css` 都进 `@layer components`，这样 `hidden`、`flex-1` 这类单类 utility 仍然盖得过它们。必须压过一切的规则（键盘焦点环、`prefers-reduced-motion`、正文配色）写在 `tailwind.css` 的层外。
- **客户端脚本在换页时重新初始化**：两份脚本都是「模块加载时执行一次，再监听 `astro:after-swap`」。不能用 `astro:page-load`，它在新页面的过渡动画结束之后才触发，动画期间时钟和目录会是空的。
- **布局**：首页是 Raycast 式双栏面板，左边分组、右边入口，时钟收成一行。博客是不带封面的文字列表。文章正文宽 65ch，80rem 起在右侧出现 sticky 目录；文章不足两节时目录不占位，正文居中。
- **顶栏和页脚全站共用**：`SiteHeader.astro` 和 `SiteFooter.astro` 取代了上游的 `widgets/Header.astro`、`widgets/Footer.astro` 和 `Announcement`。上游的 widgets 还留在仓库里，但没有任何页面渲染它们。`Layout.astro` 里的 `<Intersect />` 因此被移除了，用带 `intersect:` 类的 widget 之前要把它加回去。
- **可访问性要单独验证**：金色、分组色和半透明底色的组合很多，token 对比度用脚本算，页面用 axe 跑暗、亮两种主题和 320 到 1920 六个宽度。新增「muted 文字放在 subtle 底色上」的用法之前要重算对比度。

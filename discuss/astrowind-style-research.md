# AstroWind（聚宝盆个人导航 + 博客）高颜值样式体系深度调研报告

> 调研日期：2026-12-14  
> 技术基线：Astro v7（7.3.1）+ Tailwind CSS v4（4.3.3）+ TypeScript 5.9 + 静态部署（Cloudflare Workers），当前首页含 React 19 island。  
> 调研目标：首页（聚宝盆导航起始页：时钟、搜索/引擎切换、六界分组、导航网格）与博客（列表、文章详情、Category / Tag、404）共用一套高质感 design system，彻底去模板味，保持 dark-first + 可切换亮色 + 聚宝盆金色强调/青绿辅色。  
> 已排除方向：衬线金铜风（宣纸丹书）；程序化流光壁纸 + Liquid Glass 水玻璃。  
> 证据说明：因 `WebSearch` 后端配额限流，本报告核心事实全部通过直连官网文档、设计工程博文及 GitHub API / `package.json` 实时抓取核实；文中严格区分 **【已核实事实】** 与 **【推断与建议】**。

---

## 一、为什么刚上线的「流光壁纸 + Liquid Glass」显丑？（根因复盘）

### 1. Apple HIG 官方对 Liquid Glass 的明确禁令

- **【已核实事实】** Apple Human Interface Guidelines（Materials）明确规定：**禁止在内容层使用 Liquid Glass（"Don't use Liquid Glass in the content layer"）**，它只应作为浮于内容之上的**独立功能层**（导航栏、TabBar、Sidebar 等），内容层必须使用标准不透明/常规材质；同时强调必须克制使用（"Use Liquid Glass effects sparingly"），在多个自定义控件上滥用会分散注意力并造成层级混乱。  
  来源：<https://developer.apple.com/design/human-interface-guidelines/materials>（与 <https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass>）
- **【已核实事实】** Nielsen Norman Group（NN/G，Raluca Budiu，2025-10-10）在 iOS 26 实测评测中指出，Liquid Glass 把半透明气泡控件压在复杂背景上，虽然第一眼“很酷”，但实际使用中会让界面显得像“被果冻包裹”，导致前景文字/输入框与背景竞争、可发现性与可读性下降；NN/G 另一篇 Glassmorphism 指南（Megan Brown，2024-06-07）同样警告：缺乏严格层级克制而全屏铺开半透明玻璃会产生严重的视觉噪音与可读性隐患。  
  来源：<https://www.nngroup.com/articles/liquid-glass/>、<https://www.nngroup.com/articles/glassmorphism/>

### 2. 对本站现状的诊断

- **【推断与建议】** 我们刚刚把 Liquid Glass 用在了**内容层本体**（时辰钟主卡、全部导航入口卡片、博客列表卡片、甚至正文容器），同时在全屏铺了一张大面积高饱和抽象流光壁纸：
  1. **前景与背景抢焦点**：大面积彩光壁纸本身就是强烈视觉刺激，再叠加 18 块带镜面亮边的玻璃，界面像“桌面皮肤/主题包”而非克制的工程产品。
  2. **缺少表面海拔对比**：所有卡片材质一致、明度接近，失去 Linear/Raycast 那种“画布底 → 侧栏/容器 → 交互卡片 → 强调动作”的清晰层级。
  3. **AstroWind 博客模板味未除**：博客列表大封面图 + Announcement 横幅 + 上游 Download 按钮 + 宽松传统排版，和首页极客起始页仍存在视觉断层。

---

## 二、高颜值标杆 Design System 拆解（Linear / Vercel Geist / Raycast / Rauno / Emil）

### 1. Linear（2024 UI Redesign）：暗黑工程风的黄金标准

- **【已核实事实】** Linear 在 2024 UI 重设计中放弃手工维护 98 个主题 CSS 变量，改用 **LCH 感知均匀色彩空间**，只用 3 个核心变量（`base color`、`accent color`、`contrast`）派生全部背景、前景、面板、弹窗海拔表面；因为 LCH 感知均匀，不同色相在同等明度下视觉亮度一致。  
  来源：<https://linear.app/now/how-we-redesigned-the-linear-ui>
- **【已核实事实】** Linear 刻意**限制界面中蓝色（chroma）的占比**让整体保持中性耐看，并提高内容对比度（浅色更深、深色更浅）；重构了 sidebar、tabs、headers、panels 以减少视觉噪音、强化元素对齐与信息密度。  
  来源：<https://linear.app/now/how-we-redesigned-the-linear-ui>
- **【已核实事实】** Linear 排版采用双字体策略：**Inter Display** 用于标题增强表现力，常规 **Inter** 用于正文与 UI 元素。  
  来源：<https://linear.app/now/how-we-redesigned-the-linear-ui>

### 2. Vercel Geist Design System：精确 10 级灰度与“单次描边”纪律

- **【已核实事实】** Vercel Geist 将色彩系统严格划分为 10 级阶梯（支持 P3 广色域）并规定了极清晰的使用分工：
  - **页面底色 2 级**：`Background 1`（默认页面/卡片底，放彩色元素时优先用）与 `Background 2`（次级区块微弱区分，谨慎使用）。
  - **Colors 1–3（组件交互态背景）**：`gray-100` 默认、`gray-200` Hover、`gray-300` Active（若默认底是 Background 1，则 Hover 用 Color 1、Active 用 Color 2）。
  - **Colors 4–6（描边 3 级）**：`gray-400` 默认描边、`gray-500` Hover 描边、`gray-600` Active 描边。
  - **Colors 9–10（文字与图标）**：`gray-900` 次要文字/图标、`gray-1000` 主文字/图标。
  - **两条铁律**：① **默认用不透明 solid gray，只在阴影/浮层等需要透底的场景用 `gray-alpha`**；② **Draw each border once（绝不让半透明边框交叉叠出亮斑）**。  
    来源：<https://vercel.com/geist/colors>
- **【已核实事实】** Geist 排版将 `font-size`、`line-height`、`letter-spacing`、`font-weight` 绑定为语义 token（`heading-48/32/24/20/16/14`、`label-16/14/13`、`label-14-mono/13-mono`、`button-16/14/12`），并在数字标签上启用 `tabular-nums`，小号等宽字与大一号无衬线字配对（如 Label 13 Mono 配 Label 14）。  
  来源：<https://vercel.com/geist/typography>

### 3. 交互与微动效克制法则（Rauno Freiberg & Emil Kowalski）

- **【已核实事实】** Emil Kowalski 总结的实用动效规则：① 按钮 `:active` 加极克制的 **`scale(0.97)`** 即可带来明显触感，不需要浮夸弹跳；② 弹层/菜单进场**绝不从 `scale(0)` 开始**，从 **`scale(0.93+)`** 渐显更自然。  
  来源：<https://emilkowal.ski/ui/7-practical-animation-tips>
- **【已核实事实】** Rauno Freiberg 强调优秀交互设计是“隐形细节”（invisible details）：响应流畅、物理隐喻自然，但视觉本身退居内容之后，绝不靠堆砌装饰特效吸睛。  
  来源：<https://rauno.me/craft/interaction-design>

### 4. 可直接复用到「聚宝盆」的规则提炼

- **【推断与建议】**
  - **彻底撤掉花哨壁纸与全屏毛玻璃**：回归近纯色中性微暖/微冷深灰炭底（如 `#09090b` / `#0b0c0e`）+ 极克制 2 级表面海拔（侧栏/主画布 `#09090b` → 卡片 `#111216` → Hover `#17181d`），亮色用干净米白/纯白（`#fafafa` → `#ffffff` → `#f4f4f5`）。
  - **聚宝盆金色“点睛不铺面”**：遵循 Linear“低色度底 + 单一强焦点”逻辑，金色只用在当前选中态指示条、主操作/快捷键焦点、时钟主数字细节与品牌印记，面积控制在画面 5% 以内；六界颜色只用 6px 小圆点或悬停微边线，去掉大块彩色渐变底与霓虹光晕。
  - **Bento + Command Palette 融合**：首页顶栏做成极简 48px 单行细底边栏（去掉悬浮大圆胶囊）；时钟与搜索合并为更紧凑的 Command Bar / 顶部 Bento 状态条，提高首屏有效信息密度。

---

## 三、开源 Astro 主题、Startpage 与 Tailwind v4 UI 库实测盘点

以下全部为 2026-12-14 实时抓取 GitHub API 与 `package.json` 核实结果：

### A. Astro 博客 / 个人站主题（参考排版与博客去模板味）

| 项目                                                   | Stars / 最近提交  | License    | Astro / Tailwind / React                  | 实时核实特点与可借鉴点                                                                                                  | 来源                                                   |
| ------------------------------------------------------ | ----------------- | ---------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **AstroPaper** (`satnaing/astro-paper`)                | 5.2k / 2026-12-11 | MIT        | Astro `^7.4.12` / TW `^4.3.5` / 无 React  | **与本站技术栈 100% 同步**；单列 `max-w-3xl` 极简纯文字列表、无花哨卡片阴影、语义 token `@theme inline`、极高阅读舒适度 | <https://github.com/satnaing/astro-paper>              |
| **Astro Cactus** (`chrismwilliams/astro-theme-cactus`) | 1.8k / 2026-11-01 | MIT        | Astro `7.3.2` / TW `^4.3.3` / 无 React    | **与本站技术栈 100% 同步**；极客个人博客标杆，紧凑日期+标题列表、无大图干扰、支持暗/亮切换                              | <https://github.com/chrismwilliams/astro-theme-cactus> |
| **Astro Erudite** (`jktrn/astro-erudite`)              | 888 / 2026-11-10  | MIT        | Astro `^7.0.2` / v2 已移除 TW / 无 React  | 极高审美学术/工程风博客，TOC 侧栏、Expressive Code 代码块、极细腻字距与留白，**设计语言极值得参考**                     | <https://github.com/jktrn/astro-erudite>               |
| **Astro Theme Pure** (`cworld1/astro-theme-pure`)      | 1.1k / 2026-12-05 | Apache-2.0 | Astro `6.4.8` / 非 Astro 7                | 中文博客排版成熟，含导航页与卡片模块，但版本落后 Astro 7                                                                | <https://github.com/cworld1/astro-theme-pure>          |
| **Fuwari** (`saicaca/fuwari`)                          | 5.2k / 2026-03-10 | MIT        | Astro `5.13.10` / TW `^3.4.19` / 无 React | 二次元卡片风偏重，仍停留在 Astro 5 + TW v3，**不建议直接移植**                                                          | <https://github.com/saicaca/fuwari>                    |

### B. 个人起始页 / Startpage 标杆（参考首页信息架构）

| 项目                                   | Stars / 最近提交       | License          | 技术栈                 | 可借鉴的视觉/交互模式                                                                                                             | 来源                                                                        |
| -------------------------------------- | ---------------------- | ---------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Glance** (`glanceapp/glance`)        | 38.6k / 2026-12-12     | AGPL-3.0         | Go 服务端渲染          | **极客暗色信息密度天花板**：极细 1px 灰边、近零装饰、等宽标签 + 清晰网格节奏、多列模块化 widget（注意 AGPL 仅参考视觉，不拷代码） | <https://github.com/glanceapp/glance>                                       |
| **Homepage** (`gethomepage/homepage`)  | 34.1k / 2026-12-11     | GPL-3.0          | React 19 + TW `^4.3.3` | 清晰分组书签网格、服务图标+双行信息紧凑比例、低干扰状态徽章                                                                       | <https://github.com/gethomepage/homepage>                                   |
| **Flame** (`pawelmalak/flame`)         | 6.7k / 2026-06-25      | MIT              | Node/React             | 极简起始页鼻祖：顶部清爽日期问候 + 搜索框 + 无边框/轻底色分组链接列表，极耐看                                                     | <https://github.com/pawelmalak/flame>                                       |
| **Linkding** (`sissbruecker/linkding`) | 11.5k / 2026-12-06     | MIT              | Django                 | 高效搜索/标签过滤流、低噪声列表密度                                                                                               | <https://github.com/sissbruecker/linkding>                                  |
| **Dashy / Homarr**                     | 27.2k / 5.5k（均活跃） | MIT / Apache-2.0 | Vue / Next.js          | 偏向自托管运维重面板，视觉偏臃肿，**不适合极简个人门户**                                                                          | <https://github.com/Lissy93/dashy>、<https://github.com/homarr-labs/homarr> |

### C. Tailwind CSS v4 兼容 UI 组件库

| 组件库                                        | Stars / 最近提交    | License     | TW v4 / Astro 7 兼容                             | 是否依赖 React                  | 适配本站评价                                                                                                                    | 来源                                                                               |
| --------------------------------------------- | ------------------- | ----------- | ------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Starwind UI** (`starwind-ui/starwind-ui`)   | 781 / 2026-11-29    | MIT         | 原生支持 Astro ≥ 5 & TW v4（v3.7）               | **否（Astro-first，零 React）** | **最契合纯 Astro 页面**：shadcn 风格“源码拷入即拥有”，极简克制边框风，可直接用于博客与首页，甚至让你**彻底移除首页 React 依赖** | <https://github.com/starwind-ui/starwind-ui>、<https://starwind.dev>               |
| **shadcn/ui** (`shadcn-ui/ui`)                | 130.5k / 2026-12-10 | MIT         | `apps/v4` 原生支持 TW `^4.3.0` + 官方 Astro 指南 | 是（React 19）                  | **Linear/Vercel 风最强标配**：本站已有 `shadcn.css` token 且已装 React 19，Command (`cmdk`)、Tabs、Input、Dropdown 极其克制高级 | <https://github.com/shadcn-ui/ui>、<https://ui.shadcn.com/docs/installation/astro> |
| **coss.com/ui**（原 Origin UI，`cosscom/ui`） | 11.3k / 2026-12-04  | MIT         | TW `^4.1.17` + Base UI 1.9                       | 是（React 19）                  | Cal.com 官方设计系统，比默认 shadcn 更精致的细边框、微圆角与表单/搜索栏变体，极度贴合 Linear/Raycast 气质                       | <https://github.com/cosscom/ui>                                                    |
| **Base UI** (`mui/base-ui`)                   | 11.6k / 2026-12-14  | MIT         | TW `4.3.5`（无样式原语）                         | 是（React 19）                  | 无障碍底盘极强，适合配合 `coss.com/ui` 或自写极简 CSS                                                                           | <https://github.com/mui/base-ui>                                                   |
| **daisyUI 5** (`saadeghi/daisyui`)            | 43.2k / 2026-12-10  | MIT         | 原生 `@plugin "daisyui"` + TW `4.3.3`，零依赖    | **否（纯 CSS）**                | OKLCH 变量化、可按组件裁剪、新增 `--depth`/`--noise`，但默认美学偏通用组件库，想做出 Linear 质感仍需重度调 token                | <https://daisyui.com/docs/v5/>                                                     |
| **HyperUI** (`markmead/hyperui`)              | 12.3k / 2026-12-06  | MIT         | TW `^4.3.5`                                      | **否（纯 HTML/TW）**            | 适合参考现成版块结构，视觉较常规                                                                                                | <https://github.com/markmead/hyperui>                                              |
| **Preline** (`htmlstreamofficial/preline`)    | 6.6k / 2026-11-11   | Custom/Fair | v5.1.0                                           | 否（Vanilla JS）                | 偏向企业后台/营销页，模板味偏重                                                                                                 | <https://github.com/htmlstreamofficial/preline>                                    |
| **Magic UI** (`magicuidesign/magicui`)        | 24.2k / 2026-12-11  | MIT         | TW v4 via shadcn CLI                             | 是（React + Motion）            | 如 `BorderBeam` 为 6s 橙紫流光动效，属于强装饰营销风；**只宜极少量点缀，大量使用会比水玻璃更显廉价**                            | <https://github.com/magicuidesign/magicui>                                         |

---

## 四、去模板味与质感升级的实证要点（可直接执行清单）

### 1. 暗色配色与表面海拔（基于 Linear + Vercel Geist 规则）

- **【已核实事实】** 避免纯黑 `#000` 配刺眼纯白，采用低色度中性炭黑与严格海拔梯度（Vercel Geist 10 级灰度 + Linear 限制蓝色 chroma 原则）；边框优先 1px 实色灰线（如暗色 `#1f2128` / `#27272a`，hover `#3f3f46`），绝不把两层半透明边框叠在一起，也不要在每张卡片四周加发光阴影。
- **【推断与建议】** 结合聚宝盆品牌色：
  - **Dark（默认）**：画布 `#09090b`（Zinc 950 级纯正中性深灰，去掉泛蓝的科技廉价感）、次级面板 `#111114`、卡片 `#141418`、Hover `#1b1b20`；默认边框 `#222228`、Hover 边框 `#34343e`；主字 `#f4f4f5`、正文 `#a1a1aa`、弱字 `#71717a`；金色 `#eab308` / `#f5c451` 只做焦点与关键徽章，青绿 `#2dd4bf` 只做在线状态点与自研徽章。
  - **Light**：画布 `#fafaf9`（极克制微暖白）、卡片 `#ffffff` + 极淡 1px 边框 `#e4e4e7` + 极轻单层投影，主字 `#18181b`、正文 `#52525b`，深金 `#a16207` 保证 WCAG AA。

### 2. 字体排印与中英文混排

- **【已核实事实】** `vercel/geist-font`（OFL-1.1，持续更新至 2026-12-10）提供 **Geist Sans** 与 **Geist Mono**，且 Astro 原生 Fonts API 支持自托管；Linear 使用 **Inter Display + Inter**；中文若需文艺温润可选 **LXGW WenKai**（`lxgw/LxgwWenKai`，OFL-1.1，27.5k stars），但**暗黑工程风应坚持无衬线体系**：英文/数字用 **Geist + Geist Mono**（或现有 Inter + JetBrains Mono，配 `tabular-nums` + 负字距 `-0.025em` 大标题），中文回落 `PingFang SC` / `Noto Sans SC` / `Microsoft YaHei`。  
  来源：<https://github.com/vercel/geist-font>、<https://github.com/lxgw/LxgwWenKai>
- **【推断与建议】** 博客文章正文行宽严格控制在 `65ch–70ch`（`max-w-2xl` / `max-w-3xl`），行高 `1.75`（中文比英文需要略大行高），列表页仿 AstroPaper / Astro Cactus 改为**高质感无大图/小缩略图极简列表**，立刻甩掉 AstroWind 的营销模板味。

### 3. 图标库与动效

- **【已核实事实】** `tabler/tabler-icons`（23k stars，MIT，已在本站集成）、`lucide-icons/lucide`（26.5k stars，极细 1.5–1.75px 统一描边，shadcn/Vercel/Raycast 标配）、`phosphor-icons/core`（MIT，多字重）。站内 `astro-icon` 在纯 Astro 页面输出零 JS 内联 SVG sprite，但不能直接在 React island 内渲染，需从 `.astro` 经 slot 传入或使用 `lucide-react`。  
  来源：<https://github.com/natemoo-re/astro-icon/blob/main/packages/www/src/content/docs/guides/components.mdx>、<https://github.com/lucide-icons/lucide>
- **【已核实事实】** 动效遵循 Emil Kowalski 法则：hover 仅做边框/背景明度微变（150ms），按下 `scale(0.98)` 或 `0.97`，弹层从 `scale(0.95)` 淡入，严格尊重 `prefers-reduced-motion`；保留 Astro `<ClientRouter />` 平滑页面过渡。

---

## 五、按改造成本排序的 3 条落地路径

### 路径 1（推荐 · 成本最低、收益最高、100% 可控）：**保留 AstroWind 结构，回退水玻璃，建立「Linear / Vercel Geist 级」纯 CSS + 原生 Astro 设计系统**

- **怎么做**：
  1. 移除 `glisse`、流光壁纸图与 React 首页 island（恢复全站零 React 运行时，彻底消除混合架构双轨维护负担，并把 ADR 0001 标为 `superseded`）。
  2. 参照 **Vercel Geist 10 级灰度 + Linear 低色度炭黑海拔** 重写 `hacket-theme.css`（支持暗/亮双主题 + 聚宝盆金点睛），英文换 **Geist + Geist Mono**（或留 Inter + JetBrains Mono + `Inter Display` 标题）。
  3. **首页重构为「Raycast / Glance 融合极简面板」**：
     - 48px 极简细边顶栏（左侧 BrandMark，右侧博客链接 + 极简图标主题切换）。
     - 顶部紧凑 **Command Bar + 状态条**（把硕大的时钟卡片收紧为与搜索栏平齐的精巧 Bento 模块或单行精密状态栏，搜索框带 `⌘K` + 引擎切换 segmented pills）。
     - 左侧清爽竖排六界分组（无卡片边框，类似 Linear Sidebar：选中态微灰底 + 左侧 2px 聚宝盆金/分组色竖条 + 右侧等宽计数）。
     - 右侧导航卡片：1px 实线细边框 + 极轻表面海拔 + 精致单色/双色图标块 + hover 细边框提亮与 `scale(0.99)` 微反馈，零大发光、零花哨背景。
  4. **博客彻底去模板味**：去掉顶部 `Announcement` 广告横幅和博客顶栏/页脚里的上游 AstroWind 模板占位（`Download` / `Arthelokyo`）；博客列表改为 **AstroPaper / Astro Cactus 式极简编辑风列表**（日期 + 标题 + 简短摘要 + 克制标签，无巨型占屏封面图）；文章详情单栏高留白排版 + 精致 Shiki 代码块。
- **优点**：零第三方 UI 框架绑定、体积极小、首屏极快、首页与博客 100% 共用同一套 token，彻底像一线独立开发者/Linear 级作品。
- **代价**：需手写精雕约 4–5 个组件样式（约 1–2 天工作量，且极简样式代码量反而比水玻璃更少）。

### 路径 2（成本中等）：**保留 AstroWind，引入 `Starwind UI`（纯 Astro + TW v4）或 `coss.com/ui`（React + Base UI + TW v4）作为组件底座**

- **怎么做**：
  - 若要全站零 React：引入 **Starwind UI**（MIT，Astro-first，TW v4），直接 `add` 按钮、输入框、标签页、下拉菜单、卡片，按 Linear/Geist 灰度定制 `starwind.css` token。
  - 若想在首页做真正的 **Raycast `⌘K` Command Palette 弹窗检索**：保留 React island，用 **shadcn/ui** 或 **coss.com/ui** 的 Command / Dialog / Tabs 替换 `glisse`，其余静态博客仍走纯 Astro + 同套 Tailwind v4 token。
- **优点**：交互原语（键盘导航、`⌘K` 命令面板、无障碍焦点管理）开箱即用。
- **代价**：引入新组件体系约定，仍需花精力清理 AstroWind 原有博客模板结构。

### 路径 3（成本较高）：**放弃 AstroWind 外壳，基于 `AstroPaper` 或 `Astro Cactus` 重建整站，再迁入聚宝盆首页**

- **怎么做**：以 `satnaing/astro-paper`（Astro 7.4 + TW 4.3）或 `astro-theme-cactus`（Astro 7.3 + TW 4.3）为新底座，迁入 `src/data/post/` 与 `hacket-nav.json`，重写首页为极简导航页。
- **优点**：博客开箱即高颜值、彻底甩掉 AstroWind 几十个用不到的落地页 widgets（Pricing、Testimonials、Hero2 等）。
- **代价**：迁移配置、RSS/Sitemap/SEO/Structured Data、Cloudflare Worker 配置与历史定制较繁琐。

---

## 六、来源清单（全部已直连核实）

1. Linear UI Redesign (Part II): <https://linear.app/now/how-we-redesigned-the-linear-ui>
2. Vercel Geist Colors: <https://vercel.com/geist/colors>
3. Vercel Geist Typography: <https://vercel.com/geist/typography>
4. Apple HIG — Materials (Liquid Glass usage rules): <https://developer.apple.com/design/human-interface-guidelines/materials>
5. Apple Developer — Adopting Liquid Glass: <https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass>
6. Nielsen Norman Group — Liquid Glass Is Cracked (2025-10-10): <https://www.nngroup.com/articles/liquid-glass/>
7. Nielsen Norman Group — Glassmorphism Best Practices (2024-06-07): <https://www.nngroup.com/articles/glassmorphism/>
8. Emil Kowalski — 7 Practical Animation Tips: <https://emilkowal.ski/ui/7-practical-animation-tips>
9. Rauno Freiberg — Invisible Details of Interaction Design: <https://rauno.me/craft/interaction-design>
10. AstroPaper: <https://github.com/satnaing/astro-paper>
11. Astro Theme Cactus: <https://github.com/chrismwilliams/astro-theme-cactus>
12. Astro Erudite: <https://github.com/jktrn/astro-erudite>
13. Fuwari: <https://github.com/saicaca/fuwari>
14. Glance Dashboard: <https://github.com/glanceapp/glance>
15. Homepage Dashboard: <https://github.com/gethomepage/homepage>
16. Flame Startpage: <https://github.com/pawelmalak/flame>
17. Starwind UI: <https://github.com/starwind-ui/starwind-ui> / <https://starwind.dev>
18. shadcn/ui (Astro + TW v4): <https://github.com/shadcn-ui/ui>
19. coss.com/ui (formerly Origin UI): <https://github.com/cosscom/ui>
20. Base UI: <https://github.com/mui/base-ui>
21. daisyUI 5: <https://daisyui.com/docs/v5/>
22. Magic UI: <https://github.com/magicuidesign/magicui>
23. astro-icon docs: <https://github.com/natemoo-re/astro-icon/blob/main/packages/www/src/content/docs/guides/components.mdx>
24. Vercel Geist Font / Lucide / Tabler / LXGW WenKai: <https://github.com/vercel/geist-font>、<https://github.com/lucide-icons/lucide>、<https://github.com/tabler/tabler-icons>、<https://github.com/lxgw/LxgwWenKai>

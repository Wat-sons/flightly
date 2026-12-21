# FLIGHTLY V2 — AERIAL JOURNAL / 空中旅行手札

日期：2026-12-21（Asia/Shanghai）
范围：FLIGHTLY 独立项目的视觉升级——Anime Aviation / Aerial Journal。
定位：**Track your routes. Find your moment.**

![AERIAL JOURNAL overview](screenshots/overview-journal.png)

## 1. 设计方向

FLIGHTLY 从「AERIAL — 数字旅行图集」升级为「AERIAL JOURNAL — 空中旅行手札」：

- **65% 航空产品界面**：航线、观测票价、目标价、采集日志和真实图表保持完整、可读、可操作。
- **25% 二次元插画**：原创领航员 AERO、舷窗日落、云层和机场小插画只出现在明确的位置，不覆盖数据。
- **10% 装饰元素**：登机牌、城市印章、邮戳、纸张颗粒、细线和航空杂志式编号。

它与 WAT—SONS / LAB 的关系：

| | WAT—SONS / LAB | FLIGHTLY |
| --- | --- | --- |
| 性格 | 冷静、实验、编辑式、非对称 | 温柔、明亮、浪漫、有故事感 |
| 版式 | 项目索引与实验展板 | 旅行手札 + 精致数据终端 |
| 重点 | 展示全部项目 | 航班价格观测与个人航线 |
| 共同点 | 清晰的排版、原创设计、真实截图、不过度装饰 | 同左 |

不是传统「动漫少女 + 蓝色科技后台」，也不是把角色贴在普通 Dashboard 上。

## 2. 色彩系统

新 token 写入 [`tailwind.config.js`](../tailwind.config.js) 与 [`src/index.css`](../src/index.css) 的 CSS 变量：

| 语义 | Token | 色值 | 用途 |
| --- | --- | --- | --- |
| 天空 | `sky` / `ocean` | `#DCEEF5` | 地图海洋、窗口、天空层 |
| 云白 | `cloud` / `paper` | `#F8FAFC` | 页面底、浅色表面 |
| 纸白 | `paper`（暖纸） | `#FFFDF8`–`#FBF6EC` | 登机牌、手札卡片、抽屉 |
| 午夜蓝 | `ink` / `midnight` | `#263B55` | 正文、深色数据面板、按钮 |
| 深文字 | `ink` | `#263B55` | 标题与数据（不用纯黑） |
| 晨光珊瑚（软） | `peach` | `#F29B87` | 插画、云层、价格面积 |
| 珊瑚（功能） | `coral` | `#D66B59` | 强调文字、按钮、选中态（由柔珊瑚压深，保证可读） |
| 柔和金黄 | `highlight` | `#F3D38A` | 深色面板的图例、目标线、日期 |
| 深金 | `gold-deep` | `#B8934A` | 浅色背景上的金色细节 |
| 监测青 | `teal` | `#4E91A4` | “监测中”、航线次要层级 |
| 下跌 / 上涨 | `down` / `up` | `#2F7D5F` / `#C65B4C` | 价格语义（保留绿跌红涨的清晰度） |

背景不再使用纯色：页面是「天空 → 纸白 → 暖纸」的柔和渐变，叠加 3.5% 纸张颗粒；地图与深色价格面板使用午夜蓝/天空蓝对比，保证专业感。

## 3. 字体

| 角色 | 字体 | 使用 |
| --- | --- | --- |
| 界面 / 品牌 | Manrope | 导航、按钮、品牌字标 |
| 正文 | Inter + PingFang SC / Microsoft YaHei | 段落、说明 |
| 数据 / 代码 | IBM Plex Mono | 价格、机场代码、日期、观测时间、日志 |
| 手札标题 | Cormorant Garamond（拉丁）+ ZCOOL XiaoWei（中文）+ Songti 回退 | Hero 标题、页面标题、章节标题、登机牌航线、AERO 卡片标题 |

字体全部通过 `@fontsource` 自托管；不请求在线字体。新增：

- `@fontsource/cormorant-garamond`（latin 500/600 + italic）
- `@fontsource/zcool-xiaowei`（简体中文 400，2.1MB woff2，仅标题使用；浏览器按需下载）

标题使用衬线 + 大字距与期刊式编号；数字、机场代码、数据和按钮保持现代无衬线/等宽，避免“为了二次元牺牲专业感”。

## 4. 版式与视觉母题

- **舷窗 / 拱窗**：Hero 右侧是 760×860 的原创日落舷窗插画；Boot、空态、助手卡片复用同一扇窗。
- **登机牌**：Hero 右下叠放真实数据登机牌：航线、城市、出发日期、当前观测价、最近观测时间、监测状态；整张票可点击进入航线档案。只使用真实数据，包含“观测票价 · 非可订报价”说明。
- **机场代码印章**：`TYN` / `FOC` 等用双线边框的印章式标签；旁边出现 AERO 的城市印章小插画（太原、福州、武汉、厦门、石家庄）。
- **航线手账**：Tracked Routes 变成横向手账条目：编号、城市印章、机场代码印章、虚线航线、当前价、目标价、历史低、最近观测和操作按钮；选中行有珊瑚色书签线。
- **手札章节**：`01 — LIVE ATLAS`、`02 — ROUTE LEDGER`、`03 — PRICE NOTES`，大号衬线编号 + 细线分隔；不是一列同款圆角白卡。
- **邮戳 / 贴纸**：`AERO · VOL. 01`、`AERO · WAITING`、`OBSERVED ONLY` 等圆形/虚线邮戳，低对比度，不抢数据。
- **夜晚数据台**：价格折线、对比图、档案抽屉和 Rules 3-step 面板使用午夜蓝底 + 金色/珊瑚层次，与白天手札形成对照。

## 5. 页面映射

### Overview — 航线图集

1. **Hero**：左侧 AERIAL JOURNAL 第 01 卷、主标题「让每一次出发，都遇见更好的价格。」、副标题 `Track your routes. Find your moment.`、真实数据摘要（监测中航线 / 最近观测 / 当前最低）、AERO 读价、`EXPLORE ROUTES` 与 `READ PRICE NOTES`；右侧 AERO welcome + 真实登机牌。
2. **01 / LIVE ATLAS**：实时航线图集。保留全部地图交互与动画；地图进入视口后才播放完整 activation（见 Motion）。
3. **02 / ROUTE LEDGER**：Tracked Routes 手账列表；点击行或机场代码切换选中航线。
4. **03 / PRICE NOTES**：选中航线价格图 + 全部航线对比。

### Routes — Route Studio

- 页头右侧 AERO searching：“AERO 正在整理你的航线手账”，显示真实的工作副本数量与启用数。
- 保留导入/导出/添加/删除/暂停/编辑目标价；三步骤发布说明改为午夜蓝手札卡片。
- 空列表使用 AERO empty。

### Analytics — Price Intelligence

- 页头标题「价格分析」；路线标签变成带城市印章的票根。
- 选中航线右侧放置 AERO analyzing 助手：读价来自真实最新价、变化、区间、样本数；不预测。
- 价格折线面积改为柔和珊瑚渐变，当前价/最低/均价/最高/目标保持清晰；机场印章与日期在标题区。
- 观测日志与采集日志为手札纸张；图表不被插画覆盖。

### Route Detail / Drawer / Settings

- 详情页：城市印章 + 大号衬线机场代码 + 午夜蓝价格卡；沿用同一图表与日志。
- 抽屉：从右侧展开的档案，保留 enter/exit 动效；标题改为手札衬线。
- 设置：保留数据源、工作副本、动效（reduced-motion 诊断/覆盖）、前端资源名。

### Boot / Empty / Error

- Boot：静态 HTML 舞台，首帧即含内联 AERO waiting、云层、日落与真实文件读取；只覆盖真实加载时间。
- Empty：无航线地图、Analytics 无数据、Route Studio 空台账、价格图无观测均使用 AERO empty；文案明确“不估算、不补趋势”。
- Error：ATLAS OFFLINE 使用 AERO waiting，保留重试与语言切换。

截图：[Overview](screenshots/overview-journal.png)、[Atlas](screenshots/overview-journal-atlas.png)、[Routes](screenshots/routes-journal.png)、[Analytics](screenshots/analytics-journal.png)、[Mobile](screenshots/mobile-journal.png)、[Boot](screenshots/boot-journal.png)、[Boot mobile](screenshots/boot-journal-mobile.png)、[AERO sheet](screenshots/aero-character-sheet.png)。

## 6. 动态设计

- Hero 文字分层 `hero-rise`；AERO 7.5s 轻微浮动（`aero-float`），云层 44–64s 缓慢漂移（`cloud-drift`）；不做全屏粒子/持续闪烁。
- 地图完整 Route Activation 只在首次加载且地图进入视口后播放；章节滚动到图集才触发，不被 Hero 遮挡播放。返回 Overview 使用 `return`，切航线使用 `focus`，结束自动 `idle`。
- 价格真实变化时才滚动数字、闪动；地图保持 `idle`，不重播地图动画。
- 航线切换：选中行出现珊瑚书签线，地图 focus 重绘选中航线/飞机/气泡，图表重新揭示。
- AERO analyzing 卡片角上有一个 9s 旋转的小雷达；只用于分析场景。
- `prefers-reduced-motion`：Boot 静态、Hero/云层/AERO 浮动/雷达/地图/页面转场/数字滚动全部落到终态；系统状态与设置入口保持可见。

更完整的时间线与验收见 [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md)。

## 7. 数据诚实性

- Hero 登机牌的航线、城市、出发日期、当前价、观测时间、状态全部来自 `routes.json` / `latest.json` / `analytics.json`；城市名来自本地机场目录。
- AERO 读价由当前选中/最低价航线的真实历史计算；“暂无票源”、待扫描、暂停、采集失败均按真实状态显示。
- AERO 的“天空/日落/雷达/纸飞机”是插画氛围，不代表实时库存或航班状态。
- 没有新增订票、搜索、支付、价格预测功能。
- 目标价当前 5 条航线均为 `null`；界面不会为了“填满手札”显示假目标价。
- 演示截图来自真实本地/线上数据；测试中只通过 CDP 临时替换响应，不修改仓库采集数据。

## 8. 资源与构建

```text
public/anime/…              自制 SVG 角色、天空、城市印章、图标（见 AERO_CHARACTER.md）
scripts/generate-aero-assets.mjs   角色与装饰 SVG 生成脚本
src/lib/assets.ts           assetUrl()
vite.config.ts              journalPublicDir（dev 服务 + build 复制）与 inlineAeroBootArt
src/components/             JournalHero、AeroAssistant、CityStamp、SectionHeading、BrandMark 等
```

`npm run build` 产出 `dist/anime/**`；GitHub Actions 部署会带上。资源全部相对路径，兼容项目页 `/flightly/`。

## 9. 与主站同步

改版完成后，用主站的真实截图管线重新采集 `flighty`：

```powershell
cd 'D:\Claude Code project\projects\项目主站'
npm run capture:previews -- --project=flighty
```

再把 `src/data/projects.ts`、`src/i18n/projectCopy.ts` 中的名称、描述、摘要、日期与 verification 文字更新为 AERIAL JOURNAL 版本，运行主站 typecheck / unit / e2e 后提交。主站继续展示 Flightly 的真实截图，不另画模拟 UI。

## 10. 已知边界

- AERO 是原创矢量角色，不是 AI 生成照片级插画；目标是统一、可维护、可延展的旅行手札视觉。
- ZCOOL XiaoWei 只覆盖简体中文，繁体/生僻字会回退宋体/系统衬线；英文标题使用 Cormorant Garamond。
- 页面仍为 SPA 哈希路由；顶层切换会重挂载页面，地图靠 `return` 与视野记忆保持连续性。
- 移动端 Hero 仍较长（约 1276px 高），因为保留了完整文案、真实数据摘要、AERO 与登机牌；地图在首屏下方，需要滚动或点击“查看实时航线图集”。
- `prefers-reduced-motion` 下角色与云层保持静态；这是有意的无障碍行为，不是动画失效。

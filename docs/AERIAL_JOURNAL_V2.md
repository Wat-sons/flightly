# FLIGHTLY V2 — AERIAL JOURNAL / 空中旅行手札

日期：2026-12-24（Vol. 02.1；Vol. 02 初版 2026-12-22，初版 2026-12-21）
范围：FLIGHTLY 独立项目的视觉升级——Anime Aviation / Aerial Journal。
定位：**Track your routes. Find your moment.**

![AERIAL JOURNAL overview](screenshots/overview-journal.png)

> **Vol. 02.1 修正（2026-12-24）**：用户反馈“加载动画的女角色太成熟，而且进入主页的女角色和加载的角色画风不一样”。原因是 Boot 的 `waiting.webp` 来自另一张单独生成的侧脸母版。现在**五个状态全部从同一张 `welcome-master.webp` 裁切**；角色年龄感回调为**二十岁出头的年轻领航员**（清爽、有朝气、从容），保留 Vol. 02 的蓝天/海军蓝/暖橙配色、超大 FLIGHTLY 字标与参考构图，不回到“太糖”的粉嫩领结路线。详见 [`AERO_CHARACTER.md`](AERO_CHARACTER.md)。

## 1. 设计方向（Vol. 02）

初版 AERO 使用浅蓝发、珊瑚领结的扁平矢量，被反馈“太糖”。Vol. 02 根据用户给出的两张参考图重构**构图与气质**，同时保留 FLIGHTLY 的真实数据、功能与手札身份：

- **左侧大字标 + 右侧年轻 AERO 主视觉**：超大 `FLIGHTLY`（Manrope 800，紧字距）→ `AERIAL JOURNAL` 细字距副标 → 粗体中文主标题 → 英文副题 → 真实数据摘要；右侧是年轻 AERO 的机场舷窗主视觉，从右侧铺开并渐隐入天空。
- **参考图只作方向**：左侧文字/右侧人物/机场舷窗/蓝天/暖橙强调的构图与情绪来自用户参考；没有复制参考图中的人物、Logo、UI 或文字，也没有把参考图输入生成模型。
- **65% 航空产品界面 / 25% 二次元插画 / 10% 装饰**：真实航线、观测票价、目标价、采集日志与图表保持完整可读；AERO 不遮挡数据。
- **从“糖水手札”到“清爽航空杂志”**：浅蓝发/珊瑚领结/粉色滤镜/大圆角粉卡移除；改为**深栗棕长发、白/海军蓝飞行夹克、白色耳机、登机牌、机场塔台与跑道、蓝天与积云**。暖橙替代粉珊瑚成为唯一行动强调色，金色只做晨光细节。
- **不是传统动漫少女 + 蓝色科技后台**，也不是把角色贴在普通 Dashboard 上。

| | WAT—SONS / LAB | FLIGHTLY / AERIAL JOURNAL |
| --- | --- | --- |
| 性格 | 冷静、实验、编辑式、非对称 | 明亮、从容、有旅行叙事、精致 |
| 版式 | 项目索引与实验展板 | 航空杂志式 Hero + 手札数据 |
| 角色 | 无 | AERO，二十岁出头的年轻领航员；只在指定位置出现 |
| 共同点 | 清晰排版、原创设计、真实截图、不过度装饰 | 同左 |

## 2. 色彩系统（Vol. 02）

新 token 写入 [`tailwind.config.js`](../tailwind.config.js) 与 [`src/index.css`](../src/index.css)：

| 语义 | Token | 色值 | 用途 |
| --- | --- | --- | --- |
| 天空 | `sky` / `ocean` | `#CDEAFC` / `#CDEBFB` | Hero 背景、地图海洋、云层 |
| 云白 / 纸白 | `cloud` / `paper` | `#F7FBFF` / `#FFFFFF` | 页面底、信息条、卡片、抽屉 |
| 海军蓝 | `ink` / `midnight` | `#17283F` / `#142840` | 主标题、正文、按钮、数据面板 |
| 暖橙（功能） | `coral` | `#D9652F` | CTA、选中、编号、价格、强调 |
| 暖橙（插画/图表） | `peach` / sunset | `#F5A27C` / `#F17F45` | 图表面积、高光、按钮阴影 |
| 晨光金 | `highlight` / `gold-deep` | `#F6D58B` / `#B38B42` | 目标线、深色面板导览、细节 |
| 监测蓝青 | `teal` / `teal-soft` | `#2E7FA3` / `#A7D7EE` | “监测中”、地图次级信息 |
| 下跌 / 上涨 | `down` / `up` | `#167A58` / `#C75842` | 价格语义（保持绿跌红涨） |

- 页面背景：清透天空蓝 → 云白；只在日志等手札纸面保留极轻暖白纸感。纸张颗粒从 3.5% 降到 2.2%。
- 深色数据台：`ink-surface` 为海军蓝渐变 + 橙色/蓝色微光；不再有粉紫感。
- 移除了旧 `#D66B59` 珊瑚、`#F29B87` 粉、`#F3D38A` 旧金与 `#DCEEF5` 旧天空；图表系列色同步为 `#F17F45 / #4C9FD8 / #F6D58B / #8FC8E8 / #7BB8A0 / #E9B38C`。

## 3. 字体

| 角色 | 字体 | 使用 |
| --- | --- | --- |
| 展示字标 / 粗体主标题 | Manrope 800 + Noto Sans SC 700 | `FLIGHTLY`、Hero 中文大标题、页面标题、章节标题、按钮 |
| 界面 / 正文 | Inter + Noto Sans SC / PingFang SC / Microsoft YaHei | 导航、段落、说明 |
| 数据 / 代码 | IBM Plex Mono 400/500 | 价格、机场代码、日期、观测时间、日志 |

- 全部通过 `@fontsource` 自托管；**Vol. 02 移除 Cormorant Garamond 与 ZCOOL XiaoWei**，标题统一为有力的现代无衬线（参考图的方向），减少“童话书/糖水”感。
- 导入见 [`src/main.tsx`](../src/main.tsx)：Manrope 500/600/700/800、Inter 400/500、IBM Plex Mono 400/500、Noto Sans SC 700（简体中文，约 1.1MB，系统字体作回退）。

## 4. Hero 构图（Vol. 02）

1440×1000 首屏结构：

1. **顶部导航**：新蓝色纸飞机标识 + 粗体 `FLIGHTLY` + `AERIAL JOURNAL` 小字距；中央 `总览 / 航线 / 分析`；右侧最近更新、EN、设置。白色半透明粘性顶栏。
2. **背景**：天空蓝渐变；云层、柔光、机场塔台/航站楼/跑道剪影；一条白色虚线航迹与小飞机。
3. **左侧文字**：
   - 超大 `FLIGHTLY`（约 106px，Manrope 800 紧字距）+ 橙色纸飞机/点状航迹；
   - `AERIAL JOURNAL` 细字距副标 + `VOL. 01 · 云上手记`；
   - 粗体中文主标题「让每一次出发，/ 都遇见更好的价格。」（Noto Sans SC 700，两行）；
   - 英文副题 `Track your routes. Find your moment.` + 数据诚实说明；
   - 主 CTA（暖橙实心“探索航线”）、次 CTA（白玻璃“阅读票价手札”）、文字入口“查看实时航线图集”；
   - 白色玻璃真实数据卡：监测中航线 `05`、最近观测日期/时间、当前最低价（真实 `data/`）。
4. **右侧主视觉**：`welcome.webp`（1344×768）从右侧 58% 宽度铺开，左缘渐隐入天空、底部渐隐入信息条；右上角小徽章 `AERO · 空之领航员`。移动端改为标题下方的 16:11 圆角主视觉。
5. **白色真实航线信息条**（参考图搜索条的位置，但不是假搜索）：出发地 / 目的地 / 出发日期 / 最新观测价 / 状态 + “查看航线”按钮；下方一行是 AERO 读价与“观测票价 · 非可订报价”。全部来自真实文件；`selectedRoute ?? 有价航线 ?? 第一条`。
6. **底部细注**：`AERO / 空之领航员 · 原创角色` 与 `REAL OBSERVATIONS · NO FORECASTS · NO BOOKING`。
7. 向下是 01 图集、02 手账、03 价格；首屏底部会露出下一章节标题。

> 与参考图的关系：借鉴了“左侧大字标/标题 + 右侧大人物 + 机场舷窗与跑道 + 白色横向信息条 + 橙色行动按钮”的构图；没有实现参考图中的城市搜索、日期选择、“查询航班”、假价格、假涨幅、吉祥物或任何订票功能。

## 5. 页面映射

### Overview — 航线图集

- **Hero**（见上）→ **01 / LIVE ATLAS**（真实地图；进入视口才播放完整 activation）→ **02 / ROUTE LEDGER**（手札式航线列表：城市印章、机场代码印章、虚线航线、当前价、目标价、历史低、最近观测与操作）→ **03 / PRICE NOTES**（选中航线价格图 + 全部航线对比）。

### Routes — Route Studio

- 页头：粗体标题“关注的航线” + 白色 AERO searching 助手卡（真实工作副本数量与启用数）。
- 保留导入/导出/添加/删除/暂停/编辑目标价/草稿发布；深海军蓝发布步骤面板重新着色为海军蓝 + 暖橙。
- 空列表使用 AERO empty。

### Analytics — Price Intelligence

- 页头“价格分析”；路线标签为带城市印章的票根。
- 选中航线右侧是 AERO analyzing 助手（`analyzing.webp`：AERO 手持登机牌读手记）；读价来自真实最新价、变化、区间、样本数，不预测。
- 价格图：海军蓝底、暖橙/金面积与目标线、当前价/最低/均价/最高/目标；观测与采集日志保持手札纸面。
- 未选航线使用 AERO empty。

### Route Detail / Drawer / Settings / 404

- 详情：城市印章 + 粗体机场代码标题 + 海军蓝价格卡 + 同款图表/日志。
- 抽屉：右侧档案，标题改为粗体无衬线；保留 enter/exit 动效与焦点管理。
- 设置：数据源、工作副本、动效（系统 reduced-motion 诊断/显式覆盖）、资源名。
- 404：保留原有返回总览。

### Boot / Empty / Error

- **Boot**：`index.html` 静态舞台 + 构建时内联 `waiting.webp`（data URI，首帧即见）；新蓝色纸飞机标识、粗体 `FLIGHTLY`、大标题“AERO is opening the atlas…”、真实文件列表、扫描线、`AERO · WAITING` 小邮戳；数据就绪后 280ms 淡出。
- **Empty**：地图/Route Studio/Analytics/价格图使用 `empty.webp`；文案明确“不估算、不补趋势”。
- **Error**：ATLAS OFFLINE 使用 `waiting.webp`，保留重试与语言切换。

截图（Vol. 02.1 已重新采集）：[Overview](screenshots/overview-journal.png)、[Atlas](screenshots/overview-journal-atlas.png)、[Routes](screenshots/routes-journal.png)、[Analytics](screenshots/analytics-journal.png)、[Mobile](screenshots/mobile-journal.png)、[Boot](screenshots/boot-journal.png)、[Boot mobile](screenshots/boot-journal-mobile.png)、[AERO sheet](screenshots/aero-character-sheet.png)。

## 6. 动态设计

- Hero 文字分层 `hero-rise`；云层 `cloud-drift` 慢漂移（44–64s）；**主视觉与 AERO 保持静止**（初版的 `aero-float` 已从 Hero/助手移除）。
- 地图完整 Route Activation 仅在首次加载且地图进入视口后播放；返回 Overview 用 `return`，切航线用 `focus`，结束自动 `idle`。
- 价格真实变化时才滚动数字、闪动；地图保持 `idle`。
- 航线切换：选中行出现暖橙书签线，地图 focus 重绘；图表重新揭示。
- AERO analyzing 卡片角上保留 9s 小雷达；reduced-motion 下停止。
- 页面转场、抽屉、图表揭示保留；`prefers-reduced-motion` 下 Boot 静态、云层/雷达/转场/数字滚动全部终态；Boot/地图/设置仍显示 reduced-motion 诊断与显式覆盖。

更多见 [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md)。

## 7. 数据诚实性

- Hero 白色信息条与数据卡（路线、城市、出发日期、最新观测价、观测时间、状态、AERO 读价）全部来自 `routes.json` / `latest.json` / `analytics.json`。
- AERO 画面中的登机牌为原创插画道具，其细字不是数据；真实信息只在 HTML。页面没有实现参考图中的“查询航班/搜索/假涨幅/假价格”。
- AERO 的机场、塔台、飞机、耳机是插画氛围，不代表实时库存或航班状态。
- 目标价当前 5 条航线均为 `null`；不显示假目标。
- 目标价、暂停、删除、导入导出、Settings 刷新、错误重试、更新提醒、后台轮询等逻辑未变。
- 主站只能使用真实线上截图，不在主站画模拟 UI。

## 8. AERO 资源与来源（Vol. 02.1）

```text
assets/aero/README.md                 来源、提示词、裁切说明
assets/aero/source/
welcome-master.webp                 唯一母版 1344×768（AERO + 登机牌 + 机场舷窗）
public/anime/aero/
  welcome.webp     searching.webp     analyzing.webp
  waiting.webp     empty.webp
scripts/prepare-aero-art.py           母版 → 5 个运行时状态（裁切、调色）
scripts/generate-aero-assets.mjs      城市印章、云、图标（不再写 AERO 素材）
```

- 母版 `welcome-master.webp` 由 **FLUX.1-schnell**（公共 Hugging Face Space）按本项目原创提示词生成于 2026-12-22；之后由 `scripts/prepare-aero-art.py` 裁切、缩放、调色为五个状态。没有复制、描摹或输入用户参考图；没有使用既有动漫角色名或 IP。
- **Vol. 02.1 起，`profile-master.webp` 已删除**；`waiting.webp` 改为 `welcome-master.webp` 裁切。所有状态同源同画风、同年龄感。
- 详细提示词/裁切框与人物设定见 [`assets/aero/README.md`](../assets/aero/README.md) 与 [`AERO_CHARACTER.md`](AERO_CHARACTER.md)。
- 运行时全部本地 WebP；Hero 用 `welcome.webp`；Boot 用构建时内联的 `waiting.webp`；Vite 的 `journalPublicDir` 负责 dev/build 资源路径。
- 旧矢量 AERO（浅蓝发/珊瑚领结）不再输出或引用；相关函数留在生成脚本中仅作设计历史。

## 9. 与主站同步

改版完成后用主站真实截图管线重采 `flighty`：

```powershell
cd 'D:\Claude Code project\projects\项目主站'
npm run capture:previews -- --project=flighty
```

再把 `projects.ts` / `projectCopy.ts` 的 Flightly 描述、alt、previewNote、verification 和测试期望更新到 Vol. 02.1（年轻 AERO、同一画风五状态、机场舷窗、白色真实航线条、新快照日期）；主站继续展示线上真实截图，不另画模拟 UI。

## 10. 已知边界

- AERO 为 AI 辅助生成的原创插画（FLUX.1-schnell），不是照片级 3D / 手绘商业原画；五个状态由**同一张母版**裁切调色，不是五套独立姿势——这是为保证年龄感与画风一致而做的取舍。插画中的登机牌细字不可读。
- `Noto Sans SC 700` 为约 1.1MB 简体中文子集；繁体/生僻字回退系统字体。
- 页面仍为 SPA 哈希路由；顶层切换会重挂载页面，地图靠 `return` 与视野记忆保持连续性。
- 移动端 Hero 约 1218px 高，保留完整字标、标题、数据、CTA、信息条与 AERO 主视觉；地图需滚动或点“查看实时航线图集”进入。
- `prefers-reduced-motion` 下云层/雷达等停止是预期行为，不是动画失效。
- 参考图仅为视觉方向；未使用其人物、Logo、代码、价格或 UI 功能。

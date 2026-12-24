# FLIGHTLY — Motion System

日期：2026-12-18（Asia/Shanghai）
范围：首页 Route Activation、航线切换、页面转场、价格变化、加载/错误状态、无障碍与性能降级。

> **2026-12-18 动画审计修复**：此前“加载动画看不到、地图动画像没生效”的根因是加载页只在 React 挂载后才出现，而真实数据在同一次渲染批次里就绪，导致暖加载时 Boot 在首次绘制前已被卸载；同时地图在进入 `activation` 前会先以 `idle` 终态绘制一帧，然后整张地图从零重播。修复后 Boot 舞台改为 `index.html` 静态内容（首字节即可绘制），地图新增 `pending` 态并自动回到 `idle`；返回 Overview 会重播节点/标签；新增 reduced-motion 诊断与显式覆盖、旧标签页更新提醒。完整根因、前后对比和证据见 [`ANIMATION_AUDIT.md`](ANIMATION_AUDIT.md)。
>
> **2026-12-21 / 12-22 AERIAL JOURNAL V2 → Vol. 02 → Vol. 02.1**：Boot 舞台改为内联 AERO waiting（WebP data URI）+ 云层 + 文件/扫描线；Hero 重构为左侧大字标 + 右侧年轻 AERO 机场舷窗主视觉，新增分层入场与云层漂移；**主视觉保持静止**（初版 aero-float 已移除）；AERO analyzing 小雷达保留。地图完整 activation 等待地图**进入视口**后触发。Vol. 02.1（12-24）将 Boot waiting 改为与 Hero 同一张欢迎母版的裁切，五个状态同角色同画风。视觉规范见 [`AERIAL_JOURNAL_V2.md`](AERIAL_JOURNAL_V2.md)，角色见 [`AERO_CHARACTER.md`](AERO_CHARACTER.md)。

## 设计目标

FLIGHTLY 的动效不是装饰，而是一次**航线启动过程**：

1. 地图环境显现；
2. 起点机场定位；
3. 航线从起点向终点绘制；
4. 飞机沿真实 SVG 曲线飞行；
5. 终点反馈；
6. 票价数据分层出现；
7. 进入稳定状态。

约束：不新增动画库；不伪造进度；不为了看动画而延迟真实数据；不在 React 每次重渲染时重播；不影响地图拖动/缩放；手机端降级；尊重 `prefers-reduced-motion`。

## 技术实现

没有引入新依赖。现有依赖足够：

| 能力 | 实现 |
| --- | --- |
| 环境、节点、标签、气泡、页面/面板 | CSS animation + `transform` / `opacity` / `clip-path` |
| 航线绘制 | SVG `pathLength=1` + `stroke-dasharray` / `stroke-dashoffset`，非匀速 `cubic-bezier` |
| 飞机沿路径运动 | SVG `animateMotion` + `rotate="auto"`，使用航线同一段 `Q` 路径 |
| 飞机方向 | 浏览器按路径切线自动旋转 |
| 数字滚动 | `requestAnimationFrame`，仅价格变化时启动 |
| 图表揭示 | 自定义 `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`，由真实曲线路径承载 |
| 图表重绘 | 保持 Recharts 关闭内置动画，改由外层 clip reveal 控制；路由/时间范围变化才重播 |

### 文件

- `src/lib/motion.ts`：统一时长、缓动、模式、CSS 变量、`prefers-reduced-motion` / 手机断点 hook、首次激活 claim。
- `src/components/AnimatedPrice.tsx`：只在值变化时滚动与闪动，首帧静态。
- `src/components/AtlasMap.tsx`：Route Activation 的全部阶段、SMIL 飞机、节点/航线/终点/价格层次、地图视野记忆。
- `src/components/PriceChart.tsx`：图表 clip reveal、当前价动画、真实变化。
- `src/components/RouteRow.tsx` / `RouteDossier.tsx` / `RouteDetailPage.tsx`：价格数字与变化信息接入。
- `src/components/AtlasDrawer.tsx`：从地图右侧展开/收起的抽屉，内容分层到达。
- `index.html`：**Boot Atlas 加载舞台**（内联 AERO waiting + 云层/日落 + 文件/扫描线），在 JS 包下载前即可绘制；`<head>` 先解析语言与动效偏好。
- `src/lib/bootSplash.ts`：React 在真实数据渲染提交后隐藏/恢复 Boot 舞台。
- `src/lib/motion.ts`：`useMotionPreference`（系统 reduced-motion + 用户显式覆盖）、`useDocumentVisibility`、`atlasRunDuration`。
- `src/components/SystemScreens.tsx`：错误屏淡入。
- `src/components/UpdateNotice.tsx`：对比线上 `index.html` 的入口 bundle，旧标签页提示刷新。
- `src/index.css`：地图/页面/抽屉/价格 motion keyframes、`pending` 隐藏规则、降级规则、`prefers-reduced-motion`。
- `src/components/JournalHero.tsx` / `AeroAssistant.tsx`：Hero 分层入场、云层漂移、analyzing 雷达；主视觉静态。
- `src/App.tsx`：页面转场 variant、可见时 90 秒静默轮询、数据签名比较。

### 模式 A / B / C

| 场景 | 行为 |
| --- | --- |
| A. 首次进入网站 | 静态 Boot 舞台（真实加载期间）→ 完整 Route Activation（`pending` → `activation` → `idle`）；完整启动仅一次 per browser session |
| B. 返回 Overview / 切换航线 | `pending` → `return`（节点/标签/航线/飞机/终点）或 `focus`（仅选中航线/飞机/气泡），结束自动 `idle`；不重播整页加载 |
| C. 后台价格更新 | 静默 fetch + 数据签名比较；只有变化的数字做滚动/闪动与涨跌提示；地图保持 `idle`，无全屏 Loading |

## Route Activation 时间线

以桌面（1440px）为准；时间从地图模式切到 `activation` 开始：

| 时刻 | 阶段 | 视觉 |
| ---: | --- | --- |
| 0–320ms | 海洋背景 | 从画布色到海洋色，轻微 scale 1.012 → 1 |
| 100–580ms | 经纬网 | opacity 0 → 1 |
| 160–780ms | 大陆轮廓 | opacity + 轻微 translateY/scale + 1.6px → 0 柔焦（手机端去掉 blur） |
| 350–690ms | 起点 | 节点 0.35 → 1，原点波纹，机场代码淡入 |
| 500–650ms | 其他节点 | 依次出现（stagger 36ms），标签延后 70ms |
| 520–1340ms | 主航线 | 从起点向终点描边，非匀速 `cubic-bezier(0.32, 0.06, 0.16, 1)` |
| 780–1340ms | 其他航线 | 依次描边，作为背景层次 |
| 610–1440ms | 飞机 | 沿同一 SVG 曲线飞行；`rotate=auto`；到达后停止并淡出 |
| 1430–1830ms | 终点 | 节点出现 + 两圈柔和波纹；航线保持稳定 |
| 1470–1890ms | 票价 | 选中航线票价气泡出现；终点代码出现 |
| 1490ms+ | 方向标记 | 飞机到达后显示航线方向箭头，避免“两个飞行物” |
| 900ms 起 | 数据面板 | 航线列表逐行出现；图表在 1080ms 后揭示曲线，约 1.98s 完成 |

完整初始演出约 **1.9–2.0s**，结束后自动回到 `idle`（约 2.1s 定时器），卸载飞机/波纹并清除动画 class。地图数据/机场目录未就绪时保持 Boot；`pending` 阶段整张地图隐藏，不会先闪一帧终态。动画只由真实进入状态触发，不伪造进度，也没有为了动画强制延迟数据。V2 中地图位于 Hero 下方：`AtlasMap` 通过 `IntersectionObserver`（阈值 30%）等到图集进入视口后才从 `pending` 进入 `activation`/`return`；用户点击 Hero 的“查看实时航线图集”或自行滚动即可触发完整演出。

## Boot Atlas 加载演出

加载舞台现在直接写在 `index.html`，不依赖 React 或 JS bundle。从 HTML 首字节到真实数据（`routes/latest/analytics/history` + 机场目录）就绪期间显示；它不估算百分比、不显示“剩余时间”，只表达“正在读取静态数据”：

- 左侧：`AERIAL JOURNAL · VOL. 01`、`AERO is opening the atlas…`、真实文件列表（rows 依次淡入，带移动读取线）、“不估算 · 只记录真实观测票价”纸签
- 右侧：白色相框中的 AERO waiting（`waiting.webp`，构建时由 `inlineAeroBootArt` 以 data URI 内联，首帧即出现，不等待额外图片请求）+ 云层；底部无百分比扫描线、邮戳 `AERO · WAITING`
- 语言和 reduced-motion 偏好在 `<head>` 的同步脚本中先解析，通过 CSS class 切换双语文案，首帧不会先闪英文；用户显式“仍要播放”时 HTML 加 `boot-force-motion`，可覆盖系统 reduced-motion
- 循环只存在于真实加载期间；React 在数据渲染提交并等待两个 `requestAnimationFrame` 后隐藏 Boot（280ms 交叉淡出），随后地图 Route Activation 接管；不做固定最短延迟，不伪造进度
- 页面隐藏时暂停 CSS 动画与 SVG SMIL；tab 重新可见后才允许隐藏 Boot 与启动地图；`prefers-reduced-motion` 下隐藏/停止扫描线、移动读取线与角色入场过渡，保持静态终态
- 桌面 1440 与手机 390 均保持单行标题、无横向溢出

截图：[Boot 桌面](screenshots/motion-boot.png)、[Boot 手机](screenshots/motion-boot-mobile.png)、[Boot AERO](screenshots/boot-journal.png)。

## Hero / AERO / 云层动效（V2）

| 元素 | 动效 | 触发 / 约束 |
| --- | --- | --- |
| Hero 文案、CTA、统计、航线信息条 | `hero-rise` 分层上浮，110–480ms 错峰 | 仅在 Overview 挂载时；`both` 终态可见；reduced-motion 立即终态 |
| AERO 主视觉 / 助手 / 空态插画 | 静止（Vol. 02 移除 `aero-float` 弹跳） | 不弹跳、不漂浮；只做一次页面入场；不影响文字/数据 |
| 云层与晨光 | `cloud-drift` 44–64s 缓慢左右漂移 | 低对比背景层；reduced-motion 停止；不遮挡数据 |
| 航线信息条（真实数据） | `hero-rise` 入场；价格变化沿用 `AnimatedPrice` | 不伪造搜索/筛选；CTA 只做 hover 位移 |
| AERO analyzing 小雷达 | `radar-sweep` 9s 旋转 + 静态同心圆 | 仅 Analytics 助手卡片角；reduced-motion 停止 |
| 地图激活 | 进入视口 + 数据就绪 + tab 可见 | `pending` → `activation`/`return` → 自动 `idle` |

### 手机端

- 不渲染飞机与起点波纹；只保留终点一圈反馈；
- 缩短环境/航线/数据时长；
- 页面数据面板更早出现；
- 保留少量关键层次，不追求与桌面同等元素数量。

### Reduced motion

- CSS 全局将 duration/delay 压到 0.01ms；
- 不渲染 SMIL 飞机/波纹；
- 价格数字直接到终值；页面转场立即结束；
- 所有内容保持最终可见状态，不依赖动画结束才显示。
- **诊断可见**：Boot 页显示 `REDUCED MOTION`；地图控制区显示同样徽标；设置面板新增 `MOTION` 区块，明确显示系统偏好，并提供 `Follow system` / `Play animations anyway`。
- **显式覆盖**：设置面板或地图上的 ▶ 按钮可写入 `flightly.motionOverride = "play"`，仅对主动点击的用户生效；之后播放一次完整 activation。恢复 `Follow system` 后删除该键。

## 页面转场

| 转场 | 运动 |
| --- | --- |
| Overview | 主体轻微上浮；地图自身执行 activation/return 模式 |
| Routes | 主体从右侧轻移 + 逐行错峰到达 |
| Analytics | 主体轻微上浮 + 图表从左到右揭示曲线 |
| Route Detail | 主体从上方展开 + 顶部装饰航线描边 + 价格卡与数据层错峰 |
| 航线切换 | 地图不卸载；只重绘选中航线、短飞飞机、终点反馈与票价气泡；图表重新揭示 |
| 抽屉 | 从地图右缘 clip/scale 展开；内容按层到达；关闭有 230ms 反向退场 |

地图在**航线切换、抽屉打开/关闭、后台价格更新**时保持同一个 DOM；页面级切换仍会重新挂载页面（当前 SPA 路由结构），但返回 Overview 时使用短版 `return` 模式而不是完整启动，且地图视野通过模块内视图记忆保留，避免“重新启动整张地图”。

## 价格变化

- 首帧永远静态；首次价格由地图/数据面板的入场负责。
- 只有 `currentPrice` 数值发生真实变化才启动数字滚动与闪动。
- 降价使用绿色反馈（`down` / `down-soft`），上涨使用克制的珊瑚色反馈；变化行带新的百分比与金额。
- 无变化不改变价格文本、不重播动画；手动刷新与后台轮询都不会触发全页 Loading。
- 后台轮询：页面可见时每 90 秒静默拉取一次；比较 `routes/latest/analytics` 签名，有变化才更新 React 状态；失败静默，不覆盖现有页面。
- 地图左上角 **重播入场动画** 按钮：先把模式切到 idle，再在 60ms 后重新进入 activation，重置视野并重播环境/节点/航线/飞机/票价层次，不刷新页面；`prefers-reduced-motion` 下按钮不禁用，而是作为显式 opt-in（标题提示“系统已开启减少动态效果，点击仍要播放”）。

## 验收记录（Chrome Headless 159，生产构建）

### 1. 首次进入 / 五条航线

- 实际构建产物加载后，静态 Boot 舞台从首字节起可见（内联 AERO waiting、云层、文件/扫描线）；无数据时不伪造进度；数据完成后进入 Overview。V2 实测：冷加载 Boot 可见约 0.7–1.6s 后淡出，Hero 完整显示，地图在视口下方保持 `pending`，滚动进入后 activation → idle。
- 首轮激活采样：航线 `stroke-dashoffset` 由 1 → 0；飞机位置从起点附近 → `[772, 557]` 终点；选中票价气泡 opacity 从 0 → 1；动画总时长约 1.9s。
- 截图：[起点与原点波纹](screenshots/motion-route-origin.png)、[飞机沿线](screenshots/motion-plane-in-flight.png)、[到达与票价](screenshots/motion-destination-arrival.png)。

### 2. 单条航线 / 切换航线

- 单条航线：航线列表 1 行、地图 1 条路线、飞机出现、2 个机场标签；截图 [motion-single-route.png](screenshots/motion-single-route.png)。
- 点击第二条航线：`sameMap=true`；地图不卸载；选中航线重新描边、短飞飞机、终点反馈与票价气泡；截图 [motion-route-switch.png](screenshots/motion-route-switch.png)。

### 3. Analytics / Detail / Routes / 抽屉

- Analytics：页面 variant 与图表 clip reveal 实际运行；曲线揭示由 `clip-path` 从 100% 收至 0；截图 [motion-analytics.png](screenshots/motion-analytics.png)。
- Detail：装饰航线描边完成（dash 0）、价格卡 opacity 1、图表揭示完成；截图 [motion-detail.png](screenshots/motion-detail.png)。
- Routes：5 行全部 opacity 1；截图 [motion-routes.png](screenshots/motion-routes.png)。
- 抽屉：打开后同地图 DOM 保持；关闭时 `drawer-closing` 生效，面板 opacity 0.83、transform 进行中，约 300ms 后 dialog 移除、body overflow 恢复；截图 [motion-drawer.png](screenshots/motion-drawer.png)。

### 4. 价格变化

- 通过修改本地预览静态文件模拟一次真实采集落库：560 → 520（−7.1%）。
- 数字采样：`CN¥560.00` → `CN¥559.08` → `CN¥520.00`；`data-direction="down"`；变化行更新为 `↓ 40.00 · −7.1%`。
- 刷新过程中：`mapSame=true`、`mainSame=true`、`boot=false`；没有全屏 Loading，也没有重播地图启动。
- 后台轮询路径也用同样数据验证通过（合成时间前进触发可见性检查，实际走 `visibilitychange` → quiet fetch → state update）。
- 截图 [motion-price-update.png](screenshots/motion-price-update.png)（模拟数据，测试后已恢复，不进入仓库数据）。

### 5. 加载与失败状态

- 静态 Boot 舞台在 JS bundle 之前即已绘制；V2 中内联 AERO waiting 首帧即出现；延迟网络时云层/文件列表/扫描线/状态点运行；没有百分比或假完成；数据就绪并提交后 280ms 交叉淡出，进入 Overview。
- 拦截 `latest.json`：进入 ErrorScreen（ATLAS OFFLINE，AERO waiting），Boot 隐藏；解除拦截点击 Retry 后 Boot 重新显示，数据返回后回到 5 条航线的 Overview。截图 [motion-load-failure.png](screenshots/motion-load-failure.png)。

### 6. 手机端 / Reduced motion

- 390×844：无飞机、仅终点一圈波纹、无横向溢出、数据面板可见；截图 [motion-mobile.png](screenshots/motion-mobile.png)。
- `prefers-reduced-motion: reduce`：Boot 静态（0 个运行中动画；飞机/扫描线 `display:none`；`REDUCED MOTION` 徽标可见）；地图模式为 `idle`，无飞机/波纹/运行中动画；海洋、陆地、航线列表均直接可见（opacity 1）；地图 ▶ 与设置面板可显式开启。

### 7. 2026-12-18 动画审计复测（本地生产构建，Chrome Headless 159）

| 场景 | 测量结果 |
| --- | --- |
| 首次加载（清缓存） | FCP 340ms（旧版 1824ms）；Boot 舞台从 76ms 可见；`pending` 1138ms（SVG opacity 0）→ Boot 隐藏 + `activation` 1342ms → 自动 `idle` 3442ms |
| 刷新（暖缓存） | FCP 304ms（旧版 882ms）；Boot 舞台 92ms 可见；`pending` 731ms → Boot 隐藏 + `activation` 884ms → `idle` 2954ms；未再出现 `idle` 终态闪帧 |
| Analytics → Overview | `pending` → `return`（节点、标签、飞机、主航线均参与）→ `idle`（约 1.4s）；无 Boot 重播 |
| 切换航线 | 地图不卸载；`focus` 仅重播选中航线/飞机/气泡；节点与标签不重播；约 1.2s 后 `idle`；行、发票 chip、对比图例同步 |
| 价格 560 → 520 | `CNY 560 → CNY 520`、`data-direction="down"`、`price-flash` 运行；地图保持 `idle`、无 Boot/飞机重播；再次刷新同价：同一 DOM 节点、0 个运行中价格动画 |
| 加载失败 / Retry | ErrorScreen 出现时 Boot 隐藏；Retry 后 Boot 重新显示；数据就绪后 5 行 Overview，自动 `idle` |
| Reduced motion | 系统 reduce：Boot 0 动画、地图 `idle`、0 运行中动画、▶ 可点并提示、设置面板显示系统状态；点 ▶ 或 `Play animations anyway` 后 `override=play`，播放一次 activation 并自动 `idle`；`Follow system` 清除覆盖 |
| 390 手机 | Boot 填满 390×844、无横向溢出（`scrollWidth=390`）、标题 2 行、4 个文件行；地图 `compact=true`、无飞机、5 行列表 |
| 旧版本标签页 | 拦截 `index.html` 返回不同 bundle 引用后，`visibilitychange` 触发检查并显示 `NEW VERSION AVAILABLE` 横幅；`Dismiss` 可关闭 |

## 视觉迭代记录

1. **飞机瞬间到达**：第一版 SMIL `begin="0.61s"` 是相对文档时间线，而不是元素挂载时刻，导致飞机一出现就在终点。改为 `begin="indefinite"` + 在激活偏移处调用 `beginElement()`；重新采样后飞机从 600ms 起沿曲线逐步移动，约 1.4s 到达终点。
2. **两个“飞行物”**：方向箭头原本在 68% 处提前出现，与飞机同屏。把箭头延后到到达之后，并把票价气泡延后到终点反馈之后；画面重心更清楚。
3. **图表揭示**：Recharts 内置动画在路由切换时难以稳定控制揭示节奏，改为关闭内置动画，使用真实曲线容器上的 clip reveal；只在航线/时间范围变化或首次图表出现时重播。
4. **抽屉退场**：补上关闭阶段的 230ms 反向 clip/translate，避免“啪”地消失。
5. **视野连续**：地图模块内记住 fitKey 对应的 zoom/pan，从其他页面返回时保留；同时首次完整启动只发生一次，返回使用短版 `return`。

## 已知边界

- 顶层页面切换（Overview ↔ Routes / Analytics / Detail）仍会重新挂载 React 页面；地图 DOM 不会跨顶层页面保留。当前通过短版 return、地图视野记忆、详情页顶部航线描边和抽屉式轻量档案来维持空间连续性。真正的跨页面共享元素/保留地图需要重构路由与布局，本次未做。
- SMIL 飞机依赖现代浏览器对 SVG `animateMotion` 的支持；reduced motion/手机端直接跳过，不依赖该路径。
- 后台数据更新是 90 秒轮询，不是推送；页面隐藏时不轮询。实际延迟取决于页面可见性、浏览器定时器节流和静态文件 CDN 缓存。
- 图表揭示是容器 clip reveal，不是逐像素绘制曲线；曲线点、tooltip、目标线仍由 Recharts 提供。
- 地图“大陆轮廓”使用 opacity + 轻位移 + 柔焦；没有为 177 个国家路径逐个做 stagger，以避免移动端负担。
- **HTML 缓存窗口**：GitHub Pages 对 `index.html` 返回 `Cache-Control: max-age=600`，新部署后最长约 10 分钟内旧标签页/缓存仍可能拿到旧 HTML；带 hash 的 JS/CSS 不会串版本。`UpdateNotice` 会在标签页可见时对比线上入口 bundle 并提示“刷新”，其刷新按钮带 `?v=` cache-buster；首次打开的新页面仍可能受 10 分钟 CDN/浏览器 HTML 缓存影响，这是托管平台行为，无法从前端响应头修改。
- **Boot 时长由真实加载决定**：暖加载约 0.7–0.9s 即进入地图（Boot 只覆盖真实读取时间 + 280ms 淡出），冷加载按实际下载时间延长；没有固定最短停留，以免用假延迟伪造加载。
- **图表初次 reveal 位于首屏下方**：Overview 的图表揭示在 1080ms 后开始，若用户尚未滚动到该区域，会在视野外完成；曲线本身仍直接可见，不影响数据读取。

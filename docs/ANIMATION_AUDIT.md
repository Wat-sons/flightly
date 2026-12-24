# FLIGHTLY — 动画专项审计与修复

> 说明：这份文档记录 2026-12-18 的动画根因与修复证据。2026-12-21 的 AERIAL JOURNAL V2 与 2026-12-22 的 Vol. 02 在保留全部审计修复（静态 Boot、`pending`/`idle` 生命周期、返回节点、reduced-motion 覆盖、更新提醒、地图入视口触发）的前提下，把 Boot 视觉从「启动航线/飞机」换成 AERO waiting（Vol. 02 为 WebP data URI），Hero 升级为大字标 + 年轻 AERO 机场舷窗主视觉（主视觉静止，仅云层漂移）；Vol. 02.1（12-24）起 Boot waiting 也改用同一张 welcome 母版裁切，五个状态同一角色、同一年龄感与画风，并保留 AERO analyzing 小雷达。视觉与时序见 [`AERIAL_JOURNAL_V2.md`](AERIAL_JOURNAL_V2.md) 与 [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md)。

日期：2026-12-18（Asia/Shanghai）
审计对象：`https://wat-sons.github.io/flightly/#/overview`
修复提交：`b73871c fix: make entry and map animations actually run`（部署 run #113）
验证环境：Chrome Headless 159（`--headless=new`），生产构建；1440×1100 与 390×844；GitHub Actions Pages。

## 1. 结论摘要

**问题不在于动画没有写，而在于动画没有在用户看得到的时候执行。**

审计确认了 7 个具体问题，其中两个直接解释“加载动画没生效”和“地图像没播动画”：

1. **Boot 加载舞台只存在于 React 树里**。旧版 `BootScreen` 只有在 JS bundle 执行、React 挂载后才出现；本地 `latest/routes/analytics` 读取很快，数据在浏览器第一次绘制前就已就绪，Boot 随即被卸载。暖加载实测：Boot 节点 182ms 出现、744ms 卸载，而 FCP 在 882ms——**加载屏从未被画出来**。冷加载首次绘制前也没有任何内容，FCP 延迟到 1824ms，Boot 只获得约 0.88s 可见时间。
2. **地图在进入 activation 前先画了一帧完整终态**。`motionMode` 初始为 `idle`，地图先以完整海洋/陆地/5 条航线/节点/气泡渲染；下一帧 useEffect 才把模式改成 `activation`，随后元素全部回到透明/未绘制起点重新播放。逐帧采样：`t=507/600ms` 为 `idle` 完整地图，`t=686ms` 切到 `activation`，产生约 180ms 的终态闪帧和整体跳变。

其余问题：

3. 动画结束后模式**从未回到 `idle`**，飞机/波纹/动画 class 永久留在 DOM；没有进入稳定的最终状态。
4. `return` 模式只重播主航线、飞机和气泡；**节点、标签、halo 只在 activation 播放**，从 Analytics 返回 Overview 时机场是“直接出现”的。
5. `prefers-reduced-motion` 会静默关闭所有动画，界面没有任何说明，▶ 重播按钮还被禁用；如果用户 Windows 关闭了“动画效果”，会看到完全静态的页面且不知道原因。
6. 地图动画在后台标签页加载时会**在不可见时播放并结束**；Boot 虽然会暂停，但地图没有等待可见。
7. GitHub Pages 给 `index.html` 设置 `Cache-Control: max-age=600`，部署后最长 10 分钟内旧标签页/缓存可能持有旧 HTML；没有 Service Worker（`sw.js` 404），也没有版本检测/刷新提示。

修复后线上实测（见第 8 节）：冷加载 FCP 从 **1824ms → 492ms**，Boot 从 **276ms** 起可见并在 **1930ms** 交棒给激活；暖加载 FCP 从 **882ms → 392ms**，Boot 从 **211ms** 起可见并在 **956ms** 交棒；不再出现 `idle` 终态闪帧；返回 Overview、切换航线、真实价格变化、reduced-motion、失败重试、旧标签页更新提示、390 手机端均已实际验证。

## 2. 第一阶段：代码检查结果

检查范围：`index.html`、`src/App.tsx`、`src/lib/motion.ts`、`src/components/AtlasMap.tsx`、`SystemScreens.tsx`、`AnimatedPrice.tsx`、`PriceChart.tsx`、`RouteComparisonChart.tsx`、`AtlasDrawer.tsx`、`RouteRow.tsx`、`RouteDossier.tsx`、`SettingsPanel.tsx`、`src/index.css`、`vite.config.ts`、`.github/workflows/deploy.yml`。

| 检查项 | 修复前实际状态 | 是否真实执行 |
| --- | --- | --- |
| 地图组件 | `AtlasMap` 已有完整 activation/return/focus 计时与 CSS 绑定 | 是，但先闪 idle 终态 |
| SVG 航线绘制 | `pathLength=1` + `stroke-dasharray/offset`；`route-motion-hero` / `secondary` | 是（采样 dash 1→0） |
| 飞机 | SVG `animateMotion` + `rotate="auto"` + `beginElement()`，使用与航线同一 `Q` 路径 | 是（不是 translateX 模拟） |
| Overview 进入 | Boot 只在 React 挂载后存在；数据先于首帧就绪 | **否，Boot 被跳过** |
| 页面切换 | `<main key={pageKey}>` 重新挂载；Analytics→Overview 走 `return` | 是，但节点/标签缺失 |
| 详情面板 | `AtlasDrawer` 进入 460ms、关闭 230ms；`drawer-stagger` 分层 | 是 |
| 价格更新 | `AnimatedPrice` rAF；仅值变化触发 | 是（560→530 实测） |
| CSS keyframes | 全部与 JSX class 绑定；无未绑定死代码（Boot 除外，见下） | 是 |
| useEffect / 挂载 | `motionMode` 初始 `idle`；无自动回 idle；后台标签页也启动 | **否，存在生命周期缺陷** |
| 动画库 | 未引入新动画库；Recharts 内置动画关闭 | 是（沿用 CSS/SMIL/rAF） |
| reduced-motion | JS + CSS 双重关闭；无提示、不可覆盖 | 生效但不可发现 |
| 部署与缓存 | 活站点与本地构建一致；无 SW；HTML 缓存 600s | 当前版本已更新；缓存是潜在因素 |

所有 `animation` / `transition` / `keyframes` / `stroke-dashoffset` / `animateMotion` / `requestAnimationFrame` 定义均有对应元素或触发路径；问题集中在**触发时机、生命周期和状态清理**。

## 3. 第二阶段：根因证据

### 3.1 Boot 从未被绘制（P0）

修复前（线上 `e43f999`，Chrome Headless，新会话/清缓存）：

| 指标 | 冷加载 | 暖刷新 #1 | 暖刷新 #2 |
| --- | ---: | ---: | ---: |
| Boot DOM 出现 | 1034ms | 280ms | 182ms |
| Boot 被卸载 | 2702ms | 1024ms | 744ms |
| FCP（首次内容绘制） | **1824ms** | **1177ms** | **882ms** |
| 结果 | 空白到 1.8s，Boot 仅约 0.88s 可见 | FCP 晚于卸载 → **Boot 0 帧** | FCP 晚于卸载 → **Boot 0 帧** |

根源：

- `index.html` 只有 `<div id="root"></div>`，JS/CSS 下载期间没有任何内容；
- `BootScreen` 是 React 组件（`SystemScreens.tsx`），`App.tsx` 在 `!data && loading` 时才渲染；
- `refresh(true)` 在挂载后的 effect 中立即发起；数据本地/CDN 很快完成，React 在同一轮提交中直接把 Boot 换成 Overview；浏览器没有机会绘制中间 Boot 帧。

### 3.2 地图先画终态再从头播（P0）

修复前本地生产构建逐帧采样（暖加载）：

```
t=507ms  m=idle       svg=true  paths=0  ocean opacity=1
t=600ms  m=idle       paths=5   hero dash=null（无动画 class，完整航线） node/chip/plane=false
t=686ms  m=activation ocean opacity=0  hero dash=1px  node/chip/plane=true
```

即：先看到完整地图约 0.1–0.2s，然后整张地图消失并从起点重新画。`motionMode` 初始值 `idle` 且没有 `pending` 隐藏规则。

### 3.3 动画结束后没有稳定态（P1）

修复前采样到 4.5s：`motionMode` 仍为 `activation`；`atlas-plane`、`atlas-ripple` 与 `.route-motion-*` / `.atlas-node-motion` class 一直在 DOM。没有结束定时器，违反“终点反馈后航线进入稳定状态”，也会让后续 render/class 切换存在重播风险。

### 3.4 返回 Overview 节点/标签不播（P1）

`AtlasMap.tsx` 原逻辑：

- 节点：`motionActive && motionMode === "activation"`；
- 标签：同样仅在 activation；
- halo：同样仅在 activation。

`return` 只覆盖主航线、飞机、气泡，所以从 Analytics 回来机场节点直接出现，用户会感觉“返回没有入场动画”。

### 3.5 reduced-motion 静默关闭（P1）

修复前线上 `prefers-reduced-motion: reduce`：

- Boot 被缩短为终态、无 `REDUCED MOTION` 提示；
- 地图 `data-motion=idle`，0 个运行中动画；
- 重播按钮 `disabled=true`；
- 没有设置入口说明原因或覆盖。

如果用户系统关闭“显示动画”，就完全看不到任何动画，且无从判断是代码问题还是系统设置。

### 3.6 后台标签页播放不可见（P1）

修复前 Boot 有 `visibilitychange` 暂停，但 App 会在隐藏时完成数据加载并卸载 Boot；`AtlasMap` 的 `readyForMotion` 不检查 `document.visibilityState`，会在后台直接跑完 activation，切回标签页只剩终态。

### 3.7 版本与缓存（P2）

审计时线上已部署 `e43f999`，`index-4YGemKOl.js` 与本地 `dist` SHA-256 一致，**不是当前版本未部署**；`sw.js` 404，无 Service Worker。风险在于：

- `index.html` 响应 `Cache-Control: max-age=600`（10 分钟）；
- 旧标签页会继续执行旧 JS，刷新时也可能先拿到旧 HTML；
- 修复前没有任何“新版本可用”提示，只能手动强刷。

## 4. 修改文件

| 文件 | 修改 |
| --- | --- |
| `index.html` | 新增完整静态 Boot 舞台（内联 CSS/双语文案/启动航线/飞机/扫描线/文件行）、`<head>` 同步解析语言与动效偏好、隐藏标签暂停脚本 |
| `src/lib/bootSplash.ts` | 新增：React 侧隐藏/恢复 Boot、暂停/恢复 SMIL |
| `src/App.tsx` | 初始加载同时等待机场目录；数据提交后经 2 个 rAF 再淡出 Boot；隐藏标签时等待可见；错误/Retry 显示/隐藏 Boot；移除 React BootScreen；挂载 `UpdateNotice` |
| `src/components/SystemScreens.tsx` | 删除 React BootScreen，只保留 ErrorScreen |
| `src/lib/motion.ts` | 新增 `pending` 模式、`atlasRunDuration`、`useMotionPreference`（系统偏好 + 显式覆盖）、`useDocumentVisibility`；return 模式加入节点计时 |
| `src/components/AtlasMap.tsx` | 初始 `pending`；可见后才启动；动画结束自动 `idle`；return 播放节点/标签/halo；reduced-motion 下 ▶ 作为显式 opt-in；显示 `REDUCED MOTION` 徽标 |
| `src/index.css` | 新增 `data-motion="pending"` 隐藏规则；删除已迁入 HTML 的 Boot keyframes；新增更新提示入场 |
| `src/components/SettingsPanel.tsx` | 新增 `MOTION` 区块（系统状态、Follow system / Play animations anyway）；显示 `FRONTEND BUILD` 资源名 |
| `src/components/UpdateNotice.tsx` | 新增：对比线上 `index.html` 入口 bundle 与当前标签页，提示刷新（带 `?v=` cache-buster） |
| `src/i18n.tsx` | 新增动效诊断、更新提示等中英文案 |
| `docs/MOTION_SYSTEM.md`、`docs/ARCHITECTURE.md`、`docs/VISUAL_QA.md`、`README.md` | 更新加载/动效生命周期、reduced-motion 覆盖、缓存边界与验收证据 |
| `docs/screenshots/motion-boot.png`、`motion-boot-mobile.png` | 新静态 Boot 舞台截图（1440 / 390） |

## 5. 修改前后实现差异

| 场景 | 修复前 | 修复后 |
| --- | --- | --- |
| Boot 可见性 | JS 后 React 挂载才出现；暖加载被跳过；冷加载前 1.8s 空白 | `index.html` 首字节即有完整 Boot；JS 下载期间也在播放；首帧语言/动效偏好已确定 |
| Boot 结束条件 | 数据到达即卸载（同帧，可能未绘制） | 数据 + 机场目录 + 渲染提交 + 两个 rAF；280ms 交叉淡出；不添加假的最短延迟 |
| 地图首帧 | `idle` 终态 → 下一帧跳回 `activation` 起点 | `pending` 隐藏整张地图/SVG/标签/气泡 → 数据就绪后直接进入起始帧 |
| activation 结束 | 永久停留 activation，飞机/波纹不卸载 | 按 `atlasRunDuration` + 160ms 自动 `idle`，卸载飞机/波纹并清除 class |
| 返回 Overview | 只有航线/飞机/气泡；节点直接出现 | `pending` → `return`：环境 + 节点 stagger + 标签 + 主航线 + 飞机 + 终点 + 气泡 → `idle` |
| 切换航线 | 仅 focus 航线/飞机/气泡 | 保持；节点、环境不重播；结束后 `idle` |
| reduced-motion | 全关、无提示、按钮禁用 | 默认仍全关；Boot/地图显示徽标；设置可查看原因与显式开启；▶ 点击即 opt-in |
| 隐藏标签页 | Boot 暂停，但地图可在后台播完 | Boot 暂停且不隐藏；地图 `pending` 等到可见才启动 activation |
| 旧版本 | 无提示 | `UpdateNotice` 检测入口 bundle 差异，提供 cache-busting 刷新 |

## 6. 统一动画生命周期

| 事件 | 模式序列 | 触发/清理 |
| --- | --- | --- |
| 首次进入/硬刷新 | 静态 Boot（真实加载）→ `pending` → `activation` → `idle` | 首次 claim；`motionToken` 递增；`atlasRunDuration + 160ms` 回 idle |
| 从 Analytics / Routes / Detail 返回 Overview | `pending` → `return` → `idle` | 新挂载的 AtlasMap；`initialEntry=false`；不重播 Boot |
| 切换航线 | `focus` → `idle` | `selectedRouteId` 变化；不重播环境/节点；`motionToken` 递增 |
| 重播按钮 | `idle` → 60ms → `activation` → `idle` | 先清理旧定时器，再重置视野；reduced 下先写入显式覆盖 |
| 真实价格变化 | 地图保持 `idle`；仅 `AnimatedPrice` rAF/闪动 | `previousRef` 比较；值相同不重渲染/不重播 |
| 数据采集失败 | ErrorScreen / FeedNotice；不播放成功动画 | Boot 隐藏；Retry 重新显示 Boot |
| 页面隐藏 | Boot 暂停；地图尚未启动时保持 `pending` | `visibilitychange`；可见后再淡出/播放 |
| 普通 React 重渲染 | 不改变模式、不递增 token | 动画 class 与 key 稳定；无重播 |

清理：Boot 隐藏/恢复时暂停/恢复 SMIL；App 清理 rAF 与 visibility 监听；AtlasMap 清理 replay 定时器、auto-idle 定时器、SMIL `beginElement` 定时器、`visibilitychange`；AnimatedPrice 清理 rAF。

## 7. 本地测试结果

环境：生产构建（`tsc --noEmit` + `npm run build`），Chrome Headless 159，本地 preview `127.0.0.1:8798`。

### 7.1 静态/单元验证

- `python -m unittest discover -s tests`：**51 tests OK**
- `npx tsc --noEmit`：通过
- `npm run build`：通过（仅 Vite chunk-size 提示）
- 构建产物：`dist/index.html` 包含 `boot-splash`；静态 Boot 样式内联；入口 `assets/index-CXwa6cUS.js`、`assets/index-D90CO_Kk.css`
- 线上/本地资源 SHA-256 一致（见第 8 节）

### 7.2 本地逐帧验证（修复后）

| 场景 | 结果 |
| --- | --- |
| 冷加载（清缓存） | FCP 340ms；Boot 76ms 可见；`pending` 1138ms（SVG opacity 0）；Boot 隐藏 + activation 1342ms；`idle` 3442ms |
| 暖刷新 | FCP 304ms；Boot 92ms 可见；`pending` 731ms；Boot 隐藏 + activation 884ms；`idle` 2954ms；没有 `idle` 终态帧 |
| Analytics → Overview | `pending` 365ms → `return` 464ms（node/label/plane/hero 均为 true）→ `idle` 1848ms |
| 切换航线 | `focus` 120ms：node=false、hero/plane=true、选中 02 SJW→FOC、地图 chip 610、对比图例同步；约 1.5s 后 `idle` |
| 价格 560 → 520 | `CNY 560 → CNY 520`、`data-direction="down"`、`price-flash` 运行；行 `CN¥520.00`；地图保持 `idle`、无 Boot/飞机重播 |
| 再次刷新同价 | 同一 DOM 节点（marker 保持）、0 个运行中价格动画 |
| 加载失败 / Retry | ErrorScreen 出现、Boot 隐藏；Retry 后 Boot 重新显示（`opacity` 过渡中）；数据就绪后 5 行、`idle` |
| Reduced motion | Boot 0 运行中动画、飞机 `display:none`、`REDUCED MOTION` note 显示；map `idle`、0 运行中动画；▶ 可用；Settings 显示 `SYSTEM REDUCED MOTION IS ON` |
| 显式覆盖 | Settings `Play animations anyway` 与地图 ▶ 均写入 `flightly.motionOverride=play`，播放一次 activation 后回 `idle`；`Follow system` 清除 |
| 旧标签页更新 | 拦截 `index.html` 返回旧入口引用后，`visibilitychange` 触发检查，出现 `NEW VERSION AVAILABLE` 横幅；`DISMISS` 可关闭 |
| 390 手机 | Boot 390×844、无横向溢出、标题 2 行、4 个文件行；地图 `compact=true`、无飞机、5 行、无溢出 |
| Boot 语言 | `<head>` 脚本在解析 body 前设置 `data-boot-lang=zh`；慢网下 `READING` 阶段标题为「正在连接票价数据。」，SVG 标签显示「出发/到达」；英文元素 `display:none` |

### 7.3 修复前 vs 修复后（同一类场景）

| 指标 | 修复前 | 修复后（线上） |
| --- | ---: | ---: |
| 冷加载 FCP | 1824ms | **492ms** |
| 暖加载 FCP | 882ms | **392ms** |
| 暖加载 Boot 可见时长 | 0ms（被跳过） | 约 745ms（211→956ms）+ 280ms 淡出 |
| 地图首帧 | `idle` 终态 0.1–0.2s | `pending`，SVG opacity 0 |
| activation 结束 | 永不结束 | 约 2.1s 后 `idle` |
| 返回 Overview 节点 | 直接出现 | 参与 `return` stagger |
| reduced-motion 提示 | 无 | Boot/地图/设置可见 |

## 8. 部署结果

- 提交：`b73871c fix: make entry and map animations actually run`（`main`；提交前 rebase 到远端最新数据提交）
- GitHub Actions Deploy：**run #113，success，head `b73871c`**，`updated=2026-12-18T12:23:52Z`（20:23:52 Asia/Shanghai），run id `50294445481`（[Actions run](https://github.com/Wat-sons/flightly/actions/runs/50294445481)）
- 线上 `index.html`：
  - `Last-Modified: Fri, 18 Dec 2026 12:23:40 GMT`，`Cache-Control: max-age=600`
  - 含 `id="boot-splash"`、`__flightlyBootEffectiveReduced`、新入口资源
  - 引用 `./assets/index-CXwa6cUS.js`、`./assets/index-D90CO_Kk.css`，与本地 `dist` 文件名一致
- 资源校验（SHA-256）：
  - 线上 JS `index-CXwa6cUS.js` = `91AB8FF1…AFD826` = 本地 dist
  - 线上 CSS `index-D90CO_Kk.css` = `A5E7960C…98A2A` = 本地 dist
- 无 Service Worker：`https://wat-sons.github.io/flightly/sw.js` → 404；仓库中无 SW 注册代码
- 缓存边界：`index.html` 为 10 分钟；带 hash 的 JS/CSS 不会与旧 HTML 错配；`UpdateNotice` 已在线上工作

## 9. 线上实际验收结果（Chrome Headless 159，新会话）

### 9.1 冷加载 / 刷新

| 指标 | 冷加载 | 暖刷新 |
| --- | ---: | ---: |
| FCP | 492ms | 392ms |
| Boot 可见 | 276ms | 211ms |
| 地图 `pending`（SVG opacity 0） | 1744ms | 790ms |
| Boot 隐藏 + `activation` 开始 | 1930ms | 956ms |
| 自动 `idle` | 4092ms | 2991ms |
| 结束时 `plane/ripple/node` | 全部卸载/清除 | 全部卸载/清除 |
| Boot 语言 | zh（`data-boot-lang=zh`，标题「正在连接票价数据。」） | zh |

### 9.2 场景验收

| 验收项 | 线上结果 |
| --- | --- |
| 第一次加载网站 | 5 行、5 条对比线；Boot 可见；activation → idle；0 控制台异常 |
| 刷新 Overview | 同冷/暖加载表；Boot 再次显示；无 `idle` 闪帧 |
| 从 Analytics 返回 Overview | `pending` 375ms → `return` 465ms（node/label/plane/hero=true）→ `idle` 1852ms |
| 页面切换 | Overview → Analytics：`main[data-page=analytics]` 播放 `page-reveal-analytics`（480ms），图表 `.price-chart-plot` 播放 `chart-reveal`；Overview → Routes / Detail 使用各自 variant |
| 切换航线 | `focus`；node=false、hero/plane=true；选中 02 SJW→FOC；行/地图 chip/对比图例同步；5 行、5 条线；约 1.5s 后 `idle` |
| 两条以上航线同时显示 | 5 条航线行与 5 条对比折线同时渲染 |
| 价格更新 | 线上模拟 `latest.json`（CDP 响应替换，不改仓库）：TYN→FOC `560 → 530`；地图 chip `CNY 530`、`data-direction=down`、`price-flash` 运行；行 `CN¥530.00`；地图保持 `idle`、无 Boot/飞机重播；同价刷新不重播（本地验证） |
| `prefers-reduced-motion: reduce` | Boot 0 运行中动画、飞机 `display:none`、note=flex；地图 `idle`、0 运行中动画；`REDUCED MOTION` 徽标；▶ 可用并显示 `Play entrance animation`；点击后 `override=play` → `activation` → `idle` |
| 失败 / Retry | 拦截 `latest.json` 500：ErrorScreen 出现、Boot 隐藏；Retry 后 Boot 淡入（180ms 时 opacity≈0.62）；恢复后 5 行、`idle` |
| 旧标签页更新提示 | 拦截 `index.html` 返回旧入口引用：`NEW VERSION AVAILABLE` 横幅出现；可关闭 |
| 航线档案抽屉 | 打开：`drawer-panel-in`（460ms）、backdrop `fade-enter`、内容 5 层 stagger 运行；关闭：`drawer-closing` 生效，`drawer-panel-out` 运行，约 300ms 后 dialog 移除 |
| 390 手机 | Boot 390×844、`scrollWidth=390`、无溢出；地图 `compact=true`、无飞机、5 行、无溢出 |

### 9.3 未覆盖/边界

- 跨浏览器（Firefox / Safari / 真机）仅通过代码路径与标准特性判断，未在本机真实浏览器上逐一运行；SMIL `animateMotion` 为既有方案。
- 后台标签页启动动画的“隐藏→可见”逻辑通过了代码检查与本地可见性事件路径；未用真实多标签页手动切换录屏。
- Boot 动画时长由真实加载时间决定，暖加载约 0.75s 可见 + 280ms 淡出；没有为提高可见性加入固定最短停留（遵循“不靠固定延迟伪造加载”）。
- 动画已开始后用户切到其他标签页：不会暂停当前 activation，会在后台完成并进入 `idle`；回到页面看到稳定态（避免半截动画）。
- 顶层页面切换仍是 SPA 重挂载；地图 DOM 不跨 Overview/Routes/Analytics/Detail 保留，沿用 `return` + 视野记忆方案。
- `UpdateNotice` 的检测周期为 5 分钟 + 标签页重新可见时；受 GitHub Pages 10 分钟 HTML 缓存影响，最坏情况下提示会晚于部署。
- 目标价不在飞机/地图气泡上：机场标签与当前票价按层出现；目标价属于列表行、航线档案和图表目标线。当前 5 条航线的 `targetPrice` 均为 `null`，页面上没有可见目标价读数，本次未为此新增假数据。
- 图表首次 reveal 在首屏下方：Overview 图表约 1080ms 后揭示；如果用户尚未滚动到该区域，揭示会在视野外完成，但曲线和读数不依赖动画结束才显示。

## 10. 回归命令

```powershell
python -m unittest discover -s tests -v
npx tsc --noEmit
npm run build
```

浏览器验收使用本机 Chrome Headless 159 + 生产构建 + 本地 preview / 线上 GitHub Pages；测试中仅通过 CDP 临时替换响应，未修改仓库采集数据。

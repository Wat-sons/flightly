# FLIGHTLY — AERIAL JOURNAL 架构

## 目标与边界

FLIGHTLY 是一个单用户、配置驱动的机票价格观测图集。GitHub 是代码仓库、数据仓库和调度器；页面是读取静态 JSON / JSONL 的 React 应用，并用本地地图数据把观测结果画成一张可交互的航线图。

第一版明确不引入：

- 传统数据库
- 常驻后端或容器
- 队列 / worker
- 用户、登录或权限系统
- 浏览器内的 GitHub Token
- 地图服务 API Key 或在线瓦片

这是刻意选择。个人旅行工具的数据量、读写频率和并发量都很低，复杂基础设施只会增加维护成本；地图和机场数据也直接随仓库静态发布，保证离线或受限网络下仍能显示。

## 数据流

```text
cron-job.org (external, 100/day)
        │ workflow_dispatch
        ▼
GitHub Actions ──► collector.plan ──► 选 1 条航线
        │                  ▲
        │                  └── config/collection-plan.json
        │
        ├──► collector ◄── config/routes.json
        │                 │
        │                 ├──► FlyAI CLI (Fliggy MCP, default)
        │                 └──► Amadeus Flight Offers Search (optional)
        │                            │
        │◄──────────── offers ───────┘
        │
        ├──► data/routes.json           航线快照
        ├──► data/latest.json           当前观测
        ├──► data/analytics.json        统计 / 提醒 / 运行摘要
        └──► data/history/<id>.jsonl    追加式原始观测
        │
        ├──► collector.notify ──► GitHub Issue（只在首次跌破目标时）
        │
        ▼
   git commit（仅在有差异时）
        │
        ▼
   React/Vite build ──► dist ──► GitHub Pages / Vercel
        │
        ├──► dataService.fetch ──► Overview / Routes / Analytics / Detail
        │
        └──► src/data/airports.json
             src/data/world-countries-110m.json
             d3-geo + topojson-client ──► AtlasMap
```

浏览器里的一切都是只读展示。浏览器不能回写仓库；用户改的是浏览器本地工作副本，必须导出并提交后才会进入 `config/routes.json`。

GitHub 自身的 `schedule` 不用于生产：新仓库的定时调度可能延迟数小时，且无法保证次数。外部 cron-job.org 的两个 job 通过 `workflow_dispatch` 触发采集（96 + 4 = 100 次/天），job header 中保存一个 GitHub token；建议使用仅限本仓库 `Actions: Read and write` 的 fine-grained token。GitHub 侧只保留 `workflow_dispatch`。

每次触发只查一条航线：`collector/plan.py` 用 `github.run_number` 在 `config/collection-plan.json` 的 10 槽序列中轮转，默认这是 60% TYN→FOC + 四条各 10%。选择前会按 `config/routes.json` 过滤掉 `enabled: false` 的航线，因此暂停航线不会浪费调用，剩余航线的比例自动归一；未知 ID 会直接报错。这样 100 次触发 = 100 次 FlyAI 调用/天，不随航线数量增加。每个触发仍会产生一次 workflow run、一个运行摘要和一次 Pages 部署。

静态资源与版本：Vite 产物 JS/CSS 带内容 hash，可长期缓存；`index.html` 与 `data/*.json` 由 GitHub Pages 以 `Cache-Control: max-age=600` 提供，因此新部署后最长约 10 分钟内旧标签页或浏览器缓存仍可能持有旧 HTML（不会出现新 HTML 配旧/新 JS 的错配）。`UpdateNotice` 会在标签页可见时对比线上 `index.html` 引用的入口 bundle 与当前已加载的入口 bundle，不同则提示刷新；刷新按钮附带 `?v=<timestamp>` 以绕过 HTML 缓存。Boot 舞台内联在 `index.html` 中，所以它一定与当前 HTML 同版本，并在 JS/CSS 下载期间即可绘制。

## 模块边界

| 单元 | 职责 | 不负责 |
| --- | --- | --- |
| `collector/config.py` | 校验输入配置 | 后台管理 |
| `collector/__main__.py` | provider 选择、采集循环、运行摘要、数据落盘 | 具体 API 协议 |
| `collector/plan.py` | 校验采集计划、跳过暂停航线，并按 run number 解析本轮航线 | 采集、存储 |
| `collector/flyai.py` | 调用 FlyAI CLI、构造参数、规范化飞猪报价 | 存储、统计、UI |
| `collector/amadeus.py` | 可选 Amadeus API 调用、令牌、限流重试、报价规范化 | 存储、统计、UI |
| `collector/analytics.py` | 从历史记录计算统计、过滤当前来源 | 抓取、渲染 |
| `collector/alerts.py` | 目标价状态机 | 通知发送 |
| `collector/notify.py` | 把未通知事件写成 GitHub Issue | 采集 |
| `collector/store.py` | JSON/JSONL 原子写入、观测去重 | 业务判断 |
| `src/dataService.ts` | 读取和校验静态数据、构建视图 / 活动 / 系统摘要 | 修改仓库 |
| `src/lib/configDraft.ts` | 本地配置工作副本、校验、导入 / 导出、`localStorage` 草稿与仓库基线失效 | 提交仓库 |
| `src/lib/routeStatus.ts` | 当前观测 / 等待 / 暂停 / 最近采集失败的状态归类 | 采集 |
| `src/lib/airports.ts` | 本地机场目录动态加载、城市名覆盖与中文映射 | 价格数据 |
| `src/lib/useAirportCatalog.ts` | 地图与详情页的机场目录 hook | 地图绘制 |
| `src/lib/router.ts` | 哈希路由 | 服务端路由 |
| `index.html` | 静态 Boot Atlas 舞台（内联 AERO waiting、云层、天空、文件读取/扫描线）与首帧语言/动效偏好解析 | 业务数据 |
| `vite.config.ts` | Vite / React；`journalPublicDir` 服务并复制 `public/anime`；`inlineAeroBootArt` 把 `waiting.webp` 以 data URI 内联进 Boot | 业务数据 |
| `public/anime/**` | AERO 五状态 WebP、天空装饰（含 `airport-skyline.svg`）、城市印章、邮戳与图标 | 运行时数据 |
| `assets/aero/**` | AERO 主视觉母版、提示词与来源记录（`README.md`） | 运行时逻辑 |
| `scripts/prepare-aero-art.py` | 把两张 AERO 母版裁切/调色为五个运行时状态（Pillow，维护脚本） | 运行时逻辑 |
| `scripts/generate-aero-assets.mjs` | 生成城市印章、云、图标；旧矢量 AERO 研究保留备查，不再写出 | 运行时逻辑 |
| `src/lib/bootSplash.ts` | React 在数据提交后隐藏/恢复 Boot 舞台 | 业务数据 |
| `src/lib/assets.ts` | 统一的 `assetUrl()`，兼容 GitHub Pages 相对路径 | 数据 |
| `src/lib/motion.ts` | 动效时长/缓动、`pending`→`activation`/`return`/`focus`→`idle` 生命周期、CSS 变量、reduced-motion + 用户覆盖、可见性、手机端降级、`atlasRunDuration` | 业务数据、存储 |
| `src/components/UpdateNotice.tsx` | 对比线上入口 bundle 与当前标签页，提示新版本刷新 | 部署、数据 |
| `src/components/AnimatedPrice.tsx` | 仅在真实价格变化时滚动数字/闪动 | 采集、统计 |
| `src/components/JournalHero.tsx` | AERIAL JOURNAL Hero：超大 FLIGHTLY / AERIAL JOURNAL 字标、粗体主标题、AERO 机场舷窗主视觉、真实数据摘要、真实航线信息条、AERO 读价与 CTA | 采集、虚构数据 |
| `src/components/AeroAssistant.tsx` | AERO 状态卡片（searching / analyzing / empty / waiting）；Analytics 读价与 Route Studio 页头 | 采集 |
| `src/components/CityStamp.tsx` | 机场代码到城市手绘印章的映射 | 数据 |
| `src/components/SectionHeading.tsx` | 01/02/03 手札章节标题与说明 | 数据 |
| `src/components/AtlasMap.tsx` | 世界底图、投影、航线弧线、节点、标签、票价气泡、拖动/缩放、Hover 卡、动画生命周期/重播/可见性 | 价格计算 |
| `src/components/AtlasDrawer.tsx` | 右侧抽屉的焦点管理、关闭、滚动锁 | 页面业务 |
| `src/components/RouteDossier.tsx` | 地图点击后的深度航线摘要 | 数据读取 |
| `src/components/PriceChart.tsx` | 深色价格图表与统计读数 | 历史抓取 |
| `src/pages/` | 四个页面的阅读、编辑入口与状态展示 | 数据抓取 |
| `scripts/build-map-data.py` | 从 OurAirports / Natural Earth 重建本地地图数据 | 运行时依赖 |

Amadeus 的 HTTP transport 与 FlyAI 的 CLI runner 均可注入，测试不访问网络。地图数据脚本是维护脚本，不参与构建时联网。

### 视觉资源与字体（AERIAL JOURNAL Vol. 02.1）

- `public/anime/aero/`：`welcome.webp`（Hero，1344×768：AERO 在机场舷窗边手持登机牌，窗外塔台/跑道/客机）、`searching.webp`（Route Studio 页头）、`analyzing.webp`（Analytics 助手）、`waiting.webp`（Boot + Error）、`empty.webp`（空状态）。**五个状态全部来自同一张 `welcome-master.webp`**（`assets/aero/source/`）；由 `scripts/prepare-aero-art.py` 裁切/调色，保证 Boot 与 Hero 的角色年龄感、脸与画风一致（Vol. 02.1 起删除旧的 `profile-master.webp`）。来源、提示词、用户参考图只作方向、无复制/无输入模型的说明见 [`assets/aero/README.md`](../assets/aero/README.md) 与 [`AERO_CHARACTER.md`](AERO_CHARACTER.md)。
- `public/anime/illustrations/airport/`：`tyn/foc/wuh/xmn/sjw.svg` 城市印章、`route-stamp.svg` 邮戳；`illustrations/sky/`：`clouds-soft.svg`、`sun-halo.svg`、`airport-skyline.svg`；`icons/`：`plane/compass/wing.svg`。
- Vite 的 `publicDir` 仍为 `data/`（采集数据根）；`public/` 由 `journalPublicDir` 插件在 dev 提供、在 build 结束时复制到 `dist/`。Boot 舞台的 `waiting.webp` 由 `inlineAeroBootArt` 在构建时以 data URI 内联，避免加载器等待额外图片请求。
- 字体（`src/main.tsx` 导入、`@fontsource` 自托管）：Manrope 800（展示字标/标题）、Noto Sans SC 700（中文粗体标题，约 1.1MB 简体子集）、Inter（正文）、IBM Plex Mono（数据）。Vol. 02 移除了 Cormorant Garamond 与 ZCOOL XiaoWei。
- 视觉 token 经 Tailwind + CSS 变量集中管理；地图海洋/陆地、图表面积、目标线与价格语义色同步到 Vol. 02 palette（天空蓝 / 云白 / 海军蓝 / 暖橙 / 晨光金）。

## 数据契约

### 输入

`config/routes.json` 是航线输入；`config/collection-plan.json` 是采集份额输入。航线使用稳定 `id`。`enabled` 决定是否查询。页面 Route Studio 的修改先进入浏览器本地工作副本；导出后由用户替换 `config/routes.json` 并提交。

仓库当前有 5 条启用航线：TYN→FOC（2027-01-23，60% 槽位）、SJW→FOC（2027-01-30）、WUH→FOC（2027-02-06）、TYN→XMN（2027-01-30）、SJW→XMN（2027-02-06），后四条各 10% 槽位。完整表见 README “当前航线”。

### 输出

**`data/routes.json`**：所有配置航线的公开快照。

**`data/latest.json`**：所有配置航线的最新状态；`status` 为 `observed` / `pending`。暂停航线保留最后一次观测。失败航线不清空旧值。`lastSuccessfulAt` 取实际观测时间，不使用运行时间冒充。

**`data/analytics.json`**：

- `lastSuccessfulAt`
- `routes`：当前来源的统计
- `alerts`：提醒状态、事件及通知状态
- `runs`：最近 200 次运行的成功 / 失败摘要，含 `successRouteIds` / `failedRouteIds`

**`data/history/<routeId>.jsonl`**：每次成功采集一行。字段包括 `observationId`、`capturedAt`、`routeId`、`source`、`currency`、`price`、`flightId`、`offers`。相同观测 ID 不重复写入。

仓库当前的数据状态（2026-12-17 22:41）：`routes.json` 有五条航线；`latest.json` 五条均为 `fliggy_flyai` 真实观测（TYN→FOC ¥560、SJW→FOC ¥610、WUH→FOC ¥530、TYN→XMN ¥650、SJW→XMN ¥970）；`analytics.json` 记录对应样本和运行摘要。没有真实观测时，页面不会绘制任何合成价格。

## 采集策略

- 外部 cron-job.org 触发 `workflow_dispatch`：UTC 每 15 分钟一次共 96 次，另加 4 次补点，计划 100 次/天；GitHub 自带 schedule 已关闭；cron-job.org 免费版约 100 次执行/天，实际仍可能受外部服务与 GitHub 排队影响；支持手动触发
- 每次触发用 `github.run_number` 在 `config/collection-plan.json` 的 10 槽序列中选 1 条**启用**航线；默认 TYN→FOC 6 槽、其余 4 条各 1 槽 → 60/10/10/10/10 次/天；暂停航线被跳过，剩余比例自动归一
- 每轮最多 1 次 FlyAI 调用；定时 workflow 设置 `FLIGHTLY_FLYAI_ATTEMPTS=1`，本地默认 3 次重试
- 每轮仅处理选中且 `enabled: true` 的航线；`FLIGHTLY_ROUTE_IDS` 可显式覆盖选择（本地全量采集可留空）；计划中的未知 ID 会报错
- provider 由 `FLIGHTLY_PROVIDER` 选择：`flyai`（默认）或 `amadeus`
- 默认 FlyAI：每轮对选中航线调用一次 `flyai search-flight`，默认 `journey-type=1`（直达/经停），按价格升序取最低价；当前只支持 1 名乘客、CNY、经济舱/商务舱/头等舱
- FlyAI 查询把 IATA 代码映射为本地机场目录中的完整机场名（如 `Fuzhou Changle International Airport`），避免接口把 FOC 解析为附近 JJN；结果仍按首段出发 / 末段到达校验机场，附近机场会被丢弃
- 429 / `暂无票源` 本地默认最多重试 3 次，定时 workflow 只调用 1 次以守住每天 100 次预算
- 可选 Amadeus：每航线 `max=5`；token 单次运行复用；401 时刷新一次；429 / 5xx / 网络错误按 `Retry-After` 或指数退避重试
- 失败线路保留旧数据；记录失败运行摘要。源端暂无票源/无匹配报价属于预期数据状态：保留“最近采集失败”状态和旧价，但 workflow 以成功结束，避免把无票误报成基础设施故障；认证、配置、CLI、网络、限流等硬错误才使 workflow 失败
- 成功运行写入一个 `runs` 摘要并追加对应 JSONL
- 单航线轮转下，每次运行摘要的 `activeRouteCount` 为该轮实际查询的 1 条；未查询航线沿用既有数据
- 没有 Git 差异就不提交

运行摘要中的 `successCount`、`failureCount`、`successRouteIds`、`failedRouteIds` 和 `complete` 是前端 Collection Journal 中 Collection 事件的真实来源；前端不根据价格记录猜测采集是否完整。

## 来源隔离与提醒

来源通过 `source` 字段区分：

- `fliggy_flyai`（飞猪 FlyAI，默认）
- `amadeus_production`
- `amadeus_test`
- 任何 `mock` / `fixture` / `demo` 字符串会被归类为 `MOCK DATA`

`history/<id>.jsonl` 保留不同来源，但 `analytics.json`、`latest.json` 和前端视图只使用当前来源。切换来源后，旧数据仍在磁盘上供审计，但不会混进当前图表统计。

提醒是状态变化事件，不是每次采样事件：

1. 上次状态不是当前来源的“低于目标”，本次低于目标 → 产生事件。
2. 持续低于同一目标 → 只更新状态。
3. 回升 → 标记恢复。
4. 再次跌破 → 产生新事件。
5. 来源切换视为新的状态环境。

通知由 `collector.notify` 发给 GitHub Issue。Issue 正文包含价格、目标、采集时间、来源和唯一事件标记，重复运行先检查已有 Issue。

## 前端

### 数据入口

`src/dataService.ts` 是唯一的价格数据读取入口：

1. 并行读取 `routes.json`、`latest.json`、`analytics.json`
2. 对每条航线读取 `history/<id>.jsonl`
3. 对 404 历史文件按空历史处理，不把“没有记录”当成错误
4. 其他读取 / 解析错误进入全局错误屏或历史错误提示
5. 按当前来源过滤历史，构建 `RouteView`
6. 从 `runs` 构建采集事件，从价格记录构建价格事件，从 `alerts.events` 构建目标穿越事件

浏览器使用 `fetch`，不是在组件中硬编码价格。Vite 的 `publicDir` 指向仓库的 `data/`，因此静态站点发布 `routes.json`、`latest.json`、`analytics.json` 和 `history/*.jsonl`。

`src/lib/routeStatus.ts` 把每条航线归类为：

- `current`：有当前来源的最新观测，且最近一次运行没有失败该航线
- `awaiting`：已启用但还没有当前观测
- `failed`：有历史当前价，但最近一次运行失败该航线（旧价保留，状态明确标记）
- `paused`：`enabled: false`

这个分类同时驱动地图图例、Hover 卡、列表状态、航线档案、详情页和 Settings 的最后运行摘要。

### 路由

使用 hash 路由，不需要服务端重写：

- `#/overview`
- `#/routes`
- `#/routes/<id>`
- `#/analytics`

切换页面时触发轻量淡入；不依赖路由库。未知航线 ID 渲染 404 状态，保返回入口。

### 本地工作副本

浏览器不能写 GitHub 仓库。Route Studio 的所有操作都作用在本地工作副本：

- 编辑目标价
- 暂停 / 恢复
- 删除
- 新增
- 导入完整 `routes.json`
- 导出完整 `routes.json`

工作副本的持久化分两层：

- 内存中的 React 状态负责当前交互
- `localStorage` 的 `flightly.routesDraft` 保存本地草稿，刷新页面后恢复
- 草稿与仓库配置一致时不保留；Settings 和 Routes 都提供重置
- 如果 `localStorage` 不可用或内容损坏，退化为内存工作副本

导入会替换当前工作副本，并逐条校验字段、日期、币种、行程类型和重复 ID；错误指出条目序号。导出生成与 `config/routes.json` 同结构的 `routes.json` 文件。导入 / 导出本身都不激活采集。页面明确说明这不是线上配置，必须导出后提交。

### 地图系统

地图是本地 SVG，不调用地图服务：

- 底图：`src/data/world-countries-110m.json`（Natural Earth 110m，经 world-atlas 提取）
- 机场：`src/data/airports.json`（OurAirports，去重后 9,052 个 IATA 机场）
- 投影：`d3-geo` 的 `geoNaturalEarth1`；有航线时计算覆盖所有机场的最小经度弧并旋转投影，跨太平洋航线不会被拉到欧洲/大西洋一侧；经度跨度超过 180° 或纬度跨度过大时回退世界视图；空状态适配全球
- 航线：二次贝塞尔弧线；选中珊瑚、监测青绿、暂停虚线；当前观测可带方向箭头
- 标签：机场节点 + 城市标签 + 轻量票价气泡
- 交互：Hover 卡、点击打开档案、选中切换、图例、空状态 CTA、HUD、拖动平移、`+ / −` 缩放、`Ctrl + 滚轮`、重置视图
- 布局：对标签和票价气泡做屏幕空间碰撞规避；窄屏地图宽度 `< 640px` 时只显示三字码标签并隐藏票价气泡
- 视图：在基础 fit 之上维护 `{ k, tx, ty }` 视图状态，投影按 `k * base + pan` 重新计算，标签/节点/航线保持清晰的固定字号与线宽
- 约束：平移限制在投影后的世界范围内；缩放范围 1×–6×；路线集合或地图尺寸变化时重置到自动 fit；平移/缩放后离开视野的标签和票价气泡自动隐藏
- 移动端：地图内 `touch-action: none` 用于平移，页面滚动需从地图外开始；不实现双指捏合，使用 `+ / −` 控件
- 底图与标签均不使用在线字体或网络图片

机场目录通过动态 `import()` 独立分包。`main.tsx` 在首屏并行预热目录，避免地图先显示世界再跳到航线范围的明显跳动。机场目录损坏或加载失败时，地图保留提示，航线仍在下方列表中。

地图控件放在左上角标题下方，包含放大、缩小、重置和「拖动浏览」提示，按钮有 `aria-label` 与快捷键说明。拖动可以从地图背景开始；从航线命中区或价格气泡上按下不会误触发平移，点击仍打开航线档案。

### 状态与空态

- 初始加载：`index.html` 中的静态 Boot Atlas 舞台（内联 AERO waiting + 云层/日落 + 文件/扫描线；JS 包下载前即可绘制）；数据（含机场目录）就绪且 Overview 提交后 280ms 交叉淡出
- 核心文件读取失败：隐藏 Boot，显示可重试的 **ATLAS OFFLINE** 错误屏，保留语言切换和进入 Route Studio 的入口；Retry 时重新显示 Boot，成功后再隐藏
- 历史文件读取失败：航线级错误提示
- 无配置航线：Overview 地图空状态（AERO empty）+ 三步说明；Routes 空白台账（AERO empty）
- 有航线但无观测：地图保留航线，显示等待采集；图表与日志明确空态
- 无数据可分析：Analytics 空状态（AERO empty）；PriceChart 无观测时显示 AERO empty 小图
- 采集部分失败：地图失败标记、列表「最近采集失败」、Hover 卡提示、Collection Journal 部分采集事件
- 数据来源不是 production：全局 feed 提示条
- 不存在合成价格或自动回溯填充

### 界面语言与本地化

- 语言状态集中在 `src/i18n.tsx`：React Context 提供 `language`、`t()` 和复数辅助；英文原文作为翻译 key。
- 新 AERIAL 界面文案集中在 `aerialZh` 对象；旧基础字典保留，用于兼容仍然复用的数据、状态、来源和错误文案。
- 顶部导航的 `EN` / `中` 按钮和 Settings 的 **显示语言** 共用同一状态；首次访问按 `navigator.language` 选择，之后写入 `localStorage` 的 `flightly.language`，并同步 `<html lang>` 与 `document.title`。
- 日期在中文模式下使用数字格式（`YYYY.MM.DD` / `MM.DD`），英文保持 `17 DEC 2026`；时间格式不变。
- 机场代码、航班号、币种、文件路径和用户填写的航线 `label` 属于原始数据，不翻译。机场城市名优先使用 `airportCity` 的本地化映射；没有中文覆盖时回退英文。
- 品牌锁定文字 `AERIAL JOURNAL`、`AERO / SKY NAVIGATOR` 和地图来源名保留英文；中文界面使用「空中旅行手札」「空之领航员」等对应表达。
- 已知的数据读取错误、历史文件错误、导入错误和表单校验错误通过 `translateDataError` / 字典做中文化；无法识别的动态错误详情保留原文。

### 视觉系统

**AERIAL JOURNAL — Anime Aviation** 是信息结构的一部分，不是独立皮肤；完整视觉规范见 [`AERIAL_JOURNAL_V2.md`](AERIAL_JOURNAL_V2.md)，角色设定见 [`AERO_CHARACTER.md`](AERO_CHARACTER.md)：

- 新 token：天空 `#CDEAFC`、云白/纸白 `#F7FBFF`/`#FFFFFF`、海军蓝 `#17283F`、暖橙 `#D9652F`（插画/图表橙 `#F17F45` / `#F5A27C`）、晨光金 `#F6D58B`、监测蓝青 `#2E7FA3`；页面为天空蓝→云白渐变 + 2.2% 纸张颗粒；日志保留轻纸感
- 标题：Manrope 800 + Noto Sans SC 700（现代粗体，Vol. 02 移除衬线）；正文 Inter；机场代码、价格、时间、数字 IBM Plex Mono
- 首屏：Hero（超大 FLIGHTLY/AERIAL JOURNAL + 粗体中文主标题 + 年轻 AERO 机场舷窗主视觉 + 真实数据摘要 + 白色真实航线信息条 + AERO 读价 + CTA）→ 地图图集 → 手账航线列表 → 海军蓝价格数据台；网页不是动漫海报，数据与功能入口可见
- 角色：AERO 只出现在 Hero、Boot、Route Studio 页头、Analytics 助手、空状态与错误屏；不覆盖图表、坐标轴、价格和日期
- 装饰：登机牌、城市/机场印章、邮戳、期刊编号、细线与纸张颗粒；不使用蓝紫渐变、低幼 Q 版、过度性感化、无意义发光或大量同款圆角白卡
- 动效：Hero 分层入场、云层漂移（主视觉保持静止）、AERO analyzing 小雷达；Boot 舞台（真实加载期间）→ 地图进入视口后 `pending`/`activation`/`return`/`focus`/`idle` → 页面转场、抽屉、图表 clip reveal、价格数字变化；`prefers-reduced-motion` 下全部落静态终态，并在 Boot/地图/设置中显示原因，允许用户显式覆盖
- 抽屉支持 ESC、焦点循环与滚动锁；键盘焦点有可见 coral ring

## 被否决的方案

| 方案 | 原因 |
| --- | --- |
| PostgreSQL / MySQL | 数据量小；Git 历史本身就是版本记录 |
| Redis / Celery | 每天 100 次、少量航线仍然不需要队列和常驻 worker |
| FastAPI / 独立后端 | 页面只需读取静态文件；后端增加部署、认证和依赖成本 |
| 用户系统 / RBAC | 只有一个所有者 |
| 浏览器直连 GitHub API 读取私有仓库 | 会暴露 Token；静态资源本身还需要访问控制 |
| 在线地图瓦片 / 地图 SDK | 需要 API Key、外网依赖和额外配额；本地 TopoJSON 已满足航线图需求 |
| 用模拟价格填满首屏 | 会误导价格判断 |

## 测试与验证

- Python：`python -m unittest discover -s tests -v`
- 配置校验、采集计划轮转与暂停跳过、FlyAI 参数 / 响应规范化、Amadeus 规范化与限流重试
  - 机场匹配（拒绝附近机场）、429 / 暂无票源重试
  - provider 选择、统计、提醒状态机、来源隔离
  - 采集流程、失败保留、运行摘要
  - JSON/JSONL 去重、通知文案
- 前端：`npm run build` 先跑 `tsc --noEmit`，再构建 Vite
- 浏览器动效验收：Boot 首帧与真实加载、Route Activation、返回 Overview、航线切换、页面转场、抽屉开合、价格变化、后台轮询、加载失败/Retry、旧标签页更新、手机端和 reduced-motion；证据与时间线见 [`MOTION_SYSTEM.md`](MOTION_SYSTEM.md)，根因审计见 [`ANIMATION_AUDIT.md`](ANIMATION_AUDIT.md)
- 浏览器：实际运行构建产物，在 1440 / 1024 / 900 / 768 / 700 / 640 / 390 / 320 宽度检查
  - 状态 A：0 航线空状态和 CTA → Add Route 流程
  - 状态 B：当前 5 条航线（5 条 FlyAI 真实观测；TYN→FOC 为主航线）
  - 状态 C：本地 5 航线夹具，含历史、目标、暂停和最近采集失败
  - 跨区域夹具：跨太平洋、欧洲—美国、全球多洲；验证最小经度弧、投影旋转、世界视图回退
  - 地图标签 / 票价气泡碰撞、紧凑模式、控件不压标签、横向溢出
  - 拖动平移、按钮缩放、`Ctrl + 滚轮`、重置、视口限制、离屏标签 / 气泡过滤
  - Hover 卡、航线档案抽屉、目标编辑、暂停、删除、重置
  - 导入 JSON 校验、导出下载、Settings 刷新、语言切换、404、错误屏
- 夹具和验证截图只放在本地 / `docs/screenshots` 中，供设计验收；夹具价格不会进入仓库 `data/`。仓库 `data/` 只保留当前 5 条航线的真实 FlyAI 观测。

## 升级触发条件

只有出现以下需求才重新评估架构：

- 多人使用或权限隔离
- 大规模航线、复杂查询或高并发读取
- 实时搜索、下单或交易能力
- 数据文件体积影响克隆、构建或加载
- 需要地图上的实时交通 / 航班轨迹 / 离线矢量瓦片 / 多图层叠加

届时可以保持接口边界，把 `collector` 的存储实现替换为数据库、把静态 `dataService` 换成只读 API；页面和规则不需要推倒重来。

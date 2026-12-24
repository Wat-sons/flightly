# FLIGHTLY — AERIAL JOURNAL

**AERIAL JOURNAL / 空中旅行手札.** 一套只给一个人使用的机票价格观测手札与航线图集。

![FLIGHTLY AERIAL JOURNAL overview](docs/screenshots/overview-journal.png)

它不是商业机票搜索平台，也不是后台管理系统。**FLIGHTLY** 以「日系商业插画 + 航空杂志 + 轻二次元角色 + 精致数据界面」为视觉语言：原创领航员 **AERO** 坐在机场舷窗旁，手持登机牌望向蓝天与跑道；真实航线、观测票价和价格轨迹则安静地留在手札里。数据来自定时采集器，图表只使用已存储的真实观测；没有观测时页面保持安静的空状态，不生成假航线或假价格。

- 视觉定位：**AERIAL JOURNAL / Anime Aviation**（65% 航空产品界面 / 25% 二次元插画 / 10% 装饰）
- 原创角色：**AERO / 空之领航员** — Welcome / Searching / Analyzing / Waiting / Empty 五状态；设定见 [`docs/AERO_CHARACTER.md`](docs/AERO_CHARACTER.md)
- 视觉系统与页面映射见 [`docs/AERIAL_JOURNAL_V2.md`](docs/AERIAL_JOURNAL_V2.md)

- 数据采集：Python 3.12 标准库 + 飞猪 FlyAI 官方 MCP/CLI（默认）；Amadeus 官方 Flight Offers Search 为可选备用 provider
- 定时任务：cron-job.org 外部定时器 → GitHub Actions `workflow_dispatch`（100 次/天）
- 数据：Git 仓库内的 JSON / JSONL
- 前端：React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide React
- 地图：本地 SVG 世界地图 + 本地机场坐标目录，不需要任何地图 API Key
- 字体：Manrope（800 展示）/ Noto Sans SC（700 中文标题）/ Inter / IBM Plex Mono，全部通过 `@fontsource` 自托管
- 部署：GitHub Pages（也支持 Vercel）

没有数据库、Redis、Celery、FastAPI、用户注册、登录、RBAC、微服务或独立服务器。浏览器中没有 GitHub Token。

> **当前仓库状态。** `config/routes.json` 当前有 5 条监控航线：**TYN → FOC（1/23）、SJW → FOC（1/30）、WUH → FOC（2/6）、TYN → XMN（1/30）、SJW → XMN（2/6）**，均为单程、1 人、经济舱、CNY、`enabled: true`、`targetPrice: null`。2026-12-17 22:49 已用 **飞猪 FlyAI** 采集到 5 条真实观测：TYN→FOC ¥560、SJW→FOC ¥610、WUH→FOC ¥530、TYN→XMN ¥650、SJW→XMN ¥970；采集计划以 TYN→FOC 为 60% 主航线，其余各 10%（见“采集计划”）。`data/analytics.json` 记录每次运行，尚未设置目标价提醒。

---

## 页面

### Overview — 航线图集

首屏是 **AERIAL JOURNAL Hero**：左侧是超大 `FLIGHTLY` 字标、`AERIAL JOURNAL` 字距副标、粗体中文主标题、真实数据摘要与 CTA；右侧是年轻清爽的 AERO 机场舷窗主视觉（二十岁出头、深栗棕长发、白色耳机、白/海军蓝飞行夹克、手持登机牌，窗外是跑道、塔台与客机），从右侧铺开并渐隐入天空。下方是一条**真实数据航线信息条**（不是模拟搜索框）：出发地、目的地、出发日期、最新观测价、状态、AERO 读价与“查看航线”入口，全部来自 `data/`。向下滚动是图集与手账：

- **01 / LIVE ATLAS**：自动适配航线范围的地图（没有航线时展示世界地图）
- **02 / ROUTE LEDGER**：Tracked Routes 手账列表——城市印章、机场代码印章、当前价、目标价、历史低与最近观测
- **03 / PRICE NOTES**：选中航线价格图 + 全部航线对比

地图与数据能力：

- 航线弧线、方向箭头、机场节点、城市标签和轻量票价标签
- 右上角 HUD：活跃航线数、最近成功采集时间、数据源环境
- 图例：所选航线 / 监测航线 / 已暂停航线 / 最近采集失败
- Hover 航线或价格标签显示快速信息卡；点击打开右侧航线档案
- 无航线时显示 `YOUR MAP IS WAITING.` 空状态和 **Add Your First Route** 入口
- 地图下方是手账式 **Tracked Routes** 列表和午夜蓝 **Price Intelligence** 价格图表面板

交互：

- 点击地图、Hover 卡片、列表中带价格的航线或 `→` 按钮，打开航线档案抽屉
- 点击列表行任意非操作区域或航线代码，切换地图高亮、下方详情图表和全部航线对比中的高亮
- 价格分析同时提供**选中航线详情**与**全部航线对比**（多线图，同一时间轴；图例可点击切换选中航线）
- 白色航线信息条使用真实航线/日期/最新观测价/状态，点击“查看航线”直达航线档案；`EXPLORE ROUTES` 进入航线工作室，`READ PRICE NOTES` 进入价格分析，`VIEW LIVE ATLAS` 滚动到地图
- 地图左上角 `+ / − / 重置` 旁有 **重播入场动画**：不需要刷新页面即可重看完整 Route Activation；开启 `prefers-reduced-motion` 时系统默认关闭动画，该按钮会显示 `REDUCED MOTION` 并作为显式 opt-in（点击后仍播放一次）
- Hover 与选中状态会同步到地图、列表和图表
- 地图上空闲时直接 `Add Your First Route` 会进入航线工作室并自动打开新增表单

### Routes — Route Studio

航线工作台：

- 当前工作副本状态（与仓库一致 / 本地草稿已保存）
- 导入 `routes.json`、导出 `routes.json`、添加航线
- 当前价格、目标价、历史最低、最近观测、变化
- 查看详情、编辑目标价、暂停 / 恢复监控、删除航线
- 目标价和监测状态可直接在列表内修改
- 发布三步说明：导出 → 替换 `config/routes.json` → 下一次采集

浏览器不能直接写入仓库。所有操作修改的是**当前浏览器里的本地工作副本**；本地草稿会保存到 `localStorage`（`flightly.routesDraft`），刷新页面仍会保留，但它不是线上配置，也不会触发采集。必须导出 `routes.json` 并提交到仓库，下一次定时采集才会读取新配置。

### Analytics — 价格分析

- 航线切换器和选中航线摘要
- 深色价格图表：7D / 30D / 90D / ALL 范围
- **全部航线对比**：同一时间轴叠加所有有历史的航线，图例显示航线、出发日期和当前观测价；点击图例切换选中航线与高亮
- 当前观测、历史最低、均价、最高价、目标价和样本数
- 目标参考线、Tooltip、数据点、最新观测点
- Price Observation Log：当前来源的全部真实历史记录
- Collection Journal：价格更新、价格持平、目标穿越、采集完成 / 部分 / 失败记录

多航线对比截图见 [Overview](docs/screenshots/comparison-overview.png) 与 [Analytics](docs/screenshots/comparison-analytics.png)。

### Route Detail — 航线档案

- 出发 / 到达、日期、单程或往返、乘客、舱位、监测状态
- 大号当前观测读数、目标价、距离目标、最近观测
- 与 Overview / Analytics 相同的价格图表
- 价格观测日志与采集日志
- 返回列表 / 返回图集 / 在地图中查看
- 未知航线 ID 显示 404 状态，而不是空白页

### Settings — 系统设置

导航右侧的设置入口打开抽屉：

- English / 中文切换
- 数据源环境、最后成功采集、最后一次采集运行结果
- 工作副本状态与重置
- 数据文件清单
- 重新读取静态数据（只重新读文件，**不会**启动 GitHub Actions 或采集器）
- 地图与机场数据来源

### 空状态与错误状态

- 无航线：地图保留完整世界底图，显示引导 CTA 和三步说明
- 无观测：图表和日志给出明确空态，不生成合成曲线
- 采集部分失败：地图显示失败航线标记，列表显示「最近采集失败」，日志记录部分采集
- 历史文件读取失败：航线级警告，不把「没有记录」误判为错误
- 核心数据文件缺失 / 格式错误：可重试的 **ATLAS OFFLINE** 错误屏，保留语言切换

---

## 视觉方向

**AERIAL JOURNAL / 空中旅行手札 — Anime Aviation。**

旧版 TERMINAL 02 / 航班信息显示牌风格已移除；当前是「日系旅行插画 + 航空杂志 + 轻二次元角色 + 精致数据界面」。完整规范见 [`docs/AERIAL_JOURNAL_V2.md`](docs/AERIAL_JOURNAL_V2.md)，角色设定见 [`docs/AERO_CHARACTER.md`](docs/AERO_CHARACTER.md)。

核心原则：

- **手札开篇，图集随后**：首屏是超大 `FLIGHTLY` / `AERIAL JOURNAL` 字标 + 年轻 AERO 机场舷窗主视觉 + 真实航线信息条；真实地图、航线手账与价格分析紧随其后。首屏不是动漫海报：CTA、真实数据摘要和可见的“查看实时航线图集”入口都在。
- **65 / 25 / 10**：65% 航空产品界面、25% 二次元插画、10% 装饰；AERO 只出现在 Hero、Boot、Route Studio 页头、Analytics 助手、空状态和错误屏。
- **天空蓝 + 云白 + 海军蓝数据台**：页面底色是清透天空蓝/云白；价格图、对比图、档案与发布步骤沿用海军蓝面板，保证数据可读性；日志仍保留轻纸感。
- **暖橙只做强调，晨光金只做细节**：暖橙 `#D9652F` / `#F17F45` 用于主操作、选中航线、价格与面积；金色只用于目标线和深色面板导览。
- **不廉价**：不使用蓝紫渐变、膨胀的圆角白卡、无意义星星/爱心/发光、低幼 Q 版或过度性感化角色。
- **真实数据高于插画**：Hero 白色航线信息条、飞机票数据与 AERO 读价全部来自真实文件与历史；AERO 手中登机牌的细字只是插画纹理，真实航线/日期/价格/状态始终在 HTML 信息条里；目标价为 `null` 时不会显示假目标；插画不遮挡坐标轴、价格和日期。
- **不使用**：外部地图瓦片/SDK、在线字体、未标注来源的 AI 素材、外部动漫 IP、模拟数据。Vol. 02 的 AERO 主视觉为 AI 辅助原创（FLUX.1-schnell），来源、提示词与裁切记录见 `assets/aero/README.md`。

色彩：

| Token | Hex | 用途 |
| --- | --- | --- |
| Canvas | `#EEF6FC` | 页面底色 |
| Ocean | `#CDEBFB` | 地图海洋、天空蓝 |
| Land | `#EFF5EC` | 地图陆地 |
| Ink | `#17283F` | 标题、正文、图表底色（海军蓝） |
| Coral（功能暖橙） | `#D9652F` | 选中航线、主操作、强调、价格 |
| Peach / Sunset | `#F5A27C` / `#F17F45` | 插画暖光、图表面积与高光 |
| Teal | `#2E7FA3` | 监测航线、地图/图表次级信息 |
| Highlight | `#F6D58B` | 目标线、深色面板导览 |
| Secondary | `#6B849C` | 标签、元信息、辅助文字 |
| Paper / Cloud | `#FFFFFF` / `#F7FBFF` | 浅色面板、卡片、抽屉 |
| Sky | `#CDEAFC` | 天空底、Hero、气泡 |

字体：

- 展示字标与主标题：Manrope 800 + Noto Sans SC 700（粗体中文）
- 正文：Inter（中文回退 Noto Sans SC / PingFang SC / Microsoft YaHei）
- 机场代码、价格、时间、数字：IBM Plex Mono

字体文件随站点构建，不依赖 Google Fonts。

### 地图细节

- 底图：`src/data/world-countries-110m.json`，来自 Natural Earth 110m 国家边界
- 机场坐标：`src/data/airports.json`，来自 OurAirports，共 9,052 个 IATA 机场；字段 `iata / city / name / country / lat / lon / type / scheduled`
- 运行时用 `d3-geo` + `topojson-client` 在本地投影绘制，不请求外部地图服务
- 有航线时自动 fit 所有已映射航线：先计算覆盖所有机场的**最小经度弧**，必要时旋转投影，跨太平洋航线不会被拉到欧洲 / 大西洋一侧；如果经度跨度超过 180° 或纬度跨度过大，则回退到世界视图。没有航线时显示完整世界
- 地图左上角有 `+ / − / 重置` 控件；鼠标或手指拖动平移，桌面端 `Ctrl + 滚轮` 缩放；默认视图仍是自动 fit 所有航线
- 平移 / 缩放时会限制在世界范围内；离开视野的机场标签和价格气泡会自动隐藏
- 机场标签会避开边缘；价格标签会避开标签、其他价格标签和边界
- 地图宽度小于 640px 时进入紧凑模式：机场标签只显示三字码，票价气泡隐藏；价格仍完整保留在下方列表中
- 航线状态：选中 = 暖橙实线，监测中 = 蓝青实线，已暂停 = 灰色虚线，最近采集失败 = 价格标签和 Hover 卡上的警告标记
- 地图内拖动会占用页面滚动手势；移动端在图上滑动会平移地图，向上 / 下滑动页面请从地图外开始

### 响应式

- 1440 / 1024：完整导航、完整地图标签和票价气泡、双栏 / 三栏数据区
- 768 / 640：导航收起为第二行；地图仍保留城市标签；小地图下自动隐藏票价气泡
- 390 / 320：单列；地图高度 540px；航线列表纵向排列；操作按钮触控尺寸 32–44px；地图内可滑动平移
- 全站没有横向溢出；表单和抽屉在移动端接近全屏

### 动效与可访问性

- 进入页面的 Boot 舞台写在 `index.html` 中，JS 包下载前即可绘制；只覆盖真实数据/机场目录读取时间，不做固定最短延迟，数据就绪后 280ms 交叉淡出
- 地图动效使用 CSS keyframes + SVG `pathLength` / `stroke-dashoffset` + SMIL `animateMotion`（沿真实路线曲线，`rotate=auto`）；图表使用容器 `clip-path` 揭示；价格数字使用 `requestAnimationFrame`
- 动画生命周期：`pending`（地图隐藏）→ `activation` / `return` / `focus` → 自动 `idle`；只有首次进入播放完整 activation，返回播放精简版，切航线只更新选中航线
- `prefers-reduced-motion` 下 Boot、地图、转场、价格滚动全部落终态；设置面板显示系统状态并可显式选择 `Play animations anyway`
- 旧标签页在部署后可通过 `UpdateNotice` 检测新入口 bundle 并刷新（刷新带 cache-buster）
- 地图航线命中区域 18px 宽；价格标签和按钮有 `aria-label`
- 抽屉支持 ESC 关闭、焦点循环和滚动锁
- 键盘焦点有可见的 coral ring

---

## 中英文切换

- 顶部导航右侧的 `EN` / `中` 按钮，以及 Settings 里的 **显示语言**，共用同一状态。
- 首次访问跟随浏览器语言：`zh*` 使用中文，其余使用英文；选择写入 `localStorage`（`flightly.language`），并同步 `<html lang>` 与标签页标题。
- 界面标题、正文、状态、表单校验、数据读取错误、历史文件错误、导入错误和目标提醒都有中英文两套。
- 中文模式下日期为 `2026.12.17` 这类数字格式；时间、机场代码、航班号、币种、文件路径和用户填写的航线 `label` 保持原样。
- `AERIAL JOURNAL`、`AERO / SKY NAVIGATOR`、`NATURAL EARTH` 等品牌与来源锁定文字保留英文；中文界面在 Hero/章节标题使用「空中旅行手札」「空之领航员」等对应表达。
- 机场城市名优先使用中文覆盖表；没有覆盖的机场回退到英文城市名，不强制机器翻译。
- 新增的 AERIAL JOURNAL 界面文案集中在 `src/i18n.tsx` 的 `aerialZh` 对象中，旧的基础字典保留用于兼容已有状态文案。

---

## 快速开始

1. 创建 GitHub 仓库，推送本项目，使用 `main` 分支。
2. 进入 `Settings → Pages`，将 Source 设为 **GitHub Actions**。
3. 在 `Settings → Secrets and variables → Actions` 中添加 Secrets：
   - `FLYAI_API_KEY`（默认 FlyAI 采集器必需；在 [飞猪 AI 开放平台](https://flyai.open.fliggy.com/) 创建）
   - `AMADEUS_CLIENT_ID` / `AMADEUS_CLIENT_SECRET`（仅当改用 Amadeus provider 时需要）
4. 添加 Repository Variables：
   - `FLIGHTLY_PROVIDER`（可选）：`flyai`（默认）或 `amadeus`
   - `FLIGHTLY_FLYAI_JOURNEY_TYPE`（可选）：`1` 直达/经停（默认）、`2` 中转、`all` 不筛
   - `AMADEUS_ENV`（仅 Amadeus）：`test`（默认）或 `production`
   - `FLIGHTLY_APP_URL`（可选）：用于 Issue 里的页面链接
5. 在 `Settings → Actions → General` 中确认 Workflow permissions 允许读写。
6. 开启仓库 **Issues**，价格提醒以 Issue 形式投递。
7. 编辑 `config/routes.json`，或在页面 Routes 中导入 / 添加 / 修改后导出并提交。
8. 在 Actions 中手动运行 **Collect fares** 验证一次。定时由外部 cron-job.org 通过 `workflow_dispatch` 触发：UTC 每 15 分钟 96 次 + `00:07 / 06:07 / 12:07 / 18:07 UTC` 4 次补点，计划 100 次/天；每次触发按 `config/collection-plan.json` 只查一条航线，TYN→FOC 占 60% 槽位，其余四条各 10%。GitHub 自带的 `schedule` 已关闭。配置见下方“外部定时器”。
9. 等待 **Deploy to GitHub Pages** 完成，或手动运行该工作流。

站点通常位于：

```text
https://<owner>.github.io/<repo>/
```

### 外部定时器（cron-job.org）

GitHub 自带的 `schedule` 对新仓库可能延迟数小时，且无法保证 100 次/天，因此已关闭；当前用 cron-job.org 的两个 job 调 GitHub `workflow_dispatch`：

- `FLIGHTLY every-15m`：UTC 每小时 `0 / 15 / 30 / 45` 分，96 次/天
- `FLIGHTLY 4x top-up`：UTC `00:07 / 06:07 / 12:07 / 18:07`，4 次/天
- 合计 **100 次/天**

每次触发只查询一条航线，由 `github.run_number` 在 `config/collection-plan.json` 的 10 槽序列中轮转：

- `TYN → FOC`：6/10 槽位 → 60 次/天，约 25 分钟一次
- 其余四条：各 1/10 槽位 → 各 10 次/天，约 2.5 小时一次
- 100 次触发 × 1 条航线 = **100 次 FlyAI 调用/天**，不会因为增加航线而超预算
- 在页面 Route Studio 暂停某条航线后，采集计划会自动跳过它，剩余启用航线按原有槽位比例重新归一（例如暂停一条 10% 的航线，主航线会从 60% 升到 66.7%）；新增航线必须同时写入采集计划才会被查询

Job 配置口径：

- URL：`https://api.github.com/repos/Wat-sons/flightly/actions/workflows/collect.yml/dispatches`
- Method：`POST`
- Headers：`Authorization: Bearer <GitHub token>`、`Accept: application/vnd.github+json`、`X-GitHub-Api-Version: 2022-11-28`、`Content-Type: application/json`、`User-Agent: flightly-cron`
- Body：`{"ref":"main"}`
- 免费版 cron-job.org 的执行额度约 100 次/天；执行仍可能受外部服务和 GitHub 排队影响，不能当作硬保证。

安全：cron-job.org 会把 GitHub token 存在 job header 中。建议使用仅对 `Wat-sons/flightly` 有 `Actions: Read and write` 权限的 fine-grained token，不要放进仓库、前端或聊天记录；cron-job.org 的 API Key 只用于管理 job，配置完成后可以轮换。

### 当前航线

| ID | 航线 | 日期 | 采集份额 |
| --- | --- | --- | --- |
| `tyn-foc-20270123` | 太原 TYN → 福州 FOC | 2027-01-23 | 60%（60 次/天） |
| `sjw-foc-20270130` | 石家庄 SJW → 福州 FOC | 2027-01-30 | 10%（10 次/天） |
| `wuh-foc-20270206` | 武汉 WUH → 福州 FOC | 2027-02-06 | 10%（10 次/天） |
| `tyn-xmn-20270130` | 太原 TYN → 厦门 XMN | 2027-01-30 | 10%（10 次/天） |
| `sjw-xmn-20270206` | 石家庄 SJW → 厦门 XMN | 2027-02-06 | 10%（10 次/天） |

福州 → 太原没有加入。新增航线需同时更新 `config/routes.json` 和 `config/collection-plan.json`；提交后下一次采集才会读取。

### 测试数据与真实数据

- 默认 FlyAI 结果标记为 `fliggy_flyai`，页面显示 `PRODUCTION FEED`，详情页和图表显示 **飞猪 FlyAI**；数据来自飞猪官方 MCP 返回的 `ticketPrice`。
- Amadeus 测试环境结果标记为 `amadeus_test`，页面显示 `SANDBOX FEED` 提示，明确不是实时零售票价。
- 生产环境标记为 `amadeus_production`，显示生产环境数据源。
- 任何 `mock` / `fixture` / `demo` 来源都会标记为 `MOCK DATA` 并显示提示条。
- 要让页面出现真实票价，默认配置 `FLYAI_API_KEY` 并成功运行一次采集；如果改用 Amadeus，则配置 Amadeus 凭据、将 `AMADEUS_ENV` 设为 `production` 并运行采集。
- 切换来源后，旧的 `history/<routeId>.jsonl` 仍保留用于审计，但前端图表、统计和日志只使用当前来源。

---

## 航线配置

`config/routes.json` 是航线配置输入；`config/collection-plan.json` 是采集份额输入。

| 字段 | 规则 |
| --- | --- |
| `id` | 唯一、稳定；写入历史记录，改 `id` 等于新建航线 |
| `origin` / `destination` | 三个大写字母的 IATA 代码；不能相同 |
| `departureDate` | `YYYY-MM-DD` |
| `returnDate` | 往返必填且晚于出发日期；单程必须为 `null` 或省略 |
| `tripType` | `one_way` 或 `round_trip` |
| `passengers` | 1–9；当前版本按成人乘客查询 |
| `cabin` | `ECONOMY` / `PREMIUM_ECONOMY` / `BUSINESS` / `FIRST` |
| `targetPrice` | 可选；大于 0。低于该值触发提醒 |
| `currency` | 三个大写字母的 ISO 币种 |
| `enabled` | 只有 `true` 的航线会被采集器查询 |

页面 Route Studio 的操作不会写回仓库。通过页面添加或修改后，请导出 `routes.json`，替换 `config/routes.json`，提交后运行采集。本地工作副本保存在当前浏览器的 `localStorage` 中，刷新仍会保留；但它不会跨设备同步，也不会自动生效。

工作副本会记录创建时的仓库航线基线：如果仓库的 `config/routes.json` 后来发生变化（例如新增航线或修改日期），浏览器里的旧草稿会自动失效并回退到仓库配置，避免旧草稿把新航线隐藏掉；仓库未变化时，本地草稿仍会保留。

导入 `routes.json` 会替换当前工作副本。导入会做完整字段校验；错误会指出条目序号和原因。导入本身也不会激活采集。

---

## 数据文件

```text
config/routes.json                 唯一输入配置
data/routes.json                   公开的航线配置快照（自动生成）
data/latest.json                   每航线最后一次成功观测
data/analytics.json                统计、提醒状态、采集运行摘要
data/history/<routeId>.jsonl       每航线追加式原始观测
src/data/airports.json             本地机场坐标目录（OurAirports）
src/data/world-countries-110m.json 本地世界地图（Natural Earth）
```

`data/` 在 Vite 中作为静态数据根目录发布。前端通过 `src/dataService.ts` 读取这些文件，而不是在组件中硬编码价格。

### `latest.json`

每条配置航线都有记录，包括已暂停或尚未采集的航线。`status` 为 `observed` 或 `pending`；`observedAt` 是该报价的实际观测时间。全局 `lastSuccessfulAt` 是最后一次成功观测时间。暂停航线保留最后一次成功报价。

### `analytics.json`

- `routes`：历史最低、均价、最高、当前变化、样本数等
- `alerts`：提醒状态与价格穿越记录
- `runs`：最近 200 次采集运行的成功 / 失败摘要

### `history/<routeId>.jsonl`

每次成功采集一行。包含观测 ID、UTC 时间、航线、来源、币种、价格、当前航班标识及最多 5 个报价摘要。失败采集不写历史。相同观测 ID 不会重复写入。历史会随时间增长；个人使用量级不做裁剪。

### 来源隔离与提醒

原始历史会保留不同来源，但 `latest.json`、`analytics.json` 和前端视图按当前来源过滤，避免测试环境和生产环境的价格混在一起。

提醒只在「未低于目标 → 低于目标」的转换时产生一条事件；持续低于同一目标不会每次采集重复触发。价格回升后再次跌破才会产生新事件。`.github/workflows/collect.yml` 的 `collector.notify` 把未发送事件写成 GitHub Issue，并在 `analytics.json` 内记录 `notifiedAt`。

---

## 采集行为

- 每轮只处理 `enabled: true` 的航线
- 定时由外部 cron-job.org 触发 `workflow_dispatch`：**96 + 4 = 100 次/天**（UTC 每 15 分钟一次，另加 4 次补点）。每次 workflow 触发先由 `collector.plan` 按 `github.run_number` 从 `config/collection-plan.json` 选出 **1 条启用航线**（暂停的航线跳过，未知 ID 直接报错），因此每轮最多 1 次 FlyAI 调用、每天最多 100 次调用；GitHub 自带 schedule 已关闭，外部服务/GitHub 排队仍可能影响实际次数
- 默认使用 FlyAI：每轮对选中航线调用一次 `flyai search-flight`，默认只查直达/经停，按价格升序取最低价；`ticketPrice` 写入当前观测和报价列表
- FlyAI 查询使用本地机场目录中的**完整机场名**（例如 `Fuzhou Changle International Airport`），而不是 IATA 代码；只用 `FOC` 代码时接口可能把目的地解析到附近机场 JJN，用完整机场名可正确返回 FOC 航班
- FlyAI 只接受首段出发和末段到达与 `config/routes.json` 完全匹配的行程；接口返回附近机场时仍会被丢弃，不会把其他机场的票价记到当前航线上
- FlyAI 的 429、`暂无票源` 等临时错误本地默认最多重试 3 次（间隔 5s / 10s）；定时 workflow 设置 `FLIGHTLY_FLYAI_ATTEMPTS=1`，每轮最多消耗 1 次调用，避免突破每天 100 次的预算；仍失败时保留上一次真实观测
- FlyAI 当前要求 1 名乘客、CNY、经济舱/商务舱/头等舱；不支持成人以外的乘客类型、多乘客或其他币种，配置不满足时会明确失败
- 可选使用 Amadeus：每航线一次 Flight Offers Search 请求，最多返回 5 个最低价报价；Access token 在单次运行内复用；HTTP 429 / 5xx 使用 `Retry-After` 或指数退避重试
- 单条失败保留该航线最后一次成功数据
- 单轮全部失败时仍记录失败运行摘要，但不清空旧报价；如果失败原因只是源端**暂无票源 / 无匹配报价**，workflow 会正常结束，页面仍显示“最近采集失败”，但不会触发 GitHub “Run failed” 邮件；认证、配置、CLI、网络、限流等硬错误仍会让 workflow 失败并通知
- GitHub Actions 的 “Run failed: Collect fares” 邮件是 workflow 失败通知，不是页面或部署故障；`(fa39d5a)` 这类短哈希只是触发该轮时的最新 commit。若要完全不收 Actions 邮件，可在 GitHub 通知设置/仓库 Watch 中关闭 Actions 通知；通常保留硬错误邮件更有用
- 成功时追加观测、重新计算统计、更新最新价和提醒状态
- `data/` 有差异才提交 Git；无差异不制造空提交
- 不使用虚构票价；唯一写入的价格来自 FlyAI 或 Amadeus 的实际响应

---

## 本地开发

Python 采集器不需要第三方 Python 包：

```bash
python -m unittest discover -s tests -v
```

当前测试覆盖配置校验、采集计划轮转与暂停跳过、FlyAI 命令与响应规范化、完整机场名回退、机场匹配与重试、Amadeus 规范化与限流重试、provider 选择、统计、提醒状态机、来源隔离、采集流程、路由过滤、源端无票软失败、失败保留、运行摘要、存储去重和通知文案（共 51 项）。

需要凭证时（FlyAI 默认）：

```powershell
$env:FLIGHTLY_PROVIDER = "flyai"
$env:FLYAI_API_KEY = "..."
# 本地若没有全局安装 CLI，可指向本地安装位置：
$env:FLYAI_CLI = "C:\path\to\flyai.cmd"
python -m collector
```

FlyAI CLI 由采集 workflow 通过 `npm install -g @fly-ai/flyai-cli@1.0.16` 安装（需要 Node.js 18+；Actions 使用 Node 22）。测试本身不需要 API Key 或网络。

可选使用 Amadeus：

```powershell
$env:FLIGHTLY_PROVIDER = "amadeus"
$env:AMADEUS_CLIENT_ID = "..."
$env:AMADEUS_CLIENT_SECRET = "..."
$env:AMADEUS_ENV = "test"
python -m collector
```

前端：

```bash
npm ci
npm run dev
npm run build
```

`npm run build` 会先运行 `tsc --noEmit`，再构建 Vite 产物。`npm run preview` 可预览本地构建。

如果本机 Windows 上 Vite 报出 `remove D:\Temp\esbuild-...: Access is denied`，可把临时目录指到项目内：

```powershell
New-Item -ItemType Directory -Force .tmp | Out-Null
$env:TEMP = (Resolve-Path .tmp).Path
$env:TMP = $env:TEMP
npm run build
```

GitHub Actions 的 Ubuntu 环境不受此问题影响。

### 地图数据

地图数据是仓库内的静态文件，不需要 API Key，也不会在浏览器里联网请求地图瓦片。

- `src/data/airports.json` 由 OurAirports 的完整机场 CSV 生成（优先保留有定期航班的机场，同一 IATA 去重）。
- `src/data/world-countries-110m.json` 是从 Natural Earth 110m 国家边界提取的 TopoJSON。
- 可用 `python scripts/build-map-data.py` 重建两者：默认从 OurAirports 和 unpkg 上的 `world-atlas` 下载；也可用 `--csv` / `--world` 指向本地文件。输出是确定性的，仓库提交的是生成结果。
- 机场目录约 1.3 MB，通过动态 `import()` 单独分包，不阻塞主界面首屏。
- 机场坐标只用于地图展示和城市标签；实际采集仍只看 `config/routes.json`。

数据来源与许可：

- **Natural Earth** — 公共领域（public domain）；世界边界数据
- **world-atlas** — ISC；用于提取 110m 国家 TopoJSON
- **OurAirports** — 公共领域（public domain）；机场坐标和城市名
- **飞猪 FlyAI** — 飞猪官方 AI 开放平台（MCP/CLI）；实时航班与票价，仅用于个人观测，遵循平台条款
- **Amadeus** — Flight Offers Search API；可选采集 provider
- 字体由 **Fontsource** 分发，Manrope / Inter / IBM Plex Mono 均使用 SIL Open Font License

---

## 部署

### GitHub Pages

`.github/workflows/deploy.yml` 在 `push`（包括代码、数据路径）和 **Collect fares** 完成后部署。由于 Actions 使用 `GITHUB_TOKEN` 提交数据时不会触发普通 `push` 工作流，部署工作流同时监听 `workflow_run`，并总是构建 `main` 的最新提交。

### Vercel

导入同一个仓库，构建设置：

```text
Build command: npm run build
Output directory: dist
```

采集仍然在 GitHub Actions 中执行，Vercel 不保存任何 FlyAI / Amadeus 密钥。

---

## 数据公开与安全

**本版本按公开仓库 + 静态站点设计。** 仓库公开后，以下内容可被任何人读取：

- 航线、出行日期、目标价
- 价格历史与统计
- 采集运行摘要
- 提醒事件和 GitHub Issue
- 构建后的静态页面

不要把姓名、护照号、订单号写进 `label`。`config/routes.json` 不应包含 API 凭证；FlyAI / Amadeus API Key 只放在 GitHub Secrets。外部定时器需要 GitHub token，建议使用仅限本仓库 `Actions: Read and write` 的 fine-grained token，并只保存在 cron-job.org 的 job header 中。

浏览器没有 GitHub Token，也不能直接写仓库。不要尝试让静态前端用 GitHub Token 读取私有仓库。如果确实需要私密数据，可使用 Vercel Deployment Protection 等平台级访问控制，或另设受保护的访问层。

---

## 视觉验收

使用真实构建产物在 Chrome 中验收了三种数据状态和多个宽度（1440 / 1024 / 900 / 768 / 700 / 640 / 390 / 320）：

- **状态 A**：0 条航线 —— 世界地图 + 空状态 CTA + 三步说明
- **状态 B**：当前仓库的 5 条航线（5 条 FlyAI 真实观测，含不同日期；TYN→FOC 为 60% 主航线）
- **状态 C**：本地夹具 5 条航线 / 5 条历史序列（含暂停航线和最近采集失败），仅用于设计和交互验证，**夹具数据未提交到仓库**
- **跨区域夹具**：跨太平洋（TYN → SFO、NRT → LAX）、欧洲—美国、全球多洲，用于验证最小经度弧、投影旋转和世界视图回退；同样未提交夹具数据

验收细节与截图见 [`docs/VISUAL_QA.md`](docs/VISUAL_QA.md)。地图标签与票价气泡经过碰撞检测；航线超过 3 条时只常显选中航线的票价气泡，避免同区域航线把气泡堆成一列（其余票价仍显示在列表、Hover 卡和详情中）；在窄屏上自动切换为三字码标签并隐藏气泡。拖动平移、`+ / −` 缩放、`Ctrl + 滚轮`、重置视图、Hover 卡、抽屉、目标价编辑、暂停、删除、导入 / 导出、Settings 刷新、错误屏和 404 均有实际浏览器操作记录。

### AERIAL JOURNAL V2 — Anime Aviation（2026-12-21）

- 视觉定位改为 **FLIGHTLY — AERIAL JOURNAL / 空中旅行手札**：日系商业插画、航空杂志排版、年轻清爽的二次元原创角色与精致数据界面。
- **Vol. 02（2026-12-22）角色与 Hero 重构**：用户反馈首版 AERO “太糖”，并提供两张参考图作为构图方向。AERO 升级为**深栗棕长发、暖琥珀眼、白色耳机、白/海军蓝飞行夹克、手持登机牌**的原创领航员；画面由机场舷窗、塔台、跑道与蓝天构成。Hero 改为左侧超大 `FLIGHTLY` + `AERIAL JOURNAL` + 粗体中文主标题，右侧主视觉从右侧铺开并渐隐入天空，下方是白色真实航线信息条。参考图只用于构图/气质参考，没有复制人物、Logo 或 UI。
- **Vol. 02.1（2026-12-24）角色一致性修正**：用户反馈“加载动画的女角色太成熟，而且进入主页的女角色和加载的角色画风不一样”。原因是 `waiting.webp` 来自另一张单独生成的侧脸母版。现已**删除 `profile-master.webp`，五个状态全部从同一张 `welcome-master.webp` 裁切**，Boot 与 Hero 为同一位年轻 AERO（二十岁出头、清爽有朝气），画风与年龄感一致；不再使用“成年御姐”设定。来源与裁切见 `assets/aero/README.md`。
- 角色设定、配色与使用规则见 [`docs/AERO_CHARACTER.md`](docs/AERO_CHARACTER.md)，设定表见 [`aero-character-sheet.png`](docs/screenshots/aero-character-sheet.png)；原始提示词、母版与裁切记录见 [`assets/aero/README.md`](assets/aero/README.md)。
- 资源目录：`public/anime/aero/`（`welcome/searching/analyzing/waiting/empty.webp`）、`public/anime/illustrations/sky/`（含 `airport-skyline.svg`）、`public/anime/illustrations/airport/`（城市印章 + 邮戳）、`public/anime/icons/`。AERO 主视觉为本地化 WebP；Vite 插件在 dev 提供、build 后复制到 `dist/`，Boot 舞台在构建时内联 `waiting.webp`。
- 新增：Hero（年轻 AERO 机场舷窗主视觉 + 真实数据摘要 + AERO 读价 + 白色真实航线信息条）、手札式航线列表（机场代码印章、城市印章、书签线）、Analytics 分析助手、Boot / Empty / Error 角色状态、更新后的海军蓝数据面与天空蓝 / 云白页面。
- 字体：Manrope 800（展示）/ Noto Sans SC 700（中文粗体标题）/ Inter / IBM Plex Mono（全部 `@fontsource` 自托管）；早期 Cormorant Garamond 与 ZCOOL XiaoWei 衬线已在 Vol. 02 移除。
- 设计规范与页面映射见 [`docs/AERIAL_JOURNAL_V2.md`](docs/AERIAL_JOURNAL_V2.md)；新截图：[Overview](docs/screenshots/overview-journal.png)、[Atlas](docs/screenshots/overview-journal-atlas.png)、[Routes](docs/screenshots/routes-journal.png)、[Analytics](docs/screenshots/analytics-journal.png)、[Mobile](docs/screenshots/mobile-journal.png)、[Boot](docs/screenshots/boot-journal.png)。
- 数据与业务逻辑未变：航线配置、采集、历史、目标价、失败重试、部署与所有真实数据约束保持原样。

### 动效系统

2026-12-18 对加载、航线切换、页面转场、抽屉和价格更新做了专项 Motion Design 升级；2026-12-21 的 AERIAL JOURNAL V2 与 2026-12-22 的 Vol. 02 在此基础上加入 Hero 分层入场、云层漂移、AERO analyzing 小雷达与**地图进入视口后才播放完整 activation**的触发。Vol. 02 的 Hero 主视觉保持静止（不再弹跳/漂浮），只保留云层缓慢漂移与文字分层入场。加载舞台仍写在 `index.html`：内联 AERO waiting（WebP data URI）、云层、文件读取与扫描线（不伪造进度百分比），只覆盖真实数据与机场目录读取，数据渲染提交后 280ms 交叉淡出；随后地图执行约 2 秒的 **Route Activation**（海洋/经纬网/大陆/节点 → 起点 → 航线描边 → 飞机沿 SVG 曲线飞行 → 终点波纹 → 票价揭示），结束后自动 `idle`；返回 Overview 播放精简 `return`（含节点/标签），切换航线只播 `focus`；价格变化只做局部数字滚动与涨跌反馈；支持手机降级、`prefers-reduced-motion`（含诊断与显式覆盖）、页面隐藏暂停、旧标签页更新提示，以及可见时 90 秒静默轮询。实现、时间线、验收证据和已知边界见 [`docs/MOTION_SYSTEM.md`](docs/MOTION_SYSTEM.md)，动画审计根因与修复对比见 [`docs/ANIMATION_AUDIT.md`](docs/ANIMATION_AUDIT.md)。

---

## 已知边界

- 查询按成人乘客处理；默认 FlyAI 只支持 1 名乘客，儿童、婴儿、多乘客、多城市、灵活日期不在范围内
- 价格是观测时点的报价，不代表实时可订或当前库存
- 默认 FlyAI provider 当前只支持 1 名乘客、CNY、经济舱/商务舱/头等舱；其他配置需要改用 Amadeus
- FlyAI 默认只查直达/经停；如需把中转票纳入最低价，设置 `FLIGHTLY_FLYAI_JOURNEY_TYPE=all`
- 当前各航线的当前观测价来自飞猪 `ticketPrice`，最终支付价、税费和优惠以飞猪结算页为准
- FlyAI 在个别日期可能暂时无票源，或只返回附近机场；查询会使用完整机场名避免代码被解析成附近机场；如果仍无匹配报价，该轮采集失败并保留上一次真实观测，不会用附近机场的票价替代
- FlyAI 的免费额度、配额和接口条款可能调整；Key 只放在 GitHub Secrets，不要提交到仓库或前端
- 100 次/天是**全部航线合计**的计划值：由采集计划把 100 个触发槽分给 5 条航线（60/10/10/10/10），每次触发只调用一次 FlyAI；单航线不会拿到 100 次/天。当前仍产生约 100 次 workflow run / Pages 部署/天（约 4 次/小时），日志与图表会明显变密
- 定时依赖 cron-job.org 和 GitHub workflow 调度；`100 次/天` 是计划值，外部服务或 GitHub 排队时仍可能少于 100
- 采集器不会自动从 FlyAI 回退到 Amadeus；provider 由 `FLIGHTLY_PROVIDER` 显式选择
- 地图默认自动 fit 所有已映射航线；可拖动、用按钮或 `Ctrl + 滚轮` 探索，并随时重置；不支持双指捏合缩放
- 没有机场坐标的 IATA 代码不会出现在地图上，但会保留在列表并给出提示
- 地图窄屏模式隐藏价格气泡，只显示三字码标签；价格在列表和图表中完整保留
- 手机端在地图内拖动会平移地图，页面滚动需从地图外开始
- 航线工作副本只保存在当前浏览器；需要导出并提交，不能跨设备同步
- 航线 `label`、航班号、币种和原始来源属于数据，不随界面语言切换；机场城市名没有中文覆盖时回退英文
- 浏览器内的 **刷新数据源** 只重新读取静态数据，不会触发采集；后台每 90 秒在页面可见时也会静默检查一次数据，只有真实变化才更新局部价格，不会重播整页启动
- 顶层页面切换仍是 SPA 路由重挂载；地图在航线切换、抽屉和后台更新期间保持同一个 DOM，跨顶层页面返回使用短版 return 与视野记忆，不保留完整地图 DOM
- 页面内容动效均为有限时长；Hero 仅保留轻微云层漂移与文字分层入场，AERO 主视觉保持静止；AERO analyzing 卡片角有 9s 小雷达；Boot 舞台在真实加载期间运行文件/扫描线动画，数据就绪后淡出、页面隐藏时暂停；`prefers-reduced-motion` 下全部落到静态终态
- 移动端 Hero 约 1218px 高（包含完整字标、主标题、真实数据摘要、CTA、真实航线信息条与 AERO 主视觉）；地图在首屏下方，可滚动或点击“查看实时航线图集”进入
- AERO 手中登机牌与画面细字为 AI 插画纹理；真实航线/日期/最新观测价/状态在白色 HTML 信息条与 `data/` 中，不从插画读取
- GitHub Pages 对 `index.html` 设置 `Cache-Control: max-age=600`，部署后最长约 10 分钟内旧标签页仍可能持有旧 HTML；带 hash 的 JS/CSS 不会串版本，`UpdateNotice` 会提示新版本并带 cache-buster 刷新
- 本地验证夹具和截图中的 demo 价格不会被采集器或仓库数据引用

---

## 架构

更详细的数据流、模块边界、来源隔离和设计取舍见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

# FLIGHTLY Terminal 02 架构

## 目标与边界

FLIGHTLY 是一个单用户、配置驱动的机票价格观测终端。GitHub 是代码仓库、数据仓库和调度器；页面是读取静态 JSON/JSONL 的 React 应用。

第一版明确不引入：

- 传统数据库
- 常驻后端或容器
- 队列 / worker
- 用户、登录或权限系统
- 浏览器内的 GitHub Token

这是刻意选择。个人旅行工具的数据量、读写频率和并发量都很低，复杂基础设施只会增加维护成本。

## 数据流

```text
config/routes.json
        │
        ▼
GitHub Actions ──► collector ──► Amadeus Flight Offers Search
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
        ▼
   dataService.fetch ──► Overview / Routes / Analytics / Detail
```

## 模块边界

| 单元 | 职责 | 不负责 |
| --- | --- | --- |
| `collector/config.py` | 校验输入配置 | 后台管理 |
| `collector/amadeus.py` | API 调用、令牌、限流重试、报价规范化 | 存储、统计、UI |
| `collector/analytics.py` | 从历史记录计算统计、过滤当前来源 | 抓取、渲染 |
| `collector/alerts.py` | 目标价状态机 | 通知发送 |
| `collector/notify.py` | 把未通知事件写成 GitHub Issue | 采集 |
| `collector/store.py` | JSON/JSONL 原子写入、观测去重 | 业务判断 |
| `src/dataService.ts` | 读取和校验静态数据、构建视图/活动/系统摘要 | 修改仓库 |
| `src/lib/configDraft.ts` | 本地配置工作副本、校验、导出 | 提交仓库 |
| `src/lib/router.ts` | 哈希路由 | 服务端路由 |
| `src/pages/` | 四个页面的阅读与展示 | 数据抓取 |

采集器的 HTTP transport 可注入，测试不访问网络。

## 数据契约

### 输入

`config/routes.json` 是唯一输入。航线使用稳定 `id`。`enabled` 决定是否查询。页面 Route Register 的修改只进入浏览器内存中的工作副本，导出后由用户替换 `config/routes.json`。

### 输出

**`data/routes.json`**：所有配置航线的公开快照。

**`data/latest.json`**：所有配置航线的最新状态；`status` 为 `observed` / `pending`。暂停航线保留最后一次观测。失败航线不清空旧值。`lastSuccessfulAt` 取实际观测时间，不使用运行时间冒充。

**`data/analytics.json`**：

- `lastSuccessfulAt`
- `routes`：当前来源的统计
- `alerts`：提醒状态、事件及通知状态
- `runs`：最近 200 次运行的成功/失败摘要

**`data/history/<routeId>.jsonl`**：每次成功采集一行。字段包括 `observationId`、`capturedAt`、`routeId`、`source`、`currency`、`price`、`flightId`、`offers`。相同观测 ID 不重复写入。

## 采集策略

- 每天 4 次，支持手动触发
- 每轮仅处理 `enabled: true` 航线
- 每航线 `max=5`
- token 单次运行复用；401 时刷新一次
- 429 / 5xx / 网络错误按 `Retry-After` 或指数退避重试
- 失败线路保留旧数据；记录失败运行摘要
- 成功运行写入一个 `runs` 摘要并追加对应 JSONL
- 没有 Git 差异就不提交

运行摘要中的 `successCount`、`failureCount`、`successRouteIds`、`failedRouteIds` 和 `complete` 是前端活动日志中 Collection 事件的真实来源；前端不再根据价格记录猜测采集是否完整。

## 来源隔离与提醒

来源通过 `source` 字段区分：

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

`src/dataService.ts` 是唯一的数据读取入口：

1. 并行读取 `routes.json`、`latest.json`、`analytics.json`
2. 对每条航线读取 `history/<id>.jsonl`
3. 对 404 历史文件按空历史处理，不把“没有记录”当成错误
4. 其他读取/解析错误进入全局错误屏或历史错误提示
5. 按当前来源过滤历史，构建 `RouteView`
6. 从 `runs` 构建采集事件，从价格记录构建价格事件，从 `alerts.events` 构建目标穿越事件

浏览器使用 `fetch`，不是在组件中硬编码价格。Vite 的 `publicDir` 指向仓库的 `data/`，因此静态站点发布 `routes.json`、`latest.json`、`analytics.json` 和 `history/*.jsonl`。

### 路由

使用 hash 路由，不需要服务端重写：

- `#/overview`
- `#/routes`
- `#/routes/<id>`
- `#/analytics`

切换页面时触发轻量淡入；不依赖路由库。

### 本地工作副本

浏览器不能写 GitHub 仓库。Route Register 的所有操作都作用在内存数组中：

- 编辑目标价
- 暂停 / 恢复
- 删除
- 新增

导出按钮生成与 `config/routes.json` 同结构的 `routes.json` 文件。页面明确说明这是本地、临时的工作副本；刷新会丢失，必须导出后提交。

### 状态与空态

- 初始加载：深色数据链路连接屏
- 核心文件读取失败：可重试的错误屏
- 历史文件读取失败：路线级错误提示
- 无启用航线：Overview 空状态
- 无数据可分析：Analytics 空状态
- 无历史记录：图表和 Observation Log 的明确空态
- 数据来源不是 production：全局 source 提示条
- 采集部分失败：活动日志显示 collection partial；数据状态显示 DEGRADED

### 界面语言与本地化

- 语言状态集中在 `src/i18n.tsx`：React Context 提供 `language`、`t()` 和复数辅助；英文原文作为翻译 key，中文词条集中在 `zh` 字典中。
- 顶部导航的 `EN` / `中` 按钮和 Settings 的 **显示语言** 共用同一状态；首次访问按 `navigator.language` 选择，之后写入 `localStorage` 的 `flightly.language`，并同步 `<html lang>` 与 `document.title`。
- 日期在中文模式下使用数字格式（`YYYY.MM.DD` / `MM.DD`），英文保持航空终端风格（`17 DEC 2026`）；时间格式不变。机场代码、航班号、币种、文件路径和用户填写的航线 `label` 属于原始数据，不翻译。
- 已知的数据读取错误、历史文件错误和表单校验错误通过 `translateDataError` / 表单词典做中文化；无法识别的动态错误详情保留原文。
- 字体由 `@fontsource` 打进构建产物，不依赖 Google Fonts；中文按字体栈回退到 PingFang SC / Microsoft YaHei。

## TERMINAL 02 视觉系统

视觉不是独立的皮肤，而是信息结构的一部分：

- 顶部始终是窄导航：`FLIGHTLY / TERMINAL 02`、三个主页面、feed 状态、最近同步时间、语言按钮、Settings
- 深色区域用于导航、系统读数、价格显示屏、目标表盘、图表和运行日志
- 明亮纸面用于页面背景、航线寄存器、分析读数和表单
- 航线卡片使用 `FROM / TO`、`DATE`、`CURRENT OBSERVED`、`TARGET` 的 FIDS 式字段
- 价格读数使用 IBM Plex Mono，价格为琥珀色
- 目标距离使用 SVG 半圆仪表：轨迹、刻度、指针和读数均为真实当前价与目标价推导
- 图表使用自定义暗色表面、网格、坐标轴、目标参考线、Tooltip 和范围选择器
- 价格下降的绿色 / 上涨的珊瑚红只出现在深色读数面或有足够对比的深色芯片中；浅色区域不直接使用低对比度的彩色小字

用户偏好与安全相关：

- 不使用紫色渐变
- 不使用玻璃拟态
- 不使用大量阴影或霓虹发光
- 不使用大型左 SaaS 导航栏
- 不使用巨型标题或杂志式非对称版面
- 扫描线只在深色仪表表面出现
- `prefers-reduced-motion` 下禁用动画

## 被否决的方案

| 方案 | 原因 |
| --- | --- |
| PostgreSQL / MySQL | 数据量小；Git 历史本身就是版本记录 |
| Redis / Celery | 每天 4 次、少量航线不需要队列和常驻 worker |
| FastAPI / 独立后端 | 页面只需读取静态文件；后端增加部署、认证和依赖成本 |
| 用户系统 / RBAC | 只有一个所有者 |
| 浏览器直连 GitHub API 读取私有仓库 | 会暴露 Token；静态资源本身还需要访问控制 |
| 用模拟价格填满首屏 | 会误导价格判断 |

## 测试与验证

- Python：`python -m unittest discover -s tests -v`
  - 配置校验、API 规范化、限流重试
  - 统计、提醒状态机、来源隔离
  - 采集流程、失败保留、运行摘要
  - JSON/JSONL 去重、通知文案
- 前端：`npm run build` 包含 TypeScript 检查
- 浏览器：实际运行构建产物，在 1440 / 1024 / 768 / 390 / 320 宽度检查页面、导航、图表、表单抽屉和设置抽屉
- 交互：已验证编辑目标价、暂停、删除、添加、导出、设置刷新、图表切换和 hover tooltip
- 错误：已验证数据文件读取失败时的错误屏和重试
- 数据状态：已验证 sandbox / mock 标记与提示条

临时验证数据不会提交到仓库；仓库的 `data/` 只保留空初始结构。

## 升级触发条件

只有出现以下需求才重新评估架构：

- 多人使用或权限隔离
- 大规模航线、复杂查询或高并发读取
- 实时搜索、下单或交易能力
- 数据文件体积影响克隆、构建或加载

届时可以保持接口边界，把 `collector` 的存储实现替换为数据库、把静态 `dataService` 换成只读 API；页面和规则不需要推倒重来。

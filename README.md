# FLIGHTLY — TERMINAL 02

**PERSONAL FLIGHT MONITOR.** 一套只给一个人使用的机票价格监测终端。

它不是商业机票搜索平台，也不是后台管理系统。设计方向是 **Retro-Futuristic Aviation Terminal**：夜间航站楼、航班信息显示牌、精密数字仪表。页面主要使用明暗分区，深色只用于显示牌、读数面板、日志和导航。

- 数据采集：Python 3.12 标准库 + Amadeus 官方 Flight Offers Search API
- 定时任务：GitHub Actions
- 数据：Git 仓库内的 JSON / JSONL
- 前端：React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide React；字体通过 `@fontsource` 自托管
- 部署：GitHub Pages（也支持 Vercel）

没有数据库、Redis、Celery、FastAPI、用户注册、登录、RBAC、微服务或独立服务器。浏览器中没有 GitHub Token。

> 当前仓库里的两条示例航线均为 `enabled: false`，`data/` 中没有价格数据。页面会显示完整空状态；启用航线并成功采集后才会出现真实观测。

## 页面

### Overview

个人航空监测控制台：

- `FLIGHT MONITORING SYSTEM` 顶部状态区：当前日期、启用航线数、最后成功采集时间、数据状态
- Active Routes：机场信息显示牌风格的航线面板
- Price Indicator：当前观测价格、目标价、距离目标的差额和模拟仪表
- Flight Activity Log：价格更新、稳定、目标穿越、采集完成/部分完成/失败的真实运行日志

### Routes

航线寄存器：

- 当前价格、目标价、历史最低价、变化、最后观测时间
- 查看详情
- 编辑目标价
- 暂停 / 恢复监控
- 删除航线
- 添加航线表单

浏览器不能直接写入仓库。以上操作修改的是**当前标签页内的本地工作副本**；修改后需要点击 **EXPORT ROUTES.JSON**，用导出的文件替换 `config/routes.json` 并提交。页面会明确标记 `LOCAL CONFIG WORKING COPY`。

### Analytics

价格分析终端：

- 7D / 30D / 90D / ALL 价格历史
- 当前价、历史最低、均价、最高价、目标价
- 自定义坐标轴、网格、标记、Tooltip 和目标价参考线
- Price Observation Log：当前数据来源的全部真实历史记录

### Route Detail

单条航线详情：

- 起点 / 终点、出行日期、单程/往返、乘客、舱位
- 当前观测报价、目标价、距离目标
- 航线 SVG 示意图
- 历史趋势、历史最低、平均价、采集记录

### Settings

导航右侧的 `SETTINGS` 入口会打开系统面板：

- 数据来源与 feed 状态
- 最后成功采集、最后一次采集运行结果
- 数据文件清单
- 界面语言切换（English / 中文）
- 重新读取静态数据（不会启动 GitHub Actions）
- 重置本地配置工作副本

## 视觉方向

TERMINAL 02 使用：

- 深色背景 `#111D25`，辅助深色 `#1D2C35`
- 明亮页面背景 `#E8E5DB`，近白色 `#F2F0E8`
- 品牌强调色 `#F0B94D`
- 价格下降 `#78A68C`，价格上涨 `#D86C57`
- 辅助文字 `#879398`，边框 `#34434B`

字体：

- 标题：Space Grotesk
- 正文：Inter
- 机场代码、价格、时间、航班号：IBM Plex Mono

字体文件随站点一起构建，不依赖 Google Fonts，因此离线或受限网络下也能保持终端排版。中文使用系统 CJK 字体 fallback（PingFang SC / Microsoft YaHei）。

绿色只用于价格下降；红色只用于价格上涨、采集失败、数据异常和错误。状态和来源标签使用琥珀色、灰白色或暗色，不用霓虹发光。页面采用方形面板和细分隔线，不使用玻璃拟态或大量圆角卡片。扫描线只在深色仪表表面上以很低的强度出现。

### 中英文切换

- 顶部导航右侧的 `EN` / `中` 按钮，以及 Settings 面板里的 **显示语言**，都可以即时切换界面语言。
- 首次访问默认跟随浏览器语言：`zh*` 使用中文，其余使用英文；选择会写入 `localStorage`（`flightly.language`），同时更新 `<html lang>` 与标签页标题。
- 界面文案、状态、表单校验、数据读取错误、历史文件错误和目标提醒都有中英文两套。
- 中文模式下日期显示为 `2026.12.17` 这类数字格式；时间、机场代码、航班号、币种、文件路径和用户填写的航线 `label` 保持原样，不做机器翻译。

## 快速开始

1. 创建 GitHub 仓库，推送本项目，使用 `main` 分支。
2. 进入 `Settings → Pages`，将 Source 设为 **GitHub Actions**。
3. 在 `Settings → Secrets and variables → Actions` 中添加 Secrets：
   - `AMADEUS_CLIENT_ID`
   - `AMADEUS_CLIENT_SECRET`
4. 添加 Repository Variables：
   - `AMADEUS_ENV`：`test`（默认）或 `production`
   - `FLIGHTLY_APP_URL`（可选）：用于 Issue 里的页面链接；不填则按 GitHub Pages 地址推导
5. 在 `Settings → Actions → General` 中确认 Workflow permissions 允许读写。
6. 确保仓库的 **Issues** 已开启，GitHub 价格提醒以 Issue 形式投递。
7. 编辑 `config/routes.json` 启用航线，或在页面里通过 Route Register 添加/编辑后导出。
8. 在 Actions 中手动运行 **Collect fares**。之后它会在 UTC `00:17 / 06:17 / 12:17 / 18:17` 运行，对应北京时间 08:17 / 14:17 / 20:17 / 02:17。
9. 等待 **Deploy to GitHub Pages** 完成，或手动运行该工作流。

站点通常位于：

```text
https://<owner>.github.io/<repo>/
```

### 测试数据与真实数据

Amadeus 测试环境结果会标记为 `amadeus_test`，页面显示 `SANDBOX FEED` 和持续的状态提示，明确不是实时零售票价。生产环境标记为 `amadeus_production`。

要让页面显示真实票价：

1. 取得 Amadeus 生产凭证；
2. 将仓库变量 `AMADEUS_ENV` 设置为 `production`；
3. 更新 Secrets；
4. 手动运行采集。

切换环境后，旧的 `history/<routeId>.jsonl` 记录仍保留用于审计，但前端图表、统计和活动日志只使用当前来源。任何 `mock` / `fixture` / `demo` 来源都会被标记为 `MOCK DATA` 并显示红色提示。

## 航线配置

`config/routes.json` 是唯一配置输入。示例：

```json
{
  "id": "kix-tpe-feb",
  "label": "Osaka Kansai → Taipei",
  "origin": "KIX",
  "destination": "TPE",
  "departureDate": "2027-02-06",
  "tripType": "one_way",
  "passengers": 1,
  "cabin": "ECONOMY",
  "targetPrice": 22000,
  "currency": "JPY",
  "enabled": true
}
```

| 字段 | 规则 |
| --- | --- |
| `id` | 唯一、稳定；写入历史记录，改 `id` 等于新建航线 |
| `origin` / `destination` | 三个大写字母的 IATA 代码 |
| `departureDate` | `YYYY-MM-DD` |
| `returnDate` | 往返必填且晚于出发日期；单程必须省略 |
| `tripType` | `one_way` 或 `round_trip` |
| `passengers` | 1–9；当前版本按成人乘客查询 |
| `cabin` | `ECONOMY` / `PREMIUM_ECONOMY` / `BUSINESS` / `FIRST` |
| `targetPrice` | 可选；大于 0。低于该值触发提醒 |
| `currency` | 三个大写字母的 ISO 币种 |
| `enabled` | 只有 `true` 的航线会被采集器查询 |

页面 Route Register 的操作不会写回仓库。通过页面添加或修改后，请导出 `routes.json`，替换 `config/routes.json`，提交后运行采集。工作副本在当前标签页内有效，刷新会丢失；请先导出。

## 数据文件

```text
config/routes.json                 唯一输入配置
data/routes.json                   公开的航线配置快照（自动生成）
data/latest.json                   每航线最后一次成功观测
data/analytics.json                统计、提醒状态、采集运行摘要
data/history/<routeId>.jsonl       每航线追加式原始观测
```

`data/` 在 Vite 中作为静态数据根目录发布。前端运行时通过 `src/dataService.ts` 读取这些文件，而不是在组件里导入或硬编码价格。

### `latest.json`

每条配置航线都有记录，包括已暂停或尚未采集的航线。`status` 为 `observed` 或 `pending`；`observedAt` 是该报价的实际观测时间。全局 `lastSuccessfulAt` 是最后一次成功观测时间。暂停航线保留最后一次成功报价。

### `analytics.json`

- `routes`：历史最低、均价、最高、当前变化、样本数等
- `alerts`：提醒状态与价格穿越记录
- `runs`：最近 200 次采集运行的成功/失败摘要

### `history/<routeId>.jsonl`

每次成功采集一行。包含观测 ID、UTC 时间、航线、来源、币种、价格、当前航班标识及最多 5 个报价摘要。失败采集不写历史。相同观测 ID 不会重复写入。历史会随时间增长；个人使用量级不做裁剪。

### 来源隔离与提醒

原始历史会保留不同来源，但 `latest.json`、`analytics.json` 和前端视图按当前来源过滤，避免测试环境和生产环境的价格混在一起。

提醒只在“未低于目标 → 低于目标”的转换时产生一条事件；持续低于同一目标不会每 4 小时重复触发。价格回升后再次跌破才会产生新事件。`.github/workflows/collect.yml` 的 `collector.notify` 把未发送事件写成 GitHub Issue，并在 `analytics.json` 内记录 `notifiedAt`。

## 采集行为

- 每轮只处理 `enabled: true` 的航线
- 每航线一次 Flight Offers Search 请求，最多返回 5 个最低价报价
- Access token 在单次运行内复用
- HTTP 429 / 5xx 使用 `Retry-After` 或指数退避重试
- 单条失败保留该航线最后一次成功数据
- 全部失败时记录失败运行摘要，工作流失败，但不清空旧报价
- 成功时追加观测、重新计算统计、更新最新价和提醒状态
- `data/` 有差异才提交 Git；无差异不制造空提交
- 不使用虚构票价；唯一写入的价格来自 Amadeus 实际响应

## 本地开发

Python 采集器不需要第三方包：

```bash
python -m unittest discover -s tests -v
```

需要凭证时：

```powershell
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

如果本机 Windows 上 Vite 报出 `remove D:\Temp\esbuild-...: Access is denied`，可把临时目录指到项目内：

```powershell
New-Item -ItemType Directory -Force .tmp | Out-Null
$env:TEMP = (Resolve-Path .tmp).Path
$env:TMP = $env:TEMP
npm run build
```

GitHub Actions 的 Ubuntu 环境不受此问题影响。

## 部署

### GitHub Pages

`.github/workflows/deploy.yml` 在 `push`（包括代码、数据路径）和 **Collect fares** 完成后部署。由于 Actions 使用 `GITHUB_TOKEN` 提交数据时不会触发普通 `push` 工作流，部署工作流同时监听 `workflow_run`，并总是构建 `main` 的最新提交。

### Vercel

导入同一个仓库，构建设置：

```text
Build command: npm run build
Output directory: dist
```

采集仍然在 GitHub Actions 中执行，Vercel 不保存任何 Amadeus 密钥。

## 数据公开与安全

**本版本按公开仓库 + 静态站点设计。** 仓库公开后，以下内容可被任何人读取：

- 航线、出行日期、目标价
- 价格历史与统计
- 采集运行摘要
- 提醒事件和 GitHub Issue
- 构建后的静态页面

不要把姓名、护照号、订单号写进 `label`。`config/routes.json` 不应包含 API 凭证；API Key 只放在 GitHub Secrets。

如果确实需要私密数据，不要尝试让浏览器用 GitHub Token 读取私有仓库。这个静态版本没有登录系统；可选方案是 Vercel Deployment Protection 等平台级访问控制，或另设受保护的访问层。为保持单用户、低维护的第一版范围，不内置这套机制。

## 什么时候才升级架构

只有真正出现这些需求时才考虑数据库或独立后端：

- 多人使用、权限隔离或共享航线
- 大量航线、复杂筛选或高并发读取
- 服务端实时搜索、下单或交易
- 数据文件体积影响克隆、构建或加载

在此之前，JSON/JSONL + GitHub Actions + 静态前端已经覆盖完整需求。更详细的设计取舍见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。

## 已知边界

- 查询按成人乘客处理；儿童、婴儿、多城市、灵活日期不在范围内
- 价格是观测时点的报价，不代表实时可订或当前库存
- Amadeus 测试/免费环境的配额与数据限制由 API 提供方决定，生产访问需要审批并遵守条款
- 航线工作副本只在当前标签页内有效，必须导出后提交
- 航线 `label`、机场代码、航班号和币种属于原始数据，不随界面语言切换
- 浏览器内的 **REFRESH FEED** 只重新读取静态数据，不会触发采集

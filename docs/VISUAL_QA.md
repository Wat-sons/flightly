# AERIAL 视觉验收记录

验证时间：2026-12-17（Asia/Shanghai）
环境：Chrome Headless（`--headless=new`，1440 / 1024 / 900 / 768 / 700 / 640 / 390×844 / 320×844），本地静态服务加载最终构建产物。
语言：默认中文；另验证了英文切换。
数据：状态 A 为 0 航线；状态 B 为仓库当前数据（1 条 FlyAI 真实观测）；状态 C 为本地临时 5 航线夹具；跨区域为本地临时 3 航线夹具。

> **所有状态 C 和跨区域夹具都只是设计验收数据，不是仓库数据。** 状态 C 的 5 条航线、121 条历史观测、目标价和采集失败，以及跨太平洋 / 欧洲—美国 / 全球夹具均为本地生成，用于验证地图、图表、日志和失败状态；夹具和价格没有进入 `data/`，也不会被采集器引用。仓库只有 TYN → FOC 一条 enabled 航线；状态 B 截图使用该航线的 1 条真实 FlyAI 观测（CNY 548.00，2026-12-17T12:34:58Z）。

## 截图

### 状态 B — 当前仓库状态（1 条航线，1 条 FlyAI 真实观测）

![Overview state B](screenshots/overview-state-b.png)

![Overview state B English](screenshots/overview-state-b-en.png)

![Overview state B mobile](screenshots/overview-state-b-mobile.png)

![Overview state B route detail](screenshots/overview-state-b-detail.png)

### 状态 A — 0 条航线

![Overview state A](screenshots/overview-state-a.png)

![Overview state A mobile](screenshots/overview-state-a-mobile.png)

### 状态 C — 本地 5 航线夹具

![Overview state C fixture](screenshots/overview-state-c-fixture.png)

![Overview state C fixture mobile](screenshots/overview-state-c-fixture-mobile.png)

![Analytics state C fixture](screenshots/analytics-state-c-fixture.png)

### 跨区域地图验收

夹具包含：

- **跨太平洋**：TYN → FOC、TYN → SFO、NRT → LAX
- **欧洲—美国**：LHR → JFK、JFK → LAX、FRA → FCO
- **全球多洲**：TYN → FOC、LHR → JFK、SYD → SCL

![Cross-Pacific fixture](screenshots/overview-cross-pacific-fixture.png)

![Europe-US fixture](screenshots/overview-europe-us-fixture.png)

![World fixture](screenshots/overview-world-fixture.png)

## 验收项与结果

| 项目 | 结果 |
| --- | --- |
| 真实 FlyAI 观测（状态 B） | 本地运行采集器：TYN → FOC 返回 4 条直达/经停报价，最低 CNY 548.00（MU6249，17:40 → 20:10）；`latest.json`、`history/tyn-foc-20270123.jsonl`、`analytics.json` 均写入 `fliggy_flyai`；概览 HUD 显示“生产环境数据源”，详情页、图表、日志显示“飞猪 FLYAI”/“Fliggy FlyAI”；无 404、无控制台错误 |
| 地图首屏高度 | 1440px 下 660px；768px 下 600px；手机端 540px |
| 地图投影 | 有航线时计算覆盖所有机场的最小经度弧并旋转投影；跨太平洋航线在太平洋中心显示；欧洲—美国可自动居中；经度跨度 >180° 或纬度跨度 >140° 时回退世界视图 |
| 跨区域测试 | 跨太平洋、欧洲—美国、全球多洲夹具在 1440 / 1024 / 900 / 768 / 700 / 640 下均渲染正确；标签、票价气泡、地图控件和图例之间无重叠 |
| 地图控件 | 左上角 `+ / − / 重置` 在 1440 / 1024 / 900 / 768 / 700 / 640 / 390 / 320 下可见且不压住标签；空状态隐藏控件；缩小在 1× 时禁用，重置在默认视图时禁用 |
| 拖动平移 | 鼠标拖动使标签按拖动方向移动；实际 pointer 点击 `+` 和重置被正确识别；far-pan 后离屏标签和气泡消失，重置恢复 |
| 缩放 | `+` 按钮、`Ctrl + 滚轮` 均可缩放；窄屏用按钮缩放 |
| 重置 | 视图回到自动 fit；按钮在默认视图时禁用 |
| 移动端拖动 | 390 / 320 下触摸拖动可平移地图，页面 `scrollY` 保持不变；地图内不显示票价气泡，只显示三字码标签 |
| 地图控件与 HUD | 1440 桌面与 390 手机端控件、标题、HUD、图例均未互相覆盖 |
| 标签与票价气泡碰撞 | 状态 C 5 路线和三个跨区域夹具在 1440 / 1024 / 900 / 768 / 700 / 640 实测：无标签重叠、无气泡重叠、无气泡压住标签、无越界 |
| 紧凑地图模式 | 地图宽度 < 640px：隐藏票价气泡，标签只显示三字码；390 实测无标签重叠、无越界 |
| 航线 / 节点 / 箭头 | 状态 C 与跨区域夹具的弧线、方向箭头、机场节点、城市标签和票价气泡均渲染 |
| 失败状态 | 夹具中 NRT → ICN 最近采集失败：地图警示图标、图例、列表状态、Hover 卡、档案和 Collection Journal 均显示 |
| 暂停状态 | 夹具中 SIN → HKG 为 paused：地图灰色虚线、图例、列表和详情一致 |
| 空状态 | 0 航线时世界地图完整可见，控件隐藏，CTA 可进入 Route Studio 并自动打开新增表单 |
| 横向溢出 | 1440 / 1024 / 900 / 768 / 700 / 640 / 390 / 320 均无页面级横向溢出 |
| 导航 | 1440 / 1024 导航居中不压 brand；768 收起为第二行；390 / 320 brand + 语言 + 设置可容纳 |
| 英文模式 | 标签页标题、HUD、列表、图表、Settings、错误屏均切换；地图控件文案为 `Zoom in / Zoom out / Reset map view / Drag to explore`；机场标签和城市名切英文；详情页来源标签显示 `FLIGGY FLYAI`；用户填写的航线 label 保持原样 |
| Hover | 悬停票价气泡出现航线预览卡；点击气泡打开航线档案抽屉；点击地图航线命中区同样打开档案 |
| 抽屉 | 焦点循环、ESC、滚动锁可用；档案展示当前价、目标、历史低、均价、出行日期和来源 |
| 行交互 | 目标价编辑保存；暂停 / 恢复；删除确认；Settings 重置后恢复仓库配置 |
| 导入 | 非法 JSON →「导入失败：文件不是有效的 JSON。」；缺字段条目 →「第 1 项：部分字段缺失或类型无效。」；合法导入保存到 `localStorage` 草稿 |
| 导出 | 浏览器下载 `routes.json` 并显示「提交到 config/routes.json 后下一次采集才生效」提示 |
| Settings 刷新 | 只重新读取静态文件；面板明确说明不会启动采集任务 |
| 404 | 未知航线 ID 显示「这条航线已不在地图上。」并保留返回入口 |
| 错误屏 | 移除 `latest.json` 后显示 **ATLAS OFFLINE**、具体错误和重试入口；中英文切换正常；恢复文件后可重试 |
| 图表 | 状态 C 下 Recharts 渲染 7D / 30D / 90D / ALL，有当前价、目标参考线和统计；空数据状态不渲染合成曲线 |
| 日志 | 状态 C 下 Price Observation Log 121 条；Collection Journal 展示价格更新、目标穿越、部分采集事件 |

## 视觉迭代记录

1. **地图 fit 修正**：首轮截图显示航线被缩在世界地图右侧，TYN / FOC 两个节点只相隔几十像素。定位为 `geoNaturalEarth1.fitExtent` 的 GeoJSON 多边形绕向问题；改为 d3-geo 期望的绕向后，航线图正确放大并居中。
2. **票价气泡重叠**：状态 C 下 KIX → TPE 与 HKG → NRT 的气泡位置几乎重合。加入屏幕空间碰撞规避，并保留选中航线的基础位置；后续又把机场标签纳入避让。
3. **窄屏标签**：390 / 320 下出现标签互相覆盖、标签被地图边缘裁切。改为地图宽度 < 640px 时只显示三字码、隐藏气泡，并把标签限制在地图边界内。
4. **失败状态**：状态 C 的采集失败最初只体现在列表中；后续补上地图警示图标、图例、Hover 卡和详情状态。
5. **对比度**：正文描述从 Secondary 灰蓝（浅色底约 3.4:1）调整为 Ink 70%（约 4.8:1），保留 Secondary 用于微标签；地图城市标签同步加深。
6. **信息层级**：空状态与 1 航线状态下去掉了重复的「暂无观测」标签，改为「当前观测 — / 等待首次采集」，避免同一状态重复三次。
7. **跨区域与跨太平洋**：原来的 `min/max` 经度包围盒会把跨太平洋航线拉到欧洲/大西洋一侧，或直接退回世界视图导致弧线绕远路。改为最小经度弧、投影旋转与 >=180° 世界回退；用跨太平洋 / 欧洲—美国 / 全球夹具验收。
8. **拖动与缩放**：加入基于投影的视图状态（`k / tx / ty`）、拖拽平移、`+ / −` 按钮、`Ctrl + 滚轮` 和重置；控件放在左上角标题下方，地图自动 fit 仍是默认状态。
9. **视图约束**：平移限制在世界范围内；缩放 1×–6×；路线集合或尺寸变化时重置视图；far-pan / zoom 后离屏标签与票价气泡自动隐藏，避免堆到边缘。
10. **真实数据源**：接入飞猪 FlyAI 后，状态 B 从等待首采变为 1 条真实观测；概览显示生产环境数据源，详情页、图表、价格日志和采集日志统一显示 `飞猪 FLYAI`，并重新拍摄状态 B 中文、英文、手机和详情截图。

## 已知说明

- 状态 B 截图使用真实 FlyAI 首采数据；历史文件已存在，不再出现 404。
- 状态 C 和跨区域截图仅用于设计验收；仓库里没有这些航线或历史。
- 飞猪 FlyAI 的价格字段是 `ticketPrice`，属于展示价；最终支付价、税费和优惠以飞猪结算页为准。默认只查直达/经停，当前只支持 1 名乘客和 CNY。
- 地图支持拖动、按钮缩放、`Ctrl + 滚轮` 和重置，不支持双指捏合。
- 手机端地图内拖动会平移地图并占用页面滚动；上下滚动页面需从地图外开始。
- 地图没有在线瓦片或实时交通，跨日期变更线长航线以屏幕空间弧线呈现，不计算真实航路。

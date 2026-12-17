# AERIAL 视觉验收记录

验证时间：2026-12-17（Asia/Shanghai）  
环境：Chrome Headless（`--headless=new`，1440×1100 / 1024 / 768 / 640 / 390×844 / 320×844），本地静态服务加载最终构建产物。  
语言：默认中文；另验证了英文切换。  
数据：状态 A 为 0 航线；状态 B 为仓库当前数据；状态 C 为本地临时夹具。

> **状态 C 是设计验收夹具，不是仓库数据。** 5 条航线、121 条历史观测、目标价和采集失败均为本地生成，用于验证地图、图表、日志和失败状态；夹具和价格没有进入 `data/`，也不会被采集器引用。仓库目前只有 TYN → FOC 一条 enabled 航线，且尚无观测。

## 截图

### 状态 B — 当前仓库状态（1 条航线，等待首次采集）

![Overview state B](screenshots/overview-state-b.png)

![Overview state B English](screenshots/overview-state-b-en.png)

![Overview state B mobile](screenshots/overview-state-b-mobile.png)

### 状态 A — 0 条航线

![Overview state A](screenshots/overview-state-a.png)

![Overview state A mobile](screenshots/overview-state-a-mobile.png)

### 状态 C — 本地 5 航线夹具

![Overview state C fixture](screenshots/overview-state-c-fixture.png)

![Overview state C fixture mobile](screenshots/overview-state-c-fixture-mobile.png)

![Analytics state C fixture](screenshots/analytics-state-c-fixture.png)

## 验收项与结果

| 项目 | 结果 |
| --- | --- |
| 地图首屏高度 | 1440px 下 660px；768px 下 600px；手机端 540px |
| 地图投影 | 有航线时自动 fit 到航线圈；空状态适配全球；没有调用在线地图服务 |
| 航线 / 节点 / 箭头 | 5 条状态 C 航线的弧线、方向箭头、机场节点、城市标签和票价气泡均渲染 |
| 标签与票价气泡碰撞 | 1440 / 1024 / 960 / 900 / 840 / 800 / 768 / 700 逐宽度测量：无标签重叠、无票价气泡重叠、无气泡压住标签、无元素越出地图 |
| 紧凑地图模式 | 地图宽度 < 640px：隐藏票价气泡，标签只显示三字码；390 / 320 实测无标签重叠、无越界 |
| 失败状态 | 夹具中 NRT → ICN 最近采集失败：地图警示图标、图例、列表状态、Hover 卡、档案和 Collection Journal 均显示 |
| 暂停状态 | 夹具中 SIN → HKG 为 paused：地图灰色虚线、图例、列表和详情一致 |
| 空状态 | 0 航线时世界地图完整可见，CTA 可进入 Route Studio 并自动打开新增表单 |
| 横向溢出 | 1440 / 1024 / 768 / 640 / 390 / 320 均无页面级横向溢出 |
| 导航 | 1440 / 1024 导航居中不压 brand；768 收起为第二行；390 / 320 brand + 语言 + 设置可容纳 |
| 英文模式 | 标签页标题、HUD、列表、图表、Settings、错误屏均切换；机场标签和城市名切英文；用户填写的航线 label 保持原样 |
| Hover | 悬停票价气泡出现航线预览卡；点击气泡打开航线档案抽屉 |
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

## 已知说明

- 状态 B 截图中的 404 是浏览器对不存在的 `history/tyn-foc-20270123.jsonl` 的正常请求；前端按 0 条历史处理，不视为错误。
- 状态 C 截图仅用于设计验收；实际站点在首轮采集前不会出现这些数字。
- 地图不提供拖拽 / 缩放；这是为了在手机上保留页面滚动和点击手势。

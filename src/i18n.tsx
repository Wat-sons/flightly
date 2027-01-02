import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { setFormatLanguage } from "./lib/format";

export type Language = "en" | "zh";

type Vars = Record<string, string | number>;

interface I18nValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: string, vars?: Vars) => string;
  plural: (count: number, one: string, other: string, vars?: Vars) => string;
}

const STORAGE_KEY = "flightly.language";

const zh: Record<string, string> = {
  // Navigation, brand and feed
  OVERVIEW: "总览",
  ROUTES: "航线",
  ANALYTICS: "分析",
  SETTINGS: "设置",
  "LAST SYNC": "最近同步",
  "LAST ": "最近 ",
  SYNC: "同步",
  "NO SYNC": "尚未同步",
  "NO SYNC RECORDED": "无同步记录",
  "Open system settings": "打开系统设置",
  "System settings": "系统设置",
  Primary: "主导航",
  "Primary mobile": "移动端主导航",
  "Switch to English": "切换到英文",
  "Switch to Chinese": "切换到中文",
  "PRODUCTION FEED": "生产环境数据源",
  "SANDBOX FEED": "沙盒数据源",
  "MOCK DATA": "模拟数据",
  "MIXED FEED": "混合数据源",
  "UNVERIFIED FEED": "未验证数据源",
  "NO FEED": "无数据源",
  PRODUCTION: "生产",
  SANDBOX: "沙盒",
  UNVERIFIED: "未验证",
  "OBSERVED FARES — NOT A BOOKING ENGINE": "观测票价 — 非预订引擎",
  "TEST-ENVIRONMENT OBSERVATIONS — NOT LIVE RETAIL FARES":
    "测试环境观测 — 非实时零售票价",
  "FIXTURE OBSERVATIONS — NOT COLLECTED FARES": "测试夹具观测 — 非采集票价",
  "CONTAINS NON-PRODUCTION OR UNVERIFIED OBSERVATIONS":
    "包含非生产或未验证观测",
  "NO OBSERVED FARES ARE AVAILABLE": "没有可用的观测票价",
  "SOURCE ENVIRONMENT IS NOT IDENTIFIED": "未识别数据源环境",
  "No source": "无来源",
  "Amadeus test environment": "Amadeus 测试环境",
  "Amadeus production": "Amadeus 生产环境",
  "Fliggy FlyAI": "飞猪 FlyAI",
  "Mock / fixture source": "Mock / 测试夹具来源",
  "Source attached to the latest observation for this route.":
    "该航线最近一次观测的数据来源。",

  // Shared labels and states
  TARGET: "目标",
  "TARGET PRICE": "目标价格",
  "CURRENT OBSERVED": "当前观测",
  "CURRENT OBSERVED PRICE": "当前观测价格",
  "CURRENT OBSERVED QUOTE": "当前观测报价",
  "NO OBSERVATION": "暂无观测",
  "NO OBSERVATION ON FILE": "暂无观测记录",
  "FIRST OBSERVATION": "首次观测",
  "FIRST SAMPLE": "首次样本",
  "NO PRIOR OBSERVATION": "无上次观测",
  "NO CHANGE": "无变化",
  "NO TARGET SET": "未设置目标",
  "NO TARGET": "未设置目标",
  "NO DATA": "无数据",
  "NO SAMPLE": "暂无样本",
  "NO RECORD": "无记录",
  "WAITING FOR DATA": "等待数据",
  "AWAITING DATA": "等待数据",
  "AWAITING FIRST SAMPLE": "等待首次样本",
  "AWAITING FIRST CAPTURE": "等待首次采集",
  "BELOW TARGET": "低于目标",
  "ABOVE TARGET": "高于目标",
  "AT TARGET": "与目标持平",
  MONITORING: "监测中",
  PAUSED: "已暂停",
  "ACTIVE ROUTES": "活跃航线",
  "LAST SUCCESSFUL": "最近成功",
  "LAST OBSERVED": "最近观测",
  "HIST. LOW": "历史最低",
  "HISTORIC LOW": "历史最低",
  CHANGE: "变化",
  DEPARTURE: "出发",
  ACTIONS: "操作",
  FLIGHT: "航班",
  FROM: "出发",
  TO: "到达",
  DATE: "日期",
  "NO OBSERVATIONS RECORDED": "暂无观测记录",
  "NO ACTIVITY RECORDED": "未记录活动",
  "NO ROUTES RECORDED": "未记录航线",
  "NO RUN RECORDED": "无采集记录",
  "NO SUCCESSFUL CAPTURE": "尚无成功采集",
  "NO CAPTURE RECORDED": "无采集记录",
  "OPEN ROUTE REGISTER": "打开航线登记",
  "RETURN TO ROUTE REGISTER": "返回航线登记",
  "VIEW DETAILS": "查看详情",
  "View details": "查看详情",
  "DELETE?": "确认删除？",
  "Enter to save · Esc to cancel": "回车保存 · Esc 取消",
  "Must be a positive number or empty.": "请输入正数或留空。",
  "Save target price": "保存目标价格",
  "Cancel target price edit": "取消编辑目标价格",
  "Confirm delete route": "确认删除航线",
  "Cancel delete route": "取消删除航线",
  "Cancel delete": "取消删除",
  "Delete route": "删除航线",
  "Delete route from working copy": "从工作副本删除航线",
  "Edit target price": "编辑目标价格",
  "Pause monitoring": "暂停监测",
  "Resume monitoring": "恢复监测",
  "Target price for {origin} to {destination}":
    "航线 {origin} 至 {destination} 的目标价格",
  "View details for {origin} to {destination}": "查看 {origin} 至 {destination} 的详情",
  "Edit target price for {origin} to {destination}":
    "编辑 {origin} 至 {destination} 的目标价格",
  "Open route {origin} to {destination}": "打开航线 {origin} 至 {destination}",
  "OBSERVED {time}": "观测于 {time}",
  "RET {date}": "返程 {date}",
  "Untitled route": "未命名航线",
  "TARGET {value}": "目标 {value}",
  "NOT SET": "未设置",
  "RETURN": "往返",
  "RETURN DATE *": "返回日期 *",
  "ONE WAY": "单程",
  "One way": "单程",
  "Return": "往返",
  "CABIN *": "舱位 *",
  "CURRENCY *": "币种 *",
  "DEPARTURE DATE *": "出发日期 *",
  "DESTINATION IATA *": "到达 IATA *",
  "ORIGIN IATA *": "出发 IATA *",
  "PASSENGERS *": "乘客数 *",
  "TRIP TYPE *": "行程类型 *",
  "ENABLE IMMEDIATELY IN WORKING COPY": "在工作副本中立即启用",
  "The collector only queries enabled routes after this config is exported and deployed.":
    "导出并部署此配置后，采集器才会查询已启用的航线。",
  "Stable id. Lowercase, digits, '-' or '_'.":
    "稳定标识。使用小写字母、数字、'-' 或 '_'。",
  "Optional. Alerts fire when the observed price is below it.":
    "可选。观测价格低于此值时触发提醒。",
  "Osaka Kansai → Taipei": "大阪关西 → 台北",
  "Target price must be a positive number, or left empty.":
    "目标价必须为正数，或留空。",
  "Route id must be 1–64 letters, digits, '_' or '-'. Use a stable id.":
    "航线 ID 必须是 1–64 位字母、数字、'_' 或 '-'。请使用稳定 ID。",
  "That route id already exists in the working copy.": "工作副本中已存在该航线 ID。",
  "Label must be 80 characters or fewer.": "标签不能超过 80 个字符。",
  "Origin and destination must be three-letter IATA codes.":
    "出发和到达必须是三位 IATA 代码。",
  "Origin and destination must be different airports.": "出发和到达不能是同一机场。",
  "Departure date is required.": "必须填写出发日期。",
  "A round trip needs a return date.": "往返航线必须填写返回日期。",
  "Return date is invalid.": "返回日期无效。",
  "Return date must be after departure.": "返回日期必须晚于出发日期。",
  "A one-way route cannot have a return date.": "单程航线不能填写返回日期。",
  "Passengers must be an integer from 1 to 9.": "乘客数必须是 1 到 9 的整数。",
  "Choose a supported cabin.": "请选择支持的舱位。",
  "Target price must be greater than zero, or left empty.":
    "目标价必须大于 0，或留空。",
  "Currency must be a three-letter ISO code, e.g. JPY.":
    "币种必须是三位 ISO 代码，例如 JPY。",
  Economy: "经济舱",
  "Premium Economy": "超级经济舱",
  Business: "商务舱",
  First: "头等舱",

  // Overview
  "FLIGHT MONITORING SYSTEM": "航班监测系统",
  "CURRENT DATE": "当前日期",
  "DATA STATUS": "数据状态",
  READY: "就绪",
  DEGRADED: "降级",
  EMPTY: "无数据",
  "{count} configured": "已配置 {count} 条",
  "{success}/{active} ROUTES IN LAST RUN": "最近运行 {success}/{active} 条航线",
  "{count} MONITOR": "监测中 {count} 条",
  "{count} MONITORS": "监测中 {count} 条",
  "FLIGHT ACTIVITY LOG": "航班活动日志",
  "LATEST CAPTURE {date}": "最近采集 {date}",
  "NO ACTIVE CHANNELS": "无活跃频道",
  "No routes are being monitored": "没有正在监测的航线",
  "The terminal only shows active routes. Open the route register, enable a route in the local working copy, export routes.json and replace config/routes.json. The next collector run will begin filling its channel.":
    "终端只显示已启用的航线。打开航线登记，在本地工作副本中启用航线，导出 routes.json 并替换 config/routes.json。下一次采集运行会开始填充该频道。",

  // Flight monitor board
  "FLIGHT MONITOR / {index}": "航班监测 / {index}",
  "{count} PAX": "{count} 人",
  "{count} PAX · {cabin}": "{count} 位乘客 · {cabin}",

  // Price indicator
  "PRICE INDICATOR": "价格指示器",
  "CH / 01": "通道 / 01",
  "Indicator route": "指示器航线",
  "DISTANCE TO TARGET": "距目标",
  DISTANCE: "距离",
  "/ VS PREV": "/ 对比上次",
  "OBSERVED FARE · NOT A LIVE BOOKABLE QUOTE":
    "观测票价 · 非实时可预订报价",
  "{date} LOCAL": "{date} 本地",
  "Gauge inactive · target or observation missing":
    "仪表未启用 · 缺少目标或观测",
  "OUT OF RANGE": "超出范围",
  "{price} is at the target of {target}": "{price} 与目标价 {target} 持平",
  "{price} is {percent}% below the target of {target}":
    "{price} 低于目标价 {target} {percent}%",
  "{price} is {percent}% above the target of {target}":
    "{price} 高于目标价 {target} {percent}%",

  // Activity log
  "{visible} / {total} EVENTS": "{visible} / {total} 条事件",
  "Successful collector runs will appear here as price updates, stable observations and completed collection batches.":
    "成功采集后，会在这里显示价格更新、价格持平和采集批次记录。",
  "PRICE RECORDED": "价格记录",
  "PRICE UPDATED": "价格更新",
  "PRICE STABLE": "价格持平",
  "TARGET CROSSED": "跌破目标",
  "COLLECTION COMPLETE": "采集完成",
  "COLLECTION PARTIAL": "部分采集",
  "COLLECTION FAILED": "采集失败",
  SYS: "系统",
  "below {target}": "低于 {target}",
  "{count} / {active} ROUTE": "{count} / {active} 条航线",
  "{count} / {active} ROUTES": "{count} / {active} 条航线",

  // Route form
  "ROUTE CONTROL / CONFIG ENTRY": "航线控制 / 配置录入",
  "ADD ROUTE": "添加航线",
  "LOCAL DRAFT ONLY · EXPORT routes.json AFTER EDITING. THE BROWSER CANNOT WRITE TO THE REPOSITORY.":
    "仅本地草稿 · 编辑后导出 routes.json。浏览器不能写入仓库。",
  IDENTITY: "标识",
  ROUTE: "航线",
  FARE: "票价",
  "ROUTE ID *": "航线 ID *",
  LABEL: "标签",
  CANCEL: "取消",
  "ADD TO WORKING COPY": "添加到工作副本",

  // Routes page
  "ROUTE CONTROL / CONFIG REGISTER": "航线控制 / 配置登记",
  "ROUTE REGISTER": "航线登记",
  CONFIGURED: "已配置",
  ACTIVE: "活跃",
  "LOCAL CONFIG WORKING COPY": "本地配置工作副本",
  " · UNPUBLISHED": " · 未发布",
  " · CLEAN": " · 无改动",
  "This browser cannot write to the repository. Edit here, export":
    "此浏览器无法写入仓库。在此编辑后导出",
  "and replace": "并替换",
  ". The next collector run activates changes.": "。下一次采集运行后生效。",
  "routes.json exported · {count} route(s) · replace config/routes.json":
    "已导出 routes.json · {count} 条航线 · 请替换 config/routes.json",
  "{count} configured at source · changes are local until exported and committed.":
    "源配置 {count} 条 · 修改保存在本地，导出并提交后生效。",
  "CONFIG EMPTY": "配置为空",
  "No routes configured": "尚未配置航线",
  "Add a route to the working copy, export routes.json and replace config/routes.json. The overview and analytics views stay empty until a collector has something real to display.":
    "在工作副本中添加航线，导出 routes.json 并替换 config/routes.json。采集器取得真实数据前，总览和分析会保持空状态。",
  "ADD THE FIRST ROUTE": "添加第一条航线",
  "RESET": "重置",
  "EXPORT ROUTES.JSON": "导出 ROUTES.JSON",

  // Settings
  "SYSTEM SETTINGS": "系统设置",
  "MONITOR FEED": "监测数据源",
  "OBSERVED ROUTES": "已观测航线",
  "LAST RUN": "最近运行",
  COMPLETE: "完成",
  "{success}/{active} COLLECTED": "已采集 {success}/{active}",
  "DATA FILES": "数据文件",
  "STATIC READ-ONLY FEED": "静态只读数据源",
  "The browser has no GitHub token and cannot write to the repository. Route changes stay in this tab until exported and committed.":
    "浏览器没有 GitHub Token，无法写入仓库。航线修改只保留在当前标签页内，导出并提交后才会生效。",
  "WORKING COPY": "工作副本",
  UNPUBLISHED: "未发布",
  CLEAN: "无改动",
  "{count} configured route in the current working copy. Export the configuration from the route register and replace":
    "当前工作副本中有 {count} 条航线。请从航线登记导出配置并替换",
  "{count} configured routes in the current working copy. Export the configuration from the route register and replace":
    "当前工作副本中有 {count} 条航线。请从航线登记导出配置并替换",
  "RESET WORKING COPY": "重置工作副本",
  "MANUAL SYNC": "手动同步",
  "BROWSER READ AT {date} {time}": "浏览器读取于 {date} {time}",
  "FEED NOT READ": "尚未读取数据源",
  "REFRESH FEED": "刷新数据源",
  READING: "读取中",
  "OBSERVED FARES ARE NOT LIVE BOOKABLE QUOTES. THIS TERMINAL STORES OBSERVATIONS, NOT RESERVATIONS.":
    "观测票价不是实时可预订报价。本终端存储观测，不处理预订。",
  "DISPLAY LANGUAGE": "显示语言",
  MOTION: "动效",
  "SYSTEM REDUCED MOTION IS ON": "系统已开启减少动态效果",
  "SYSTEM REDUCED MOTION IS OFF": "系统允许动画",
  "Animations are paused because your system asks for reduced motion.":
    "系统开启了减少动态效果，动画已暂停。",
  "Animations follow your system setting.": "动画遵循系统设置，当前已开启。",
  "Playing animations anyway because you chose to override the system setting.":
    "你已选择覆盖系统设置，动画已开启。",
  "Follow system": "遵循系统设置",
  "Play animations anyway": "仍要播放动画",
  "REDUCED MOTION": "减少动态效果",
  "Play entrance animation": "播放入场动画",
  "Motion is reduced by your system. Play the entrance anyway.":
    "系统已开启减少动态效果。点击仍要播放入场动画。",
  "FRONTEND BUILD": "前端资源",
  "NEW VERSION AVAILABLE": "发现新版本",
  "A newer build is ready. Reload to load the latest animations and fixes.":
    "新版本已部署。刷新以加载最新动画和修复。",
  "RELOAD": "刷新",
  "Dismiss": "关闭",

  // Analytics
  "FARE ANALYTICS": "票价分析",
  "NO OBSERVED ROUTES IN THE FEED": "数据源中暂无已观测航线",
  "NO ANALYTICS SOURCE": "无分析数据源",
  "No fare history to analyse": "暂无可分析的票价历史",
  "Activate a route and complete a collector run. Analytics is built from stored observations only; no synthetic series are generated.":
    "启用航线并完成一次采集。分析只使用已存储的观测，不会生成合成数据。",
  "SELECTED CHANNEL": "所选频道",
  "LAST OBSERVED {date}": "最近观测 {date}",
  AVERAGE: "均价",
  HIGHEST: "最高",
  "PRICE HISTORY": "价格历史",
  "{count} OBSERVATION FROM THE CURRENT SOURCE": "当前来源观测 {count} 条",
  "{count} OBSERVATIONS FROM THE CURRENT SOURCE": "当前来源观测 {count} 条",
  "PRICE OBSERVATION LOG": "价格观测日志",
  "{count} RECORD · {source}": "记录 {count} 条 · {source}",
  "{count} RECORDS · {source}": "记录 {count} 条 · {source}",
  "Analytics route": "分析航线",
  "HISTORY FILE UNAVAILABLE — {error}": "历史文件不可用 — {error}",
  "HISTORY UNAVAILABLE": "历史不可用",

  // Route detail
  "ROUTE DETAIL / ERROR": "航线详情 / 错误",
  "SIGNAL LOST": "信号丢失",
  "ROUTE NOT FOUND": "未找到航线",
  "No route matches that channel": "没有匹配该频道的航线",
  "The route id {routeId} is not in the current working copy. It may have been deleted locally or removed from the configuration.":
    "航线 ID {routeId} 不在当前工作副本中。它可能已在本地被删除，或已从配置中移除。",
  "Route detail {origin} to {destination}": "航线详情 {origin} 至 {destination}",
  "TRACKED FLIGHT": "跟踪航班",
  ROUTING: "航程",
  "NO SUCCESSFUL OBSERVATION": "无成功观测",
  "OBSERVED FARE — NOT A CURRENTLY BOOKABLE QUOTE":
    "观测票价 — 不是当前可预订报价",
  "ROUTE METRICS": "航线指标",
  "CALCULATED FROM STORED OBSERVATIONS": "根据已存储观测计算",
  "AVERAGE OBSERVED": "平均观测",
  "HIGHEST OBSERVED": "最高观测",
  OBSERVATIONS: "观测数",
  "REF {date}": "参考 {date}",
  "HISTORICAL TREND": "历史趋势",
  "COLLECTION RECORDS": "采集记录",
  "{count} STORED RECORD": "已存储 {count} 条记录",
  "{count} STORED RECORDS": "已存储 {count} 条记录",

  // Observation log and chart
  "CAPTURED / LOCAL": "采集时间 / 本地",
  "OBSERVED FARE / CHANGE": "观测票价 / 变化",
  STABLE: "持平",
  "{count} OBSERVATION": "共 {count} 次观测",
  "{count} OBSERVATIONS": "共 {count} 次观测",
  "Captured at {date}": "采集于 {date}",
  "This route has no stored price observations. Nothing is estimated or back-filled here.":
    "该航线没有已存储的价格观测。这里不会估算或回填任何数据。",
  "PRICE TRACE": "价格轨迹",
  "ROUTE COMPARISON": "航线对比",
  "All routes": "全部航线",
  "Compare every monitored route on one time axis.":
    "在同一时间轴上对比所有监控航线的观测票价。",
  "Different departure dates — observed fares only.":
    "不同出发日期 · 仅展示观测票价。",
  "No route histories in this window.": "该时间范围内没有航线历史。",
  "Route comparison for {count} routes": "对比 {count} 条航线的观测票价",
  "Replay entrance animation": "重播入场动画",
  "Reduced motion is enabled": "已开启减少动态效果",
  "ATLAS BOOT": "图集启动",
  "BOOT ROUTE": "启动航线",
  "READING STATIC FEED": "读取静态数据",
  "NO ESTIMATES": "不估算票价",
  ALL: "全部",
  "History range": "历史范围",
  "OBSERVED FARE": "观测票价",
  "NO OBSERVATIONS IN THIS WINDOW": "该时间范围内没有观测",
  "NO PRICE HISTORY ON FILE": "暂无价格历史",
  "Choose a wider range or wait for the next successful collection.":
    "请选择更大的时间范围，或等待下一次成功采集。",
  "A successful collector run will write observations to this route's history file.":
    "成功采集后，观测会写入该航线的历史文件。",
  "{count} OBSERVATION IN WINDOW": "窗口内 {count} 条观测",
  "{count} OBSERVATIONS IN WINDOW": "窗口内 {count} 条观测",
  "{count} TOTAL RECORD": "共 {count} 条记录",
  "{count} TOTAL RECORDS": "共 {count} 条记录",
  "Price history for {origin} to {destination}, {count} observations in the {range} window":
    "{origin} 至 {destination} 的价格历史，{range} 范围内 {count} 条观测",
  "Price history for {origin} to {destination}, {count} observation in the {range} window":
    "{origin} 至 {destination} 的价格历史，{range} 范围内 {count} 条观测",
  DIRECT: "直飞",
  "1 STOP": "经停 1 次",
  "2 STOPS": "经停 2 次",
  "3 STOPS": "经停 3 次",
  "4 STOPS": "经停 4 次",
  "5 STOPS": "经停 5 次",
  "6 STOPS": "经停 6 次",
  "OBSERVED FARES, NOT BOOKABLE QUOTES. FARE AVAILABILITY CAN CHANGE. DATA IS WRITTEN BY SCHEDULED COLLECTORS.":
    "观测票价，并非可预订报价。票价与库存可能变化。数据由定时采集器写入。",

  // Schematic and panels
  ORIGIN: "出发",
  SECTOR: "航段",
  DESTINATION: "到达",
  "Close {title}": "关闭 {title}",

  // Loading and error screens
  "CONNECTING TO DATA FEED": "正在连接数据源",
  "DATA LINK ERROR": "数据链路错误",
  "THE FEED COULD NOT BE READ": "无法读取数据源",
  "FLIGHTLY reads static JSON and JSONL files from this terminal. One of the required files was missing, unavailable, or malformed.":
    "FLIGHTLY 从本终端读取静态 JSON 与 JSONL 文件。某个必需文件缺失、不可用或格式错误。",
  "RETRY CONNECTION": "重试连接",
  "No data could be loaded.": "无法加载任何数据。",
  "Network request failed for {file}": "无法请求 {file}",
  "Could not load {file} (HTTP {status})": "无法加载 {file}（HTTP {status}）",
  "Could not read {file}": "无法读取 {file}",
  "Invalid JSON in {file}": "{file} 的 JSON 格式无效",
  "Invalid JSONL in {file} at line {line}": "{file} 第 {line} 行的 JSONL 格式无效",
  "Unexpected shape in {file}": "{file} 的数据结构不符合预期",
  "routes.json must contain an array": "routes.json 必须包含数组",
  "latest.json is missing the routes array": "latest.json 缺少 routes 数组",
  "analytics.json is missing the routes array": "analytics.json 缺少 routes 数组",
  "History could not be read": "无法读取历史记录",
};

// REZE EDITION interface copy. Kept separate from the original TERMINAL deck so the
// map-first language can evolve without disturbing legacy dictionary entries.
const rezeZh: Record<string, string> = {
  "FLIGHTLY REZE home": "FLIGHTLY × REZE 首页",
  "LAST UPDATED": "最近更新",
  "DRAWING YOUR ATLAS": "正在绘制图集",
  "Connecting to fare data.": "正在连接票价数据。",
  "The map will appear as soon as the latest route and observation files are loaded.":
    "最新航线和观测文件加载完成后，地图就会显示。",
  "ATLAS OFFLINE": "图集离线",
  "The atlas could not be drawn.": "无法绘制图集。",
  "FLIGHTLY reads static JSON and JSONL files from this terminal. One of the required files was missing, unavailable, or malformed.":
    "FLIGHTLY 从本地读取静态 JSON 与 JSONL 文件。某个必需文件缺失、不可用或格式错误。",
  "FLIGHTLY reads static JSON and JSONL files from this site. One of the required files was missing, unavailable, or malformed.":
    "FLIGHTLY 从本地读取静态 JSON 与 JSONL 文件。某个必需文件缺失、不可用或格式错误。",

  "REZE / CONTROL ROOM": "REZE / 控制室",
  "DATA FEED": "数据源",
  "Refresh feed": "刷新数据源",
  "Refreshing re-reads the static data files. It does not start a collector run.":
    "刷新只会重新读取静态数据文件，不会启动采集任务。",
  "Open Route Studio": "打开航线工作室",
  "ROUTE STUDIO": "航线工作室",
  "SELECTED CHANNEL": "所选航线",
  "Tracked Routes": "关注的航线",
  "Build your atlas: add airport pairs, set targets, and keep a local working copy ready to export.":
    "构建你的图集：添加机场对、设置目标价，并维护一个随时可导出的本地工作副本。",
  "LOCAL WORKING COPY": "本地工作副本",
  "Local draft saved on this device. Not live until exported and committed.":
    "本地草稿已保存在此设备上。导出并提交前不会生效。",
  "In sync with the repository. Changes here stay local until exported and committed.":
    "与仓库配置一致。此处的修改仅保存在本地，导出并提交后才会生效。",
  "Importing replaces the local working copy.": "导入会替换当前本地工作副本。",
  "Import routes.json": "导入 routes.json",
  "Export routes.json": "导出 routes.json",
  "Add route": "添加航线",
  "EMPTY LEDGER": "空白台账",
  "No routes in this working copy.": "当前工作副本中没有航线。",
  "Add an airport pair, or import an existing routes.json to begin building your atlas.":
    "添加一组机场，或导入现有的 routes.json，开始构建你的图集。",
  "Add your first route": "添加第一条航线",
  "Targets and monitoring can be edited in place.":
    "目标价和监测状态可直接在此修改。",
  "FROM DRAFT TO LIVE": "从草稿到生效",
  "Publishing takes three steps.": "发布只需三步。",
  "This browser cannot write to GitHub. Local drafts stay on this device. Exporting and committing are what activate automatic monitoring.":
    "浏览器无法直接写入 GitHub。本地草稿只保存在此设备上。导出并提交后，自动监测才会启用。",
  "No GitHub token is ever stored in this browser.":
    "浏览器中不会保存任何 GitHub Token。",
  Export: "导出",
  "Click Export routes.json to download the current working copy.":
    "点击“导出 routes.json”下载当前工作副本。",
  Replace: "替换",
  "Commit the file as config/routes.json in the repository.":
    "将文件作为 config/routes.json 提交到仓库。",
  Scan: "采集",
  "The next scheduled collector run reads the new configuration and fills the atlas.":
    "下一次定时采集会读取新配置并更新图集。",
  "Working copy matches the repository config.": "工作副本与仓库配置一致。",
  "Imported {count} route into the working copy. Nothing is live until exported and committed.":
    "已将 {count} 条航线导入工作副本。导出并提交前不会生效。",
  "Imported {count} routes into the working copy. Nothing is live until exported and committed.":
    "已将 {count} 条航线导入工作副本。导出并提交前不会生效。",
  "routes.json downloaded. Commit it as config/routes.json to activate the next scan.":
    "已下载 routes.json。将其作为 config/routes.json 提交后，下一次采集才会生效。",
  "Route added to the local working copy. Export and commit to make it live.":
    "航线已添加到本地工作副本。导出并提交后才会生效。",
  "Entry {index}: {message}": "第 {index} 项：{message}",
  "Import failed: the file could not be read.": "导入失败：无法读取文件。",
  "Import failed: the file is not valid JSON.": "导入失败：文件不是有效的 JSON。",
  "Import failed: routes.json must contain an array.":
    "导入失败：routes.json 必须包含数组。",
  "The entry must be a route object.": "该条目必须是航线对象。",
  "Some fields are missing or have invalid types.": "部分字段缺失或类型无效。",
  "Trip type must be one-way or round-trip.": "行程类型必须是单程或往返。",

  "A local draft is saved on this device. It is not live until exported and committed.":
    "本地草稿已保存在此设备上。导出并提交前不会生效。",
  "The working copy matches the repository. Local edits stay on this device until exported and committed.":
    "工作副本与仓库一致。本地修改仅保存在此设备上，导出并提交后才会生效。",
  "To go live: export routes.json, commit it as config/routes.json, then wait for the next scheduled scan.":
    "要正式生效：导出 routes.json，作为 config/routes.json 提交，然后等待下一次定时采集。",
  "Observed fares are not live bookable quotes. This atlas stores observations, not reservations.":
    "观测票价不是实时可预订报价。本图集只存储观测，不处理预订。",
  "Map: Natural Earth · Airports: OurAirports":
    "地图：Natural Earth · 机场坐标：OurAirports",
  "ATLAS CREDITS": "图集来源",
  "TERMINAL-FREE. MAP-FIRST. OBSERVED-ONLY.": "告别终端 · 地图优先 · 只重观测",
  "{count} ROUTES": "共 {count} 条航线",
  "{count} ROUTE": "共 {count} 条航线",
  "{count} ACTIVE": "活跃 {count} 条",
  "{count} route(s) not plotted — airport coordinates unavailable.":
    "有 {count} 条航线未绘制——缺少机场坐标。",
  "Airport coordinate data unavailable. Routes remain listed below.":
    "机场坐标数据不可用。航线仍列在下方。",

  "REZE ANALYTICS": "REZE 分析",
  "Price Intelligence": "价格分析",
  "Observed fares over time, with the target line in view. Built only from stored observations.":
    "按时间查看观测票价，并把目标价放在视野里。只使用已存储的观测。",
  "NO OBSERVED FARES YET": "尚无观测票价",
  "The trace starts with the first scan.": "价格轨迹从第一次采集开始。",
  "Once a monitored route completes a collection, its observed fares appear here. No synthetic series are generated.":
    "当监测航线完成一次采集后，观测票价会出现在这里。不生成任何合成数据。",
  "Open full route": "打开完整航线",
  "OPEN FULL ROUTE": "打开完整航线",
  "Price trace for {origin} to {destination}": "{origin} 至 {destination} 的价格轨迹",
  "OBSERVED FARES — NOT A CURRENTLY BOOKABLE QUOTE":
    "观测票价 — 不是当前可预订报价",
  "Awaiting first scan": "等待首次采集",
  "AWAITING FIRST SCAN": "等待首次采集",
  "LATEST SCAN FAILED": "最近采集失败",
  "Awaiting fare": "等待报价",
  "TRAVEL DATE": "出行日期",
  "No observed fare has been recorded yet. FLIGHTLY will plot the first fare as soon as a collection succeeds.":
    "尚未记录观测票价。首次成功采集后，FLIGHTLY 会绘制第一条价格轨迹。",

  "FLIGHT ATLAS": "航线图集",
  "YOUR PERSONAL ROUTE NETWORK": "你的个人航线网络",
  "YOUR MAP IS WAITING.": "你的地图正在等待。",
  "Start tracking your first route.": "开始追踪第一条航线。",
  "Add a destination and let FLIGHTLY watch the price for you.":
    "添加目的地，让 FLIGHTLY 替你盯住票价。",
  "Add Your First Route": "添加第一条航线",
  "Route preview": "航线预览",
  "Open route dossier for {route}": "打开 {route} 的航线档案",
  "Interactive route atlas": "交互式航线图集",
  "Selected route": "所选航线",
  "Monitored route": "监测航线",
  "Paused route": "已暂停航线",
  "PLOTTING ROUTES": "正在绘制航线",
  "Base map": "底图",
  "Zoom in": "放大",
  "Zoom out": "缩小",
  "Zoom in (Ctrl + wheel)": "放大（Ctrl + 滚轮）",
  "Zoom out (Ctrl + wheel)": "缩小（Ctrl + 滚轮）",
  "Reset map view": "重置地图视图",
  "Drag to explore": "拖动浏览",

  "HOW IT WORKS": "工作方式",
  "An atlas of your own.": "属于你的图集。",
  "Pick a route.": "选一条航线。",
  "Choose an airport pair and the date you care about.":
    "选择出发/到达机场和你关心的日期。",
  "FLIGHTLY does the looking.": "FLIGHTLY 替你看价格。",
  "Scheduled scans record observed fares in your own atlas.":
    "定时采集会把观测票价记录到你的图集里。",
  "Read the pattern.": "读懂价格走势。",
  "Follow the price trace and set a target when you're ready.":
    "查看价格轨迹，准备好后设置目标价。",
  "Manage routes": "管理航线",
  "Full analysis": "完整分析",
  "ROUTE DOSSIER": "航线档案",
  "Route Dossier": "航线档案",
  "This route is not on the map.": "这条航线已不在地图上。",
  "Return to routes": "返回航线",
  "Back to atlas": "返回图集",
  "Back to routes": "返回航线",
  "Return date": "返回日期",
  "VS PREV": "较上次",
  "View on atlas": "在地图中查看",
  "Optional": "可选",
  Identity: "标识",
  "The itinerary": "行程",
  "Fare & monitoring": "票价与监测",
  "NEW DESTINATION": "新目的地",
  "Taiyuan → Fuzhou": "太原 → 福州",
  "This route is saved to your local working copy. Export routes.json and commit it to start automatic monitoring.":
    "这条航线会保存到本地工作副本。导出 routes.json 并提交后才会开始自动监测。",

  "COLLECTION JOURNAL": "采集日志",
  "{count} RECORD": "记录 {count} 条",
  "{count} RECORDS": "记录 {count} 条",

  // FLIGHTLY × REZE — cinematic night edition
  "VOL. 01 · SKY NOTES": "第 01 卷 · 云上手记",
  "Every departure,": "让每一次出发，",
  "a better fare.": "都遇见更好的价格。",
  "Track your routes. Find your moment.": "记录你的航线，遇见属于你的出发时刻。",
  "FLIGHTLY keeps a quiet, observed record of the fares you are watching. Real scheduled scans only — no forecasts, no invented prices, no booking.":
    "FLIGHTLY 安静地记录你关注的每一条航线与每一次真实观测。没有预测，没有虚构票价，也不提供订票。",
  "EXPLORE ROUTES": "探索航线",
  "READ PRICE NOTES": "阅读价格分析",
  "VIEW LIVE ATLAS": "查看实时航线图集",
  "Every route keeps its own observed fare history.":
    "每条航线都保留自己真实的观测票价轨迹。",
  "Switch routes, open the dossier, or read the full fare trace.":
    "切换航线、打开航线档案，或查看完整票价轨迹。",
  "REZE'S NOTE": "蕾塞手记",
  "REZE'S READ": "蕾塞读价",
  "REZE, the FLIGHTLY sky navigator": "蕾塞，FLIGHTLY 的空之领航员",
  "REZE / SKY NAVIGATOR": "蕾塞 / 空之领航员",
  "SKY NAVIGATOR": "空之领航员",
  "REZE is opening the atlas…": "蕾塞正在展开图集…",
  "Reading real routes, observations and airport notes.":
    "正在读取真实航线、观测记录与机场手记。",
  "REZE is reading the fare notes.": "蕾塞正在读票价手札。",
  "REZE is sorting your route journal.": "蕾塞正在整理航线手账。",
  "This page is still blank — waiting for the first boarding pass.":
    "这一页还空着，等第一张登机牌。",
  "LIVE ATLAS": "实时航线图集",
  "ROUTE LEDGER": "航线手账",
  "PRICE NOTES": "票价手札",
  "A quiet atlas of observed fares.": "一本只记录真实观测票价的安静图集。",
  "Drag to explore the atlas. Every route and fare below is a real observation.":
    "拖动探索图集。下方每一条航线与票价都来自真实观测。",
  "BOARDING PASS": "登机牌",
  "DEPARTS": "出发",
  "OBSERVED": "观测",
  "STATUS": "状态",
  "FARE": "票价",
  "NOT BOOKABLE": "非可订报价",
  "OBSERVED FARES · NOT BOOKABLE": "观测票价 · 非可订报价",
  "VIEW ROUTE": "查看航线",
  "LIVE ROUTES": "监测中航线",
  "LATEST OBSERVATION": "最近观测",
  "LOWEST OBSERVED": "当前最低",
  "ROUTE WATCH": "航线守候",
  "THE FIRST BOARDING PASS": "第一张登机牌",
  "REZE's read: {route} last printed {price}, {change} vs the previous observation.":
    "蕾塞读价：{route} 最近观测 {price}，较上次 {change}。",
  "REZE's read: {route} has {count} observations on file; latest {price}.":
    "蕾塞读价：{route} 已记录 {count} 次观测，最新 {price}。",
  "REZE's read: {route} has one observation on file; latest {price}.":
    "蕾塞读价：{route} 已记录 1 次观测，最新 {price}。",
  "REZE's read: {route} latest {price}, {change} vs previous; range {low} – {high}.":
    "蕾塞读价：{route} 最新 {price}，较上次 {change}；区间 {low} – {high}。",
  "REZE's read: {route} latest {price}; range {low} – {high} across {count} observations.":
    "蕾塞读价：{route} 最新 {price}；{count} 次观测的区间为 {low} – {high}。",
  "REZE's read: {route} is waiting for its first successful scan.":
    "蕾塞读价：{route} 还在等第一次成功扫描。",
  "No trend yet — one successful scan is on file.":
    "暂时只有 1 次成功观测，还不足以形成趋势。",
  "The journal only records what was actually observed.":
    "手札只记录已经真实发生的观测。",
  "REZE is checking the route journal.": "蕾塞正在检查这份航线手账。",
  "The fare pages are still blank.": "票价手札还是空白的。",
  "REZE is waiting for the next real scan.": "蕾塞正在等下一次真实扫描。",
  "Your first boarding pass is waiting.": "你的第一张登机牌正在等你。",
  "Add a route or import routes.json to begin the journal.":
    "添加一条航线，或导入 routes.json，开始这本手札。",
  "No routes are on the desk yet.": "桌上还没有航线。",
  "Add an airport pair, or import routes.json to start this journal.":
    "添加一组机场，或导入 routes.json，开始这本手札。",
  "REZE is ready when you are.": "你准备好了，蕾塞就出发。",
  "REZE's reading": "蕾塞的读价",
  "Reading the latest observed fares — not a forecast.":
    "读的是最近一次真实观测，不是预测。",
  "The route cards, targets and local working copy are real. Nothing is live until exported and committed.":
    "航线卡片、目标价与本地工作副本都是真实配置；导出并提交前不会生效。",
  "WATCHED BY REZE": "蕾塞正在守候",
  "FROM": "出发地",
  "TO": "目的地",
  "ORIGINAL CHARACTER": "原创角色",
  // ── FLIGHTLY × REZE — REZE EDITION (Vol. 03) ───────────────────────
  "REZE EDITION": "蕾塞版",
  "REZE EDITION · REEL 01": "蕾塞版 · 第 01 卷",
  "Reze, the FLIGHTLY sky navigator": "蕾塞，FLIGHTLY 的空之领航员",
  "Reze reads the stored curve. No forecast, no invented point — only what the scans recorded.":
    "蕾塞读的是已存曲线。没有预测，没有虚构点，只有扫描真实记录下来的数据。",
  "Every route is a file in Reze's night archive. She checks the papers; the collector checks the fares.":
    "每条航线都是蕾塞夜航档案里的一份文件。她核对档案，采集器记录票价。",
  "SELECTED ROUTE": "所选航线",
  "HISTORY": "历史记录",
  "OBSERVATION ARCHIVE": "观测档案",
  "Every observed fare and collector run below is a stored record. No synthetic rows are added.":
    "下面的每一次观测票价与采集运行都是已存记录，没有合成行。",
  "Every row is a stored observation or a real collector run.":
    "每一行都是已存观测或真实采集记录。",
  "PRICE ALERT": "票价预警",
  "TARGET REACHED": "已触及目标",
  "FARE DROPPED": "票价回落",
  "FARE ROSE": "票价上扬",
  "HOLDING STEADY": "价格持平",
  "AWAITING A FRESH OBSERVATION": "等待下一次观测",
  "The current observation is at or below your target.":
    "当前观测价已达到或低于你的目标价。",
  "The fare is down {change} vs the previous observation.":
    "较上一次观测下降 {change}。",
  "The fare is up {change} vs the previous observation.":
    "较上一次观测上涨 {change}。",
  "No change since the previous observation.": "与上一次观测持平。",
  "Only one stored observation so far — not enough for a direction.":
    "目前只有一次已存观测，尚不足以判断方向。",
  "Target: {target} · current: {price}": "目标价 {target} · 当前 {price}",
  "No target set yet.": "尚未设置目标价。",
  "Set a target": "设置目标价",
  "Reze's tip is a reading of stored data, not a prediction.":
    "蕾塞的提醒只是读已存数据，不是预测。",
  "{route} last printed {price}, {change} vs the previous observation.":
    "{route} 最近观测 {price}，较上次 {change}。",
  "{route} has one observation on file; latest {price}.":
    "{route} 已记录 1 次观测，最新 {price}。",
  "{route} has {count} observations on file; latest {price}.":
    "{route} 已记录 {count} 次观测，最新 {price}。",
  "{route} is waiting for its first successful scan.":
    "{route} 还在等第一次成功扫描。",
  "{route} latest {price}, {change} vs previous; range {low} – {high}.":
    "{route} 最新 {price}，较上次 {change}；区间 {low} – {high}。",
  "{route} latest {price}; range {low} – {high} across {count} observations.":
    "{route} 最新 {price}；{count} 次观测的区间为 {low} – {high}。",

  // ── FLIGHTLY × REZE — REZE NIGHT FLIGHT (V2) ───────────────────────
  "REZE NIGHT FLIGHT": "蕾塞夜航",
  "A SUMMER FILM IN FARES": "写在票价里的夏日电影",
  "REZE / レゼ — on the record.": "蕾塞 / レゼ —— 留档。",
  "The clouds are still warm. The next flight is already waiting for her.":
    "夏末的云还没散，下一班航班已经在等她。",
  "Sea air, passing clouds and a fare worth waiting for. Reze keeps watch over your routes while real scheduled scans record every observed price in this night-flight journal — no forecasts, no booking.":
    "海风、云层与一张值得等待的机票。蕾塞替你看守航线，真实定时扫描把每一次观测写进这本夜航手札——不预测，也不订票。",
  "A personal, non-commercial fan film journal — unofficial":
    "个人非商业同人手账 · 非官方",
  "NOW BOARDING": "正在候机",
  "OBSERVED FARES": "真实观测",
  "LIVE FROM THE LEDGER": "来自观测手账",
  "Official post-release visual · REZE-003": "官方公开后视觉 · REZE-003",
  "Reze by the sea with a red flower — official post-release visual":
    "海边的蕾塞与红花 —— 官方公开后视觉",
  "A personal night-flight fare journal and route atlas, kept like a summer film. Real scans only — no forecasts, no invented fares, no booking.":
    "一本像夏日电影一样被保存的个人夜航票价手账与航线图集。只记录真实扫描——不预测，不虚构票价，也不提供订票。",
  "Fan-made and non-commercial. Reze (Chainsaw Man) © Tatsuki Fujimoto / Shueisha. Not affiliated with or endorsed by the rights holders.":
    "非官方、非商业同人作品。蕾塞（《电锯人》）© 藤本树 / 集英社。与权利方无关联，也未获其背书。",
  "DATA IS WRITTEN BY SCHEDULED COLLECTORS.": "数据由定时采集器写入。",
  "OBSERVED FARES, NOT BOOKABLE QUOTES.": "真实观测票价，非可订报价。",
  "History, kept like a roll of film.": "历史，像一卷胶片一样被收好。",
  "Official final poster of the Chainsaw Man Reze Arc film, REZE-302":
    "《电锯人 蕾塞篇》官方正式海报，REZE-302",
  "Reze holding a flower and smiling, from a fan illustration by @kvwj9j":
    "蕾塞手持花微笑，来自 @kvwj9j 的同人插画",
  "Reze in a daytime side pose, from a fan illustration by @winterrlark":
    "白天侧身的蕾塞，来自 @winterrlark 的同人插画",
  "Reze reacting to a price alert — selected fan or official still":
    "蕾塞对票价提醒的回应 —— 所选同人或官方定格",
  "The film is still running between the fares. Official final poster — 劇場版『チェンソーマン レゼ篇』.":
    "电影在票价之间继续放映。官方正式海报 —— 劇場版『チェンソーマン レゼ篇』。",
  "Primary": "主导航",
  "Primary mobile": "移动端导航",

};

const I18nContext = createContext<I18nValue | null>(null);

function interpolate(template: string, vars?: Vars): string {
  if (!vars) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key];
    return value === undefined ? match : String(value);
  });
}

function initialLanguage(): Language {
  if (typeof window === "undefined") {
    return "en";
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "zh" || stored === "en") {
      return stored;
    }
  } catch {
    // localStorage can be unavailable in privacy-restricted contexts.
  }
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  setFormatLanguage(language);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage failures; the language still works for this session.
    }
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title =
      language === "zh"
        ? "FLIGHTLY × REZE — 蕾塞夜航手札"
        : "FLIGHTLY × REZE — REZE NIGHT FLIGHT";
  }, [language]);

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const template =
        language === "zh" ? rezeZh[key] ?? zh[key] ?? key : key;
      return interpolate(template, vars);
    },
    [language],
  );

  const plural = useCallback(
    (count: number, one: string, other: string, vars?: Vars) =>
      t(count === 1 ? one : other, { ...vars, count }),
    [t],
  );

  const value = useMemo<I18nValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage: () =>
        setLanguage((current) => (current === "zh" ? "en" : "zh")),
      t,
      plural,
    }),
    [language, plural, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return value;
}

export function translateDataError(
  message: string,
  t: (key: string, vars?: Vars) => string,
): string {
  const network = message.match(/^Network request failed for (.+)$/);
  if (network) {
    return t("Network request failed for {file}", { file: network[1] });
  }
  const http = message.match(/^Could not load (.+) \(HTTP (\d+)\)$/);
  if (http) {
    return t("Could not load {file} (HTTP {status})", {
      file: http[1],
      status: http[2],
    });
  }
  const read = message.match(/^Could not read (.+)$/);
  if (read) {
    return t("Could not read {file}", { file: read[1] });
  }
  const jsonl = message.match(/^Invalid JSONL in (.+) at line (\d+)$/);
  if (jsonl) {
    return t("Invalid JSONL in {file} at line {line}", {
      file: jsonl[1],
      line: jsonl[2],
    });
  }
  const json = message.match(/^Invalid JSON in (.+)$/);
  if (json) {
    return t("Invalid JSON in {file}", { file: json[1] });
  }
  const shape = message.match(/^Unexpected shape in (.+)$/);
  if (shape) {
    return t("Unexpected shape in {file}", { file: shape[1] });
  }
  return t(message);
}

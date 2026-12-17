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
  "PERSONAL FLIGHT MONITOR": "个人航班监测",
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
  "FLIGHTLY Terminal 02 overview": "FLIGHTLY 终端 02 总览",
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
  "TERMINAL 02 / CONTROL": "终端 02 / 控制",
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

  // Analytics
  "FARE ANALYTICS / TERMINAL 02": "票价分析 / 终端 02",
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
  "TERMINAL 02 · PERSONAL USE · NO ACCOUNT · NO TOKEN IN BROWSER":
    "TERMINAL 02 · 个人使用 · 无账户 · 浏览器无令牌",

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
      language === "zh" ? "FLIGHTLY — 终端 02" : "FLIGHTLY — Terminal 02";
  }, [language]);

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const template = language === "zh" ? zh[key] ?? key : key;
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

import type { Language } from "../i18n";

export interface Airport {
  iata: string;
  city: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  type: string;
  scheduled: boolean;
}

export type AirportCatalog = Map<string, Airport>;

let catalogCache: AirportCatalog | null = null;
let catalogPromise: Promise<AirportCatalog> | null = null;

export function loadAirportCatalog(): Promise<AirportCatalog> {
  if (catalogCache) {
    return Promise.resolve(catalogCache);
  }
  if (!catalogPromise) {
    catalogPromise = import("../data/airports.json")
      .then((module) => {
        const entries = module.default as Airport[];
        const catalog = new Map<string, Airport>();
        for (const airport of entries) {
          catalog.set(airport.iata, airport);
        }
        catalogCache = catalog;
        return catalog;
      })
      .catch((error) => {
        catalogPromise = null;
        throw error;
      });
  }
  return catalogPromise;
}

// These are municipality overrides for airports whose OurAirports city label is
// the airport's suburb rather than the city travellers recognise. Coordinates
// always come from the airport catalog; only the display city is adjusted.
const CITY_OVERRIDES: Record<string, string> = {
  NRT: "Tokyo",
  HND: "Tokyo",
  TPE: "Taipei",
  TSA: "Taipei",
  KIX: "Osaka",
  ITM: "Osaka",
  ICN: "Seoul",
  GMP: "Seoul",
  PVG: "Shanghai",
  SHA: "Shanghai",
  PEK: "Beijing",
  PKX: "Beijing",
  CAN: "Guangzhou",
  SZX: "Shenzhen",
  HKG: "Hong Kong",
  MFM: "Macau",
  SIN: "Singapore",
  BKK: "Bangkok",
  DMK: "Bangkok",
  KUL: "Kuala Lumpur",
  TYN: "Taiyuan",
  FOC: "Fuzhou",
  SJW: "Shijiazhuang",
  WUH: "Wuhan",
  XMN: "Xiamen",
  FRA: "Frankfurt",
  FCO: "Rome",
  SCL: "Santiago",
};

const CITY_ZH: Record<string, string> = {
  Beijing: "北京",
  Shanghai: "上海",
  Guangzhou: "广州",
  Shenzhen: "深圳",
  Chengdu: "成都",
  Chongqing: "重庆",
  Hangzhou: "杭州",
  Nanjing: "南京",
  Xiamen: "厦门",
  "Xi'an": "西安",
  Wuhan: "武汉",
  Tianjin: "天津",
  Qingdao: "青岛",
  Dalian: "大连",
  Shenyang: "沈阳",
  Harbin: "哈尔滨",
  Kunming: "昆明",
  Changsha: "长沙",
  Zhengzhou: "郑州",
  Jinan: "济南",
  Sanya: "三亚",
  Haikou: "海口",
  Urumqi: "乌鲁木齐",
  Lhasa: "拉萨",
  Lanzhou: "兰州",
  Ningbo: "宁波",
  Wenzhou: "温州",
  Hefei: "合肥",
  Guiyang: "贵阳",
  Nanning: "南宁",
  Taiyuan: "太原",
  Fuzhou: "福州",
  Shijiazhuang: "石家庄",
  Taipei: "台北",
  Kaohsiung: "高雄",
  "Hong Kong": "香港",
  Macau: "澳门",
  Macao: "澳门",
  Tokyo: "东京",
  Osaka: "大阪",
  Nagoya: "名古屋",
  Sapporo: "札幌",
  Fukuoka: "福冈",
  Seoul: "首尔",
  Busan: "釜山",
  Bangkok: "曼谷",
  Phuket: "普吉",
  Singapore: "新加坡",
  "Kuala Lumpur": "吉隆坡",
  Jakarta: "雅加达",
  Manila: "马尼拉",
  Hanoi: "河内",
  "Ho Chi Minh City": "胡志明市",
  Dubai: "迪拜",
  Doha: "多哈",
  Istanbul: "伊斯坦布尔",
  London: "伦敦",
  Paris: "巴黎",
  Frankfurt: "法兰克福",
  Rome: "罗马",
  Santiago: "圣地亚哥",
  Amsterdam: "阿姆斯特丹",
  "New York": "纽约",
  "Los Angeles": "洛杉矶",
  "San Francisco": "旧金山",
  Sydney: "悉尼",
  Melbourne: "墨尔本",
  Auckland: "奥克兰",
};

function cleanCity(value: string): string {
  return value
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function airportCity(airport: Airport, language: Language): string {
  const base =
    CITY_OVERRIDES[airport.iata] || cleanCity(airport.city) || airport.name;
  if (language === "zh") {
    return CITY_ZH[base] ?? base;
  }
  return base;
}

export function airportByCode(
  catalog: AirportCatalog | null,
  code: string | null | undefined,
): Airport | null {
  if (!catalog || !code) {
    return null;
  }
  return catalog.get(code.trim().toUpperCase()) ?? null;
}

export function airportLabel(
  airport: Airport,
  language: Language,
): string {
  const city = airportCity(airport, language);
  return language === "zh" ? `${airport.iata} / ${city}` : `${airport.iata} / ${city.toUpperCase()}`;
}

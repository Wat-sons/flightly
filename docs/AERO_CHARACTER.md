# AERO — 空之领航员 / Sky Navigator

FLIGHTLY / AERIAL JOURNAL 的原创角色与价格分析助手。AERO 不属于任何既有动漫 IP；脸型、发型、制服、耳机、配色与道具均由本项目统一设定，并由同一份矢量定义生成全部状态。

角色设定表：[AERO character sheet PNG](screenshots/aero-character-sheet.png) · [SVG 原稿](../public/anime/aero/aero-character-sheet.svg)

![AERO character sheet](screenshots/aero-character-sheet.png)

## 1. 角色身份

| 项目 | 设定 |
| --- | --- |
| 姓名 | AERO（空之领航员） |
| 身份 | FLIGHTLY 的旅行领航员与票价分析助手 |
| 性格 | 聪明、亲切、略带活泼；说话克制，不替用户做决定 |
| 视觉气质 | 日系商业插画 / 轻小说封面 / 航空旅行杂志；不低幼、不性感化 |
| 比例 | 青年女性，头身比接近正常插画比例；非 Q 版 |
| 标志动作 | 侧身看向舷窗外的天空；手边总有一张登机牌或航线手记 |

## 2. 视觉锁定（所有状态一致）

### 脸与头发

- 银蓝色及肩发，发尾呈柔和波浪；后侧低编发，金色发绳固定
- 头顶一根小呆毛（ahoge）
- 清透的青蓝色眼睛；微笑时轻轻眯起，专注时眉形略收
- 肤色暖白，脸颊带极淡的珊瑚色红晕

### 制服

- 白色航空制服外套，午夜蓝翻领与肩章
- 肩章三道金色条纹；左胸金色翼形徽章，三枚金色纽扣
- 白色衬衫 + 珊瑚色领结/飘带（金色结心）
- 胸前口袋插一张奶油色登机牌，印有 AERO / FLIGHTLY
- 白色航空耳机：头带与耳罩为白/午夜蓝，金色翼形标识，珊瑚色麦克风头

### 配色

| 用途 | 色值 |
| --- | --- |
| 发色高光 / 中间 / 阴影 | `#EDF7FC` → `#C7DFEE` → `#7FA4C4` |
| 肤色 / 阴影 / 红晕 | `#FFF4EC` / `#F5CBBA` / `#F4A995` |
| 制服白 / 阴影 | `#FFFEFB` / `#EDE3D4` |
| 午夜蓝 | `#263B55` |
| 珊瑚 | `#F29B87`（软） / `#D97764`（深） |
| 晨光金 | `#F3D38A` / `#D9B35F` |
| 眼睛 | `#2B657C` → `#579FAF` → `#A6DEE0` |

## 3. 五个状态

| 状态 | 文件 | 使用位置 | 表情 / 道具 / 天空 |
| --- | --- | --- | --- |
| **Welcome** | [`welcome.svg`](../public/anime/aero/welcome.svg) | Overview 首屏 Hero | 侧脸微笑，舷窗外日落；波音舷窗、云海、远机翼与虚线航线；登机牌在口袋中。真实航班登机牌作为 HTML 贴纸叠加在画面上（显示真实的航线、日期、当前观测价与状态） |
| **Searching** | [`searching.svg`](../public/anime/aero/searching.svg) | Route Studio 页头 | 神情专注；窗外雷达扫描弧与航线地图、放大镜、折叠手账；用于“整理航线手账” |
| **Analyzing** | [`analyzing.svg`](../public/anime/aero/analyzing.svg) | Analytics 分析助手卡片 | 手边是手账本与铅笔、罗盘星；用于“读票价手札”；卡片角上有轻量旋转雷达（CSS，可被 reduced-motion 关闭） |
| **Waiting** | [`waiting.svg`](../public/anime/aero/waiting.svg) | Boot 加载舞台、ATLAS OFFLINE 错误屏 | 闭眼安静等待，手边纸杯热饮与蒸汽；柔和的晨光天空；表示“正在读真实数据” |
| **Empty** | [`empty.svg`](../public/anime/aero/empty.svg) | 无航线地图空态、航线工作室空态、Analytics 无数据、图表无观测 | 温和的浅笑；纸飞机、空白登机牌；淡蓝晨空；表示“这一页还空着” |

所有状态均从 [`scripts/generate-aero-assets.mjs`](../scripts/generate-aero-assets.mjs) 的同一套脸、头发、制服与配色定义生成；`AERO_PREVIEW=1 node scripts/generate-aero-assets.mjs` 会额外输出透明底的角色测试稿到 `.tmp/aero-preview/`。

## 4. 使用规则

- AERO 只出现在：首页 Hero、Boot 加载、Route Studio 页头、Analytics 分析助手、空状态、错误屏与角色设定表。
- 不把 AERO 放进折线图、表格、按钮、每一张卡片或每个页面角落。
- 大尺寸只用于 Hero；分析助手使用 96–144px 方形图；空态与 Boot 使用中等尺寸。
- 不改变脸型、发色、制服、耳机与珊瑚/金/午夜蓝配色；不为某一状态另画一套人物。
- 不使用低幼 Q 版、过度性感化、夸张表情或任何既有动漫角色特征。
- 角色图是辅助说明，所有状态都必须同时有文字说明与真实数据；单价、日期、观测时间、状态永远来自 `data/`。
- 装饰图使用 `alt="" aria-hidden="true"`；分析助手图使用 `alt="AERO，FLIGHTLY 的空之领航员"`。

## 5. 声音

AERO 的文字是“读价”，不是预测，也不是营销：

- 只陈述已存储的观测：最新价、与上次的变化、区间、样本数。
- 没有历史时说“还在等第一次成功扫描”，不补趋势。
- 不使用“抄底”“必涨”“最佳购买时机”等承诺性表达。
- 例句：
  - “AERO 读价：TYN → FOC 最近观测 CN¥560.00，较上次 −7.1%。”
  - “AERO 读价：TYN → FOC 已记录 1 次观测，最新 CN¥560.00。”
  - “AERO 读价：TYN → FOC 还在等第一次成功扫描。”

## 6. 资源与目录

```text
public/
  anime/
    aero/
      welcome.svg
      searching.svg
      analyzing.svg
      waiting.svg
      empty.svg
      aero-character-sheet.svg
    illustrations/
      sky/
        clouds-soft.svg
        sun-halo.svg
      airport/
        route-stamp.svg
        tyn.svg  foc.svg  wuh.svg  xmn.svg  sjw.svg
    icons/
      plane.svg  compass.svg  wing.svg
```

- 资源全部为自制 SVG（矢量、轻量、可缩放）；没有混用外部插画或不同画风的素材。
- Vite 的 `publicDir` 仍是 `data/`（采集器写入的数据根）；`public/` 由 [`vite.config.ts`](../vite.config.ts) 的 `journalPublicDir` 插件在 dev 中提供、在 build 后复制到 `dist/`。
- Boot 舞台会把 `waiting.svg` 内联进 `index.html`（构建时由 `inlineAeroBootArt` 插件注入），因此 AERO 在首帧即可显示，不等待额外图片请求。
- 引用路径统一通过 [`src/lib/assets.ts`](../src/lib/assets.ts) 的 `assetUrl()`，保证 GitHub Pages 相对路径正确。

## 7. 与其他视觉资产的关系

- 目的地印章（TYN / FOC / WUH / XMN / SJW）使用同一套午夜蓝 + 珊瑚 + 金色线条，作为机场代码旁的“城市小插画”。
- Hero 的舷窗、云层、日落与 AERO 的暖色轮廓光共享同一套天空色；数据面板继续保持午夜蓝，形成“白天手札 / 夜晚数据”的对比。
- AERO 与 AERIAL JOURNAL 字标、登机牌、邮戳、城市印章共同构成品牌记忆点，而不是单独贴在 Dashboard 上的角色。

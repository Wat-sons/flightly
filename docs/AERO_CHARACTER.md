# AERO — 空之领航员 / Sky Navigator

FLIGHTLY / AERIAL JOURNAL 的原创角色与价格分析助手。AERO 不属于任何既有动漫 IP；脸型、发型、制服、耳机、配色与道具按本设定统一，五个状态共享同一角色与同一张主视觉。

角色设定表：[AERO character sheet PNG](screenshots/aero-character-sheet.png)

![AERO character sheet](screenshots/aero-character-sheet.png)

## 0. 版本说明（Vol. 02.1，2026-12-24）

- **Vol. 01（12-21）**：浅蓝发、珊瑚领结的扁平矢量角色，被反馈“太糖”。
- **Vol. 02（12-22）**：按用户参考构图重做为日系商业插画。但承担 Boot 的等待图来自另一张单独生成的侧脸主视觉，用户反馈：**“加载动画的女角色太成熟了，而且进入主页的女角色和加载的角色画风还不一样”**。
- **Vol. 02.1（12-24）**：**废弃第二张侧脸母版**。五个运行时状态全部从同一张 `welcome-master.webp` 裁切——同一张脸、同一年龄感、同一画风。同时把角色年龄感从“二十多岁后半 / 成年御姐”回调到**二十岁出头的年轻领航员**：清爽、有朝气、从容，但不低幼、不甜腻。Boot 现在看到的就是主页上的同一位 AERO。

## 1. 角色身份

| 项目 | 设定 |
| --- | --- |
| 姓名 | AERO（空之领航员） |
| 身份 | FLIGHTLY 的旅行领航员与票价分析助手 |
| 年龄感 | **二十岁出头的年轻女性**（VLM 读图：late teens / early twenties）；不是 30 岁感的成熟御姐，也不是 Q 版小孩 |
| 气质 | 清爽、朝气、聪慧、从容；亲切但不甜腻，不卖萌 |
| 视觉气质 | 精致日系商业插画 / 青春航空电影主视觉 / 旅行杂志；笔触柔和、光影清透；不低幼、不性感化 |
| 标志动作 | 坐在机场舷窗边望向蓝天与跑道，手里拿着登机牌 |

## 2. 视觉锁定（所有状态一致）

### 脸与头发

- 长而浓密的**深栗棕发**（`#4A2A20` 基色，发梢带橙色阳光挑染），侧分刘海，自然微卷
- **暖琥珀棕眼睛**，眼神明亮、沉静；表情自然微笑/专注
- 暖白肤色，自然淡阴影；不做大面积腮红、星星眼或糖果高光
- 一侧耳垂有蓝金小耳饰

### 制服与道具

- 白色航空夹克，**海军蓝翻领、袖口与内搭**；金色翼形纽扣
- 脖子/肩上挂**白色头戴式耳机**：白色耳罩 + 深蓝内衬
- 手持奶油白**登机牌**（原创插画道具；真实票价、航线与日期始终由页面 HTML 与 `data/` 提供）
- 背景：大型飞机舷窗、机场航站楼与塔台、跑道、客机、明亮蓝天与积云

### 配色（Vol. 02.1）

| 用途 | 色值 |
| --- | --- |
| 天空 / 舷窗蓝 | `#CDEAFC` |
| 云白 / 纸白 | `#FFFFFF` / `#F7FBFF` |
| 海军蓝（文字、面板） | `#17283F` |
| 日落橙（强调 / CTA） | `#D9652F`（功能）/ `#F17F45`（插画高光） |
| 晨光金 | `#F6D58B` |
| 发色 | `#4A2A20`（高光至 `#B5653F`） |
| 眼睛 | `#6B2E1F` → `#C46A43` |

> 早期设定中的银蓝发、珊瑚领结、金色发绳与糖水感腮红已移除；不回到粉红甜美/低幼路线。

## 3. 五个状态（全部来自同一母版）

| 状态 | 文件 | 使用位置 | 画面 / 文案 |
| --- | --- | --- | --- |
| **Welcome** | [`welcome.webp`](../public/anime/aero/welcome.webp) | Overview 首屏 Hero | 1344×768 主视觉：AERO 坐在机场舷窗边，手持登机牌，窗外是跑道、塔台与客机；右侧铺开，左侧渐隐进天空，给超大 FLIGHTLY 字标让位 |
| **Searching** | [`searching.webp`](../public/anime/aero/searching.webp) | Route Studio 页头 | 同一张主视觉的较紧裁切，专注望向窗外；用于“AERO 正在整理航线手账” |
| **Analyzing** | [`analyzing.webp`](../public/anime/aero/analyzing.webp) | Analytics 分析助手卡片 | 同一角色的近景裁切，手持登机牌；卡片角上有小雷达（CSS，可被 reduced-motion 关闭） |
| **Waiting** | [`waiting.webp`](../public/anime/aero/waiting.webp) | Boot 加载舞台、ATLAS OFFLINE 错误屏 | **不再使用独立侧脸母版**；与 Hero 同一位年轻 AERO（深栗棕长发、白/海军蓝制服、机场舷窗与登机牌），用于“AERO 正在展开图集…” |
| **Empty** | [`empty.webp`](../public/anime/aero/empty.webp) | 无航线地图空态、Route Studio 空态、Analytics 无数据、图表无观测 | 同一主视觉的舷窗/天空一侧；用于“这一页还空着” |

空态的统一语义：**页面上没有观测，不是角色没有出现**；插画不补造数据、不暗示预测。

## 4. 使用规则

- AERO 只出现在：Hero、Boot 加载、Route Studio 页头、Analytics 分析助手、空状态、错误屏、AERO 设定表。
- 不把 AERO 放进折线图、表格、每一张卡片或每个页面角落。
- 大尺寸只用于 Hero 与 Boot；分析助手使用 96–144px 方形图；空态使用中号方图。
- **任何新状态都必须从 `welcome-master.webp` 裁切，不得另生成一张脸或换一套画风。** 如未来引入新姿势，必须保证同一角色、同一画风、同一年龄感，并在设定表与文档中成对更新。
- 不使用低幼 Q 版、过度腮红、领结/蝴蝶结、爱心、星星贴纸、夸张表情或任何既有动漫角色特征；也不使用“御姐化 / 浓妆 / 长腿特写”的成熟化处理。
- 所有状态都必须配合文字说明与真实数据；单价、日期、观测时间、状态永远来自 `data/`。
- 装饰图使用 `alt="" aria-hidden="true"`；分析助手图使用 `alt="AERO，FLIGHTLY 的空之领航员"`。
- 动效保持克制：Hero 主视觉不弹跳、不漂浮；AERO 的小雷达仅出现在 analyzing 状态，reduced-motion 下停止。

## 5. 声音

AERO 的文字是“读价”，不是预测，也不是营销：

- 只陈述已存储的观测：最新价、与上次的变化、区间、样本数。
- 没有历史时说“还在等第一次成功扫描”，不补趋势。
- 不使用“抄底”“必涨”“最佳购买时机”等承诺性表达。
- 例句：
  - “AERO 读价：TYN → FOC 最近观测 CN¥560.00，较上次 0.0%。”
  - “AERO 读价：TYN → FOC 已记录 1 次观测，最新 CN¥560.00。”
  - “AERO 读价：TYN → FOC 还在等第一次成功扫描。”

## 6. 资源、来源与复现

```text
assets/aero/
  README.md                     来源、提示词、裁切说明
  source/
    welcome-master.webp         唯一母版 1344×768（AERO + 登机牌 + 机场舷窗）
public/anime/aero/
  welcome.webp                  1344×768
  searching.webp                640×640
  analyzing.webp                640×640
  waiting.webp                  640×640
  empty.webp                    640×640
scripts/prepare-aero-art.py     唯一母版 → 五个运行时状态（裁切/调色）
scripts/generate-aero-assets.mjs 仅生成城市印章、云、图标（旧矢量 AERO 研究保留于源码备查）
```

- **来源**：母版 `welcome-master.webp` 由 **FLUX.1-schnell**（公共 Hugging Face Space）依据本项目原创提示词生成于 2026-12-22；随后由 `scripts/prepare-aero-art.py` 裁切、调色为五个状态。用户提供的两张参考图只作为**构图与气质参考**（左侧大字标、右侧深发领航员、机场舷窗、蓝天、橙色强调）；没有复制、描摹或输入参考图。
- 2026-12-24 起，第二张 `profile-master.webp` 已从仓库移除；`waiting.webp` 改为 `welcome-master.webp` 裁切，五个状态同源同画风。
- 原始提示词、尺寸与裁切框见 [`assets/aero/README.md`](../assets/aero/README.md)。
- 资源全部是本地 WebP，运行时不请求任何图片服务。Hero 主视觉桌面端从右侧切入，Boot 的 `waiting.webp` 在构建时内联为 data URI（`vite.config.ts` 的 `inlineAeroBootArt`），首帧即显示。
- 引用路径统一通过 [`src/lib/assets.ts`](../src/lib/assets.ts) 的 `assetUrl()`，保证 GitHub Pages 相对路径正确。
- 设定表 PNG 位于 [`docs/screenshots/aero-character-sheet.png`](screenshots/aero-character-sheet.png)；它由同一组运行时图片与 Manrope / Noto Sans SC / IBM Plex Mono 排版生成。

## 7. 与其他视觉资产的关系

- 目的地印章（TYN / FOC / WUH / XMN / SJW）保留手绘双线印章语言，融入海军蓝 + 暖橙。
- 天空、云层、机场塔台剪影与 AERO 的橙蓝主视觉共享同一色域；数据面板保持海军蓝，形成“明亮天空 / 夜晚数据”的对比。
- 登机牌与航线信息条：**真实的航线、日期、观测价、观测时间与状态永远在 HTML 信息条里**，来自 `data/`；AERO 画面里手持的登机牌是原创插画道具，不承担数据展示。
- Hero 不再使用早期粉色登机牌叠卡、邮戳贴纸堆叠与大字衬线 + 粉橙双色标题；改为参考图方向：超大 FLIGHTLY 字标、AERIAL JOURNAL 细字距副标、粗体中文主标题、蓝色天空底、右侧年轻 AERO 机场舷窗主视觉、白色真实航线信息条。

## 8. 已知边界

- AERO 主视觉为 AI 辅助生成的原创插画（FLUX.1-schnell），不是照片级 3D 或手绘商业原画；五个状态是**同一张母版的不同裁切**，不是五套独立姿势——这是为保证年龄感与画风一致而做的取舍。
- 图像中握持的登机牌细字为插画纹理，不可作为数据阅读；所有真实信息以页面 HTML 与 `data/` 为准。
- 若未来替换母版，请保持：二十岁出头、深栗棕长发、白/海军蓝夹克、白色耳机、机场舷窗与橙蓝配色；从同一母版重出五个状态，并同步更新 `docs/screenshots/aero-character-sheet.png` 与主站真实截图。

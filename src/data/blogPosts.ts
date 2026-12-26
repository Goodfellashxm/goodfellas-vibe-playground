import type { BlogCategory, BlogPost } from '../types/site'

export const blogCategories: { id: 'all' | BlogCategory; label: string; code: string; desc: string }[] = [
  { id: 'all', label: '全部文章', code: 'ALL', desc: '“我们今天来看一下这 9 篇折腾记录……但我们持观望态度。”' },
  { id: '技术心得', label: '技术心得', code: 'TECH', desc: '“我本布衣，躬耕于暗室，不求闻达于 30MHz。”' },
  { id: '游戏娱乐', label: '游戏娱乐', code: 'PLAY', desc: '“我非常清楚这些路人房主在想什么，因为我经常伤害他们。”' },
  { id: '效率工具', label: '效率工具', code: 'TOOL', desc: '“先把脑子里的碎念都丢进星图浮尘池，反正纯本地离线，谁也别想吞我额度。”' },
  { id: '游记见闻', label: '游记见闻', code: 'TRIP', desc: '离开工位和暗室，去看看山路、海风与烟火人间。' },
  { id: '个人生活', label: '个人生活', code: 'LIFE', desc: '书桌、日常碎片与杂学爱好者的折腾随记。' },
  { id: '心情随笔', label: '心情随笔', code: 'MOOD', desc: '深夜冒出的零星念头，不急着下结论。' },
]

/**
 * 野路子游乐场 · 个人博客文章库（纯静态展示，无评论区与代码分发）
 * 当前收录 9 篇图文视频并茂的个人自研项目技术、娱乐与效率工具笔记；日后在数组中追加或通过站长后台即可扩展。
 */
export const blogPosts: BlogPost[] = [
  {
    id: 'emchub-offline-workbench',
    code: 'TECH-01',
    title: 'EMCHub：把 EMC 暗室随身工作台与双脉冲仿真装进手机',
    subtitle: 'Android™ 全离线工程工作台 · 24 个实时拓扑计算器、Si/SiC/GaN 双脉冲振铃仿真与排障基线评审',
    summary:
      '把 24 个实时电路拓扑计算器、Si/SiC/GaN 双脉冲仿真、公开法规限值参考与暗室排障树装进 Android™ 手机，断网也能算滤波、看振铃、出整改报告。',
    category: '技术心得',
    seriesBadge: 'EMC / 电路仿真',
    platformBadge: 'Android · React Native / Expo + SQLite',
    memeTag: '“无论如何，插损对比是80dB对60dB，优势在我！”',
    date: '2026-12-10',
    readTime: '6 分钟',
    location: '电波暗室',
    mood: '优势在我',
    tags: ['EMCHub', 'EMC', '双脉冲仿真', 'CISPR 25/32', '离线工具'],
    accent: 'emerald',
    coverImage: './media/screenshots/emchub/cover.jpg',
    video: {
      title: '1 分钟实机演示 EMCHub：把暗室排障与双脉冲仿真装进口袋',
      duration: '00:58',
      mp4Url: './media/videos/emchub-demo.mp4',
      posterUrl: './media/screenshots/emchub/cover.jpg',
      summary:
        'Android 16 实机录屏完整展示离线工作台、24 个实时拓扑计算器、Si/SiC/GaN 双脉冲振铃仿真、参考限值比对与排障诊断树。',
      chapters: [
        { time: '00:05', label: '离线随身工作台：电平换算、时钟表与基线评审' },
        { time: '00:16', label: 'Si/SiC/GaN 双脉冲仿真与 LC 滤波实时拓扑' },
        { time: '00:30', label: 'CISPR 32/25 参考限值与 8 类超标排障诊断树' },
        { time: '00:43', label: '实机计算特写：LC π 型参数与 400V 振铃游标' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/emchub/01.jpg',
        title: 'LC π 型滤波实时拓扑与参数计算',
        badge: '24 类计算器',
        caption:
          '输入源/负载阻抗与目标截止频率（如 50 Ω · 100 kHz），即时算出 L=159.155 μH、C1=C2=31.831 nF 并同步刷新电路拓扑标值。',
      },
      {
        src: './media/screenshots/emchub/02.jpg',
        title: '400V 双脉冲 VDS/VCE 阻尼振铃波形',
        badge: '双脉冲仿真',
        caption:
          '支持 Si/SiC/GaN/IGBT 工况配置与串联 RLC 自由振铃求解，手指点按图表即可拖动红色游标读取任意时刻（如 35 ns · 397.34 V）电压。',
      },
      {
        src: './media/screenshots/emchub/03.jpg',
        title: 'CISPR 32 / 25 离线参考限值速查',
        badge: '限值参考',
        caption:
          '全离线内置公开标准工程参考限值表，一键切换 Class A/B 传导 QP/AV 与辐射曲线，暗室断网照样算裕量。',
      },
      {
        src: './media/screenshots/emchub/04.jpg',
        title: '8 类超标排障诊断树与基线评审',
        badge: '暗室排障',
        caption:
          '按传导低频、时钟谐波、开关电源噪声等场景逐级定位整改方向，配套 42 条项目基线评审与 Markdown 报告导出。',
      },
    ],
    sections: [
      {
        heading: '一、为什么要攒一台“暗室随身工作台”？',
        paragraphs: [
          '进电波暗室摸底最怕三件事：屏蔽门一关手机彻底没信号、查一条标准限值或滤波公式翻文档翻到手酸、整改前后的实测照片和超标频点散落在聊天记录和相册里整理到崩溃。',
          'EMCHub 就是顺着一线 EMC 与硬件工程师的真实动线做出来的全离线随身工具——所有计算、限值参考、案例记录、整改标注照片全部存在本地 SQLite 里，不依赖网络，飞行模式下全功能照常跑。',
        ],
      },
      {
        heading: '二、四大核心模块设计拆解',
        paragraphs: [
          '整个应用按高频现场动作拆成了四块，重点追求“点两下出结果，数字和电路图同屏联动”：',
        ],
        bullets: [
          '24 个实时拓扑计算器：覆盖 dBm/dBµV/V 电平换算、屏蔽效能、RC/RL/LC（L / π / T 型）低通滤波、电容 ESL 自谐振、传输线与开关电源频谱折点，改完参数电路拓扑上的标值即时刷新。',
          '功率器件双脉冲仿真（DPT）：内置 Si MOSFET、SiC MOSFET、增强型 GaN 与 IGBT 典型工况模型，实时求解串联 RLC 自由振铃波形（VDS/VCE 与 ID/IC），支持手指拖动游标与示波器实测 CSV 叠图校核。',
          '离线法规限值速查：收录 CISPR 32/25/35、FCC Part 15、GB/T 9254、EN 55032 及车载 ISO 11452-4 / 7637-2 公开分类工程参考限值表，断网也能直接算超标裕量。',
          '暗室排障与基线评审：内置 8 类超标排障诊断树、时钟谐波反查、6 阶段 42 条项目基线评审规则以及现场照片标注，最终可一键导出规范的 Markdown 整改报告。',
        ],
        quote: '在暗室里每省下十分钟翻表和算公式的时间，就多十分钟焊磁环和压尖峰。',
      },
    ],
    notice: {
      title: '知识产权、个人自用与工程安全声明',
      content:
        '【知识产权与非商业声明】本文所述 EMCHub 为作者个人兴趣驱动的技术折腾与工程自用实验，仅作技术思路与实现效果分享；其原创软件代码、界面设计（GUI）、计算与仿真模块以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved），未对外开源或以任何开源协议授权，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站亦不提供任何源代码、安装包或对外服务分发，无任何商业化或盈利计划。\n【工程参考与高压安全免责】文中展示的标准限值参数、滤波拓扑计算与双脉冲振铃仿真结果仅供个人研发摸底与学习参考，不构成任何法规认证或合格评定结论；正式产品认证须以官方现行标准原文及具备资质的第三方检测实验室实测报告为准。开关电源与双脉冲实测涉及高电压、大电流及功率器件失效风险，任何实际硬件操作须由具备资质人员在严格电气安全防护条件下进行。\n【商标归属声明】Android™ 为 Google LLC 的商标；Infineon® 为 Infineon Technologies AG 的注册商标；Texas Instruments® 为 Texas Instruments Incorporated 的注册商标；Analog Devices® 为 Analog Devices, Inc. 的注册商标；Rohde & Schwarz® 为 Rohde & Schwarz GmbH & Co. KG 的注册商标；CISPR、FCC、ISO 等为各自标准组织的标识。本文及所述个人作品与上述任何企业或标准组织无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'pocketscan-virtual-emi-receiver',
    code: 'TECH-02',
    title: 'PocketScan：用原生 C++ NDK DSP 在手机里塞进一台虚拟 EMI 接收机',
    subtitle: '移动端虚拟 EMI 接收机与暗室链路仿真器 · PK/AV/QP 检波、DM/CM 差共模分离与 Zero Span 听音辨源',
    summary:
      '在 Android™ 手机与折叠屏上模拟实验室 CE/RE 测试链路与虚拟 EMI 接收机，实时并行计算 PK/AV/QP 检波曲线，支持差共模分离、零扫宽与听音解调。',
    category: '技术心得',
    seriesBadge: 'EMC / 电路仿真',
    platformBadge: 'Android 原生 + C++ NDK DSP',
    memeTag: '“既生差模，何生共模！”',
    date: '2026-12-09',
    readTime: '5 分钟',
    location: '虚拟暗室',
    mood: '波形很丝滑',
    tags: ['PocketScan', '虚拟接收机', 'C++ DSP', '差共模分离', 'Zero Span'],
    accent: 'sky',
    coverImage: './media/screenshots/pocketscan/cover.jpg',
    video: {
      title: '1 分钟实机体验 PocketScan：零成本把 EMI 暗室装进口袋',
      duration: '00:58',
      mp4Url: './media/videos/pocketscan-demo.mp4',
      posterUrl: './media/screenshots/pocketscan/cover.jpg',
      summary:
        '实机录屏完整展示 CE 传导实时频谱、虚拟 DM/CM 差共模分离、Zero Span 零扫宽与 AM/FM 听音、LISN 滤波整改及自动化终测脚本。',
      chapters: [
        { time: '00:05', label: '60fps 实时 CE 传导频谱与参考限值比对' },
        { time: '00:15', label: '虚拟差共模分离网络（DM / CM 独立曲线）' },
        { time: '00:26', label: 'Zero Span 零扫宽时域包络与 AM/FM 音频解调' },
        { time: '00:36', label: 'LISN 滤波参数整改与自动化 Final 终测扫描' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/pocketscan/01.jpg',
        title: 'CE 传导 60fps 实时频谱与限值告警',
        badge: 'C++ NDK DSP',
        caption:
          '并行渲染 PK / AV / QP 检波器实时频谱曲线，叠加 CISPR 32 Class B 参考传导限值线与自动超标 Marker 标记。',
      },
      {
        src: './media/screenshots/pocketscan/02.jpg',
        title: '虚拟差共模分离网络（DM / CM 实时对比）',
        badge: 'DM/CM 分离',
        caption:
          '一屏同时呈现总噪声与差模（DM）、共模（CM）分量，调节 X/Y 电容和共模电感即时观察对应频段压低效果。',
      },
      {
        src: './media/screenshots/pocketscan/03.jpg',
        title: 'Zero Span 零扫宽包络与 AM/FM 听音',
        badge: '零扫宽解调',
        caption:
          '锁定超标频点切入时域包络视图，分辨脉冲干扰与窄带时钟，支持手机扬声器 AM/FM 实时音频解调听出干扰源。',
      },
      {
        src: './media/screenshots/pocketscan/04.jpg',
        title: '自动化终测脚本与 QP/AV 裕量报表',
        badge: '终测脚本',
        caption:
          '一键启动 Final Measurement 模拟终测扫描，自动抓点复测准峰值与平均值并计算各频点余量。',
      },
    ],
    sections: [
      {
        heading: '一、暗室机时太贵，不如自己写个虚拟暗室练手感',
        paragraphs: [
          '实验室暗室机时按小时烧钱，刚入门时面对实体 EMI 接收机满屏的 RBW、衰减器、前置放大、限幅器和 PK/QP/AV 检波器，经常连“为什么低重复频率脉冲的 QP 值比 PK 低一大截”都只能死记硬背。',
          '做 PocketScan 的初衷很纯粹：用原生 C++ NDK DSP 引擎在手机和折叠屏上跑出 60fps 丝滑频谱，把各种传导/辐射链路和滤波器参数做成实时滑杆——调大一颗 X 电容或 Y 电容，立刻亲眼看到究竟是差模段还是共模段被压下去，把书本公式变成直觉。',
        ],
      },
      {
        heading: '二、关键仿真能力与交互设计',
        paragraphs: [
          '为了让体验尽量贴近真实接收机的操作习惯，从底层检波算法到屏幕旋钮交互都按仪器逻辑做了一遍：',
        ],
        bullets: [
          '9 种暗室链路模拟：涵盖 4 种传导（LISN / 电流探头 / 电压探头 / AAN）与 5 种辐射（SAC / FAC / ALSE / GTEM / 近场探头），支持切换极化与测试距离。',
          '三检波器并行与虚拟差共模分离：并行输出 PK、QP、AV 曲线，并可实时拆出总噪声中的差模（DM）与共模（CM）分量，配合滤波器调参直观验证整改方向。',
          'Zero Span 零扫宽与听音辨源：锁定可疑超标尖峰切入零扫宽时域包络，并通过设备扬声器实时模拟 AM / FM 音频解调，听声辨别开关啸叫与宽带脉冲。',
          '自动化终测与示波器 CSV 本地 FFT：一键模拟「预扫 → 抓点 → QP/AV 复测 → 裕量表」流程，并支持导入 Keysight® 等常见示波器公开 CSV 波形文本做本地 FFT 换算。',
        ],
        quote: '能亲手把差模尖峰和共模抬升拆开调一遍，比背十页滤波器理论记得牢得多。',
      },
    ],
    notice: {
      title: '知识产权、个人自用与仿真边界声明',
      content:
        '【知识产权与非商业声明】本文所述 PocketScan 为作者个人技术折腾与学习自用实验，仅作技术思路与实现效果分享；其原创软件代码、C++ DSP 仿真实现、界面设计（GUI）以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved），未对外开源或以任何开源协议授权，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站亦不提供任何源代码、安装包或工具分发，无任何商业化或对外服务计划。\n【虚拟仿真边界免责】PocketScan 属于纯软件信号链路仿真与机理推演工具，不连接真实射频硬件前端，文中展示的频谱曲线、差共模分离与终测裕量结果仅用于概念演示与自学参考，不能替代经计量校准的实体 EMI 接收机及具备资质的认证实验室正式测试。\n【商标归属声明】Android™ 为 Google LLC 的商标；Keysight® 为 Keysight Technologies, Inc. 的注册商标；Rohde & Schwarz® 为 Rohde & Schwarz GmbH & Co. KG 的注册商标。文中提及上述商标仅用于客观说明公开 CSV 波形格式及行业测试背景，本文及所述个人作品与上述任何仪器厂商或标准组织无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'mobilespice-android-ngspice',
    code: 'TECH-03',
    title: 'MobileSPICE：把真正的 ngspice 46 求解器搬上 Android 折叠屏',
    subtitle: '安卓原生工程级 SPICE 电路仿真器 · 43 套原创电源/EMI 模板、折叠屏左图右波与双游标 FFT',
    summary:
      '基于原生 ARM64/x86_64 ngspice 46 求解器的移动端工程电路仿真器，支持标准 SPICE 网表及部分 LTspice® 开放文本格式文件，在手机与折叠屏上离线跑真仿真。',
    category: '技术心得',
    seriesBadge: 'EMC / 电路仿真',
    platformBadge: 'Android Kotlin Compose + ARM64 ngspice 46',
    memeTag: '“我从未见过有如此不收敛之电路！”',
    date: '2026-12-08',
    readTime: '6 分钟',
    location: '折腾台灯下',
    mood: '竟然一次收敛了',
    tags: ['MobileSPICE', 'SPICE 仿真', 'ngspice', '电力电子', '折叠屏'],
    accent: 'violet',
    coverImage: './media/screenshots/mobilespice/cover.jpg',
    video: {
      title: '1 分钟实测 MobileSPICE：在手机与折叠屏上跑真 ngspice 46',
      duration: '00:58',
      mp4Url: './media/videos/mobilespice-demo.mp4',
      posterUrl: './media/screenshots/mobilespice/cover.jpg',
      summary:
        '实机录屏展示从 43 套原创模板库打开异步 Buck 一键运行真 ngspice 求解 11411 点、控制台 .meas 效率纹波读数，以及折叠屏左图右波、双游标、AC 波特图与 FFT 特写。',
      chapters: [
        { time: '00:05', label: '43 套原创电源/EMI 模板库 → 打开异步 Buck 降压' },
        { time: '00:17', label: '真原生 ngspice 求解 11411 点与 .meas 效率 95.92%' },
        { time: '00:32', label: '折叠屏左图右波联动 + 网表双游标区间 RMS 统计' },
        { time: '00:42', label: '单级 LC .ac 波特图扫频与开关波形 FFT 频谱' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/mobilespice/01.jpg',
        title: '折叠屏左图右波：异步 Buck 瞬态双通道求解',
        badge: '左图右波',
        caption:
          '左侧原理图与 SPICE 指令直编，右侧同步展示 48V→12V 异步 Buck 11411 点真实瞬态波形（v(out) 启动过冲与 v(sw) 200kHz 开关方波）。',
      },
      {
        src: './media/screenshots/mobilespice/02.jpg',
        title: '网表联动双游标差分测量与区间 RMS 统计',
        badge: '双游标统计',
        caption:
          '折叠屏左网表右波形布局，支持拖拽双游标直读 Δt / ΔV / 频率，并自动计算视窗区间内的有效值、平均值与峰峰值。',
      },
      {
        src: './media/screenshots/mobilespice/03.jpg',
        title: '单级 LC 滤波器 .ac 小信号波特图分析',
        badge: '.ac 波特图',
        caption:
          '原生支持交流小信号扫频，清晰绘制幅频增益（dB）与相频曲线，谐振尖峰、截止频率与滚降斜率一眼锁定。',
      },
      {
        src: './media/screenshots/mobilespice/04.jpg',
        title: '开关波形一键 FFT 频谱分析',
        badge: 'FFT 频谱',
        caption:
          '将瞬态仿真波形一键转入频域 FFT 分析，把开关电源仿真与 EMC 传导/辐射谐波预估打通在一部手机里。',
      },
    ],
    sections: [
      {
        heading: '一、为什么手机端也需要“真 SPICE 求解器”？',
        paragraphs: [
          '离开电脑后突然想到一个 RCD 吸收参数或 LC 滤波拓扑改法，市面上常见的手机教学类电路动画根本算不出真实的开关振铃、死区过冲和非线性收敛过程。',
          '于是干脆把完整的原生 ARM64 / x86_64 ngspice 46 编译成共享库塞进 Android Jetpack Compose 应用里，专门针对折叠屏和平板做了“左图右波”的分栏联动。不用联网、不靠云端服务器，在高铁或暗室角落掏出手机就能跑满血瞬态和交流分析。',
        ],
      },
      {
        heading: '二、工程能力与大屏交互细节',
        paragraphs: [
          '整个软件围绕“像桌面仿真器一样靠谱，又像原生 App 一样顺手”做了四层打磨：',
        ],
        bullets: [
          '原生 ngspice 46 求解引擎：完整支持 .tran、.ac、.dc、.op、.noise、.tf、.step 参数步进扫描、.meas 自动测量以及长时前台服务求解（切后台不杀计算）。',
          '开放文本格式兼容：支持标准 .cir / .sp / .net 网表读写，并兼容导入部分 LTspice® 开放文本格式原理图（.asc）与符号（.asy）文件，绝不捆绑商业专有模型库。',
          '工程级波形分析：支持节点电压探针、两点差分测量（如 Vgs / Vds）、双游标 Δt / ΔV / 1/Δt 读数、框选稳态区间 RMS/平均值/峰峰值统计，以及一键时域转 FFT 频谱。',
          '43 套原创模板开箱即跑：覆盖 Buck、Boost、Flyback、Forward、PFC、LLC 谐振变换器与各级 EMI 滤波器，并支持 CSV 数据与 PDF 工程报表导出。',
        ],
        quote: '当手机屏幕上跳出 11411 个真实瞬态求解点和 .meas 效率 95.92% 时，折叠屏终于不算白买了。',
      },
    ],
    notice: {
      title: '知识产权、个人自用与工程免责声明',
      content:
        '【知识产权与非商业声明】本文所述 MobileSPICE 为作者个人兴趣驱动的技术折腾与工程自用实验，仅作技术思路与实现效果分享；其原创移动端客户端代码、界面交互设计、43 套原创仿真模板以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层通用求解器 ngspice 归属其上游开源社区并遵循对应协议），未对外开源或商业授权，未经书面许可禁止搬运、洗稿或商业使用；本站亦不提供任何源代码、安装包或外部模型分发，无任何商业化或对外服务计划。\n【工程安全与模型合规边界】文中展示的电路瞬态、交流及频谱仿真结果仅供个人研发思路验证与学习参考，实际高压及功率电路搭建与实测须严格遵守实验室电气安全规范。实验所涉模板均基于通用开源数值求解器 ngspice 与原创通用器件参数，不含任何商业芯片厂商的专有模型库，亦不涉及任何加密模型的解密或绕过。\n【商标归属声明】LTspice® 为 Analog Devices, Inc. 的注册商标；Android™ 为 Google LLC 的商标。本文仅在客观说明开放文本格式（.asc / .asy）兼容思路时以纯文字提及上述商标，本文及所述个人作品与 Analog Devices, Inc. 及上述任何公司无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'mobiletcad-android-power-tcad',
    code: 'TECH-04',
    title: 'Pocket Power TCAD：把 4H-SiC 二维漂移扩散、圆角结雪崩与 UIS 热点装进折叠屏',
    subtitle: 'Android™ 离线功率半导体教学实验台 v0.8 Alpha · 原生 C++ JNI 求解器、9541 贴体细网格与 8×16 二维芯片热点',
    summary:
      '把功率半导体器件物理实验台塞进折叠屏与手机：基于原生 C++ JNI 离线引擎，覆盖 10 类器件 15 个预设、圆角结三档贴体网格雪崩、800V 双脉冲与米勒串扰对照、雪崩 UIS 二维热点与多工况公开参数标定。',
    category: '技术心得',
    seriesBadge: '功率器件 / TCAD 仿真',
    platformBadge: 'Android (API 26+) · Native C++ JNI + 折叠屏双栏',
    memeTag: '“网格加密到 9541 节点，临界击穿 1484.09 V——但超过 500K 的物性外推我们持谨慎态度。”',
    date: '2026-12-13',
    readTime: '7 分钟',
    location: '半导体桌边',
    mood: '贴体网格收敛了',
    tags: ['Pocket Power TCAD', '4H-SiC', '二维漂移扩散', '圆角结雪崩', 'UIS 热点', '原生 JNI'],
    accent: 'emerald',
    coverImage: './media/screenshots/mobiletcad/cover.jpg',
    video: {
      title: '1 分钟实机演示 Pocket Power TCAD v0.8：折叠屏里的 4H-SiC 二维求解器',
      duration: '00:58',
      mp4Url: './media/videos/mobiletcad-demo.mp4',
      posterUrl: './media/screenshots/mobiletcad/cover.jpg',
      summary:
        '折叠屏双栏实机画面完整演示 10 类功率器件库、一维漂移层纵场与 R-L 负载关断、圆角结 9541 贴体细网格雪崩与空间电荷反馈、800V 双脉冲与米勒串扰、雪崩 UIS 二维热点场及多工况公开参数标定。',
      chapters: [
        { time: '00:05', label: '折叠屏双栏 10 类器件案例库与 4H-SiC 直流输出提取' },
        { time: '00:21', label: '圆角结 640/2443/9541 三档贴体网格与空间电荷反馈' },
        { time: '00:29', label: '800V 双脉冲损耗、75 V/ns 米勒串扰与 UIS 二维热点' },
        { time: '00:45', label: '多工况公开参数工艺标定（24.95% → 7.14%）' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/mobiletcad/01.jpg',
        title: '折叠屏双栏 10 类功率器件库与 4H-SiC 直流输出',
        badge: '案例库 · 直流',
        caption:
          '覆盖 4H-SiC 平面栅（650V/1200V/1700V）、对称/非对称沟槽、JBS/MPS、Si 沟槽与 GaN 等 10 类结构 15 个预设；拖动栅压即可实时观察输出/转移曲线与阈值、跨导、导通电阻及估算耐压。',
      },
      {
        src: './media/screenshots/mobiletcad/02.jpg',
        title: '圆角结 9541 贴体细网格电场与空间电荷反馈',
        badge: '圆角结雪崩',
        caption:
          '独立圆角结算例对比 640 / 2443 / 9541 三档贴体网格下的峰场（3.259 MV/cm）与临界电压（1484.09 V），并可切换 100~2500 A/cm² 平均电流观测空间电荷反馈钳位。',
      },
      {
        src: './media/screenshots/mobiletcad/03.jpg',
        title: '800V 双脉冲换流损耗与 75 V/ns 关断米勒串扰',
        badge: '开关 · 串扰',
        caption:
          '支持开尔文源极开关、基准 A 锁定对照与一键开启米勒钳位；直观呈现 800V 40A 下的 Eon/Eoff/Err 换流能量以及高 dv/dt 引起的关断栅压越阈抬升。',
      },
      {
        src: './media/screenshots/mobiletcad/04.jpg',
        title: '单次雪崩 UIS 温升曲线与多工况工艺标定',
        badge: 'UIS · 多点拟合',
        caption:
          '左侧耦合三级 Cauer 热网络捕捉 564.08 K 最高温与 8×16 二维热点场；右侧基于公开参数在 298 K / 448 K 与多阈值点联合拟合迁移率、栅介质与有效面积，并将均方根误差由 24.95% 压至 7.14%。',
      },
    ],
    sections: [
      {
        heading: '一、想随时看清 SiC 芯片内部电场，干脆在手机里塞一套离线原生求解器',
        paragraphs: [
          '调电源和干 EMC 的时候，经常会被问到“同样 1200V 4H-SiC，沟槽和平面栅的 Crss 为什么差一截”“为什么关断 dv/dt 一拉高米勒串扰就越阈”“圆角结曲率半径变小到底让峰场涨了多少”。传统商业桌面 TCAD 动辄几十 GB 安装包和工作站授权，没法在茶歇或通勤路上顺手拉个滑块看趋势。',
          '于是自己折腾了一套 Android™ 离线功率器件教学实验台 Pocket Power TCAD（当前 v0.8 Alpha）。前端针对折叠屏展开双栏与直板单栏做了自适应布局，底层则是实打实交叉编译进 APK 的 ARM64 / x86_64 原生 C++ JNI 求解器（libswitching.so），断网也能在本地推进二维泊松与漂移扩散、圆角结碰撞电离积分以及电热耦合瞬态。',
        ],
      },
      {
        heading: '二、四大核心物理模块：从静态半元胞一路跑到 UIS 二维热点',
        paragraphs: [
          '整个实验台按「案例库 → 工艺与结构 → 器件物理 → 电路与可靠性」四页组织，把器件内部场图和外围开关可靠性串成一条清晰的教学链路：',
        ],
        bullets: [
          '10 类器件结构与 4H-SiC 2D 漂移扩散：1200V 平面栅 4H-SiC 半元胞支持二维泊松 + 双载流子漂移扩散、SRH 复合、不完全电离、费米-狄拉克统计与速度饱和，可算 300K→800V 开态直流、阻断电场与 Ciss/Coss/Crss 小信号交流；另含一维漂移层纵场反求与 2028/7931 两档二维瞬态网格的变漏压 R-L 负载关断与 800V 短路电热。',
          '圆角结三档贴体网格雪崩与空间电荷反馈：在 640 / 2443 / 9541 三档贴体网格上执行各向异性碰撞电离积分，直观对照网格加密对临界电压（如 1484.09 V）与峰场（3.259 MV/cm）的收敛影响，并引入 100~2500 A/cm² 有限电流空间电荷反馈计算钳位抬升。',
          '电路与极限可靠性闭环：集成 800V 40A 双脉冲换流损耗（可切换开尔文源极与基准 A 锁定）、75 V/ns 关断栅极串扰（负压关断与米勒钳位 A/B 对照）以及雪崩 UIS 8×16 芯片二维热点温度场 + 三级 Cauer 热网络与能量守恒残差自检。',
          '多工况公开参数工艺标定：支持在 298.15 K / 448.15 K 导通电阻与阈值等多工况公开参数上联动寻优迁移率、栅介质与有效面积，并强制保留独立对照点校验外推误差（参考输入不写入模板），避免盲目过拟合。',
        ],
        quote: '把 9541 节点的二维场图和 800V 米勒钳位做到随手可拖之后，功率器件物理终于不再只是 PPT 上的静态曲线。',
      },
      {
        heading: '三、原生求解器架构与边界诚实原则',
        paragraphs: [
          '移动端跑数值仿真最怕两件事：一是把 UI 线程卡死，二是把教学近似模型吹成实测保证值。因此 v0.8 在工程上做了严格隔离与边界标注：',
        ],
        bullets: [
          '原生矩阵内核与故障隔离：libswitching.so 结合自研块 LU 分解与静态链接的开源 DEVSIM 矩阵模块、SuperLU 7.0.0（排除 MC64 组件）及 Boost 头文件，所有重算任务运行在独立工作线程中，并在 Android 16 折叠屏环境下完成双栏切换、覆盖升级与故障隔离自检。',
          '公开数值参考，零专有模型夹带：多点标定实验仅客观引用公开数据手册上的几个常温/高温典型数值做拟合对照，软件内部完全不包含任何厂商加密模型文件、SPICE 网表或商业数据手册副本。',
          '醒目的物理近似边界提示：每个算例页面均直接写明模型适用范围——例如 500 K 以上物性属于外推、1000 K 仅为防止数值发散的求解限温、雪崩与短路结果绝不可替代真实晶圆流片与实测 SCWT/EAS 安全设计判据。',
        ],
        codeSnippet:
          '# Pocket Power TCAD v0.8 Alpha 本地求解链路（全离线 · 零云端依赖）\n[折叠屏双栏 / 直板 UI] ──JNI──> [libswitching.so (ARM64 / x86_64)]\n  ├── 静态/小信号：4H-SiC 半元胞 2D Poisson + Drift-Diffusion (SRH / Fermi-Dirac)\n  ├── 圆角结雪崩：640 / 2443 / 9541 贴体网格各向异性电离积分 + 空间电荷反馈\n  ├── 瞬态与电热：2028 / 7931 网格 R-L 关断 + 800V SC + 8×16 UIS 三级 Cauer 热网\n  └── 矩阵后端：自研 Block-LU + 开源 DEVSIM Matrix / SuperLU 7.0.0 (无 MC64)',
      },
    ],
    notice: {
      title: '知识产权、个人自用与教学仿真边界免责声明',
      content:
        '【知识产权与非商业声明】本文所述 Pocket Power TCAD（MobileTCAD）为作者个人兴趣驱动的功率半导体器件物理学习与自用实验，仅作技术思路、数值求解架构与实机效果分享；其原创移动端应用代码、交互界面设计、自研物理耦合与可视化模块以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层所用开源矩阵与数值组件归属各自上游开源社区并遵循对应许可证），未对外开源，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站不提供任何源代码、安装包（APK）、原生求解库或工作站程序分发，亦无任何商业化、对外服务或盈利计划。\n【教学仿真与安全边界免责】文中展示的二维电场、圆角结击穿电压、开关损耗、米勒串扰、短路瞬态及雪崩 UIS 热点温度均基于简化教学与工程近似模型计算（例如超过 500 K 的材料物性采用外推，1000 K 仅为计算收敛限温），仅供个人学习理解器件物理规律与趋势对照，绝不构成器件短路耐受时间（SCWT）、单脉冲雪崩能量（EAS）、浪涌能力（IFSM）或高压功率电路的实际工程安全设计依据。多工况标定算例仅客观对照公开参数数值，未打包任何商业数据手册或厂商专有模型文件。\n【开源致谢与商标归属声明】实验所用部分开源组件包括 DEVSIM 矩阵模块（Apache License 2.0）、SuperLU 7.0.0（排除 MC64 组件，BSD 许可）与 Boost 头文件（BSL-1.0），桌面参考验证环节用到 CPython、NumPy 与 SciPy。DEVSIM® 为 DEVSIM LLC 的注册商标；Wolfspeed® 为 Wolfspeed, Inc. 的注册商标；Android™ 为 Google LLC 的商标。本文仅在客观说明开源组件来源、公开参数教学对照与系统运行环境时以纯文字提及上述标识，本文及所述个人实验与上述任何公司或开源组织无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'goutongpai-lan-party-card',
    code: 'PLAY-01',
    title: '线下沟通牌：零服务器热点直连的 Android / HarmonyOS 双端聚会扑克',
    subtitle: '4~8 人大牌量聚会扑克 · 扫码秒连、36~54 张手牌智能叠牌、三档 AI 补位与双端共享规则引擎',
    summary:
      '专为线下朋友聚会和团建打造：同 Wi-Fi 或手机热点扫码秒连，支持 4~8 人 4/6/8 副牌十余线超级炸弹博弈，Android™ 与 HarmonyOS™ 原生双端同桌互通。',
    category: '游戏娱乐',
    seriesBadge: '娱乐 / 桌游开发',
    platformBadge: 'Android Compose + HarmonyOS ArkTS',
    memeTag: '“全桌都快跑完了，你手里这副十线炸弹准备留着过年？”',
    date: '2026-12-07',
    readTime: '5 分钟',
    location: '聚会茶桌',
    mood: '十线炸弹伺候',
    tags: ['线下沟通牌', '局域网联机', 'Jetpack Compose', 'HarmonyOS', 'AI 策略'],
    accent: 'coral',
    coverImage: './media/screenshots/goutongpai-lan/cover.jpg',
    video: {
      title: '1 分钟实机开黑线下沟通牌：扫码秒连、大牌量炸弹局',
      duration: '00:58',
      mp4Url: './media/videos/goutongpai-lan-demo.mp4',
      posterUrl: './media/screenshots/goutongpai-lan/cover.jpg',
      summary:
        '实机录屏展示波普/水墨/经典多套皮肤切换、一键建房扫码秒连、三档 AI 补位、6 人 4 副 36 张大牌量发牌叠牌与实时出牌计分体验。',
      chapters: [
        { time: '00:05', label: '波普 / 水墨 / 经典多套原创皮肤丝滑切换' },
        { time: '00:13', label: '零服务器建房 → 展开扫码二维码 → AI 难度配置' },
        { time: '00:21', label: '6 人 4 副实战牌桌：36 张叠牌、金框炸弹与计分' },
        { time: '00:45', label: 'Android + HarmonyOS 原生双端同桌互通' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/goutongpai-lan/01.jpg',
        title: '6 人 4 副大牌量实战牌桌（叠牌与金框炸弹）',
        badge: '实战牌桌',
        caption:
          '每人 36 张牌通过双排同点数智能叠牌一目了然，4 张及以上炸弹自动金框高亮，顶部实时显示红蓝双方得分、暂存分与桌面分。',
      },
      {
        src: './media/screenshots/goutongpai-lan/02.jpg',
        title: '6 人满座红蓝组队与 AI 机器人一键补位',
        badge: '组队开黑',
        caption:
          '支持 4~8 人与 4/6/8 副牌房规自由定制，人手不够时一键补满「休闲 / 标准 / 进阶」三档 AI 并自定义出牌节奏。',
      },
      {
        src: './media/screenshots/goutongpai-lan/03.jpg',
        title: '零服务器局域网建房与扫码秒连',
        badge: '热点直连',
        caption:
          '房主手机即局域网主机（如 10.0.2.18:18888），展开二维码或输入 4 位房间码即可秒进开打，无需注册、零流量零广告。',
      },
      {
        src: './media/screenshots/goutongpai-lan/04.jpg',
        title: '多套原创美术皮肤（水墨 / 波普 / 经典）',
        badge: '原创皮肤',
        caption:
          '大厅一键实时切换国风青绿水墨山水、高饱和波普艺术、小清新与经典酒红金边扑克皮肤，Android 与 HarmonyOS 双端同享。',
      },
    ],
    sections: [
      {
        heading: '一、洗 6 副实体扑克要半小时，干脆自己写个局域网版',
        paragraphs: [
          '公司团建或者朋友聚会想打一局畅快的 6 人 6 副大牌量扑克，光凑齐 6 副牌、洗牌发牌就得折腾二十分钟，牌多到两只手根本抓不住。',
          '于是自己撸了一套纯局域网联机版：不需要任何公网服务器，不需要账号登录，没广告没虚拟币。哪怕在高铁或山里没信号，只要一台手机开个人热点（零蜂窝流量），大家扫一下房主屏幕二维码就能秒连入座开打。',
        ],
      },
      {
        heading: '二、架构与体验亮点：大牌量理牌 + 双端同桌',
        paragraphs: [
          '为了让 36~54 张手牌在手机横屏上依然清爽好点、并且让 Android 和 HarmonyOS 好友无缝同桌，重点解决了四个工程细节：',
        ],
        bullets: [
          '独立纯逻辑核心引擎：把牌型判定、多线超级炸弹、大小王炸（2N-1 线）、200 分线抓分结算与断线检查点全部抽离为平台无关模块，统一驱动 Android Jetpack Compose 与 HarmonyOS ArkTS 双端同桌对局。',
          '海量手牌双排智能叠牌：相同点数纵向紧凑叠放并标注张数，四线及以上炸弹自动亮起醒目金框，点一下即可整组提起或拆牌。',
          '三档策略 AI 补位：人手凑不齐时一键补齐「休闲 / 标准 / 进阶」三档机器人，单人也能随时开一桌 6 人局练手。',
          '四套原创牌桌皮肤：支持经典酒红金边、国风青绿水墨山水、高饱和波普艺术与清爽小清新实时切换，双端视觉统一。',
        ],
        quote: '最好的聚会游戏，就是大家坐在一起吵吵闹闹算炸弹，而不是各自低头看广告弹窗。',
      },
    ],
    notice: {
      title: '知识产权、个人自用与反赌博声明',
      content:
        '【知识产权与非商业声明】本文所述「线下沟通牌」为作者个人业余技术折腾与亲友离线自用实验，仅作娱乐思路与实现效果分享；其原创双端代码、规则引擎、AI 策略、原创牌桌美术皮肤以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved），未对外开源或以任何开源协议授权，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站亦不提供任何源代码、安装包或联机服务分发，无任何商业化、运营或盈利计划。\n【纯粹娱乐与反赌博红线】所述个人实验程序完全无公网服务器、无用户注册账号、无任何虚拟货币、积分兑换、充值或提现机制，仅限个人技术探索与亲友线下纯粹休闲娱乐，坚决反对并严禁将其思路或形态用于任何形式的赌博或资金交易活动。\n【商标归属声明】Android™ 为 Google LLC 的商标；HarmonyOS™ 为华为技术有限公司的商标。本文仅在客观说明跨平台技术适配时提及上述商标，本文及所述个人作品与上述任何手机或操作系统厂商无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'ssf-touch-runner-121-shell',
    code: 'PLAY-02',
    title: 'SSF Touch Runner：专门为 Sudden Strike® Forever 1.21 重写一套安卓触屏手势与高清视口',
    subtitle: '面向 1.21 引擎的安卓触屏交互运行壳 · 单指框选、长按登车、折叠屏高清视口与原生存档检索',
    summary:
      '专门面向玩家自备正版 Sudden Strike® Forever 1.21（《突袭》1.21）数据包定向开发的 Android™ 触屏运行壳，重构单指框选、战术暂停、高清等比视口与原生存档管理体验。',
    category: '游戏娱乐',
    seriesBadge: '娱乐 / 游戏工具',
    platformBadge: 'Android 运行壳 · Java / C 触控覆盖层',
    memeTag: '“告诉Deepseek，我不要他的token消耗数字，我只要版本”',
    date: '2026-12-06',
    readTime: '6 分钟',
    location: '折叠屏战场',
    mood: '单指框选真香',
    tags: ['SSF Touch Runner', '1.21 定向适配', 'RTS 触屏手势', '高清视口', '存档管理'],
    accent: 'amber',
    coverImage: './media/screenshots/ssf-touch-runner/cover.jpg',
    video: {
      title: '1 分钟实机演示 SSF Touch Runner：专为 Sudden Strike® Forever 1.21 打造的安卓触屏壳',
      duration: '00:58',
      mp4Url: './media/videos/ssf-touch-runner-demo.mp4',
      posterUrl: './media/screenshots/ssf-touch-runner/cover.jpg',
      summary:
        '结合自备正版 1.21 实机触屏 HUD 演示与运行壳 UI，展示专为 Sudden Strike Forever 1.21 定向开发的触屏手势指南、三档折叠屏高清视口与原生存档搜索管理器。',
      chapters: [
        { time: '00:05', label: '自备 1.21 实机触屏 HUD 与折叠屏视口演示' },
        { time: '00:16', label: '重构 1.21 触屏手势与六大分类操作说明' },
        { time: '00:29', label: '三档高清等比视口、补帧与显示模式切换' },
        { time: '00:41', label: '原生 1.21 存档检索与离线管理体验' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/ssf-touch-runner/01.jpg',
        title: '自研触屏 HUD 实机运行效果演示（数据包自备）',
        badge: '实机触屏 HUD',
        caption:
          '基于作者自备正版 1.21 数据包在折叠屏高清视口下的实机运行效果，底部为自研「键盘 / 命令 / 追加 / 编队 / 去雾」触屏快捷栏（原版游戏画面版权归原权利人）。',
      },
      {
        src: './media/screenshots/ssf-touch-runner/02.jpg',
        title: '六大分类 RTS 触屏手势与操作指南',
        badge: '触屏手势',
        caption:
          '针对 1.21 微操习惯内置选兵移图、命令追加、编队、单位面板、存档输入与实体键盘六大分类操作说明，单指框选零门槛上手。',
      },
      {
        src: './media/screenshots/ssf-touch-runner/03.jpg',
        title: '三档 1.21 高清等比视口与渲染参数配置',
        badge: '高清视口',
        caption:
          '提供 1024×768、1600×1200、2336×1752 三档等比视口，支持原版/高清显示切换、Adreno 补帧与实时帧率监控。',
      },
      {
        src: './media/screenshots/ssf-touch-runner/04.jpg',
        title: '独立可视化 1.21 战役与存档搜索管理器',
        badge: '存档管理',
        caption:
          '原生解析 1.21 存档结构，支持按关键词快速检索历史存档、查看时间戳与任务进度，移动端从容续战管理。',
      },
    ],
    sections: [
      {
        heading: '一、为什么通用虚拟鼠标搓不动 2D 老牌即时战略？',
        paragraphs: [
          'Sudden Strike Forever 1.21（《突袭》1.21）这种硬核 2D 即时战略游戏，全靠频繁的框选拉兵、Shift 队列设路点、右键登车进屋和 0~9 快捷编组。在通用模拟器的虚拟鼠标上，两根手指点来点去极易误触移动把整队炮兵送进火力网。',
          '于是基于开源 Winlator 11.2 底座，专门针对 1.21 版本的分辨率机制、DirectDraw 渲染链路与原生存档目录结构，重写了一整套定向触屏交互运行壳（独立包名 com.ssftouch），完全不夹带任何游戏数据，只服务于玩家自己本地合法持有的正版 1.21 PC 包。',
        ],
      },
      {
        heading: '二、四大定向适配亮点',
        paragraphs: [
          '所有手势和菜单都围绕手机与折叠屏真机微操反复调优过：',
        ],
        bullets: [
          '直觉化 2D RTS 触屏手势：单指直接拖出拉框选兵、双击选同类单位、长按（或按住「命令」再轻点）等效鼠标右键下令/登车进屋、双指同向平滑移图、左下小地图直点定位。',
          '底部战术快捷栏与编队召回：常驻「键盘 / 命令 / 追加 / 编队 / 去雾」快捷条；开启「追加」可串联多段路点与卧倒等混合动作队列，0~9 编组编号自动在侧边/底部紧排一键召回。',
          '三档高清等比视口：针对 1.21 画面定向提供 1024×768、1600×1200、2336×1752 三档等比视口，展开折叠屏视野宽阔清晰，支持 Adreno™ 渲染补帧与实时 FPS HUD。',
          '原生 1.21 存档检索与输入法桥接：内置独立存档管理界面，支持按存档名、关卡或战役快速检索并查看预览，存档命名时自动桥接手机输入法写入。',
        ],
        quote: '把虚拟鼠标从屏幕上请出去之后，在折叠屏上推演一盘老《突袭》居然也能行云流水。',
      },
    ],
    notice: {
      title: '知识产权、个人自用与零资产分发声明',
      content:
        '【知识产权与非商业声明】本文所述 SSF Touch Runner 为作者个人兴趣驱动的移动端交互折腾与自用实验，仅作触控手势与视口适配思路与实现效果分享；作者原创之触控交互实现、自研触屏 HUD 界面设计以及本文原创文字与剪辑编排归作者个人享有知识产权（All Rights Reserved；上游开源运行底座与演示所涉原版游戏画面分别归属各自原权利人），未对外开源，未经书面许可禁止搬运、洗稿或商业使用；本站不提供任何源代码、运行壳安装包（APK）、游戏程序、战役地图、贴图或音频等资产分发，亦无任何商业化或对外服务计划。\n【演示画面与权利人善意条款】本文截图与演示视频中的实机运行画面均基于作者个人合法持有的正版 1.21 PC 游戏数据包在本地录制，仅用于客观展示自研触屏 HUD 与高清视口交互效果，原版游戏画面及相关知识产权完整归属原权利人所有。如相关权利人认为文中演示素材存在任何不妥之处，请随时联系告知，本站将第一时间配合核实并删除。\n【商标归属声明】Sudden Strike® 为相关合法权利人的注册商标；Android™ 为 Google LLC 的商标；Windows® 为 Microsoft Corporation 的注册商标；Adreno™ 为 Qualcomm Incorporated 的商标。本文仅在客观说明定向交互适配对象时以纯文字提及上述商标，本文及所述个人实验与游戏版权方、上述任何公司及上游 Winlator 维护者均无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'weiqi-tv-living-room-go',
    code: 'PLAY-03',
    title: '围棋天地（自用实验）：把水墨竹林与双端 KataGo 搬进客厅电视，陪孩子慢慢学围棋',
    subtitle: 'HarmonyOS™ + Android TV™ 双平台大屏围棋实验 · 75 站闯关、双端 KataGo、遥控/空鼠双模交互与家庭部署指导',
    summary:
      '为家庭客厅打造的双平台（HarmonyOS™ 智慧屏 + Android TV™）大屏儿童围棋实验：水墨竹林首页随昼夜流转，涵盖 75 站分级闯关、双端 KataGo 复盘、五向遥控与空鼠/鼠标双模无缝切换，以及零门槛家庭局域网部署方案。',
    category: '游戏娱乐',
    seriesBadge: '娱乐 / 客厅大屏',
    platformBadge: 'HarmonyOS ArkTS + Android TV (API 26+) + LAN KataGo',
    memeTag: '“本来只想陪娃认两口气，结果连夜把 ARM64 KataGo 塞进了客厅电视。”',
    date: '2026-12-13',
    readTime: '8 分钟',
    location: '客厅沙发',
    mood: '慢慢学围棋',
    tags: ['围棋天地', 'HarmonyOS TV', 'Android TV', 'KataGo', '遥控与空鼠适配', '客厅大屏'],
    accent: 'amber',
    coverImage: './media/screenshots/weiqi-tv/cover.jpg',
    video: {
      title: '1 分钟 4K 大屏实机演示：在客厅里陪孩子慢慢学围棋（v0.21）',
      duration: '00:58',
      mp4Url: './media/videos/weiqi-tv-demo.mp4',
      posterUrl: './media/screenshots/weiqi-tv/cover.jpg',
      summary:
        '4K 客厅大屏实机画面完整展示淡彩水墨竹林首页、今日小径三题练习、启蒙至进阶 75 站闯关地图、3×3×3×3 棋具山水搭配、双端 KataGo 38 档棋钟对弈与 19 路一手教练 9×9 局部放大。',
      chapters: [
        { time: '00:05', label: '水墨竹林六大入口首页与今日小径三题热身' },
        { time: '00:16', label: '启蒙至进阶 75 站闯关地图与步法离线口播' },
        { time: '00:28', label: '棋具环境自由搭配与 KataGo 38 档棋钟对弈' },
        { time: '00:41', label: '一手复盘三变化对照与 19 路教练 9×9 局部放大' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/weiqi-tv/01.jpg',
        title: '启蒙小径：六篇 37 站水墨闯关地图',
        badge: '75 站体系',
        caption:
          '宣纸题签配朱红印章标签，涵盖落子数气、连棋步法、角边小棋桌、攻防游乐园、死活与劫到完整终局；背景松竹清溪随电视本地时钟在晨曦、日暮与月夜间自然切换。',
      },
      {
        src: './media/screenshots/weiqi-tv/02.jpg',
        title: '13 路交互步法课：小飞路线点与离线语音',
        badge: '交互教学',
        caption:
          '步法课直接在金纹榧木棋盘上用圆点标出长、尖、跳、小飞、大飞的格数，支持分级求助、换形练习与 230+ 段随包离线口播重听。',
      },
      {
        src: './media/screenshots/weiqi-tv/03.jpg',
        title: '山水棋馆：西湖望月 KataGo 对弈与双棋钟读秒',
        badge: '双端 AI 棋钟',
        caption:
          '支持 9/13/19 路、五国规则与 20 级至职业 9 段 38 档棋力，搭配 3×3×3×3 棋具山水场景与独立双棋钟最后十秒读秒。',
      },
      {
        src: './media/screenshots/weiqi-tv/04.jpg',
        title: '19 路一手教练：9×9 关键局部放大与变化讲解',
        badge: '一手教练',
        caption:
          '复盘与对弈中先让孩子自己试下一手，再逐手对照实战原手与参考变化，19 路大盘可一键放大关键 9×9 局部并保留行列坐标。',
      },
      {
        src: './media/screenshots/weiqi-tv/05.jpg',
        title: 'Android TV™ 版：五向遥控专用 IP 数字键盘',
        badge: 'v0.21.1 安卓版',
        caption:
          '面向常规安卓电视专门重构遥控器交互：内置免系统输入法的大号数字键盘与金色焦点外框，只需普通五向键即可轻松录入家庭电脑局域网 IPv4 并自动保存测通。',
      },
      {
        src: './media/screenshots/weiqi-tv/06.jpg',
        title: 'Android TV™ 版：空鼠/鼠标指向 + 方向键逐格微调',
        badge: '双模热切换',
        caption:
          '接入 2.4 GHz 陀螺仪空鼠或 USB/蓝牙鼠标即自动切入指向模式（显示坐标与防手抖金圈锁点），手抖时按方向键立刻切换逐格微调，两种输入无缝共存。',
      },
    ],
    sections: [
      {
        heading: '一、为什么给客厅电视专门做一套“不急不躁”的围棋软件？',
        paragraphs: [
          '市面上的儿童围棋 App 大多盯着手机和平板做，画面花哨、弹窗打卡与付费会员轮番轰炸，孩子凑近小屏看久了还费眼睛。反观家里客厅的 4K 大屏，本来就适合一家人窝在沙发上指着棋盘慢慢商量这一手该怎么走。',
          '于是趁着折腾自家 HarmonyOS™ 智慧屏（在作者自用华为 MateTV™ 实机上反复调通）的机会，自己从零搓了一套「在客厅里，慢慢学围棋」的大屏实验程序；随后又针对亲友家常见的传统 Android TV™（如 Sony® BRAVIA® XR-55X90K 等机型，Android 8.0 / API 26+）扩展了完整的安卓电视版 v0.21.1。两套平台共享全部 75 站课程、规则引擎与 230 多段随包离线口播，没广告、没账号、不催打卡。',
        ],
      },
      {
        heading: '二、双端 KataGo 引擎、75 站闯关与大屏体验拆解',
        paragraphs: [
          '从最初的四站启蒙原型一路迭代到 v0.21.1，这套客厅实验把「启蒙教学、实战对弈、错题换形与古谱复盘」串成了一个闭环：',
        ],
        bullets: [
          '75 站四段式体系 + 今日小径：按启蒙（37 站）、初级（11 站）、中级（15 站）与 19 路进阶（12 站）层层递进，涵盖数气提子、步法路线点、真假眼、定式、收官与弱棋过河；「今日小径」每日自动挑出熟悉题、错题换形与新题三道短练，森林背景还会随电视本地时钟在晨曦、日暮与月夜间自然过渡。',
          '电视本机 + 家庭电脑双端 KataGo 协同：HarmonyOS 版将 KataGo 1.18.1（ARM64 Eigen CPU + b6c96）交叉编译成 libkatago_tv.so 塞进电视端，安卓电视版则把启蒙四关演示预先由 KataGo 离线算好内嵌（demos.js），不开电脑同样可完整离线启蒙；连上家庭局域网 PC 端的 Node.js® 服务后，即刻解锁 9/13/19 路、五国规则、770 份名局分析与 20 级至职业 9 段 38 档对弈。',
          '「一手教练」与 9×9 局部智能放大：关卡通关可直接带着刚练过的棋形开一盘 13/19 路实战；复盘时先让孩子自己在关键手落子前猜一手，再逐手对照实战原手与最多三条 AI 参考变化（绿圈「+」标收益、橙圈「!」标应手），19 路大盘还支持一键放大 9×9 关键局部并完整保留行列坐标。',
          '3×3×3×3 棋具场景与专业双棋钟：提供金纹榧木/赤色花梨/浅纹雪杉棋盘、三套棋子、三款棋盒与松溪听泉/西湖望月/雪院观山三套环境自由组合，全局同步至教学、对弈与古谱名局长廊，并内置五种赛制独立双棋钟与最后十秒逐秒读秒。',
        ],
        quote: '把围棋从手机小屏请回客厅大屏，孩子不再低头点弹窗，而是抬头指着木纹棋盘问：这一手小飞够不够稳？',
      },
      {
        heading: '三、新增 Android TV™ 版本（v0.21.1）：五向遥控与空鼠/鼠标双模交互重构',
        paragraphs: [
          'HarmonyOS 智慧屏自带隔空灵犀指向，而传统 Android TV™ 电视客厅里绝大多数家庭手头只有一根普通五向方向键遥控器，少数家庭会另配 USB/蓝牙鼠标或 2.4 GHz 陀螺仪空鼠。直接把原来的触控/指向逻辑硬搬过去极易丢焦点、难输入 IP，于是专门重写了整套跨输入交互层（remote.js）：',
        ],
        bullets: [
          '五向方向键全链路焦点接管：自研空间就近寻焦算法配高对比金色外框，棋盘内短按逐格移动、长按连续奔走；移到棋盘最右边线再按一次「右」即平滑跳进右侧菜单，按「返回」先回棋盘再逐层退回，孩子三句话就能上手。',
          '免系统输入法的电视端数字键盘：针对家庭联机配网痛点，直接把 IP 输入框做成内置大号电视数字键盘（0–9、小数点、冒号、退格、清空、完成），全程只用方向键和确认键即可配好电脑地址，覆盖升级自动记忆。',
          '空鼠 / 鼠标与方向键自动热切换 + 防手抖锁点：检测到标准 HID 鼠标或 2.4 GHz 陀螺仪空鼠信号时自动切入指向模式，落点采用 0.59 格迟滞吸附锁定防止手抖跳格，按住后拖离交叉点自动取消防误落；接近目标时随时改按方向键一格格微调，并加入 7px 陀螺仪静止漂移阈值防止放下空鼠后误抢焦点。',
          '老版本系统 WebView 兼容补丁：考虑到部分电视固件自带的 Android System WebView 版本偏旧，启动层自动补齐 Object.hasOwn、Array.prototype.at 与 findLast 等运行垫片，保障各类常规安卓电视开箱稳跑。',
        ],
      },
      {
        heading: '四、家庭零门槛部署架构与安全隔离指导（思路分享）',
        paragraphs: [
          '为了让不懂命令行的家长在自己家也能顺利把「电视端 + 电脑 KataGo 棋友」配通，v0.21.1 同步整理了一套 9 页图文《家庭安装与使用指南》和一键交互式 PC 启动脚本，核心设计原则是“零环境依赖、局域网最小权限、装完即关调试”：',
        ],
        bullets: [
          '一体便携式 PC 棋友包（免装运行环境）：Windows® x64 电脑端自带便携 Node.js® 24 运行时、KataGo 1.18.1（支持 CPU 轻量档 b6c96+HumanSL / 48 visits 与 OpenCL™ GPU 完整模型 / 160 visits 双档切换）及 770 份预置古谱数据库；双击 start.cmd 按中文向导选网卡、填电视 IPv4 回车即启，浏览器打开 http://<电脑IP>:8789/health 即可一眼自检 9/13/19 路与棋谱服务就绪状态。',
          '家庭专用网 + 单 IP 白名单隔离：服务端严格绑定所选内网网卡并仅放行本机与已登记电视 IPv4（未登记手机或局域网其他设备请求直接返回 403）；配合 Windows Defender 防火墙入站规则，仅在「专用网络」下对单台电视开放 TCP 8789，无需公网 IP 或路由器端口转发，并建议在路由器配置 DHCP 地址保留防止重启变 IP。',
          '电视端双通道安装与日常零调试：首选 U 盘直接安装 APK（仅对本次文件管理器临时开启未知来源权限，装完即关，平时完全无需开开发者选项）；仅当部分固件无本地安装入口时才走备用 Android 官方 ADB 无线调试 / 网络调试通道，安装完毕立即关闭调试并解绑配对。',
          '数据备份与同签名平滑升级：电视端保留学习进度与电脑地址，覆盖升级须使用同签名包切勿先卸载；电脑端个人棋谱统一存放在 PC\\data\\personal.sqlite，停服后拷贝即可无损迁移换机。',
        ],
        codeSnippet:
          '# 家庭局域网双端部署拓扑（零公网依赖 · 单 IP 白名单）\n[Windows x64 家庭电脑]                     [Android TV / HarmonyOS 客厅电视]\n  PC\\start.cmd -> Node + KataGo (TCP 8789)  <== 同一家庭主路由器 ==>  围棋天地 TV 端\n  • 绑定本机内网 IPv4 (如 192.168.1.20)       • 建议路由器开启 DHCP 地址保留\n  • 白名单仅放行登记电视 IP (403 拒未知设备)   • 电视「山水棋馆 → 连接电脑」填入电脑 IP\n  • 防火墙仅「专用网络」放行单 IP 入站         • 电脑离线时照常练 75 站课程与同屏双人对弈',
      },
    ],
    notice: {
      title: '知识产权、个人自用与儿童隐私边界声明',
      content:
        '【知识产权与非商业声明】本文所述「围棋天地（客厅大屏自用实验）」为作者为自家家庭客厅与亲子启蒙所做的个人技术折腾与自用实验，仅作娱乐与交互思路、跨端适配及家庭部署架构的效果分享；其原创双端客户端代码、遥控/空鼠交互层、课程体系编排、交互界面设计以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层开源推理引擎、字体与历史古谱分别归属对应开源社区或公有领域），未对外开源，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站不提供任何源代码、安装包（APK / HAP / PC 整合包）、神经网络权重或语音美术资产分发，亦无任何商业化、对外运营或盈利计划。\n【命名区分、儿童隐私与对局参考边界】「围棋天地」仅为作者本地实验代号，与任何同名传统出版物、报刊杂志、围棋机构或商业平台无任何隶属、授权或关联关系。所述实验程序完全运行于本地电视与家庭私有局域网，无公网账号注册、无广告推送、无内购充值，亦不收集或上传任何未成年人及家庭个人数据；名局长廊所涉古谱属于历史公有领域记载，AI 胜率与目差评估仅供个人娱乐与复盘参考，不构成官方段位评定或权威教学结论。\n【开源致谢与商标归属声明】实验所用围棋推理引擎与基础组件基于开源项目 KataGo、Eigen、libzip 及 Noto Serif SC 字体（遵循各自开源许可证）。HarmonyOS™ 与 MateTV™ 为华为技术有限公司的商标或注册商标；Android™ 与 Android TV™ 为 Google LLC 的商标；Sony® 与 BRAVIA® 为 Sony Group Corporation 的注册商标；Windows® 为 Microsoft Corporation 的注册商标；OpenCL™ 为 Khronos Group Inc. 的商标；Node.js® 为 OpenJS Foundation 的注册商标；MiniMax 为上海稀宇科技有限公司相关标识。本文仅在客观说明测试机型、系统适配与开发技术栈时以纯文字提及上述标识，本文及所述个人作品与上述任何企业、开源社区或围棋组织无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'tiger-118-rc-digital-twin',
    code: 'PLAY-04',
    title: '虎式 1:18 遥控数字样机（R19）：从 19 轮参数化 CAD 到 192 节刚体履带 Webots 仿真',
    subtitle: '0.4 mm 普通 FDM 打印分件 · Webots® R2027a 独立 ODE 物理插件 · ESP32™ 姿态补偿与单文件 3D 驾驶仿真台',
    summary:
      '为了在 3D 打印之前把电动遥控坦克底盘的履带防脱、越障净空与横坡转向一次磨透，从 R1 一路迭代到 R19：24 盘 319 件全参数化 1:18 分件、192 节逐节刚体 Webots 物理仿真（166 项工况）与可离线回放的三维驾驶仿真台。',
    category: '游戏娱乐',
    seriesBadge: '模型 / 物理仿真',
    platformBadge: 'Python CAD + Webots ODE + ESP32 MicroPython + 离线 3D 仿真台',
    memeTag: '“192 节履带跑完 166 项 Webots 物理工况、8 项磨耗压降 55.9%——但在没上打印机之前，我们对实车寿命持谨慎态度。”',
    date: '2026-12-26',
    readTime: '8 分钟',
    location: '虚拟试车场',
    mood: '先仿真再切片',
    tags: ['虎式 1:18', '参数化 CAD', '3D 打印分件', 'Webots 物理仿真', '192 节履带', 'ESP32'],
    accent: 'amber',
    coverImage: './media/screenshots/tiger-rc/cover.jpg',
    video: {
      title: '1 分钟数字样机实跑演示：虎式 1:18（R19）3D 履带越障、弧板热力与预载配平',
      duration: '00:58',
      mp4Url: './media/videos/tiger-rc-demo.mp4',
      posterUrl: './media/screenshots/tiger-rc/cover.jpg',
      summary:
        '开场直出 Webots 192 节刚体履带实跑 16 mm 台阶与 8° 反向交错凸台 3D 动态画面，完整演示 24 盘 319 件三层分解、双向缓冲张紧、4 段实时物理回放（台阶/凸台/复合坡/横坡原地转向）与 12.40 N 左右预载配对计算器。',
      chapters: [
        { time: '00:00', label: '片头直出：192 节履带实时爬 16 mm 台阶与 8° 交错凸台' },
        { time: '00:09', label: '24 盘 319 件三层爆炸图与左后双向缓冲张紧机构' },
        { time: '00:21', label: 'Webots 实跑回放：台阶净空、弧板 7 分区热力与复合坡尾隙' },
        { time: '00:41', label: '10° 横坡 MPU-6050 原地转向补偿与 12.40 N 预载配对' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/tiger-rc/01.jpg',
        title: 'R19 1:18 整车外廓与三层模块化装配爆炸图',
        badge: '24 盘 · 319 件',
        caption:
          '整车外廓 470.47 × 205.63 × 181.31 mm（估算总重约 2.48 kg），按炮塔、上壳与底盘总成分层拆装；39 种可打印件共 24 盘 319 件，全部完成普通 0.4 mm 喷嘴 FDM 离线试切与 1785 组刚性干涉排查。',
      },
      {
        src: './media/screenshots/tiger-rc/02.jpg',
        title: '192 节逐节履带底盘与左后双向缓冲张紧滑座',
        badge: '行走 · 张紧',
        caption:
          '上方为单侧 96 节、全车 192 节刚体履带 + 8 组交错负重轮与前置高低错置双电机直齿轮；下方为左后张紧机构分解，集成 2.24 mm 橙色压缩垫、1.43 mm 绿色回程垫与 8 N/mm 压簧。',
      },
      {
        src: './media/screenshots/tiger-rc/03.jpg',
        title: 'Webots® R2027a 逐节物理回放：16 mm 全宽台阶越障',
        badge: '192 节刚体',
        caption:
          '离线驾驶仿真台直接回放本机 Webots 独立 ODE 插件求解的 192 节履带逐帧姿态：通过 16 mm 全宽台阶时实时监测台阶净空（7.21 mm）、双侧端轮匹配销数（左 4 右 4 零跳齿）与车体轨迹。',
      },
      {
        src: './media/screenshots/tiger-rc/04.jpg',
        title: '25.85 mm 弧板 7 分区接触热力与 12.40 N 左右预载配对',
        badge: 'R19 核心改进',
        caption:
          '左图按 −30° 至 +30° 七个角区着色定位弧板接触，R19 反向重载累计磨耗指标由 R18 的 28.48 降至 5.36 N·mm；右图内置首件预载校准计算器，枚举 0.05 mm 钢片组合实现 12.40 N 左右零差配平。',
      },
    ],
    sections: [
      {
        heading: '一、想给家里打印一台遥控虎式坦克，结果先在物理引擎里磨了 19 轮',
        paragraphs: [
          '最开始的念头其实很朴素：趁着折腾 3D 打印和 ESP32™，想给孩子做一台能爬坡、能原地转向的电动遥控虎式坦克玩具。但真一头扎进履带机械结构才发现，塑料 3D 打印履带车最要命的不是外壳好不好看，而是上地一跑就跨齿、脱轨、过台阶蹭前底、上横坡一打方向整车横着漂，或者尾部离去角不够一头卡在坡棱上。',
          '与其盲打几十盘耗材反复返工，不如直接把整套工程做成“参数化数字样机 + 刚体物理仿真闭环”。于是从最初的 1:20 简化验证模型起步，历经 Track_R1 单侧履带手转台、Running_R2 独立交错负重轮悬挂、Drive_R3 双电机与 ESP32 接收逻辑、Shell_R4 双轴炮塔、Light_R5 1:18 比例重做，再到 R7 引入 192 节刚体闭环独立 ODE 插件、R14 固化离线网页 3D 驾驶仿真台，一路死磕到了现在的 R19 版本。',
        ],
      },
      {
        heading: '二、19 轮迭代的核心硬核拆解：把机械、仿真和电控拧成一根绳',
        paragraphs: [
          '到了 R19（1:18 比例，整车外廓 470.47 × 205.63 × 181.31 mm，估算总重约 2.48 kg），整个数字工程已经形成了一套完整的“CAD 建模 → 0.4 mm 离线试切 → Webots 批量工况回归 → 离线 3D 仿真台复盘”工作流：',
        ],
        bullets: [
          '全参数化 24 盘 319 件分件与 DFAM 筛查：由 Python CAD 流水线统一生成 773 个装配实例、39 种可打印件（单侧 96 节共 192 节履带、32 片交错负重轮盘、16 组独立滑柱压簧悬挂、封闭实心炮管与双轴舵机仓），全部按普通 0.4 mm 喷嘴在 PrusaSlicer 2.9.4 完成离线试切，并通过 1785 组车体/炮塔姿态与 384 组滑座相位的静态刚性干涉检查。',
          '192 节刚体逐节 Webots® ODE 仿真：放弃“等效滑轮”偷懒方案，用独立 ODE 物理插件逐节驱动左右各 96 节履带、16 个轮站与后诱导轮张紧滑座。R19 累计跑完 166 项物理工况，正式 42 项整车工况中 28/28 直行全部通过、全程最低保持 4 销啮合零跨齿，16 mm 重载台阶最小净空 2.69 mm，复合坡最小尾隙 3.84 mm。',
          'R19 弧板 7 分区接触热力与双向缓冲张紧：针对 R18 在 8° 反向横坡交错凸台下磨耗偏高的问题，在 ODE 接触点按 −30° 至 +30° 划分为 7 个角区实时累加「法向力 × 滑距」热力，将贴后弧板内切半径扩至 25.85 mm，配合 2.24 mm 前压缩垫、1.43 mm 回程垫与 12.4 N 配对预载，使 8 项严苛对比工况累计磨耗指标由 158.24 降至 69.80 N·mm（降幅 55.9%）。',
          'ESP32™ + MPU-6050 姿态补偿与颠簸限幅：双端 MicroPython 遥控保留 11 字节帧、250 ms 失联停机保护与坡起辅助；车载端通过 MPU-6050 每 20 ms 滤波估算横纵倾角，在 10° 横坡原地转向时按普通档/低附着档动态差速纠偏，并在连续颠簸时触发 1.30 秒跨障碍自适应 PWM 限幅（普通档负横坡 56%、正向与低附着 54%）。',
        ],
        quote: '别人画完 STL 就急着上热床，我先在 Webots 里把 192 节履带折腾了 19 轮、几百组横坡凸台，图的就是一份理工科的心安。',
      },
      {
        heading: '三、单文件离线 3D 驾驶仿真台与首件预载配对工具',
        paragraphs: [
          '从 R14 开始，每推进一轮都会同步自动编译一份无需安装 Webots 即可在浏览器直接打开的单文件《虎式驾驶仿真台》与《三维装配模型》：',
        ],
        bullets: [
          '146 项真实 Webots 回放 + 7 视角一键切换：内置跟车、俯视、侧视、履带、车尾、车头与张紧 7 个机位，点击右侧弧板 7 分区色格或「最小尾隙 / 峰值链拉力 / 回程止挡」事件标签即可一键跳到 4 ms 极值时刻对应的 40 ms 帧，底部双色曲线直接叠加 R18 与 R19 同距离对照。',
          '自由试驾 + 本机 Webots 后台复算：网页内可用 WASD 或触屏方向键做即时运动学自由试驾，若通过本机脚本启动，还能把刚刚手搓的 10 秒轨迹提交给本机 Webots R2027a 后台重算刚体物理并回传遥测与 CSV。',
          '张紧滑座左右预载计算器：考虑到实际采购弹簧存在离散误差，仿真台直接内置静态配平计算器——填入两根弹簧在 12.40 mm / 11.50 mm 两点实测力与空仓长度，自动枚举 0~0.60 mm（0.05 mm 步长）垫片组合，算出让左右预载同归 12.40 N 的试配钢片方案。',
        ],
        codeSnippet:
          '# Tiger I 1:18 (R19) 数字样机全链路闭环（尚未实体打印与路试）\n[Python 参数化 CAD] ─> 39 种打印件 / 24 盘 3MF ─> PrusaSlicer 0.4mm 离线试切与 DFAM 筛查\n        │\n        ├─> [Webots R2027a + 独立 ODE 插件] ─> 192 节刚体履带 · 166 项物理工况回归\n        ├─> [ESP32 + MPU-6050 MicroPython]  ─> 20ms 滤波 · 坡起辅助 · 横坡转向补偿 · 54%/56% 限幅\n        └─> [单文件离线 3D 驾驶仿真台]      ─> 146 项数据回放 · 弧板 7 分区热力 · 12.4N 钢片配对',
      },
    ],
    notice: {
      title: '知识产权、数字样机边界与历史模型合规声明',
      content:
        '【知识产权与非商业声明】本文所述「虎式 1:18 电动遥控数字样机（R19）」为作者个人业余兴趣驱动的模型结构设计与物理仿真折腾实验，仅作参数化 CAD 建模、行走机构、控制策略与数字孪生仿真思路的效果分享；其原创参数化建模脚本、机械行走与双向缓冲张紧设计、Webots 物理插件与场景代码、单文件 3D 驾驶仿真台页面、ESP32 遥控控制逻辑以及本文原创文字、渲染截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层开源引擎与切片工具分别归属对应开源社区），未对外开源，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站不提供任何源代码、3MF / STEP / STL 模型文件、固件镜像或离线仿真包分发，亦无任何商业化、对外销售或盈利计划。\n【数字样机边界、安全与历史模型说明】本项目当前完全处于参数化数字样机、PrusaSlicer 离线试切与短时刚体仿真验证阶段，尚未进行实物 3D 打印、电路上板烧录或实车路试；文中提及的 166 项 Webots 工况、累计磨耗指标（N·mm）、链拉力与接触反力均基于理想刚体铰链与假设材料/弹性垫参数求得，仅供结构迭代趋势对照，绝不可等同于实物零件寿命、实车牵引能力或儿童玩具安全认证依据。模型定位为纯电动遥控桌面比例模型，炮管为封闭实心装饰结构，不含任何发射装置；文中所涉「虎式（Tiger I）」仅指二战历史装备比例模型题材，外观涂装仅保留经典静态/遥控比例模型通用编号与几何识别线条，不含任何违禁或敏感政治徽标。\n【开源致谢与商标归属声明】实验工程链涉及开源项目与工具包括 MicroPython、PrusaSlicer、Blender、ODE（Open Dynamics Engine）、Node.js®（OpenJS Foundation）及 Python 生态（遵循各自开源许可证）。Webots® 为 Cyberbotics Ltd. 的注册商标；ESP32™ 为乐鑫信息科技（上海）股份有限公司（Espressif Systems）的商标或注册商标；MPU-6050 为 TDK InvenSense 相关传感器产品标识；Windows® 为 Microsoft Corporation 的注册商标。本文仅在客观说明仿真环境、离线切片与电控架构时以纯文字提及上述标识，本文及所述个人作品与上述任何企业、开源社区或实体模型厂商无任何隶属、授权、赞助或官方背书关系。',
    },
  },
  {
    id: 'ideahub-local-first-mind-canvas',
    code: 'TOOL-01',
    title: 'IdeaHub：零第三方依赖、纯本地优先的液态玻璃灵感星图与创作推演台',
    subtitle: 'Web 单文件 + Android™ + HarmonyOS™ 三端合一 v0.8.3 · 星图/生长树双视图、折叠屏双树移枝与本机直出 Word/PPT',
    summary:
      '自己从零搓的一套完全离线、零第三方 JS 运行时依赖的跨端灵感推演工作台：支持液态玻璃气泡星图、根系生长树与折叠屏双树嫁接、悬停破冰卡、7 向径向菜单、纯本地 OOXML 直出 .docx/.pptx 与 AES-256-GCM 加密备份。',
    category: '效率工具',
    seriesBadge: '效率 / 知识推演',
    platformBadge: 'Zero-Dep Web + Android SQLite + HarmonyOS ArkWeb',
    memeTag: '“大肥鱼说它去吃白米饭了，零碎念头先丢进本地星图飘着，不联网谁也吞不了我额度。”',
    date: '2026-12-13',
    readTime: '7 分钟',
    location: '深夜书桌',
    mood: '灵感冒泡中',
    tags: ['IdeaHub', '效率工具', '本地优先', '液态玻璃画布', '折叠屏适配', 'AES-256-GCM'],
    accent: 'violet',
    coverImage: './media/screenshots/ideahub/cover.jpg',
    video: {
      title: '1 分钟实机演示 IdeaHub v0.8.3：从一颗液态玻璃气泡长成完整文稿',
      duration: '00:58',
      mp4Url: './media/videos/ideahub-demo.mp4',
      posterUrl: './media/screenshots/ideahub/cover.jpg',
      summary:
        '多端实机画面完整展示浮尘池液态玻璃星图、生长树与折叠屏双树移枝、水平半折悬停 12 张思维破冰卡、专注推演沙盒、移动端 7 向径向菜单与压感指绘、零依赖本机 .docx/.pptx 导出及 AES-256-GCM 加密备份。',
      chapters: [
        { time: '00:05', label: '液态玻璃浮尘星图、气泡物理回弹与实时手稿联动' },
        { time: '00:13', label: '生长树根系演化与折叠屏双树并排跨枝嫁接' },
        { time: '00:21', label: '水平悬停破冰卡、专注沙盒、7 向径向环与指绘草图' },
        { time: '00:37', label: '本机零依赖导出 Word/PPT 与 AES-256-GCM 加密备份' },
      ],
    },
    screenshots: [
      {
        src: './media/screenshots/ideahub/01.jpg',
        title: '生长树脉络视图 & 折叠屏双树并排嫁接',
        badge: '生长树 · 双树',
        caption:
          '一键把无序星图长成带根系脉络的逻辑生长树，任意节点可设为临时树根并折叠分支；在折叠屏展开态支持左右双树并排，直接把一棵树的支脉拖进另一棵树。',
      },
      {
        src: './media/screenshots/ideahub/02.jpg',
        title: '水平半折悬停破冰卡、7 向径向菜单与压感指绘',
        badge: '折叠屏 · 手势',
        caption:
          '折叠屏半折悬停时自动将 12 张思维破冰卡与语音/指绘操作落至下半屏；单手持握长按气泡即可唤出 7 向径向滑选环，随时随手画一张压感草图附着到灵感节点。',
      },
      {
        src: './media/screenshots/ideahub/03.jpg',
        title: '专注推演沙盒、分支快照与实时大纲双栏',
        badge: '推演沙盒',
        caption:
          '进入任意分支的专注沙盒隔离干扰，支持随时打分支快照并在平行分叉间自由回退；折叠屏展开自动呈现左侧画布 + 右侧实时手稿与大纲同步联动。',
      },
      {
        src: './media/screenshots/ideahub/04.jpg',
        title: '纯前端零依赖导出 Word/PPT & AES-256-GCM 加密备份',
        badge: '离线导出 · 加密',
        caption:
          '不经任何云端转码，本机直接封包可更新目录的 .docx、16:9 可编辑图形 .pptx 与讨论稿；备份支持明文 ZIP、PBKDF2+AES-256-GCM 密文 .ihb 以及 WebDAV 条件同步。',
      },
    ],
    sections: [
      {
        heading: '一、为什么做一套“先让想法漂浮，再慢慢长成大纲”的离线工具？',
        paragraphs: [
          '传统的树状大纲和思维导图软件都有个共同毛病：你脑子里刚冒出一个模模糊糊的词，它就逼你立刻给它找好父节点、分好层级、起好文件夹。结果层级还没想明白，灵感先被表格感磨没了。而另一头的云笔记又普遍绑定账号订阅，哪天停服或断网，自己的想法连导出来都费劲。',
          '于是自己从零写了一套本地优先（Local-First）、零第三方 JS 运行时依赖的跨端灵感工作台 IdeaHub（当前 v0.8.3）。同一份纯 HTML/CSS/JS/SVG 画布，既可以作为单文件 HTML 直接在浏览器双击离线运行，又分别套上了 Android™（Java/WebView + 本地 SQLite + AndroidX WindowManager 折叠屏监听）与 HarmonyOS™（ArkUI/ArkWeb + FormKit 2×2 桌面快捷捕念卡片 + ShareKit）原生外壳，并通过了 176 项自动化回归测试。',
        ],
      },
      {
        heading: '二、交互设计拆解：液态玻璃星图、生长树与折叠屏全姿态适配',
        paragraphs: [
          'IdeaHub 把一次完整思考拆成「随手捕念 → 自由碰撞 → 扎根成树 → 收割文稿」四步，每一步都尽量顺着手指的物理直觉走：',
        ],
        bullets: [
          '液态玻璃浮尘星图与微弱引力：新建灵感像玻璃气泡浮在星盘中，拖动时带柔和碰撞避让与回弹；拖到另一颗气泡边缘停留 0.3 秒即可拉出光丝建立关联，拖进圆心则直接融合两颗想法（同时保留完整融合历史随时可还原）；开启「微弱引力」会让共享标签或关键词的气泡轻轻聚拢，帮你在混沌里发现隐藏联系。',
          '生长树演化与双树并排嫁接：当想法逐渐成形，一键切入生长树即可沿根系梳理主干，支持设任意节点为临时树根、折叠分支、长按连线双向转换实虚线或在连线中插入新灵感；大屏与折叠屏展开态还能同屏打开两棵树，直接跨树拖枝嫁接。',
          '多媒体捕念 + 12 张思维破冰卡 + 专注沙盒：除文字外支持 90 秒离线语音录制（带实时波形）、压感指绘草图与拍照插图；思路卡壳时抽一张「第一性原理 / 失败预演 / 核心 1% / 最小验证」等破冰卡直接生成质疑或路径分支，并可用分支快照在平行推演中随时回退。',
          '折叠屏全姿态感应与移动端单手手势：展开自动进入双栏工作台（画布 + 实时手稿/大纲），竖折自动避让铰链折痕，水平半折悬停自动切入「上方看星图、下方点破冰卡/录音/指绘」的桌面姿态；单手手机端长按气泡唤出 7 向径向滑选菜单，并支持分屏图文直接拖入捕念。',
        ],
        quote: '好的效率工具不应该催着你立刻填表归档，而应该先接住零碎念头，等它自己长出脉络，最后一键收割成文稿。',
      },
      {
        heading: '三、零第三方依赖的本机 OOXML 导出与端到端加密同步',
        paragraphs: [
          '既然决定把数据完全握在自己手心，导出和备份环节就不能依赖外部云转换接口。v0.8.3 用纯手写浏览器原生能力把最硬核的收尾链路也打通了：',
        ],
        bullets: [
          '纯本地手写 OOXML 封包引擎：零第三方前端包直接在本机生成标准 .docx 文稿（含封面、可更新目录、分级标题、质疑/结论标注与插图）和 16:9 宽屏 .pptx 演示稿（文字与图形分别可编辑、支持浅色/深色主题），同时支持带 Mermaid 导图的 Markdown 讨论稿、JSON/TXT 以及最高 8K PNG / 矢量 SVG 海报。',
          '端到端本地加密归档（.ihb）：所有工作区数据默认落盘本机 SQLite（Android 端）或浏览器本地存储；导出备份除明文 ZIP 外，还内置基于标准 Web Crypto API 的加密格式——口令经 PBKDF2-HMAC-SHA256（60 万次迭代）派生密钥后执行 AES-256-GCM 认证加密，支持导入前预览与无损合并恢复。',
          '无云托管的 WebDAV 条件同步：不设任何自有云账号或订阅服务器；有跨设备同步需求时可自填个人 WebDAV 地址，同步流程严格采用强 ETag 与 If-Match 条件请求做乐观锁防覆盖冲突。',
        ],
        codeSnippet:
          '# IdeaHub v0.8.3 三端同构零依赖架构\n[纯原生 HTML / CSS / JS / SVG 核心画布 (Zero JS Runtime Deps)]\n  ├── Web 单文件离线版  ──> 浏览器本地存储 + Web Crypto AES-256-GCM + 本机 OOXML 导出\n  ├── Android 原生壳    ──> WebView + SQLite 落盘 + AndroidX WindowManager 折叠屏姿态监听\n  └── HarmonyOS 原生壳  ──> ArkUI/ArkWeb + FormKit 2×2 桌面捕念卡片 + ShareKit 系统分享',
      },
    ],
    notice: {
      title: '知识产权、个人自用与本地数据免责声明',
      content:
        '【知识产权与非商业声明】本文所述 IdeaHub 为作者个人效率折腾与自用工具实验，仅作交互设计、本地优先架构与实现效果分享；其原创核心画布代码、多端原生壳实现、OOXML 导出封装、交互视觉设计以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层系统库与开源基础组件归属对应权利人），未对外开源，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站不提供任何源代码、单文件离线包或安装包（APK / HAP）分发，无托管云服务，亦无任何商业化或对外盈利计划。\n【本地存储与数据安全免责】所述个人工具采用纯本地离线存储与端到端口令加密设计，无任何自有云端服务器留存用户数据或找回口令机制；若采用同类本地加密备份与自建 WebDAV 同步思路，请务必妥善保管加密口令并定期多副本备份，防止设备损坏、误删或忘记口令导致数据不可恢复。\n【开源致谢与商标归属声明】Web 核心层零第三方运行时依赖；Android 端原生外壳使用公有领域组件 SQLite 以及遵循 Apache License 2.0 的 AndroidX WindowManager 与 Kotlin 标准库/协程组件；WebDAV 为 IETF 开放协议标准。Android™ 为 Google LLC 的商标；HarmonyOS™ 为华为技术有限公司的商标或注册商标；Microsoft®、Word 与 PowerPoint 为 Microsoft Corporation 的注册商标或商标。本文仅在客观说明跨端适配与标准办公文档格式（.docx / .pptx / OOXML）本地兼容导出思路时以纯文字提及上述标识，本文及所述个人作品与上述任何企业、开源组织或同名项目无任何隶属、授权、赞助或官方背书关系。',
    },
  },
]

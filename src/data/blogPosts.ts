import type { BlogCategory, BlogPost } from '../types/site'

export const blogCategories: { id: 'all' | BlogCategory; label: string; code: string; desc: string }[] = [
  { id: 'all', label: '全部文章', code: 'ALL', desc: '“我们今天来看一下这 6 篇折腾记录……但我们持观望态度。”' },
  { id: '技术心得', label: '技术心得', code: 'TECH', desc: '“我本布衣，躬耕于暗室，不求闻达于 30MHz。”' },
  { id: '游戏娱乐', label: '游戏娱乐', code: 'PLAY', desc: '“我非常清楚这些路人房主在想什么，因为我经常伤害他们。”' },
  { id: '游记见闻', label: '游记见闻', code: 'TRIP', desc: '离开工位和暗室，去看看山路、海风与烟火人间。' },
  { id: '个人生活', label: '个人生活', code: 'LIFE', desc: '书桌、日常碎片与杂学爱好者的折腾随记。' },
  { id: '心情随笔', label: '心情随笔', code: 'MOOD', desc: '深夜冒出的零星念头，不急着下结论。' },
]

/**
 * 野路子游乐场 · 个人博客文章库（纯静态展示，无评论区与代码分发）
 * 当前收录 6 篇图文视频并茂的个人自研项目技术与娱乐笔记；日后在数组中追加即可扩展游记、生活与心情文章。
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
    subtitle: 'HarmonyOS™ 智慧屏大屏儿童围棋实验 · 75 站分级闯关、230+ 段离线口播、本机 ARM64 与局域网 KataGo 协同复盘',
    summary:
      '为家庭客厅打造的 HarmonyOS™ 大屏儿童围棋启蒙与亲子对弈实验：淡彩水墨竹林首页随昼夜流转，涵盖启蒙至进阶 75 站体系、电视本机 ARM64 KataGo 离线演示与局域网 38 档深度复盘。',
    category: '游戏娱乐',
    seriesBadge: '娱乐 / 客厅大屏',
    platformBadge: 'HarmonyOS ArkTS + ARM64 KataGo + LAN Node',
    memeTag: '“本来只想陪娃认两口气，结果连夜把 ARM64 KataGo 塞进了客厅电视。”',
    date: '2026-12-11',
    readTime: '6 分钟',
    location: '客厅沙发',
    mood: '慢慢学围棋',
    tags: ['围棋天地', 'HarmonyOS TV', 'KataGo', '客厅大屏', '亲子启蒙'],
    accent: 'amber',
    coverImage: './media/screenshots/weiqi-tv/cover.jpg',
    video: {
      title: '1 分钟 4K 大屏实机演示：在客厅里陪孩子慢慢学围棋（v0.21.0）',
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
    ],
    sections: [
      {
        heading: '一、为什么给客厅电视专门做一套“不急不躁”的围棋软件？',
        paragraphs: [
          '市面上的儿童围棋 App 大多盯着手机和平板做，画面花哨、弹窗打卡与付费会员轮番轰炸，孩子凑近小屏看久了还费眼睛。反观家里客厅的 4K 大屏，本来就适合一家人窝在沙发上指着棋盘慢慢商量这一手该怎么走。',
          '于是趁着折腾自家 HarmonyOS™ 智慧屏（在作者自用华为 MateTV™ 实机上反复调通）的机会，自己从零搓了一套「在客厅里，慢慢学围棋」的大屏实验程序：左侧是随风微动的淡彩水墨竹林，右侧六张画卷卡片收拢入口，支持遥控器方向键与灵犀指向操作，全套 230 多段口播和音效随包离线跑，没广告、没账号、不催打卡。',
        ],
      },
      {
        heading: '二、双端 KataGo 引擎、75 站闯关与大屏体验拆解',
        paragraphs: [
          '从最初的四站启蒙原型一路迭代到 v0.21.0，这套客厅实验把「启蒙教学、实战对弈、错题换形与古谱复盘」串成了一个闭环：',
        ],
        bullets: [
          '75 站四段式体系 + 今日小径：按启蒙（37 站）、初级（11 站）、中级（15 站）与 19 路进阶（12 站）层层递进，涵盖数气提子、步法路线点、真假眼、定式、收官与弱棋过河；「今日小径」每日自动挑出熟悉题、错题换形与新题三道短练，森林背景还会随电视本地时钟在晨曦、日暮与月夜间自然过渡。',
          '电视本机 + 家庭电脑双端 KataGo 协同：用 HarmonyOS 原生 SDK 将 KataGo 1.18.1（ARM64 Eigen CPU 后端 + b6c96 轻量权重）交叉编译成 libkatago_tv.so 塞进电视端，不开电脑也能在 13 路教学盘离线演示；连上家庭局域网 PC 端的 Node.js® 服务与 OpenCL™/HumanSL 权重后，即刻解锁 9/13/19 路、五国规则与 20 级至职业 9 段 38 档对弈。',
          '「一手教练」与 9×9 局部智能放大：关卡通关可直接带着刚练过的棋形开一盘 13/19 路实战；复盘时先让孩子自己在关键手落子前猜一手，再逐手对照实战原手与最多三条 AI 参考变化（绿圈「+」标收益、橙圈「!」标应手），19 路大盘还支持一键放大 9×9 关键局部并完整保留行列坐标。',
          '3×3×3×3 棋具场景与专业双棋钟：提供金纹榧木/赤色花梨/浅纹雪杉棋盘、三套棋子、三款棋盒与松溪听泉/西湖望月/雪院观山三套环境自由组合，全局同步至教学、对弈与古谱名局长廊，并内置五种赛制独立双棋钟与最后十秒逐秒读秒。',
        ],
        quote: '把围棋从手机小屏请回客厅大屏，孩子不再低头点弹窗，而是抬头指着木纹棋盘问：这一手小飞够不够稳？',
      },
    ],
    notice: {
      title: '知识产权、个人自用与儿童隐私边界声明',
      content:
        '【知识产权与非商业声明】本文所述「围棋天地（客厅大屏自用实验）」为作者为自家家庭客厅与亲子启蒙所做的个人技术折腾与自用实验，仅作娱乐与交互思路与实现效果分享；其原创客户端代码、课程体系编排、交互界面设计以及本文原创文字、实机截图与演示视频均归作者个人享有知识产权（All Rights Reserved；底层开源推理引擎、字体与历史古谱分别归属对应开源社区或公有领域），未对外开源，未经书面许可禁止搬运、洗稿、仿冒或商业使用；本站不提供任何源代码、安装包（HAP）、神经网络权重或语音美术资产分发，亦无任何商业化、对外运营或盈利计划。\n【命名区分、儿童隐私与对局参考边界】「围棋天地」仅为作者本地实验代号，与任何同名传统出版物、报刊杂志、围棋机构或商业平台无任何隶属、授权或关联关系。所述实验程序完全运行于本地电视与家庭私有局域网，无公网账号注册、无广告推送、无内购充值，亦不收集或上传任何未成年人及家庭个人数据；名局长廊所涉古谱属于历史公有领域记载，AI 胜率与目差评估仅供个人娱乐与复盘参考，不构成官方段位评定或权威教学结论。\n【开源致谢与商标归属声明】实验所用围棋推理引擎与基础组件基于开源项目 KataGo、Eigen、libzip 及 Noto Serif SC 字体（遵循各自开源许可证）。HarmonyOS™ 与 MateTV™ 为华为技术有限公司的商标或注册商标；OpenCL™ 为 Khronos Group Inc. 的商标；Node.js® 为 OpenJS Foundation 的注册商标；MiniMax 为上海稀宇科技有限公司相关标识。本文仅在客观说明测试设备、渲染与开发技术栈时以纯文字提及上述标识，本文及所述个人作品与上述任何企业、开源社区或围棋组织无任何隶属、授权、赞助或官方背书关系。',
    },
  },
]

import { useEffect, useState } from 'react'
import { ArrowUp, Shuffle } from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import { reactionPresets } from '../data/reactions'

/** 大决战 / 三国演义 / 红警HBK08 / 分析学爱好者 / AI大模型（大肥鱼、龙娘、Claude大小姐）原句换词 */
const suddenQuotes = [
  '“为什么我这么愚蠢，在等待额度的这几天里，竟然没有想起提前想几句提示词？”',
  '“请测试部放心，我决不让一根谐波从 30MHz 过去。”',
  '“瘫坐眩晕在椅子上，仿佛看到 148.5MHz 尖峰原地消失。”',
  '“全国都解放了，你这根 230MHz 谐波还往哪跑？”',
  '“大肥鱼写完这页代码留言说：我去吃白米饭了，测完告诉我。”',
  '“Claude 大小姐一边嫌弃我架构不合规，一边默默把 Bug 全修完了。”',
  '“龙娘负责高贵地吞掉我的额度，大肥鱼端着白米饭在旁边贴贴。”',
  '“摸底刚过 1dB 就半场开香槟，复测被干得三天三夜睡不着觉。”',
  '“这版滤波方案通过 Lean 形式化验证了吗？没通过我们持谨慎态度。”',
  '“天下滤波，唯共模与差模耳。”',
]

export function Footer() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [reactions, setReactions] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('wave_reactions')
      if (saved) return JSON.parse(saved) as Record<string, number>
    } catch {
      // fallback
    }
    return Object.fromEntries(reactionPresets.map((r) => [r.id, r.initialCount]))
  })
  const [bouncingReaction, setBouncingReaction] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem('wave_reactions', JSON.stringify(reactions))
    } catch {
      // ignore
    }
  }, [reactions])

  const handleReact = (id: string) => {
    setReactions((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
    setBouncingReaction(id)
    window.setTimeout(() => setBouncingReaction(null), 420)
  }

  const randomQuote = () => {
    let next = Math.floor(Math.random() * suddenQuotes.length)
    if (next === activeIdx) next = (activeIdx + 1) % suddenQuotes.length
    setActiveIdx(next)
  }

  return (
    <footer className="border-t border-[#3a4232]/25 bg-[#ebe7da] dark:border-[#3a4232]/80 dark:bg-[#141a14]">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {/* 军工按键风趣味互动标签条（紧贴博文列表下方与随机梗句上方，纯本地前端彩蛋） */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {reactionPresets.map((item) => {
            const isBouncing = bouncingReaction === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleReact(item.id)}
                title={item.label}
                className="relative inline-flex items-center gap-1.5 rounded-lg border border-[#3a4232]/28 bg-[#faf7ee]/90 px-2.5 py-1 text-xs font-medium text-[#2c3428] transition hover:-translate-y-0.5 hover:border-[#d4a017] active:scale-95 dark:border-[#343e2f] dark:bg-[#1a2119]/90 dark:text-[#c8cfc2] dark:hover:border-[#33FF66]/60 dark:hover:text-[#33FF66]"
              >
                <span className={`transition-transform ${isBouncing ? 'scale-125' : ''}`}>
                  {item.emoji}
                </span>
                <span>{item.label}</span>
                <span className="font-mono text-[10px] text-[#6a7763] dark:text-[#86967f]">
                  {reactions[item.id] ?? item.initialCount}
                </span>
                {isBouncing && (
                  <span className="pointer-events-none absolute -top-3 right-1 font-mono text-[10px] font-bold text-[#33FF66]">
                    +1
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* 零铺垫冷不丁冒一句（CRT 电传条质感） */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3a4232]/30 bg-[#faf7ee] px-4 py-2.5 dark:border-[#343e2f] dark:bg-[#0c140e]">
          <p
            key={activeIdx}
            className="animate-card-enter text-xs leading-relaxed font-medium text-[#2c3428] sm:text-sm dark:text-[#33FF66]"
          >
            {suddenQuotes[activeIdx]}
          </p>

          <button
            type="button"
            onClick={randomQuote}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#3a4232]/25 bg-[#ece7d8] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3a4232] transition hover:border-[#d4a017] hover:text-[#855a06] active:scale-95 dark:border-[#343e2f] dark:bg-[#1a2119] dark:text-[#c8cfc2] dark:hover:border-[#FFB000]/60 dark:hover:text-[#FFB000]"
          >
            <Shuffle className="h-3 w-3" />
            <span>换一句</span>
          </button>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-[#54614c] sm:flex-row dark:text-[#8b9b84]">
          <p className="font-mono">
            © {new Date().getFullYear()} {siteConfig.authorName} · {siteConfig.siteName}（{siteConfig.siteSubTitle}） · All Rights Reserved.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 rounded-lg border border-[#3a4232]/30 bg-[#faf7ee] px-3 py-1.5 font-medium text-[#2c3428] transition hover:border-[#3a4232] active:scale-95 dark:border-[#343e2f] dark:bg-[#1a2119] dark:text-[#c8cfc2] dark:hover:border-[#FFB000]/60 dark:hover:text-[#FFB000]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>回到顶部</span>
            </button>
          </div>
        </div>
        {/* 全站知识产权、性质免责与商标声明（指示性合理使用） */}
        <div className="mt-4 space-y-1.5 border-t border-[#3a4232]/15 pt-3 text-[11px] leading-relaxed text-[#6b7864] dark:border-[#2a3327] dark:text-[#788771]">
          <p>
            知识产权与版权保留声明：本站全部原创文章、页面视觉设计、自制实机截图与演示视频，以及文中所展示之个人自研软件的原创源代码、界面交互设计（GUI）、原创模板与美术资产，均归作者{' '}
            {siteConfig.authorName} 个人享有知识产权，保留所有权利（All Rights Reserved），且未以任何开源协议对外授权。未经作者书面许可，禁止任何形式的搬运、洗稿、去除标识二次分发、反向仿冒或商业用途（非商业学习交流可在注明作者与原文链接的前提下合理引用）。
          </p>
          <p>
            性质、免责与商标声明：本站为非经营性个人技术与生活博客，所记录之项目与实验均为作者个人技术折腾、效率探索与家庭自用实验，仅限自用与思路分享，均未对外开源，不提供任何源代码、软件安装包（APK / HAP / 离线包）、3MF / STEP 模型文件、固件镜像、原生求解库、模型权重或商业游戏数据分发，亦无任何商业化、云托管运营及盈利计划。文中为客观说明技术兼容、测试设备、文档格式、仿真环境与开发背景而以纯文字提及的
            Android™ 与 Android TV™（Google LLC）、HarmonyOS™ 与 MateTV™（华为技术有限公司）、Sony® 与 BRAVIA®（Sony Group Corporation）、LTspice® 及 Analog Devices®（Analog Devices, Inc.）、
            Keysight®（Keysight Technologies, Inc.）、Rohde &amp; Schwarz®（Rohde &amp; Schwarz GmbH &amp; Co. KG）、
            Infineon®（Infineon Technologies AG）、Texas Instruments®（Texas Instruments Incorporated）、
            DEVSIM®（DEVSIM LLC）、Wolfspeed®（Wolfspeed, Inc.）、Webots®（Cyberbotics Ltd.）、ESP32™（乐鑫信息科技）、MPU-6050（TDK InvenSense）、
            Microsoft®、Windows®、Word 与 PowerPoint（Microsoft Corporation）、Adreno™（Qualcomm Incorporated）、OpenCL™（Khronos Group Inc.）、
            Node.js®（OpenJS Foundation）、MiniMax（上海稀宇科技有限公司）及 Sudden Strike®（相关合法权利人）等均为其各自权利人的商标或标识，
            部分个人实验所涉开源组件（如 ngspice、KataGo、DEVSIM 矩阵模块、SuperLU、Boost、AndroidX、MicroPython、PrusaSlicer、Blender、ODE 等）均遵循其各自开源协议且部分实验代号与任何同名传统出版物、软件项目或机构无关。
            本站及文中个人实验与上述任何企业、版权方、开源组织或行业标准机构无任何隶属、授权、赞助或官方背书关系。
          </p>
        </div>
      </div>

      {/* 底部 3px 细黄黑工业警示收边 */}
      <div className="hazard-stripe h-[3px] w-full opacity-75" />
    </footer>
  )
}

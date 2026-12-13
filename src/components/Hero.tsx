import { useRef, useState } from 'react'
import { RefreshCw, UserRound } from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import { AtompunkOscilloscope } from './AtompunkOscilloscope'
import type { BlogCategory, BlogPost } from '../types/site'

interface HeroProps {
  posts: BlogPost[]
  onQuickCategory: (category: 'all' | BlogCategory) => void
  onOpenAbout: () => void
  onOpenOwnerStats?: () => void
}

/**
 * 原子朋克战地控制台标题区 + 原版 LAB-01W 废土示波终端
 */
export function Hero({ posts, onQuickCategory, onOpenAbout, onOpenOwnerStats }: HeroProps) {
  const [subtitleIdx, setSubtitleIdx] = useState(0)
  const currentSubtitle = siteConfig.heroSubtitles[subtitleIdx] ?? siteConfig.heroSubtitles[0]
  const secretTapRef = useRef<{ count: number; lastMs: number }>({ count: 0, lastMs: 0 })

  const handleTerminalTap = () => {
    const now = Date.now()
    const nextCount = now - secretTapRef.current.lastMs < 1600 ? secretTapRef.current.count + 1 : 1
    secretTapRef.current = { count: nextCount, lastMs: now }
    if (nextCount >= 5) {
      secretTapRef.current = { count: 0, lastMs: 0 }
      onOpenOwnerStats?.()
    }
  }

  const techCount = posts.filter((p) => p.category === '技术心得').length
  const playCount = posts.filter((p) => p.category === '游戏娱乐').length
  const toolCount = posts.filter((p) => p.category === '效率工具').length

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#3a4232]/25 bg-[#f4f0e4]/85 pt-6 pb-6 backdrop-blur-xs dark:border-[#3a4232]/75 dark:bg-[#161d16]/90"
    >
      {/* 角落极淡工业丝印暗纹 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-8 hidden select-none font-mono text-[11px] leading-5 text-[#3a4232]/[0.1] xl:block dark:text-[#33FF66]/[0.07]"
      >
        <div>∇ × E = -∂B/∂t</div>
        <div>丞相，起峰了</div>
        <div className="italic">// Lean 验证通过了吗</div>
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          {/* 左侧：军工铭牌标题、复古歪印章与无铺垫副标题电报纸条 */}
          <div className="max-w-xl">
            <div
              onClick={handleTerminalTap}
              className="mb-1.5 flex select-none items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5e6a56] dark:text-[#7e8f76]"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#33FF66] shadow-[0_0_6px_#33FF66]" />
              <span>FIELD TERMINAL // GOODFELLAS-01</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1a2017] sm:text-3xl dark:text-[#ebf2e6]">
                {siteConfig.siteName}
              </h1>
              <span className="stamp-badge inline-block -rotate-2 rounded-md bg-[#d4a017]/15 px-2.5 py-0.5 text-xs font-bold text-[#8a5d07] transition-transform duration-200 hover:rotate-0 dark:bg-[#FFB000]/12 dark:text-[#FFB000]">
                {siteConfig.siteSubTitle}
              </span>
            </div>

            {/* 副标题电报纸条：零铺垫、无标签，冷不丁冒出来 */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="sticky-note relative inline-flex max-w-full rotate-[0.4deg] items-center gap-2 rounded-xl border border-[#3a4232]/30 bg-[#fbf8ee] px-3.5 py-1.5 text-xs shadow-xs sm:text-[13px] dark:border-[#3a4232] dark:bg-[#0c160f]">
                <span className="tape-copper pointer-events-none absolute -top-1.5 left-5 h-2.5 w-8 -rotate-6 rounded-[2px] opacity-85" />
                <span className="font-medium text-[#22291e] dark:text-[#33FF66]">
                  {currentSubtitle}
                </span>
                {siteConfig.heroSubtitles.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSubtitleIdx((prev) => (prev + 1) % siteConfig.heroSubtitles.length)
                    }
                    title="换一句"
                    className="ml-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[#6b7663] transition hover:bg-[#3a4232]/15 hover:text-[#1c2219] active:rotate-180 dark:text-[#6e8f75] dark:hover:bg-[#33FF66]/15 dark:hover:text-[#33FF66]"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* 博客频道快捷拨片 + 关于站长入口 */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3a4232]/30 bg-[#ebe7da] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3c4637] transition hover:-translate-y-0.5 hover:border-[#d4a017] hover:text-[#855a06] active:scale-95 dark:border-[#3a4232] dark:bg-[#1d241c] dark:text-[#c8d4c0] dark:hover:border-[#FFB000]/55 dark:hover:text-[#FFB000]"
              >
                <UserRound className="h-3 w-3" />
                <span>关于站长 · {siteConfig.authorName}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickCategory('技术心得')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1A6B33]/40 bg-[#1A6B33]/10 px-2.5 py-1 font-medium text-[#155729] transition hover:-translate-y-0.5 hover:bg-[#1A6B33]/18 active:scale-95 dark:border-[#33FF66]/35 dark:bg-[#08140C] dark:text-[#33FF66] dark:hover:bg-[#1A6B33]/35"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#33FF66] shadow-[0_0_5px_#33FF66]" />
                <span>技术心得 · {techCount}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickCategory('游戏娱乐')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4a017]/50 bg-[#d4a017]/12 px-2.5 py-1 font-medium text-[#855a06] transition hover:-translate-y-0.5 hover:bg-[#d4a017]/20 active:scale-95 dark:border-[#FFB000]/35 dark:bg-[#1f1708] dark:text-[#FFB000] dark:hover:bg-[#FFB000]/20"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFB000] shadow-[0_0_5px_#FFB000]" />
                <span>游戏娱乐 · {playCount}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickCategory('效率工具')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#5b4694]/45 bg-[#5b4694]/10 px-2.5 py-1 font-medium text-[#4a3580] transition hover:-translate-y-0.5 hover:bg-[#5b4694]/18 active:scale-95 dark:border-[#b497ff]/40 dark:bg-[#161124] dark:text-[#c7b3ff] dark:hover:bg-[#b497ff]/20"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b497ff] shadow-[0_0_5px_#b497ff]" />
                <span>效率工具 · {toolCount}</span>
              </button>
            </div>
          </div>

          {/* 右侧：原版 LAB-01W 原子朋克废土示波终端 */}
          <div className="w-full shrink-0 lg:w-[476px]">
            <AtompunkOscilloscope />
          </div>
        </div>
      </div>
    </section>
  )
}

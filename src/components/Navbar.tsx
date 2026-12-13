import { useEffect, useState } from 'react'
import { FileText, Menu, Monitor, X } from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import type { BlogCategory } from '../types/site'

interface NavbarProps {
  activeCategory: 'all' | BlogCategory
  inArticle: boolean
  inAbout: boolean
  onGoHome: () => void
  onSelectCategory: (cat: 'all' | BlogCategory) => void
  onOpenAbout: () => void
  isDark: boolean
  onToggleTheme: () => void
}

const navItems: { id: 'all' | BlogCategory; label: string }[] = [
  { id: 'all', label: '全部博客' },
  { id: '技术心得', label: '技术心得' },
  { id: '游戏娱乐', label: '游戏娱乐' },
  { id: '效率工具', label: '效率工具' },
  { id: '游记见闻', label: '游记见闻' },
  { id: '个人生活', label: '个人生活' },
  { id: '心情随笔', label: '心情随笔' },
]

export function Navbar({
  activeCategory,
  inArticle,
  inAbout,
  onGoHome,
  onSelectCategory,
  onOpenAbout,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (scrollable <= 0) {
        setScrollProgress(0)
        return
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-[#3a4232]/25 bg-[#ebe7da]/92 backdrop-blur-md transition-colors dark:border-[#3a4232]/80 dark:bg-[#171e17]/92">
      {/* 顶部 3px 细黄黑工业警示饰线 */}
      <div className="hazard-stripe h-[3px] w-full opacity-80" />

      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => {
            onGoHome()
            setMobileOpen(false)
          }}
          className="group flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1E221F] bg-[#08140C] text-[#33FF66] shadow-inner transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
            <svg
              viewBox="0 0 28 28"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M2 14 C 5 6, 8 6, 11 14 C 14 22, 17 22, 20 14 C 22 9, 24 9, 26 14" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="font-display text-sm font-bold tracking-tight text-[#1e241b] sm:text-base dark:text-[#e4ece0]">
              {siteConfig.siteName}
            </span>
          </div>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = !inArticle && !inAbout && activeCategory === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors lg:text-sm ${
                  isActive
                    ? 'bg-[#3A4232] text-[#f2f6ee] dark:border dark:border-[#33FF66]/45 dark:bg-[#0c1a11] dark:text-[#33FF66]'
                    : 'text-[#3b4536] hover:bg-[#3a4232]/12 hover:text-[#141a12] dark:text-[#b4c0ad] dark:hover:bg-[#33FF66]/10 dark:hover:text-[#33FF66]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
          <button
            type="button"
            onClick={onOpenAbout}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors lg:text-sm ${
              inAbout
                ? 'bg-[#3A4232] text-[#f2f6ee] dark:border dark:border-[#FFB000]/50 dark:bg-[#1f1708] dark:text-[#FFB000]'
                : 'text-[#3b4536] hover:bg-[#3a4232]/12 hover:text-[#141a12] dark:text-[#b4c0ad] dark:hover:bg-[#FFB000]/10 dark:hover:text-[#FFB000]'
            }`}
          >
            关于站长
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="切换终端暗室 / 档案手册模式"
            className="flex items-center gap-1.5 rounded-lg border border-[#3a4232]/30 bg-[#f6f3e8] px-2.5 py-1.5 text-xs font-medium text-[#2c3428] transition hover:border-[#d4a017] active:scale-95 dark:border-[#3a4232] dark:bg-[#1e251d] dark:text-[#c8cfc2] dark:hover:border-[#FFB000]/60 dark:hover:text-[#FFB000]"
          >
            {isDark ? (
              <>
                <FileText className="h-3.5 w-3.5 text-[#FFB000]" />
                <span className="hidden sm:inline">档案手册</span>
              </>
            ) : (
              <>
                <Monitor className="h-3.5 w-3.5 text-[#1A6B33]" />
                <span className="hidden sm:inline">终端暗室</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#3a4232]/30 bg-[#f6f3e8] text-[#2c3428] md:hidden dark:border-[#3a4232] dark:bg-[#1e251d] dark:text-[#c8cfc2]"
            aria-label="展开导航菜单"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 底部 2px 磷光绿→琥珀滚动进度线 */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#1A6B33] via-[#33FF66] to-[#FFB000] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {mobileOpen && (
        <div className="border-t border-[#3a4232]/25 bg-[#ebe7da] px-4 py-2.5 md:hidden dark:border-[#3a4232]/80 dark:bg-[#171e17]">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectCategory(item.id)
                  setMobileOpen(false)
                }}
                className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${
                  !inArticle && !inAbout && activeCategory === item.id
                    ? 'bg-[#3A4232] text-[#33FF66] dark:bg-[#0c1a11]'
                    : 'text-[#2c3428] hover:bg-[#3a4232]/10 dark:text-[#d8e0d2] dark:hover:bg-[#33FF66]/10'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onOpenAbout()
                setMobileOpen(false)
              }}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${
                inAbout
                  ? 'bg-[#3A4232] text-[#FFB000] dark:bg-[#1f1708]'
                  : 'text-[#2c3428] hover:bg-[#3a4232]/10 dark:text-[#d8e0d2] dark:hover:bg-[#FFB000]/10'
              }`}
            >
              关于站长
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

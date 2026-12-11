import { useEffect, useState, type FormEvent } from 'react'
import {
  BarChart3,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  PenSquare,
  RefreshCw,
  Sparkles,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import {
  POST_REACTION_DEFS,
  fetchOwnerStats,
  type AdminStatsResponse,
} from '../lib/analytics'
import { OwnerCmsPanel } from './OwnerCmsPanel'
import { OwnerAboutPanel } from './OwnerAboutPanel'
import type { AboutProfile, BlogPost } from '../types/site'

type ConsoleTab = 'stats' | 'cms' | 'about'

interface OwnerStatsModalProps {
  open: boolean
  onClose: () => void
  builtInIds: Set<string>
  cmsPostIds: Set<string>
  hiddenIds: string[]
  allPosts: BlogPost[]
  about: AboutProfile | null
  onCmsPostsUpdated: (next: { posts: BlogPost[]; hiddenIds: string[]; updatedAt: string }) => void
  onAboutUpdated: (next: AboutProfile) => void
  onJumpToPost?: (postId: string) => void
  onViewAbout?: () => void
}

const SECRET_STORAGE_KEY = 'goodfellas_owner_secret'

/**
 * 仅站长可见的三合一暗室私密控制台（需服务端 ADMIN_SECRET 鉴权）
 * - Tab 1: 访客统计仪表盘（PV / UV / 近 7 日趋势 / 博文阅读与表情明细）
 * - Tab 2: 写文章与编辑现有博文（支持图文、视频上传、隐藏与恢复）
 * - Tab 3: 编辑「关于站长」信息页（头像、简介、相册、视频、链接）
 * 普通访客在页面上完全看不到此入口或任何后台控件。
 */
export function OwnerStatsModal({
  open,
  onClose,
  builtInIds,
  cmsPostIds,
  hiddenIds,
  allPosts,
  about,
  onCmsPostsUpdated,
  onAboutUpdated,
  onJumpToPost,
  onViewAbout,
}: OwnerStatsModalProps) {
  const [secretInput, setSecretInput] = useState('')
  const [remember, setRemember] = useState(true)
  const [activeSecret, setActiveSecret] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<ConsoleTab>('stats')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<AdminStatsResponse | null>(null)

  const postIds = allPosts.map((p) => p.id)

  const loadStats = async (token: string, persist: boolean) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchOwnerStats(token, postIds)
      setStats(data)
      setActiveSecret(token)
      if (persist) {
        try {
          localStorage.setItem(SECRET_STORAGE_KEY, token)
        } catch {
          // ignore
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '口令验证失败或云端统计未就绪')
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return
    try {
      const saved = localStorage.getItem(SECRET_STORAGE_KEY)
      if (saved) {
        setSecretInput(saved)
        void loadStats(saved, true)
      }
    } catch {
      // ignore
    }
  }, [open])

  if (!open) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!secretInput.trim()) return
    void loadStats(secretInput.trim(), remember)
  }

  const handleLogout = () => {
    try {
      localStorage.removeItem(SECRET_STORAGE_KEY)
    } catch {
      // ignore
    }
    setActiveSecret(null)
    setStats(null)
    setSecretInput('')
    setError(null)
    setActiveTab('stats')
  }

  const maxDailyPv = stats ? Math.max(1, ...stats.last7Days.map((d) => d.pv)) : 1

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2.5 backdrop-blur-sm sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-pop relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-[#33FF66]/45 bg-[#0c140e] text-[#dce8d8] shadow-2xl ${
          activeSecret && activeTab !== 'stats' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
      >
        <div className="hazard-stripe h-[3px] w-full shrink-0 opacity-85" />

        {/* 顶部栏 */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#223325] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#33FF66]" />
            <span className="font-mono text-xs font-bold tracking-wider text-[#33FF66]">
              OWNER CONSOLE // 站长私密控制台
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {activeSecret && (
              <>
                <button
                  type="button"
                  onClick={() => void loadStats(activeSecret, remember)}
                  disabled={loading}
                  title="刷新数据"
                  className="rounded-lg border border-[#2a3f2d] bg-[#132016] p-1.5 text-[#9bc4a1] transition hover:border-[#33FF66]/60 hover:text-[#33FF66] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="退出并清除本机口令"
                  className="rounded-lg border border-[#2a3f2d] bg-[#132016] p-1.5 text-[#d99b8c] transition hover:border-[#e66c5c]/60 hover:text-[#ff7866]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#8ca38f] hover:bg-white/10 hover:text-white"
              aria-label="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 鉴权通过后的 3 枚功能切换标签 */}
        {activeSecret && stats && (
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[#1d2d20] bg-[#0a110c] px-4 py-2 sm:px-5">
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'stats'
                  ? 'border border-[#33FF66]/60 bg-[#14331d] text-[#33FF66]'
                  : 'border border-transparent text-[#9bb39e] hover:bg-white/5 hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>访客仪表盘</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('cms')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'cms'
                  ? 'border border-[#33FF66]/60 bg-[#14331d] text-[#33FF66]'
                  : 'border border-transparent text-[#9bb39e] hover:bg-white/5 hover:text-white'
              }`}
            >
              <PenSquare className="h-3.5 w-3.5" />
              <span>写文章 / 编辑博文</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'about'
                  ? 'border border-[#FFB000]/60 bg-[#241b0b] text-[#FFB000]'
                  : 'border border-transparent text-[#9bb39e] hover:bg-white/5 hover:text-white'
              }`}
            >
              <UserRound className="h-3.5 w-3.5" />
              <span>编辑「关于站长」</span>
            </button>
          </div>
        )}

        {/* 可滚动主体区域 */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {!activeSecret || !stats ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-[#9cb59f]">
                本控制台仅限站长本人进入（支持查看私密访客统计、在线写随笔/编辑博文上传图文视频、以及编辑「关于站长」信息页）。后端采用 Cloudflare Pages 加密口令鉴权，普通访客完全无法访问。
              </p>

              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#33FF66]/70" />
                <input
                  type="password"
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  placeholder="请输入站长访问口令..."
                  autoFocus
                  className="w-full rounded-xl border border-[#2b402e] bg-[#08100a] py-2.5 pr-3 pl-9 font-mono text-sm text-[#33FF66] outline-none focus:border-[#33FF66]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#95ad98]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-[#33FF66]"
                />
                <span>在本机浏览器记住口令（下次免重复输入）</span>
              </label>

              {error && (
                <div className="rounded-lg border border-[#a82820]/60 bg-[#2b1210] px-3 py-2 text-xs text-[#ff9387]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !secretInput.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#33FF66]/60 bg-[#12301b] py-2.5 text-sm font-bold text-[#33FF66] transition hover:bg-[#194527] disabled:opacity-50"
              >
                <span>{loading ? '正在验证并拉取数据...' : '解锁站长私密控制台'}</span>
              </button>
            </form>
          ) : activeTab === 'cms' ? (
            <OwnerCmsPanel
              secret={activeSecret}
              builtInIds={builtInIds}
              cmsPostIds={cmsPostIds}
              hiddenIds={hiddenIds}
              allPosts={allPosts}
              onUpdated={onCmsPostsUpdated}
              onJumpToPost={(pid) => {
                onClose()
                onJumpToPost?.(pid)
              }}
            />
          ) : activeTab === 'about' ? (
            <OwnerAboutPanel
              secret={activeSecret}
              initialAbout={about}
              onSaved={onAboutUpdated}
              onViewAbout={() => {
                onClose()
                onViewAbout?.()
              }}
            />
          ) : (
            <div className="space-y-5">
              {/* 4 项核心 KPI */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#253b29] bg-[#101c13] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#85a389]">
                    <Eye className="h-3 w-3 text-[#33FF66]" />
                    <span>总浏览量 PV</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#33FF66]">
                    {stats.totalPv}
                  </div>
                </div>

                <div className="rounded-xl border border-[#253b29] bg-[#101c13] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#85a389]">
                    <BarChart3 className="h-3 w-3 text-[#FFB000]" />
                    <span>今日 PV ({stats.today.slice(5)})</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#FFB000]">
                    {stats.todayPv}
                  </div>
                </div>

                <div className="rounded-xl border border-[#253b29] bg-[#101c13] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#85a389]">
                    <Users className="h-3 w-3 text-[#6fd6eb]" />
                    <span>累计独立访客 UV</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#6fd6eb]">
                    {stats.totalUv}
                  </div>
                  <div className="font-mono text-[10px] text-[#6d8771]">
                    今日 UV: {stats.todayUv}
                  </div>
                </div>

                <div className="rounded-xl border border-[#253b29] bg-[#101c13] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#85a389]">
                    <Sparkles className="h-3 w-3 text-[#f29b8f]" />
                    <span>全站表情总计</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#f29b8f]">
                    {stats.totalReactions}
                  </div>
                </div>
              </div>

              {/* 最近 7 天访问趋势迷你柱状图 */}
              <div className="rounded-xl border border-[#253b29] bg-[#0e1810] p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#8ca890]">
                  <span>LAST 7 DAYS // 近 7 日浏览趋势（北京时间）</span>
                  <span>PV / UV</span>
                </div>
                <div className="grid grid-cols-7 items-end gap-2 pt-2">
                  {stats.last7Days.map((day) => {
                    const pct = Math.max(8, Math.round((day.pv / maxDailyPv) * 100))
                    return (
                      <div key={day.date} className="flex flex-col items-center gap-1">
                        <span className="font-mono text-[10px] font-bold text-[#33FF66]">
                          {day.pv}
                        </span>
                        <div className="flex h-20 w-full items-end rounded-md bg-[#162619] p-1">
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full rounded-sm bg-gradient-to-t from-[#1A6B33] to-[#33FF66] transition-all"
                          />
                        </div>
                        <span className="font-mono text-[10px] text-[#7c9680]">
                          {day.date.slice(5)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* 各篇博文浏览与表情明细 */}
              <div className="rounded-xl border border-[#253b29] bg-[#0e1810] p-4">
                <div className="mb-3 font-mono text-[11px] text-[#8ca890]">
                  ARTICLE BREAKDOWN // 博文阅读与花式表情明细
                </div>
                <div className="space-y-2.5">
                  {allPosts.map((post) => {
                    const views = stats.postViews[post.id] ?? 0
                    const r = stats.reactionsByPost[post.id]
                    const rSummary = r
                      ? POST_REACTION_DEFS.filter((d) => (r[d.id] ?? 0) > 0)
                          .map((d) => `${d.emoji}${r[d.id]}`)
                          .join(' ')
                      : ''
                    return (
                      <div
                        key={post.id}
                        className="flex flex-col justify-between gap-1.5 rounded-lg border border-[#1f3122] bg-[#121e15] px-3 py-2.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <span className="mr-2 font-mono text-[10px] font-bold text-[#FFB000]">
                            {post.code}
                          </span>
                          <span className="text-xs font-semibold text-[#e2eee0]">
                            {post.title}
                          </span>
                          {rSummary && (
                            <div className="mt-1 font-mono text-[11px] text-[#a5bda8]">
                              {rSummary}
                            </div>
                          )}
                        </div>
                        <span className="shrink-0 rounded-md bg-[#08140C] px-2 py-1 font-mono text-xs font-bold text-[#33FF66]">
                          {views} 阅读
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="text-right font-mono text-[10px] text-[#6d8571]">
                数据更新时间：{new Date(stats.updatedAt).toLocaleString('zh-CN')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

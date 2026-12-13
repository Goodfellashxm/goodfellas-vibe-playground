import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import {
  POST_REACTION_DEFS,
  createEmptyReactionCounts,
  fetchPostReactions,
  loadLocalCounts,
  loadLocalPicked,
  saveLocalCounts,
  saveLocalPicked,
  togglePostReaction,
  type PostReactionId,
  type ReactionCounts,
} from '../lib/analytics'

interface PostReactionBarProps {
  postId: string
  onCountsChange?: (postId: string, counts: ReactionCounts) => void
}

/**
 * 博文底部花式点赞表情栏（类似 Facebook Reactions，支持多选、取消、实时计数与漂浮粒子特效）
 * 纯固定表情点击，无自由文本发布，完全符合个人站点备案规范。
 */
export function PostReactionBar({ postId, onCountsChange }: PostReactionBarProps) {
  const [counts, setCounts] = useState<ReactionCounts>(() => loadLocalCounts(postId))
  const [picked, setPicked] = useState<PostReactionId[]>(() => loadLocalPicked(postId))
  const [poppingId, setPoppingId] = useState<PostReactionId | null>(null)
  const [cloudSynced, setCloudSynced] = useState(false)

  useEffect(() => {
    let alive = true
    setCounts(loadLocalCounts(postId))
    setPicked(loadLocalPicked(postId))
    fetchPostReactions(postId).then(({ counts: next, synced }) => {
      if (!alive) return
      setCounts(next)
      setCloudSynced(synced)
      onCountsChange?.(postId, next)
    })
    return () => {
      alive = false
    }
  }, [postId])

  const totalCount = POST_REACTION_DEFS.reduce((sum, def) => sum + (counts[def.id] ?? 0), 0)
  const topActiveEmojis = POST_REACTION_DEFS.filter((d) => (counts[d.id] ?? 0) > 0)
    .sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0))
    .slice(0, 3)

  const handleClick = async (emojiId: PostReactionId) => {
    const alreadyPicked = picked.includes(emojiId)
    const delta: 1 | -1 = alreadyPicked ? -1 : 1

    const nextPicked = alreadyPicked
      ? picked.filter((id) => id !== emojiId)
      : [...picked, emojiId]
    const optimistic: ReactionCounts = {
      ...createEmptyReactionCounts(),
      ...counts,
      [emojiId]: Math.max(0, (counts[emojiId] ?? 0) + delta),
    }

    setPicked(nextPicked)
    setCounts(optimistic)
    saveLocalPicked(postId, nextPicked)
    saveLocalCounts(postId, optimistic)
    onCountsChange?.(postId, optimistic)

    if (delta === 1) {
      setPoppingId(emojiId)
      window.setTimeout(() => {
        setPoppingId((curr) => (curr === emojiId ? null : curr))
      }, 520)
    }

    const { counts: serverCounts, synced } = await togglePostReaction(postId, emojiId, delta)
    if (synced && serverCounts) {
      setCounts(serverCounts)
      setCloudSynced(true)
      onCountsChange?.(postId, serverCounts)
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-[#3a4232]/28 bg-[#f2eee2]/90 p-4 sm:p-5 dark:border-[#344032] dark:bg-[#111912]">
      {/* 顶部汇总栏（类似 Facebook 叠放表情 + 计数） */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {topActiveEmojis.length > 0 ? (
            <span className="inline-flex items-center -space-x-1">
              {topActiveEmojis.map((d) => (
                <span
                  key={d.id}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#faf7ee] bg-[#e6e0cf] text-xs shadow-xs dark:border-[#111912] dark:bg-[#1c261d]"
                >
                  {d.emoji}
                </span>
              ))}
            </span>
          ) : (
            <Sparkles className="h-4 w-4 text-[#d4a017] dark:text-[#FFB000]" />
          )}
          <span className="text-xs font-bold text-[#1f261b] sm:text-sm dark:text-[#e4eee0]">
            {totalCount > 0 ? `已收获 ${totalCount} 个花式表情` : '读完了？来给这篇扔个花式表情'}
          </span>
        </div>

        <span className="font-mono text-[10px] text-[#6b7864] dark:text-[#7e8f76]">
          {cloudSynced ? 'LIVE REACTIONS · 可多选/再点取消' : 'REACTIONS · 可多选/再点取消'}
        </span>
      </div>

      {/* 7 枚花式表情按钮组 */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {POST_REACTION_DEFS.map((def) => {
          const isSelected = picked.includes(def.id)
          const isPopping = poppingId === def.id
          const val = counts[def.id] ?? 0
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => handleClick(def.id)}
              title={`${def.label}（${isSelected ? '点击取消' : '点击表态'}）`}
              className={`group relative inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                isSelected
                  ? 'border-[#1A6B33]/70 bg-[#1A6B33]/14 text-[#124d23] shadow-xs dark:border-[#33FF66]/70 dark:bg-[#0d2415] dark:text-[#33FF66] dark:shadow-[0_0_12px_rgba(51,255,102,0.16)]'
                  : 'border-[#3a4232]/25 bg-[#faf7ee] text-[#323b2d] hover:border-[#d4a017]/70 dark:border-[#2e392c] dark:bg-[#192119] dark:text-[#c8d4c2] dark:hover:border-[#FFB000]/60 dark:hover:text-[#FFB000]'
              }`}
            >
              <span
                className={`text-base leading-none transition-transform duration-200 group-hover:scale-125 ${
                  isPopping ? 'scale-135 -rotate-6' : ''
                }`}
              >
                {def.emoji}
              </span>
              <span>{def.label}</span>
              <span
                className={`min-w-[1.25rem] rounded-md px-1 py-0.5 text-center font-mono text-[11px] ${
                  isSelected
                    ? 'bg-[#1A6B33]/15 text-[#124d23] dark:bg-[#33FF66]/15 dark:text-[#33FF66]'
                    : 'bg-[#ebe6d7] text-[#5c6955] dark:bg-[#101711] dark:text-[#86967f]'
                }`}
              >
                {val}
              </span>

              {/* 点赞瞬间漂浮表情 +1 特效 */}
              {isPopping && (
                <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce font-mono text-xs font-bold text-[#1A6B33] dark:text-[#33FF66]">
                  {def.emoji}+1
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

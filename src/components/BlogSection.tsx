import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Images,
  MapPin,
  Maximize2,
  Play,
  Search,
  Sparkles,
  Tag,
  X,
} from 'lucide-react'
import { blogCategories } from '../data/blogPosts'
import {
  POST_REACTION_DEFS,
  fetchBatchPostReactions,
  type ReactionCounts,
} from '../lib/analytics'
import { PostReactionBar } from './PostReactionBar'
import type { BlogCategory, BlogPost } from '../types/site'

interface BlogSectionProps {
  posts: BlogPost[]
  activeCategory: 'all' | BlogCategory
  onChangeCategory: (cat: 'all' | BlogCategory) => void
  selectedPostId: string | null
  onSelectPost: (postId: string | null) => void
}

const categoryStyle: Record<
  BlogCategory,
  { badge: string; tape: string; dot: string }
> = {
  技术心得: {
    badge:
      'border-[#1A6B33]/40 bg-[#1A6B33]/10 text-[#155729] dark:border-[#33FF66]/40 dark:bg-[#08140C] dark:text-[#33FF66]',
    tape: 'tape-phosphor',
    dot: 'bg-[#33FF66]',
  },
  游戏娱乐: {
    badge:
      'border-[#d4a017]/55 bg-[#d4a017]/15 text-[#855a06] dark:border-[#FFB000]/45 dark:bg-[#1f1708] dark:text-[#FFB000]',
    tape: 'tape-copper',
    dot: 'bg-[#FFB000]',
  },
  效率工具: {
    badge:
      'border-[#5b4694]/45 bg-[#5b4694]/10 text-[#4a3580] dark:border-[#b497ff]/45 dark:bg-[#161124] dark:text-[#c7b3ff]',
    tape: 'tape-olive',
    dot: 'bg-[#b497ff]',
  },
  游记见闻: {
    badge:
      'border-[#2b6b7a]/45 bg-[#2b6b7a]/10 text-[#1c525e] dark:border-[#56c8e0]/40 dark:bg-[#0d1c20] dark:text-[#6fd6eb]',
    tape: 'tape-olive',
    dot: 'bg-[#56c8e0]',
  },
  个人生活: {
    badge:
      'border-[#3a4232]/40 bg-[#3a4232]/10 text-[#2c3428] dark:border-[#789268]/45 dark:bg-[#1a2219] dark:text-[#b7cca9]',
    tape: 'tape-olive',
    dot: 'bg-[#8fb87a]',
  },
  心情随笔: {
    badge:
      'border-[#a82820]/40 bg-[#a82820]/10 text-[#8a231c] dark:border-[#e66c5c]/45 dark:bg-[#241311] dark:text-[#f29b8f]',
    tape: 'tape-danger',
    dot: 'bg-[#e66c5c]',
  },
}

function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(':').map((v) => Number(v))
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1]
  }
  return 0
}

export function BlogSection({
  posts,
  activeCategory,
  onChangeCategory,
  selectedPostId,
  onSelectPost,
}: BlogSectionProps) {
  const [keyword, setKeyword] = useState('')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [reactionsMap, setReactionsMap] = useState<Record<string, ReactionCounts>>({})
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const postIdsKey = posts.map((p) => p.id).join(',')

  useEffect(() => {
    let alive = true
    const ids = posts.map((p) => p.id)
    if (ids.length === 0) return
    fetchBatchPostReactions(ids).then((map) => {
      if (alive) setReactionsMap(map)
    })
    return () => {
      alive = false
    }
  }, [postIdsKey])

  const selectedPost = useMemo(
    () => (selectedPostId ? posts.find((p) => p.id === selectedPostId) ?? null : null),
    [selectedPostId, posts],
  )

  useEffect(() => {
    setLightboxIndex(null)
  }, [selectedPostId])

  useEffect(() => {
    if (lightboxIndex === null || !selectedPost?.screenshots?.length) return
    const total = selectedPost.screenshots.length
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      else if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i - 1 + total) % total))
      else if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % total))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, selectedPost])

  const filteredPosts = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return posts.filter((post) => {
      if (activeCategory !== 'all' && post.category !== activeCategory) return false
      if (!q) return true
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        (post.seriesBadge?.toLowerCase().includes(q) ?? false) ||
        post.tags.some((t) => t.toLowerCase().includes(q)) ||
        post.category.toLowerCase().includes(q)
      )
    })
  }, [activeCategory, keyword, posts])

  const activeCategoryMeta =
    blogCategories.find((c) => c.id === activeCategory) ?? blogCategories[0]

  const seekVideoTo = (timeStr: string) => {
    const el = videoRef.current
    if (!el) return
    el.currentTime = parseTimeToSeconds(timeStr)
    el.play().catch(() => {})
  }

  // ==================== 文章详情：图文视频并茂沉浸式阅读页 ====================
  if (selectedPost) {
    const idx = posts.findIndex((p) => p.id === selectedPost.id)
    const prevPost: BlogPost | null = idx > 0 ? posts[idx - 1] : null
    const nextPost: BlogPost | null =
      idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null
    const style = categoryStyle[selectedPost.category]
    const shots = selectedPost.screenshots ?? []
    const activeLightboxShot =
      lightboxIndex !== null && shots[lightboxIndex] ? shots[lightboxIndex] : null

    return (
      <section className="py-8 sm:py-11">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* 顶部返回栏 */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectPost(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3a4232]/30 bg-[#faf7ee] px-3 py-1.5 text-xs font-medium text-[#2c3428] transition hover:border-[#3a4232] active:scale-95 dark:border-[#343e2f] dark:bg-[#1a2119] dark:text-[#c8cfc2] dark:hover:border-[#33FF66]/60 dark:hover:text-[#33FF66]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回博客目录</span>
            </button>

            <span className="font-mono text-[11px] text-[#6b7864] dark:text-[#7e8f76]">
              ARCHIVE // {selectedPost.code}
              {selectedPost.seriesBadge ? ` · ${selectedPost.seriesBadge}` : ''}
            </span>
          </div>

          {/* 档案正文主容器 */}
          <article className="atompunk-chassis relative overflow-hidden rounded-2xl border border-[#3a4232]/30 bg-[#faf7ee] shadow-sm dark:border-[#384233] dark:bg-[#182018]">
            <div className="hazard-stripe h-[3px] w-full opacity-85" />

            <div className="p-5 sm:p-8">
              {/* 元信息条 */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-medium ${style.badge}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  {selectedPost.category}
                </span>
                {selectedPost.platformBadge && (
                  <span className="rounded-md border border-[#3a4232]/25 bg-[#ece7d8] px-2 py-0.5 font-mono text-[11px] text-[#3f4a3a] dark:border-[#323d2e] dark:bg-[#111711] dark:text-[#a8b8a0]">
                    {selectedPost.platformBadge}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#606d59] dark:text-[#8ea085]">
                  <Calendar className="h-3 w-3" />
                  {selectedPost.date}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#606d59] dark:text-[#8ea085]">
                  <Clock className="h-3 w-3" />
                  {selectedPost.readTime}
                </span>
                {selectedPost.location && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#606d59] dark:text-[#8ea085]">
                    <MapPin className="h-3 w-3" />
                    {selectedPost.location}
                  </span>
                )}
                {selectedPost.mood && (
                  <span className="inline-flex items-center gap-1 rounded border border-[#3a4232]/20 bg-[#ece7d8] px-1.5 py-0.5 font-mono text-[10px] text-[#4a5544] dark:border-[#323d2e] dark:bg-[#111711] dark:text-[#96a68e]">
                    <Sparkles className="h-2.5 w-2.5 text-[#d4a017] dark:text-[#FFB000]" />
                    {selectedPost.mood}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-2xl leading-snug font-extrabold tracking-tight text-[#1a2017] sm:text-3xl dark:text-[#edf5e8]">
                {selectedPost.title}
              </h1>

              {selectedPost.subtitle && (
                <p className="mt-2 text-sm text-[#54614c] dark:text-[#98a691]">
                  {selectedPost.subtitle}
                </p>
              )}

              {/* 专属无厘头梗批注电报纸条 */}
              {selectedPost.memeTag && (
                <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-[#d4a017]/40 bg-[#fbf5e3] px-3.5 py-2 text-xs font-medium text-[#754f06] sm:text-sm dark:border-[#FFB000]/35 dark:bg-[#1d170b] dark:text-[#FFB000]">
                  <span>{selectedPost.memeTag}</span>
                </div>
              )}

              {/* 1 分钟 1080p 实机演示视频 + 章节快捷跳转 */}
              {selectedPost.video && (
                <div className="mt-6 overflow-hidden rounded-2xl border border-[#3a4232]/30 bg-[#101712] shadow-inner dark:border-[#2e3c2d]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263326] bg-[#0b120d] px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 font-medium text-[#dce8d8]">
                      <Film className="h-3.5 w-3.5 text-[#33FF66]" />
                      <span>{selectedPost.video.title}</span>
                    </div>
                    <span className="rounded bg-[#1a291d] px-2 py-0.5 font-mono text-[10px] text-[#33FF66]">
                      1080P · {selectedPost.video.duration}
                    </span>
                  </div>

                  <div className="bg-black">
                    <video
                      ref={videoRef}
                      controls
                      preload="metadata"
                      poster={selectedPost.video.posterUrl}
                      className="aspect-video w-full"
                    >
                      <source src={selectedPost.video.mp4Url} type="video/mp4" />
                      您的浏览器暂不支持 HTML5 视频播放。
                    </video>
                  </div>

                  <div className="border-t border-[#263326] bg-[#0c140e] p-3.5">
                    <p className="text-xs leading-relaxed text-[#9cb098]">
                      {selectedPost.video.summary}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {selectedPost.video.chapters.map((ch) => (
                        <button
                          key={ch.time}
                          type="button"
                          onClick={() => seekVideoTo(ch.time)}
                          className="flex items-center gap-2 rounded-lg border border-[#243225] bg-[#121c15] px-2.5 py-1.5 text-left text-xs text-[#cad8c6] transition hover:border-[#33FF66]/60 hover:text-[#33FF66] active:scale-[0.99]"
                        >
                          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#08140C] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#33FF66]">
                            <Play className="h-2.5 w-2.5 fill-current" />
                            {ch.time}
                          </span>
                          <span className="truncate">{ch.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 技术正文段落 */}
              <div className="mt-7 space-y-7">
                {selectedPost.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="space-y-3">
                    {sec.heading.trim() && (
                      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1d2419] dark:text-[#e4eee0]">
                        <span className="h-4 w-1 rounded-full bg-[#1A6B33] dark:bg-[#33FF66]" />
                        <span>{sec.heading}</span>
                      </h2>
                    )}

                    {sec.paragraphs
                      .filter((para) => para.trim().length > 0)
                      .map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="whitespace-pre-line text-[15px] leading-8 text-[#2f382a] dark:text-[#cbd6c4]"
                        >
                          {para}
                        </p>
                      ))}

                    {sec.images && sec.images.filter((im) => im.src.trim()).length > 0 && (
                      <div
                        className={`grid gap-3 pt-1 ${
                          sec.images.filter((im) => im.src.trim()).length > 1
                            ? 'grid-cols-1 sm:grid-cols-2'
                            : 'grid-cols-1'
                        }`}
                      >
                        {sec.images
                          .filter((im) => im.src.trim())
                          .map((im, imIdx) => (
                            <figure
                              key={`${im.src}-${imIdx}`}
                              className="overflow-hidden rounded-xl border border-[#3a4232]/25 bg-[#f2eee2] dark:border-[#2e382a] dark:bg-[#111812]"
                            >
                              <img
                                src={im.src}
                                alt={im.caption || selectedPost.title}
                                loading="lazy"
                                className="max-h-[480px] w-full object-cover"
                              />
                              {im.caption?.trim() && (
                                <figcaption className="px-3.5 py-2 text-xs text-[#54614c] dark:text-[#98a691]">
                                  {im.caption}
                                </figcaption>
                              )}
                            </figure>
                          ))}
                      </div>
                    )}

                    {sec.videoUrl?.trim() && (
                      <div className="overflow-hidden rounded-xl border border-[#3a4232]/30 bg-black">
                        <video
                          controls
                          preload="metadata"
                          src={sec.videoUrl}
                          className="aspect-video w-full"
                        >
                          您的浏览器暂不支持 HTML5 视频播放。
                        </video>
                      </div>
                    )}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2.5 rounded-xl border border-[#3a4232]/20 bg-[#f2eee2] p-4 dark:border-[#2e382a] dark:bg-[#111812]">
                        {sec.bullets.map((b, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2d3628] dark:text-[#c7d4c0]"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A6B33] dark:bg-[#33FF66]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.quote && (
                      <blockquote className="rounded-xl border-l-3 border-[#d4a017] bg-[#f4efe0] px-4 py-3 text-sm italic text-[#5e4712] dark:border-[#FFB000] dark:bg-[#1d190e] dark:text-[#f2cf7c]">
                        “{sec.quote}”
                      </blockquote>
                    )}

                    {sec.codeSnippet && (
                      <pre className="overflow-x-auto rounded-xl border border-[#1E221F] bg-[#08140C] p-4 font-mono text-xs leading-6 text-[#33FF66]">
                        <code>{sec.codeSnippet}</code>
                      </pre>
                    )}
                  </div>
                ))}
              </div>

              {/* 4 图实机图文画廊（点击支持全屏 Lightbox 放大查看） */}
              {shots.length > 0 && (
                <div className="mt-8 border-t border-[#3a4232]/20 pt-6 dark:border-[#2e382a]">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1d2419] dark:text-[#e4eee0]">
                      <Images className="h-4.5 w-4.5 text-[#1A6B33] dark:text-[#33FF66]" />
                      <span>实机图文特写（点击可放大查看）</span>
                    </h2>
                    <span className="font-mono text-[11px] text-[#6b7864] dark:text-[#7e8f76]">
                      {shots.length} SHOTS
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {shots.map((shot, sIdx) => (
                      <figure
                        key={shot.src}
                        onClick={() => setLightboxIndex(sIdx)}
                        className="group cursor-pointer overflow-hidden rounded-xl border border-[#3a4232]/25 bg-[#f2eee2] transition hover:border-[#1A6B33]/60 dark:border-[#2e382a] dark:bg-[#111812] dark:hover:border-[#33FF66]/60"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#0a100c]">
                          <img
                            src={shot.src}
                            alt={shot.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          {shot.badge && (
                            <span className="absolute top-2.5 left-2.5 rounded-md border border-[#33FF66]/40 bg-[#08140C]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#33FF66] backdrop-blur-xs">
                              {shot.badge}
                            </span>
                          )}
                          <span className="absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/65 text-white opacity-80 transition group-hover:opacity-100">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <figcaption className="p-3.5">
                          <div className="text-sm font-bold text-[#1a2017] dark:text-[#e6efe1]">
                            {shot.title}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#54614c] dark:text-[#98a691]">
                            {shot.caption}
                          </p>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}

              {/* 花式表情点赞栏（类似 Facebook Reactions，可多选/取消并实时计数） */}
              <PostReactionBar
                postId={selectedPost.id}
                onCountsChange={(pid, nextCounts) =>
                  setReactionsMap((prev) => ({ ...prev, [pid]: nextCounts }))
                }
              />

              {/* 合规与商标声明 */}
              {selectedPost.notice && (
                <div className="mt-7 rounded-xl border border-[#d4a017]/40 bg-[#faf2dc]/80 p-4 dark:border-[#FFB000]/30 dark:bg-[#1c170b]/80">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#855a06] dark:text-[#FFB000]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{selectedPost.notice.title}</span>
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5f4915] dark:text-[#cbb98a]">
                    {selectedPost.notice.content.split('\n').map((line, lIdx) => (
                      <p key={lIdx}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* 底部标签 */}
              <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#3a4232]/20 pt-5 dark:border-[#2e382a]">
                <Tag className="h-3.5 w-3.5 text-[#6b7864] dark:text-[#7e8f76]" />
                {selectedPost.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#3a4232]/20 bg-[#ece7d8] px-2 py-0.5 font-mono text-[11px] text-[#465140] dark:border-[#323d2e] dark:bg-[#121812] dark:text-[#96a68e]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* 上一篇 / 下一篇 */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {prevPost ? (
              <button
                type="button"
                onClick={() => onSelectPost(prevPost.id)}
                className="clean-card flex flex-col items-start rounded-xl border border-[#3a4232]/25 bg-[#faf7ee] p-4 text-left dark:border-[#343e2f] dark:bg-[#1a2119]"
              >
                <span className="font-mono text-[10px] text-[#6b7864] dark:text-[#7e8f76]">
                  ← 上一篇 · {prevPost.code}
                </span>
                <span className="mt-1 line-clamp-1 text-sm font-semibold text-[#1a2017] dark:text-[#e4eee0]">
                  {prevPost.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextPost && (
              <button
                type="button"
                onClick={() => onSelectPost(nextPost.id)}
                className="clean-card flex flex-col items-end rounded-xl border border-[#3a4232]/25 bg-[#faf7ee] p-4 text-right dark:border-[#343e2f] dark:bg-[#1a2119]"
              >
                <span className="font-mono text-[10px] text-[#6b7864] dark:text-[#7e8f76]">
                  下一篇 · {nextPost.code} →
                </span>
                <span className="mt-1 line-clamp-1 text-sm font-semibold text-[#1a2017] dark:text-[#e4eee0]">
                  {nextPost.title}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 全屏高清 Lightbox 看图器 */}
        {activeLightboxShot && lightboxIndex !== null && (
          <div
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#33FF66]/35 bg-[#0c130e] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#233225] px-4 py-2.5 text-xs text-[#d6e4d2]">
                <span className="font-mono">
                  {lightboxIndex + 1} / {shots.length} · {activeLightboxShot.title}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="rounded-lg p-1 text-[#9fb39c] hover:bg-white/10 hover:text-white"
                  aria-label="关闭预览"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-auto bg-black p-2">
                <img
                  src={activeLightboxShot.src}
                  alt={activeLightboxShot.title}
                  className="max-h-[72vh] w-auto object-contain"
                />
                {shots.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((lightboxIndex - 1 + shots.length) % shots.length)
                      }
                      className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#1A6B33]"
                      aria-label="上一张"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % shots.length)}
                      className="absolute right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#1A6B33]"
                      aria-label="下一张"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="border-t border-[#233225] px-4 py-3 text-xs leading-relaxed text-[#a8bba4]">
                {activeLightboxShot.caption}
              </div>
            </div>
          </div>
        )}
      </section>
    )
  }

  // ==================== 博客总览首页：图文视频卡片网格 ====================
  return (
    <section id="blog" className="py-8 sm:py-11">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* 顶部栏 */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#3a4232]/25 pb-5 md:flex-row md:items-end dark:border-[#3a4232]/80">
          <div>
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#5e6a56] dark:text-[#7e8f76]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FFB000] shadow-[0_0_6px_#FFB000]" />
              <span>FIELD LOGS // 个人技术与生活博客</span>
            </div>
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#1A6B33] dark:text-[#33FF66]" />
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#1a2017] sm:text-3xl dark:text-[#edf5e8]">
                野路子手账
              </h2>
              <span className="rounded border border-[#3a4232]/30 bg-[#ebe7da] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#52604a] dark:border-[#3a4232] dark:bg-[#1a2119] dark:text-[#8fa086]">
                {posts.length} POSTS
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#54614c] sm:text-sm dark:text-[#98a691]">
              {activeCategoryMeta.desc}
            </p>
          </div>

          {/* 纯本地筛选搜索框 */}
          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6b7864] dark:text-[#7e8f76]" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="筛标题、EMC、TCAD、IdeaHub、围棋..."
              className="w-full rounded-xl border border-[#3a4232]/25 bg-[#faf7ee] py-2 pr-3 pl-8 text-xs text-[#1e241b] outline-none transition focus:border-[#1A6B33] dark:border-[#343e2f] dark:bg-[#141b15] dark:text-[#dce4d6] dark:placeholder:text-[#63725d] dark:focus:border-[#33FF66]/70"
            />
          </div>
        </div>

        {/* 四大分类机架拨片 */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {blogCategories.map((cat) => {
            const count =
              cat.id === 'all'
                ? posts.length
                : posts.filter((p) => p.category === cat.id).length
            const isActive = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChangeCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  isActive
                    ? 'border border-[#252b20] bg-[#3A4232] text-[#33FF66] shadow-xs dark:border-[#33FF66]/60 dark:bg-[#0c1a11] dark:text-[#33FF66]'
                    : 'border border-[#3a4232]/25 bg-[#faf7ee] text-[#465140] hover:border-[#3a4232]/60 dark:border-[#343e2f] dark:bg-[#1a2119] dark:text-[#b4c0ad] dark:hover:border-[#33FF66]/45 dark:hover:text-[#33FF66]'
                }`}
              >
                <span className="font-mono text-[10px] opacity-75">{cat.code}</span>
                <span>{cat.label}</span>
                <span className="font-mono text-[11px] opacity-75">· {count}</span>
              </button>
            )
          })}
        </div>

        {/* 图文视频博客卡片网格（6 列满格 Bento 布局：3 篇 EMC 上排 + 2 篇娱乐下排大卡） */}
        {filteredPosts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#3a4232]/30 bg-[#faf7ee]/70 py-14 text-center text-sm text-[#54614c] dark:border-[#343e2f] dark:bg-[#161d16]/70 dark:text-[#8fa086]">
            这个分类暂时还在酝酿中，先去翻翻「技术心得」、「游戏娱乐」和「效率工具」里的图文视频笔记吧。
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-6">
            {filteredPosts.map((post, idx) => {
              const style = categoryStyle[post.category]
              const spanClass =
                filteredPosts.length === 1
                  ? 'md:col-span-6'
                  : filteredPosts.length === 2 || filteredPosts.length === 4
                    ? 'md:col-span-3'
                    : filteredPosts.length % 3 === 2 && idx >= filteredPosts.length - 2
                      ? 'md:col-span-3'
                      : 'md:col-span-2'
              const slightTilt = idx % 2 === 0 ? '-0.4deg' : '0.4deg'

              return (
                <article
                  key={post.id}
                  onClick={() => onSelectPost(post.id)}
                  style={{ transform: `rotate(${slightTilt})` }}
                  className={`${spanClass} atompunk-chassis clean-card group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#3a4232]/30 bg-[#faf7ee] shadow-xs hover:border-[#1A6B33]/70 dark:border-[#343e2f] dark:bg-[#1a2119] dark:hover:border-[#33FF66]/65`}
                >
                  {/* 顶部高清实机封面 */}
                  {post.coverImage && (
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-[#3a4232]/20 bg-[#0b120d] dark:border-[#2a3427]">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                      {/* 左上：编号与专题 */}
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="rounded-md border border-[#33FF66]/45 bg-[#08140C]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-[#33FF66] backdrop-blur-xs">
                          {post.code}
                        </span>
                        {post.seriesBadge && (
                          <span className="rounded-md border border-white/15 bg-black/65 px-2 py-0.5 text-[10px] font-medium text-[#e5ede0] backdrop-blur-xs">
                            {post.seriesBadge}
                          </span>
                        )}
                      </div>

                      {/* 右下：视频 + 多图徽标 */}
                      <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
                        {post.video && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#FFB000]/50 bg-[#1a1306]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FFB000] backdrop-blur-xs">
                            <Play className="h-2.5 w-2.5 fill-current" />
                            {post.video.duration}
                          </span>
                        )}
                        {post.screenshots && post.screenshots.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-[#dce4d6] backdrop-blur-xs">
                            <Images className="h-2.5 w-2.5" />
                            {post.screenshots.length}图
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 文字区 */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-medium ${style.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          {post.category}
                        </span>
                        <span className="font-mono text-[11px] text-[#6b7864] dark:text-[#7e8f76]">
                          {post.date}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-base leading-snug font-bold text-[#1a2017] transition-colors group-hover:text-[#155729] sm:text-lg dark:text-[#eaf2e5] dark:group-hover:text-[#33FF66]">
                        {post.title}
                      </h3>

                      {post.memeTag && (
                        <p className="mt-2 rounded-lg border border-[#d4a017]/30 bg-[#f7f0db] px-2.5 py-1 text-xs font-medium text-[#7a5206] dark:border-[#FFB000]/25 dark:bg-[#1d170b] dark:text-[#FFB000]">
                          {post.memeTag}
                        </p>
                      )}

                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#4b5745] sm:text-[13px] dark:text-[#a6b59f]">
                        {post.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#3a4232]/15 pt-3.5 text-xs dark:border-[#2c3528]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(() => {
                          const r = reactionsMap[post.id]
                          const total = r
                            ? POST_REACTION_DEFS.reduce((s, d) => s + (r[d.id] ?? 0), 0)
                            : 0
                          const topIcons = r
                            ? POST_REACTION_DEFS.filter((d) => (r[d.id] ?? 0) > 0)
                                .sort((a, b) => (r[b.id] ?? 0) - (r[a.id] ?? 0))
                                .slice(0, 3)
                                .map((d) => d.emoji)
                                .join('')
                            : ''
                          if (total > 0) {
                            return (
                              <span className="inline-flex items-center gap-1 rounded border border-[#d4a017]/35 bg-[#faf2dc] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#855a06] dark:border-[#FFB000]/30 dark:bg-[#1f1708] dark:text-[#FFB000]">
                                <span>{topIcons}</span>
                                <span>{total}</span>
                              </span>
                            )
                          }
                          return null
                        })()}
                        {post.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-[#3a4232]/20 bg-[#ece7d8] px-1.5 py-0.5 font-mono text-[10px] text-[#4a5544] dark:border-[#323d2e] dark:bg-[#121812] dark:text-[#8fa086]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#155729] transition-transform group-hover:translate-x-0.5 dark:text-[#33FF66]">
                        <span>看图文视频</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

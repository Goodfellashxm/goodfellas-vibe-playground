import { useState, type ChangeEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  createDraftPost,
  deleteCmsPost,
  saveCmsPost,
  toggleCmsPostHidden,
  uploadCmsMedia,
} from '../lib/cms'
import type { BlogCategory, BlogPost, BlogScreenshot, BlogSectionBlock } from '../types/site'

const CATEGORY_OPTIONS: BlogCategory[] = [
  '心情随笔',
  '个人生活',
  '游记见闻',
  '技术心得',
  '游戏娱乐',
  '效率工具',
]

interface OwnerCmsPanelProps {
  secret: string
  builtInIds: Set<string>
  cmsPostIds: Set<string>
  hiddenIds: string[]
  allPosts: BlogPost[]
  onUpdated: (next: { posts: BlogPost[]; hiddenIds: string[]; updatedAt: string }) => void
  onJumpToPost?: (postId: string) => void
}

function clonePost(post: BlogPost): BlogPost {
  return JSON.parse(JSON.stringify(post)) as BlogPost
}

export function OwnerCmsPanel({
  secret,
  builtInIds,
  cmsPostIds,
  hiddenIds,
  allPosts,
  onUpdated,
  onJumpToPost,
}: OwnerCmsPanelProps) {
  const [editing, setEditing] = useState<BlogPost>(() =>
    allPosts[0] ? clonePost(allPosts[0]) : createDraftPost('心情随笔', []),
  )
  const [isNewDraft, setIsNewDraft] = useState<boolean>(allPosts.length === 0)
  const [tagsText, setTagsText] = useState<string>(() => (allPosts[0]?.tags ?? []).join(', '))
  const [chaptersText, setChaptersText] = useState<string>(() =>
    (allPosts[0]?.video?.chapters ?? []).map((c) => `${c.time} ${c.label}`).join('\n'),
  )
  const [saving, setSaving] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [showAdvancedVideo, setShowAdvancedVideo] = useState<boolean>(
    Boolean(allPosts[0]?.video?.mp4Url),
  )
  const [showGallery, setShowGallery] = useState<boolean>(
    Boolean(allPosts[0]?.screenshots && allPosts[0].screenshots.length > 0),
  )
  const [showNotice, setShowNotice] = useState<boolean>(Boolean(allPosts[0]?.notice?.content))

  const hiddenSet = new Set(hiddenIds)

  const selectPostForEdit = (post: BlogPost) => {
    const copy = clonePost(post)
    if (!copy.sections || copy.sections.length === 0) {
      copy.sections = [{ heading: '', paragraphs: [''], images: [] }]
    }
    setEditing(copy)
    setIsNewDraft(false)
    setTagsText((copy.tags ?? []).join(', '))
    setChaptersText((copy.video?.chapters ?? []).map((c) => `${c.time} ${c.label}`).join('\n'))
    setShowAdvancedVideo(Boolean(copy.video?.mp4Url))
    setShowGallery(Boolean(copy.screenshots && copy.screenshots.length > 0))
    setShowNotice(Boolean(copy.notice?.content))
    setFeedback(null)
  }

  const startNewPost = (category: BlogCategory) => {
    const draft = createDraftPost(category, allPosts)
    setEditing(draft)
    setIsNewDraft(true)
    setTagsText('')
    setChaptersText('')
    setShowAdvancedVideo(false)
    setShowGallery(false)
    setShowNotice(false)
    setFeedback({ type: 'ok', text: `已新建「${category}」草稿，写完点底部「保存并发布」即可上线。` })
  }

  const handleUploadFile = async (
    file: File | undefined,
    onDone: (url: string) => void,
    label: string,
  ) => {
    if (!file) return
    setFeedback(null)
    setUploadStatus(`正在上传${label}... 0%`)
    try {
      const res = await uploadCmsMedia(secret, file, (pct) => {
        setUploadStatus(`正在上传${label}... ${pct}%`)
      })
      onDone(res.url)
      setUploadStatus(null)
      setFeedback({
        type: 'ok',
        text: `${label}上传成功（${(res.size / 1024 / 1024).toFixed(2)} MB），记得点击「保存并发布」。`,
      })
    } catch (e) {
      setUploadStatus(null)
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '上传失败' })
    }
  }

  const updateSection = (idx: number, updater: (sec: BlogSectionBlock) => BlogSectionBlock) => {
    setEditing((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? updater(s) : s)),
    }))
  }

  const addSection = () => {
    setEditing((prev) => ({
      ...prev,
      sections: [...prev.sections, { heading: '', paragraphs: [''], images: [] }],
    }))
  }

  const removeSection = (idx: number) => {
    setEditing((prev) => {
      if (prev.sections.length <= 1) return prev
      return { ...prev, sections: prev.sections.filter((_, i) => i !== idx) }
    })
  }

  const moveSection = (idx: number, dir: -1 | 1) => {
    setEditing((prev) => {
      const target = idx + dir
      if (target < 0 || target >= prev.sections.length) return prev
      const arr = [...prev.sections]
      const [item] = arr.splice(idx, 1)
      arr.splice(target, 0, item)
      return { ...prev, sections: arr }
    })
  }

  const handleSave = async () => {
    const title = editing.title.trim()
    if (!title) {
      setFeedback({ type: 'err', text: '请先填写文章标题。' })
      return
    }

    const parsedTags = tagsText
      .split(/[,，、\n]/)
      .map((t) => t.trim())
      .filter(Boolean)

    const cleanedSections: BlogSectionBlock[] = editing.sections
      .map((sec) => {
        const paras = sec.paragraphs
          .join('\n\n')
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
        const bullets = (sec.bullets ?? []).map((b) => b.trim()).filter(Boolean)
        const images = (sec.images ?? []).filter((im) => im.src.trim())
        const block: BlogSectionBlock = {
          heading: sec.heading.trim(),
          paragraphs: paras,
        }
        if (bullets.length > 0) block.bullets = bullets
        if (sec.quote?.trim()) block.quote = sec.quote.trim()
        if (sec.codeSnippet?.trim()) block.codeSnippet = sec.codeSnippet.trim()
        if (images.length > 0) block.images = images
        if (sec.videoUrl?.trim()) block.videoUrl = sec.videoUrl.trim()
        return block
      })
      .filter(
        (sec) =>
          sec.heading ||
          sec.paragraphs.length > 0 ||
          (sec.bullets && sec.bullets.length > 0) ||
          (sec.images && sec.images.length > 0) ||
          sec.videoUrl,
      )

    if (cleanedSections.length === 0) {
      cleanedSections.push({ heading: '', paragraphs: [editing.summary.trim() || title] })
    }

    const firstPara = cleanedSections.flatMap((s) => s.paragraphs)[0] || title
    const summary = editing.summary.trim() || firstPara.slice(0, 110)

    const parsedChapters = chaptersText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const m = line.match(/^(\d{1,2}:\d{2})\s+(.+)$/)
        return m ? { time: m[1], label: m[2].trim() } : { time: '00:00', label: line }
      })

    const nextPost: BlogPost = {
      ...editing,
      title,
      subtitle: editing.subtitle?.trim() || undefined,
      summary,
      seriesBadge: editing.seriesBadge?.trim() || undefined,
      platformBadge: editing.platformBadge?.trim() || undefined,
      memeTag: editing.memeTag?.trim() || undefined,
      location: editing.location?.trim() || undefined,
      mood: editing.mood?.trim() || undefined,
      coverImage: editing.coverImage?.trim() || undefined,
      tags: parsedTags.length > 0 ? parsedTags : [editing.category],
      sections: cleanedSections,
      screenshots: (editing.screenshots ?? []).filter((s) => s.src.trim()),
    }

    if (editing.video?.mp4Url?.trim()) {
      nextPost.video = {
        title: editing.video.title?.trim() || `${title} · 视频演示`,
        duration: editing.video.duration?.trim() || 'VIDEO',
        mp4Url: editing.video.mp4Url.trim(),
        posterUrl: editing.video.posterUrl?.trim() || nextPost.coverImage,
        summary: editing.video.summary?.trim() || summary,
        chapters: parsedChapters,
      }
    } else {
      delete nextPost.video
    }

    if (editing.notice?.content?.trim()) {
      nextPost.notice = {
        title: editing.notice.title?.trim() || '说明与免责声明',
        content: editing.notice.content.trim(),
      }
    } else {
      delete nextPost.notice
    }

    setSaving(true)
    setFeedback(null)
    try {
      const updated = await saveCmsPost(secret, nextPost)
      onUpdated(updated)
      setIsNewDraft(false)
      setEditing(clonePost(nextPost))
      setFeedback({ type: 'ok', text: `已保存并立即上线：《${title}》` })
    } catch (e) {
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '保存失败' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteOrReset = async () => {
    const isBuiltIn = builtInIds.has(editing.id)
    const confirmText = isBuiltIn
      ? `确定把《${editing.title}》恢复为内置原始版本吗？云端修改记录将被清除。`
      : `确定永久删除文章《${editing.title}》吗？`
    if (!window.confirm(confirmText)) return

    setSaving(true)
    setFeedback(null)
    try {
      const updated = await deleteCmsPost(secret, editing.id)
      onUpdated(updated)
      setFeedback({
        type: 'ok',
        text: isBuiltIn ? '已恢复为内置原始版本。' : '已删除该文章。',
      })
      if (!isBuiltIn && allPosts.length > 1) {
        const next = allPosts.find((p) => p.id !== editing.id)
        if (next) selectPostForEdit(next)
      }
    } catch (e) {
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '操作失败' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleHide = async () => {
    const nextHidden = !hiddenSet.has(editing.id)
    setSaving(true)
    setFeedback(null)
    try {
      const updated = await toggleCmsPostHidden(secret, editing.id, nextHidden)
      onUpdated(updated)
      setFeedback({
        type: 'ok',
        text: nextHidden ? '文章已对访客隐藏（仅后台可见）。' : '文章已恢复公开显示。',
      })
    } catch (e) {
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '操作失败' })
    } finally {
      setSaving(false)
    }
  }

  const isBuiltInCurrent = builtInIds.has(editing.id)
  const isModifiedBuiltIn = isBuiltInCurrent && cmsPostIds.has(editing.id)
  const isHiddenCurrent = hiddenSet.has(editing.id)

  const handleMultiGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      await handleUploadFile(
        f,
        (url) => {
          const item: BlogScreenshot = {
            src: url,
            title: f.name.replace(/\.[^.]+$/, ''),
            badge: '',
            caption: '',
          }
          setEditing((prev) => ({
            ...prev,
            screenshots: [...(prev.screenshots ?? []), item],
          }))
          setShowGallery(true)
        },
        `图集图片 (${i + 1}/${files.length})`,
      )
    }
  }

  return (
    <div className="space-y-4">
      {/* 顶部新建与文章选择区 */}
      <div className="rounded-xl border border-[#253b29] bg-[#0e1810] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-[#8ca890]">
            POSTS MANAGER // 选择已有文章编辑，或新建一篇随笔/技术文
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => startNewPost(cat)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#33FF66]/40 bg-[#112918] px-2 py-1 text-[11px] font-semibold text-[#33FF66] transition hover:bg-[#193d23] active:scale-95"
              >
                <Plus className="h-3 w-3" />
                <span>写{cat}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {allPosts.map((post) => {
            const active = !isNewDraft && editing.id === post.id
            const isHidden = hiddenSet.has(post.id)
            const isCustom = !builtInIds.has(post.id)
            const isEditedBuiltIn = builtInIds.has(post.id) && cmsPostIds.has(post.id)
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => selectPostForEdit(post)}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                  active
                    ? 'border-[#33FF66] bg-[#14331d] text-[#33FF66]'
                    : 'border-[#223526] bg-[#121e15] text-[#bdd0be] hover:border-[#33FF66]/45'
                }`}
              >
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  <span className="text-[#FFB000]">{post.code}</span>
                  <span>{post.category}</span>
                  {isCustom && <span className="rounded bg-[#33FF66]/15 px-1 text-[#33FF66]">云端</span>}
                  {isEditedBuiltIn && (
                    <span className="rounded bg-[#FFB000]/15 px-1 text-[#FFB000]">已改</span>
                  )}
                  {isHidden && <span className="rounded bg-[#a82820]/30 px-1 text-[#ff9387]">隐藏</span>}
                </div>
                <div className="mt-0.5 max-w-[190px] truncate font-medium">{post.title}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 状态/上传反馈条 */}
      {(uploadStatus || feedback) && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
            uploadStatus
              ? 'border-[#FFB000]/45 bg-[#241b0b] text-[#ffd166]'
              : feedback?.type === 'ok'
                ? 'border-[#33FF66]/45 bg-[#102616] text-[#8dffab]'
                : 'border-[#a82820]/60 bg-[#2b1210] text-[#ff9387]'
          }`}
        >
          {uploadStatus || feedback?.text}
        </div>
      )}

      {/* 核心编辑表单 */}
      <div className="space-y-4 rounded-xl border border-[#253b29] bg-[#0e1810] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f3122] pb-2.5">
          <div className="font-mono text-xs font-bold text-[#33FF66]">
            {isNewDraft ? 'NEW ARTICLE // 新建云端文章' : `EDITING // ${editing.code} (${editing.id})`}
          </div>
          {!isNewDraft && onJumpToPost && (
            <button
              type="button"
              onClick={() => onJumpToPost(editing.id)}
              className="rounded-md border border-[#2d4531] bg-[#132216] px-2 py-0.5 text-[11px] text-[#9ec4a4] hover:border-[#33FF66]/60 hover:text-[#33FF66]"
            >
              在前台查看此文 →
            </button>
          )}
        </div>

        {/* 标题 + 副标题 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">文章标题 *</label>
            <input
              type="text"
              value={editing.title}
              onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
              placeholder="输入醒目的文章标题..."
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-2 text-sm text-[#eaf4e8] outline-none focus:border-[#33FF66]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">副标题（选填）</label>
            <input
              type="text"
              value={editing.subtitle ?? ''}
              onChange={(e) => setEditing((p) => ({ ...p, subtitle: e.target.value }))}
              placeholder="一句话补充说明（随笔可留空）"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">所属板块</label>
            <select
              value={editing.category}
              onChange={(e) =>
                setEditing((p) => ({ ...p, category: e.target.value as BlogCategory }))
              }
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">档案编号</label>
              <input
                type="text"
                value={editing.code}
                onChange={(e) => setEditing((p) => ({ ...p, code: e.target.value }))}
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-xs text-[#FFB000] outline-none focus:border-[#33FF66]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">发布日期</label>
              <input
                type="text"
                value={editing.date}
                onChange={(e) => setEditing((p) => ({ ...p, date: e.target.value }))}
                placeholder="2026-12-11"
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">地点（选填）</label>
              <input
                type="text"
                value={editing.location ?? ''}
                onChange={(e) => setEditing((p) => ({ ...p, location: e.target.value }))}
                placeholder="如：杭州西湖"
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">心情（选填）</label>
              <input
                type="text"
                value={editing.mood ?? ''}
                onChange={(e) => setEditing((p) => ({ ...p, mood: e.target.value }))}
                placeholder="如：吹风发呆"
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">预计阅读</label>
              <input
                type="text"
                value={editing.readTime}
                onChange={(e) => setEditing((p) => ({ ...p, readTime: e.target.value }))}
                placeholder="3 分钟"
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">
              无厘头梗批注（选填）
            </label>
            <input
              type="text"
              value={editing.memeTag ?? ''}
              onChange={(e) => setEditing((p) => ({ ...p, memeTag: e.target.value }))}
              placeholder="冷不丁冒一句，不写则不显示"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#ffd166] outline-none focus:border-[#FFB000]"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">
              标签（逗号分隔）
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="如：游记, 随拍, 周末"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">
              卡片简介摘要（留空则自动截取正文第一段）
            </label>
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing((p) => ({ ...p, summary: e.target.value }))}
              placeholder="显示在首页文章卡片上的简短摘要..."
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
          </div>
        </div>

        {/* 封面图上传 */}
        <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold text-[#9ec4a4]">
              封面图（选填，手机大图自动压缩）
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#33FF66]/45 bg-[#12301b] px-2.5 py-1 text-xs font-semibold text-[#33FF66] hover:bg-[#194527]">
              <Upload className="h-3.5 w-3.5" />
              <span>上传本地封面</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  void handleUploadFile(f, (url) => setEditing((p) => ({ ...p, coverImage: url })), '封面图')
                }}
              />
            </label>
          </div>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={editing.coverImage ?? ''}
              onChange={(e) => setEditing((p) => ({ ...p, coverImage: e.target.value }))}
              placeholder="上传后自动填入链接，也可粘贴外部图片 URL..."
              className="flex-1 rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-[11px] text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
            {editing.coverImage?.trim() && (
              <button
                type="button"
                onClick={() => setEditing((p) => ({ ...p, coverImage: '' }))}
                className="rounded-lg border border-[#a82820]/50 px-2 py-1 text-[11px] text-[#ff9387]"
              >
                清除
              </button>
            )}
          </div>
          {editing.coverImage?.trim() && (
            <img
              src={editing.coverImage}
              alt="封面预览"
              className="mt-2 h-28 w-auto rounded-lg border border-[#2a402e] object-cover"
            />
          )}
        </div>

        {/* 正文段落编辑区（支持每段图文视频混排） */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-[#9ec4a4]">
              正文段落（支持每段直接插图或短视频）
            </span>
            <button
              type="button"
              onClick={addSection}
              className="inline-flex items-center gap-1 rounded-lg border border-[#33FF66]/45 bg-[#12301b] px-2.5 py-1 text-xs font-semibold text-[#33FF66] hover:bg-[#194527]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>新增一节</span>
            </button>
          </div>

          {editing.sections.map((sec, sIdx) => (
            <div
              key={sIdx}
              className="space-y-2.5 rounded-xl border border-[#223526] bg-[#111b13] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={sec.heading}
                  onChange={(e) =>
                    updateSection(sIdx, (s) => ({ ...s, heading: e.target.value }))
                  }
                  placeholder={`第 ${sIdx + 1} 节小标题（随笔可不填）`}
                  className="flex-1 rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs font-semibold text-[#eaf4e8] outline-none focus:border-[#33FF66]"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(sIdx, -1)}
                    disabled={sIdx === 0}
                    className="rounded p-1 text-[#8ca890] hover:bg-white/10 disabled:opacity-30"
                    title="上移"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(sIdx, 1)}
                    disabled={sIdx === editing.sections.length - 1}
                    className="rounded p-1 text-[#8ca890] hover:bg-white/10 disabled:opacity-30"
                    title="下移"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {editing.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(sIdx)}
                      className="rounded p-1 text-[#e08b80] hover:bg-white/10"
                      title="删除本节"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={4}
                value={sec.paragraphs.join('\n\n')}
                onChange={(e) =>
                  updateSection(sIdx, (s) => ({ ...s, paragraphs: [e.target.value] }))
                }
                placeholder="在这里自由写作正文，空一行自动分成两段..."
                className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-2 text-xs leading-relaxed text-[#dce8d8] outline-none focus:border-[#33FF66]"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <textarea
                  rows={2}
                  value={(sec.bullets ?? []).join('\n')}
                  onChange={(e) =>
                    updateSection(sIdx, (s) => ({
                      ...s,
                      bullets: e.target.value ? e.target.value.split('\n') : undefined,
                    }))
                  }
                  placeholder="要点列表（选填，每行一条）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-[11px] text-[#c8dac9] outline-none focus:border-[#33FF66]"
                />
                <input
                  type="text"
                  value={sec.quote ?? ''}
                  onChange={(e) =>
                    updateSection(sIdx, (s) => ({ ...s, quote: e.target.value }))
                  }
                  placeholder="引用金句（选填）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-[11px] text-[#f2cf7c] outline-none focus:border-[#FFB000]"
                />
              </div>

              {/* 段落内插图 / 插短视频 */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#2e4833] bg-[#0b170e] px-2 py-1 text-[11px] text-[#9ed6a8] hover:border-[#33FF66]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>本段插图</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files ?? [])
                      e.target.value = ''
                      for (const f of files) {
                        await handleUploadFile(
                          f,
                          (url) =>
                            updateSection(sIdx, (s) => ({
                              ...s,
                              images: [...(s.images ?? []), { src: url, caption: '' }],
                            })),
                          '段落配图',
                        )
                      }
                    }}
                  />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#4a3e1f] bg-[#1a150a] px-2 py-1 text-[11px] text-[#ffd166] hover:border-[#FFB000]">
                  <Film className="h-3.5 w-3.5" />
                  <span>本段插视频 (≤22MB)</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      e.target.value = ''
                      void handleUploadFile(
                        f,
                        (url) => updateSection(sIdx, (s) => ({ ...s, videoUrl: url })),
                        '段落视频',
                      )
                    }}
                  />
                </label>
              </div>

              {sec.images && sec.images.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sec.images.map((im, imIdx) => (
                    <div
                      key={`${im.src}-${imIdx}`}
                      className="flex items-center gap-2 rounded-lg border border-[#253b29] bg-[#0a130c] p-2"
                    >
                      <img
                        src={im.src}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded object-cover"
                      />
                      <input
                        type="text"
                        value={im.caption ?? ''}
                        onChange={(e) =>
                          updateSection(sIdx, (s) => ({
                            ...s,
                            images: (s.images ?? []).map((item, j) =>
                              j === imIdx ? { ...item, caption: e.target.value } : item,
                            ),
                          }))
                        }
                        placeholder="图片说明（选填）"
                        className="min-w-0 flex-1 rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#dce8d8]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sIdx, (s) => ({
                            ...s,
                            images: (s.images ?? []).filter((_, j) => j !== imIdx),
                          }))
                        }
                        className="text-[#e08b80] hover:text-[#ff6f5e]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {sec.videoUrl?.trim() && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#4a3e1f] bg-[#161209] px-2.5 py-1.5 text-[11px] text-[#ffd166]">
                  <span className="truncate font-mono">🎬 {sec.videoUrl}</span>
                  <button
                    type="button"
                    onClick={() => updateSection(sIdx, (s) => ({ ...s, videoUrl: '' }))}
                    className="shrink-0 text-[#ff9387]"
                  >
                    移除视频
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 可折叠扩展区：顶部专题视频 / 底部高清画廊 / 合规声明 */}
        <div className="space-y-2 border-t border-[#1f3122] pt-3">
          {/* 1. 顶部专题视频 */}
          <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
            <button
              type="button"
              onClick={() => setShowAdvancedVideo((v) => !v)}
              className="flex w-full items-center justify-between font-mono text-[11px] font-bold text-[#ffd166]"
            >
              <span>🎬 顶部专题视频区（选填 · 支持本地上传 ≤22MB 或外链 + 章节秒跳）</span>
              <span>{showAdvancedVideo ? '收起 ▲' : '展开 ▼'}</span>
            </button>
            {showAdvancedVideo && (
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#FFB000]/45 bg-[#241b0b] px-2.5 py-1 text-xs font-semibold text-[#FFB000]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>上传 MP4 / WebM 视频</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        e.target.value = ''
                        void handleUploadFile(
                          f,
                          (url) =>
                            setEditing((p) => ({
                              ...p,
                              video: {
                                title: p.video?.title || `${p.title || '演示'} · 视频`,
                                duration: p.video?.duration || 'VIDEO',
                                mp4Url: url,
                                posterUrl: p.video?.posterUrl || p.coverImage,
                                summary: p.video?.summary || '',
                                chapters: p.video?.chapters || [],
                              },
                            })),
                          '专题视频',
                        )
                      }}
                    />
                  </label>
                  {editing.video?.mp4Url && (
                    <button
                      type="button"
                      onClick={() => setEditing((p) => ({ ...p, video: undefined }))}
                      className="rounded-lg border border-[#a82820]/50 px-2 py-1 text-[11px] text-[#ff9387]"
                    >
                      清空视频
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={editing.video?.mp4Url ?? ''}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      video: {
                        title: p.video?.title || '',
                        duration: p.video?.duration || '01:00',
                        mp4Url: e.target.value,
                        posterUrl: p.video?.posterUrl || p.coverImage,
                        summary: p.video?.summary || '',
                        chapters: p.video?.chapters || [],
                      },
                    }))
                  }
                  placeholder="视频地址（上传后自动填入，或填 MP4 外链）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-[11px] text-[#dce8d8]"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={editing.video?.title ?? ''}
                    onChange={(e) =>
                      setEditing((p) => ({
                        ...p,
                        video: {
                          title: e.target.value,
                          duration: p.video?.duration || '01:00',
                          mp4Url: p.video?.mp4Url || '',
                          posterUrl: p.video?.posterUrl,
                          summary: p.video?.summary || '',
                          chapters: p.video?.chapters || [],
                        },
                      }))
                    }
                    placeholder="视频标题"
                    className="sm:col-span-2 rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8]"
                  />
                  <input
                    type="text"
                    value={editing.video?.duration ?? ''}
                    onChange={(e) =>
                      setEditing((p) => ({
                        ...p,
                        video: {
                          title: p.video?.title || '',
                          duration: e.target.value,
                          mp4Url: p.video?.mp4Url || '',
                          posterUrl: p.video?.posterUrl,
                          summary: p.video?.summary || '',
                          chapters: p.video?.chapters || [],
                        },
                      }))
                    }
                    placeholder="时长 如 00:58"
                    className="rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-xs text-[#dce8d8]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={chaptersText}
                  onChange={(e) => setChaptersText(e.target.value)}
                  placeholder="章节时间点（选填，每行一条，如：00:10 开场画面）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-[11px] text-[#dce8d8]"
                />
              </div>
            )}
          </div>

          {/* 2. 底部高清图集画廊 */}
          <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
            <button
              type="button"
              onClick={() => setShowGallery((v) => !v)}
              className="flex w-full items-center justify-between font-mono text-[11px] font-bold text-[#9ec4a4]"
            >
              <span>🖼️ 底部高清图集画廊（已添 {(editing.screenshots ?? []).length} 张）</span>
              <span>{showGallery ? '收起 ▲' : '展开 ▼'}</span>
            </button>
            {showGallery && (
              <div className="mt-3 space-y-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#33FF66]/45 bg-[#12301b] px-2.5 py-1 text-xs font-semibold text-[#33FF66]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>批量上传图片到画廊</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleMultiGalleryUpload}
                  />
                </label>

                {(editing.screenshots ?? []).map((shot, sIdx) => (
                  <div
                    key={`${shot.src}-${sIdx}`}
                    className="flex flex-col gap-2 rounded-lg border border-[#223526] bg-[#0a130c] p-2.5 sm:flex-row"
                  >
                    <img
                      src={shot.src}
                      alt=""
                      className="h-16 w-24 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={shot.title}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              screenshots: (p.screenshots ?? []).map((x, j) =>
                                j === sIdx ? { ...x, title: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="图片标题"
                          className="rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#dce8d8]"
                        />
                        <input
                          type="text"
                          value={shot.badge ?? ''}
                          onChange={(e) =>
                            setEditing((p) => ({
                              ...p,
                              screenshots: (p.screenshots ?? []).map((x, j) =>
                                j === sIdx ? { ...x, badge: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="角标（选填）"
                          className="rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#33FF66]"
                        />
                      </div>
                      <input
                        type="text"
                        value={shot.caption}
                        onChange={(e) =>
                          setEditing((p) => ({
                            ...p,
                            screenshots: (p.screenshots ?? []).map((x, j) =>
                              j === sIdx ? { ...x, caption: e.target.value } : x,
                            ),
                          }))
                        }
                        placeholder="图片说明文字..."
                        className="w-full rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#c8dac9]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing((p) => ({
                          ...p,
                          screenshots: (p.screenshots ?? []).filter((_, j) => j !== sIdx),
                        }))
                      }
                      className="self-start rounded p-1 text-[#e08b80] hover:bg-white/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. 合规与免责声明（选填） */}
          <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
            <button
              type="button"
              onClick={() => setShowNotice((v) => !v)}
              className="flex w-full items-center justify-between font-mono text-[11px] font-bold text-[#c5b58a]"
            >
              <span>⚠️ 文末合规与免责声明（选填 · 随笔可留空）</span>
              <span>{showNotice ? '收起 ▲' : '展开 ▼'}</span>
            </button>
            {showNotice && (
              <div className="mt-2.5 space-y-2">
                <input
                  type="text"
                  value={editing.notice?.title ?? ''}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      notice: { title: e.target.value, content: p.notice?.content ?? '' },
                    }))
                  }
                  placeholder="声明标题（如：个人自用声明与免责说明）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#ffd166]"
                />
                <textarea
                  rows={4}
                  value={editing.notice?.content ?? ''}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      notice: { title: p.notice?.title ?? '声明与免责', content: e.target.value },
                    }))
                  }
                  placeholder="声明正文（换行自动分段，留空则不展示）"
                  className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs leading-relaxed text-[#dce8d8]"
                />
              </div>
            )}
          </div>
        </div>

        {/* 底部操作条 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f3122] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {!isNewDraft && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleToggleHide()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#324a36] bg-[#132016] px-2.5 py-1.5 text-xs text-[#b8ceb9] hover:border-[#FFB000]/60 hover:text-[#FFB000] disabled:opacity-50"
              >
                {isHiddenCurrent ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{isHiddenCurrent ? '恢复公开' : '先隐藏'}</span>
              </button>
            )}

            {!isNewDraft && (!isBuiltInCurrent || isModifiedBuiltIn) && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDeleteOrReset()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#a82820]/55 bg-[#261110] px-2.5 py-1.5 text-xs text-[#ff9387] hover:bg-[#361614] disabled:opacity-50"
              >
                {isBuiltInCurrent ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>恢复内置原文</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>删除此文</span>
                  </>
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={saving || Boolean(uploadStatus)}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#33FF66]/70 bg-[#143a20] px-5 py-2 text-xs font-bold text-[#33FF66] shadow-sm transition hover:bg-[#1a4d2a] active:scale-95 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? '保存中...' : '保存并立即上线'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

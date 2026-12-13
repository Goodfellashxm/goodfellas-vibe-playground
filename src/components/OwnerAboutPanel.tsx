import { useState } from 'react'
import { Film, ImagePlus, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react'
import {
  createDefaultAboutProfile,
  resolveAboutProfile,
  saveCmsAbout,
  uploadCmsMedia,
} from '../lib/cms'
import type { AboutProfile } from '../types/site'

interface OwnerAboutPanelProps {
  secret: string
  initialAbout: AboutProfile | null
  onSaved: (next: AboutProfile) => void
  onViewAbout?: () => void
}

export function OwnerAboutPanel({
  secret,
  initialAbout,
  onSaved,
  onViewAbout,
}: OwnerAboutPanelProps) {
  const base = resolveAboutProfile(initialAbout)
  const [title, setTitle] = useState(base.title)
  const [subtitle, setSubtitle] = useState(base.subtitle)
  const [avatarUrl, setAvatarUrl] = useState(base.avatarUrl)
  const [bioText, setBioText] = useState(base.bioParagraphs.join('\n\n'))
  const [tagsText, setTagsText] = useState(base.tags.join(', '))
  const [photos, setPhotos] = useState(base.photos)
  const [videoUrl, setVideoUrl] = useState(base.videoUrl)
  const [videoTitle, setVideoTitle] = useState(base.videoTitle)
  const [links, setLinks] = useState(base.links)

  const [saving, setSaving] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const handleUpload = async (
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
      setFeedback({ type: 'ok', text: `${label}上传成功，记得点击「保存并立即上线」。` })
    } catch (e) {
      setUploadStatus(null)
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '上传失败' })
    }
  }

  const handleSave = async () => {
    const next: AboutProfile = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      avatarUrl: avatarUrl.trim(),
      bioParagraphs: bioText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
      tags: tagsText
        .split(/[,，、\n]/)
        .map((t) => t.trim())
        .filter(Boolean),
      photos: photos.filter((p) => p.src.trim()),
      videoUrl: videoUrl.trim(),
      videoTitle: videoTitle.trim(),
      links: links.filter((l) => l.label.trim() && l.url.trim()),
    }

    setSaving(true)
    setFeedback(null)
    try {
      const saved = await saveCmsAbout(secret, next)
      onSaved(saved)
      setFeedback({ type: 'ok', text: '「关于站长」页面已保存并实时生效！' })
    } catch (e) {
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '保存失败' })
    } finally {
      setSaving(false)
    }
  }

  const handleClearAll = async () => {
    if (!window.confirm('确定恢复「关于站长」为默认像素头像与初始简介吗？')) return
    const def = createDefaultAboutProfile()
    setSaving(true)
    setFeedback(null)
    try {
      const saved = await saveCmsAbout(secret, def)
      setTitle(def.title)
      setSubtitle(def.subtitle)
      setAvatarUrl(def.avatarUrl)
      setBioText(def.bioParagraphs.join('\n\n'))
      setTagsText('')
      setPhotos([])
      setVideoUrl('')
      setVideoTitle('')
      setLinks([])
      onSaved(saved)
      setFeedback({ type: 'ok', text: '已恢复为默认像素头像与初始简介。' })
    } catch (e) {
      setFeedback({ type: 'err', text: e instanceof Error ? e.message : '恢复失败' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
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

      <div className="space-y-4 rounded-xl border border-[#253b29] bg-[#0e1810] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f3122] pb-2.5">
          <span className="font-mono text-xs font-bold text-[#FFB000]">
            ABOUT EDITOR // 编辑「关于站长」信息页（头像、简介、相册、视频与链接）
          </span>
          {onViewAbout && (
            <button
              type="button"
              onClick={onViewAbout}
              className="rounded-md border border-[#2d4531] bg-[#132216] px-2 py-0.5 text-[11px] text-[#9ec4a4] hover:border-[#FFB000]/60 hover:text-[#FFB000]"
            >
              前往查看关于站长页 →
            </button>
          )}
        </div>

        {/* 头像 + 标题 + 签名 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">页面主标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="如：关于 Goodfellas"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-1.5 text-xs text-[#eaf4e8] outline-none focus:border-[#33FF66]"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">一句话签名 / 副标题</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="想好再写，先空着也行"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-1.5 text-xs text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <label className="font-mono text-[11px] text-[#8ca890]">站长头像（选填）</label>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#33FF66]/45 bg-[#12301b] px-2 py-0.5 text-[11px] font-semibold text-[#33FF66]">
                <Upload className="h-3 w-3" />
                <span>上传头像</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    void handleUpload(f, setAvatarUrl, '站长头像')
                  }}
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              {avatarUrl.trim() && (
                <img
                  src={avatarUrl}
                  alt="头像"
                  className="h-10 w-10 shrink-0 rounded-lg border border-[#33FF66]/40 object-cover"
                />
              )}
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="上传自动填入，或粘贴图片链接"
                className="flex-1 rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 font-mono text-[11px] text-[#dce8d8]"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">
              个人简介正文（空一行自动分段）
            </label>
            <textarea
              rows={5}
              value={bioText}
              onChange={(e) => setBioText(e.target.value)}
              placeholder="以后想介绍自己、兴趣爱好、折腾方向或联系方式，直接写在这里..."
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-3 py-2 text-xs leading-relaxed text-[#dce8d8] outline-none focus:border-[#33FF66]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block font-mono text-[11px] text-[#8ca890]">
              兴趣/身份标签（逗号分隔，选填）
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="如：EMC 工程师, 电路仿真, 围棋, RTS, 杂学爱好者"
              className="w-full rounded-lg border border-[#2a402e] bg-[#08100a] px-2.5 py-1.5 text-xs text-[#dce8d8]"
            />
          </div>
        </div>

        {/* 图集与视频 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-[#9ec4a4]">随拍相册（选填）</span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#33FF66]/45 bg-[#12301b] px-2 py-0.5 text-[11px] text-[#33FF66]">
                <ImagePlus className="h-3 w-3" />
                <span>上传图片</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? [])
                    e.target.value = ''
                    for (const f of files) {
                      await handleUpload(
                        f,
                        (url) => setPhotos((prev) => [...prev, { src: url, caption: '' }]),
                        '相册图片',
                      )
                    }
                  }}
                />
              </label>
            </div>
            <div className="mt-2 space-y-2">
              {photos.map((ph, i) => (
                <div key={`${ph.src}-${i}`} className="flex items-center gap-2">
                  <img src={ph.src} alt="" className="h-10 w-12 shrink-0 rounded object-cover" />
                  <input
                    type="text"
                    value={ph.caption ?? ''}
                    onChange={(e) =>
                      setPhotos((prev) =>
                        prev.map((x, idx) => (idx === i ? { ...x, caption: e.target.value } : x)),
                      )
                    }
                    placeholder="配图说明"
                    className="min-w-0 flex-1 rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#dce8d8]"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-[#e08b80]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-[#ffd166]">个人视频（选填）</span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#FFB000]/45 bg-[#241b0b] px-2 py-0.5 text-[11px] text-[#FFB000]">
                <Film className="h-3 w-3" />
                <span>上传视频</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    void handleUpload(f, setVideoUrl, '个人视频')
                  }}
                />
              </label>
            </div>
            <div className="mt-2 space-y-2">
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="视频标题（选填）"
                className="w-full rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#dce8d8]"
              />
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="上传自动填入或粘贴 MP4 外链"
                className="w-full rounded border border-[#233627] bg-[#060d08] px-2 py-1 font-mono text-[11px] text-[#dce8d8]"
              />
            </div>
          </div>
        </div>

        {/* 外部链接 / 自媒体入口 */}
        <div className="rounded-lg border border-[#1f3122] bg-[#121e15] p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-[#9ec4a4]">
              自媒体 / 外部链接（选填，以后想挂 B 站或公众号随时加）
            </span>
            <button
              type="button"
              onClick={() => setLinks((prev) => [...prev, { label: '', url: '', note: '' }])}
              className="inline-flex items-center gap-1 rounded-md border border-[#33FF66]/45 bg-[#12301b] px-2 py-0.5 text-[11px] text-[#33FF66]"
            >
              <Plus className="h-3 w-3" />
              <span>添加链接</span>
            </button>
          </div>
          {links.length > 0 && (
            <div className="mt-2.5 space-y-2">
              {links.map((lk, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-1.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={lk.label}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, label: e.target.value } : x)),
                      )
                    }
                    placeholder="名称（如 B站主页）"
                    className="sm:col-span-3 rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#dce8d8]"
                  />
                  <input
                    type="text"
                    value={lk.url}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, url: e.target.value } : x)),
                      )
                    }
                    placeholder="https://..."
                    className="sm:col-span-5 rounded border border-[#233627] bg-[#060d08] px-2 py-1 font-mono text-[11px] text-[#dce8d8]"
                  />
                  <input
                    type="text"
                    value={lk.note ?? ''}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((x, j) => (j === idx ? { ...x, note: e.target.value } : x)),
                      )
                    }
                    placeholder="备注（选填）"
                    className="sm:col-span-3 rounded border border-[#233627] bg-[#060d08] px-2 py-1 text-[11px] text-[#a5bda8]"
                  />
                  <button
                    type="button"
                    onClick={() => setLinks((prev) => prev.filter((_, j) => j !== idx))}
                    className="sm:col-span-1 flex items-center justify-center text-[#e08b80]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部保存/清空按钮 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f3122] pt-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleClearAll()}
            className="inline-flex items-center gap-1 rounded-lg border border-[#a82820]/50 bg-[#261110] px-3 py-1.5 text-xs text-[#ff9387] hover:bg-[#361614] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>恢复默认配置</span>
          </button>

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

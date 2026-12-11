import { useState } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Images,
  Maximize2,
  RefreshCw,
  Tag,
  X,
} from 'lucide-react'
import { siteConfig } from '../data/siteConfig'
import { resolveAboutProfile } from '../lib/cms'
import type { AboutProfile } from '../types/site'

/** 《潜伏》天津站吴敬中站长经典语录（点击随机刷新） */
const WU_JINGZHONG_QUOTES = [
  '“峨眉峰，还™独照”',
  '“先到咸阳为王上，后到咸阳斯蒂庞”',
  '“我立即为你打净身报告”',
  '“嘴上都是主义，心里全是生意。”',
  '“时间就像是一头野驴啊，跑起来就不停……”',
  '“本来是想露脸的，这下好了，把屁股露出来了。”',
  '“把你的脑袋从脚后跟里拿出来再用一次吧！”',
  '“我信任你，谁信任我呀？”',
  '“处罚是可怜的手段，我用不惯……”',
  '“这可是陈纳德将军开过的斯蒂庞克！”',
  '“玉座金佛，那是无价之宝，你懂吗？”',
]

function renderQuoteWithTrademark(text: string) {
  if (!text.includes('™')) return text
  const parts = text.split('™')
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && (
        <sup className="ml-[1px] -top-[0.45em] font-sans text-[0.72em] font-black tracking-normal">
          ™
        </sup>
      )}
    </span>
  ))
}

interface AboutSectionProps {
  about: AboutProfile | null
  onBackHome: () => void
}

/**
 * 「关于站长」信息页
 * - 默认展示放大版复古像素化站长头像、点击随机刷新的吴敬中站长经典语录与简介
 * - 站长在私密控制台修改并保存后，内容实时覆盖生效
 */
export function AboutSection({ about, onBackHome }: AboutSectionProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [quoteIdx, setQuoteIdx] = useState<number>(0)
  const [quoteSpin, setQuoteSpin] = useState(false)

  const profile = resolveAboutProfile(about)
  const photos = profile.photos.filter((p) => p.src.trim())
  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] ?? null : null
  const hasExtraBlocks =
    profile.tags.filter((t) => t.trim()).length > 0 ||
    Boolean(profile.videoUrl.trim()) ||
    photos.length > 0 ||
    profile.links.filter((l) => l.label.trim() && l.url.trim()).length > 0

  const nextRandomQuote = () => {
    setQuoteIdx((prev) => {
      if (WU_JINGZHONG_QUOTES.length <= 1) return prev
      let next = Math.floor(Math.random() * WU_JINGZHONG_QUOTES.length)
      if (next === prev) next = (prev + 1) % WU_JINGZHONG_QUOTES.length
      return next
    })
    setQuoteSpin(true)
    window.setTimeout(() => setQuoteSpin(false), 320)
  }

  return (
    <section className="py-8 sm:py-11">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3a4232]/30 bg-[#faf7ee] px-3 py-1.5 text-xs font-medium text-[#2c3428] transition hover:border-[#3a4232] active:scale-95 dark:border-[#343e2f] dark:bg-[#1a2119] dark:text-[#c8cfc2] dark:hover:border-[#33FF66]/60 dark:hover:text-[#33FF66]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回博客首页</span>
          </button>

          <span className="font-mono text-[11px] text-[#6b7864] dark:text-[#7e8f76]">
            OPERATOR DOSSIER // {siteConfig.authorName.toUpperCase()}
          </span>
        </div>

        <article className="atompunk-chassis relative overflow-hidden rounded-2xl border border-[#3a4232]/30 bg-[#faf7ee] shadow-sm dark:border-[#384233] dark:bg-[#182018]">
          <div className="hazard-stripe h-[3px] w-full opacity-85" />

          <div className="p-6 sm:p-10">
            {/* 头部：放大版像素风站长头像框 + 点击随机吴敬中语录 + 标题与简介 */}
            <div className="flex flex-col items-center text-center">
              {/* 放大版复古像素化头像框（带 CRT 凹槽边框与高精像素化渲染） */}
              <div className="osc-bezel relative mb-5 rounded-[24px] p-1.5 shadow-lg">
                <div className="relative h-36 w-36 overflow-hidden rounded-[18px] border border-[#33FF66]/35 bg-[#0a120c] sm:h-44 sm:w-44">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.title || siteConfig.authorName}
                    className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-105"
                  />
                  {/* 极淡复古像素屏扫描线反光 */}
                  <div
                    aria-hidden="true"
                    className="crt-scanlines pointer-events-none absolute inset-0 opacity-25"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>

              {/* 原 Status // Pending Transmission 位置：点击随机刷新《潜伏》吴敬中站长语录 */}
              <button
                type="button"
                onClick={nextRandomQuote}
                title="点击随机换一句天津站站长语录"
                className="group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-xl border border-[#d4a017]/45 bg-[#fbf5e3] px-3.5 py-1.5 text-xs font-semibold text-[#7a5206] transition hover:-translate-y-0.5 hover:border-[#d4a017] active:scale-95 sm:text-sm dark:border-[#FFB000]/40 dark:bg-[#1c160a] dark:text-[#FFB000] dark:hover:border-[#FFB000]/80"
              >
                <span key={quoteIdx} className="animate-card-enter leading-relaxed">
                  {renderQuoteWithTrademark(WU_JINGZHONG_QUOTES[quoteIdx])}
                </span>
                <RefreshCw
                  className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-300 group-hover:opacity-100 ${
                    quoteSpin ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#1a2017] sm:text-3xl dark:text-[#edf5e8]">
                {profile.title}
              </h1>

              {profile.subtitle.trim() && (
                <p className="mt-1.5 text-sm text-[#54614c] dark:text-[#98a691]">
                  {profile.subtitle}
                </p>
              )}

              {/* 站长简介正文 */}
              <div className="mx-auto mt-4 max-w-2xl space-y-3">
                {profile.bioParagraphs
                  .filter((p) => p.trim())
                  .map((para, i) => (
                    <p
                      key={i}
                      className="whitespace-pre-line text-base leading-8 font-medium text-[#2f382a] sm:text-[17px] dark:text-[#d4e0ce]"
                    >
                      {para}
                    </p>
                  ))}
              </div>
            </div>

            {/* 后续站长在后台补充的标签、视频、相册与自媒体链接 */}
            {hasExtraBlocks && (
              <div className="mt-8 border-t border-[#3a4232]/20 pt-6 dark:border-[#2e382a]">
                {profile.tags.filter((t) => t.trim()).length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-[#6b7864] dark:text-[#7e8f76]" />
                    {profile.tags
                      .filter((t) => t.trim())
                      .map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[#3a4232]/25 bg-[#ece7d8] px-2.5 py-0.5 font-mono text-xs text-[#3b4536] dark:border-[#33FF66]/30 dark:bg-[#0d1811] dark:text-[#33FF66]"
                        >
                          #{t}
                        </span>
                      ))}
                  </div>
                )}

                {profile.videoUrl.trim() && (
                  <div className="mt-6 overflow-hidden rounded-2xl border border-[#3a4232]/30 bg-[#101712] dark:border-[#2e3c2d]">
                    <div className="flex items-center gap-2 border-b border-[#263326] bg-[#0b120d] px-4 py-2.5 text-xs font-medium text-[#dce8d8]">
                      <Film className="h-3.5 w-3.5 text-[#33FF66]" />
                      <span>{profile.videoTitle.trim() || '站长视频片段'}</span>
                    </div>
                    <video
                      controls
                      preload="metadata"
                      className="aspect-video w-full bg-black"
                      src={profile.videoUrl}
                    >
                      您的浏览器暂不支持 HTML5 视频播放。
                    </video>
                  </div>
                )}

                {photos.length > 0 && (
                  <div className="mt-6">
                    <div className="mb-3.5 flex items-center gap-2 font-display text-base font-bold text-[#1d2419] dark:text-[#e4eee0]">
                      <Images className="h-4 w-4 text-[#1A6B33] dark:text-[#33FF66]" />
                      <span>随拍与图集</span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {photos.map((photo, idx) => (
                        <figure
                          key={`${photo.src}-${idx}`}
                          onClick={() => setLightboxIdx(idx)}
                          className="group cursor-pointer overflow-hidden rounded-xl border border-[#3a4232]/25 bg-[#f2eee2] transition hover:border-[#1A6B33]/60 dark:border-[#2e382a] dark:bg-[#111812] dark:hover:border-[#33FF66]/60"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden bg-[#0a100c]">
                            <img
                              src={photo.src}
                              alt={photo.caption || `站长图集 ${idx + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/65 text-white opacity-80 transition group-hover:opacity-100">
                              <Maximize2 className="h-3.5 w-3.5" />
                            </span>
                          </div>
                          {photo.caption?.trim() && (
                            <figcaption className="px-3.5 py-2.5 text-xs text-[#54614c] dark:text-[#98a691]">
                              {photo.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  </div>
                )}

                {profile.links.filter((l) => l.label.trim() && l.url.trim()).length > 0 && (
                  <div className="mt-6">
                    <div className="mb-3 font-mono text-xs font-bold tracking-wider text-[#5e6a56] dark:text-[#7e8f76]">
                      EXTERNAL CHANNELS // 联系与频道
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {profile.links
                        .filter((l) => l.label.trim() && l.url.trim())
                        .map((link, idx) => (
                          <a
                            key={`${link.url}-${idx}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#3a4232]/25 bg-[#f2eee2] px-4 py-3 text-xs transition hover:border-[#1A6B33]/60 dark:border-[#2e382a] dark:bg-[#111812] dark:hover:border-[#33FF66]/60"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-[#1a2017] dark:text-[#e6efe1]">
                                {link.label}
                              </div>
                              {link.note?.trim() && (
                                <div className="mt-0.5 truncate text-[11px] text-[#5c6a55] dark:text-[#8ea085]">
                                  {link.note}
                                </div>
                              )}
                            </div>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6b7864] dark:text-[#33FF66]" />
                          </a>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </article>
      </div>

      {/* 图集全屏放大 */}
      {activePhoto && lightboxIdx !== null && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#33FF66]/35 bg-[#0c130e] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#233225] px-4 py-2.5 text-xs text-[#d6e4d2]">
              <span className="font-mono">
                {lightboxIdx + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="rounded-lg p-1 text-[#9fb39c] hover:bg-white/10 hover:text-white"
                aria-label="关闭预览"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-black p-2">
              <img
                src={activePhoto.src}
                alt={activePhoto.caption || ''}
                className="max-h-[75vh] w-auto object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                    className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#1A6B33]"
                    aria-label="上一张"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                    className="absolute right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#1A6B33]"
                    aria-label="下一张"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {activePhoto.caption?.trim() && (
              <div className="border-t border-[#233225] px-4 py-3 text-xs text-[#a8bba4]">
                {activePhoto.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

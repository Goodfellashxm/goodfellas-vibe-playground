import type { AboutProfile, BlogCategory, BlogPost } from '../types/site'

export interface CmsContentPayload {
  posts: BlogPost[]
  hiddenIds: string[]
  about: AboutProfile | null
  updatedAt: string
}

const CMS_CACHE_KEY = 'goodfellas_cms_cache_v1'

export const DEFAULT_STATIONMASTER_AVATAR = './media/avatar-stationmaster-pixel.png?v=4'

export function createDefaultAboutProfile(): AboutProfile {
  return {
    title: '关于站长',
    subtitle: '',
    avatarUrl: DEFAULT_STATIONMASTER_AVATAR,
    bioParagraphs: ['搞EMC的中老年烂梗爱好者，幻觉严重的碳基小模型，AI人形执行器。'],
    tags: [],
    photos: [],
    videoUrl: '',
    videoTitle: '',
    links: [],
  }
}

export function createEmptyAboutProfile(): AboutProfile {
  return {
    title: '',
    subtitle: '',
    avatarUrl: '',
    bioParagraphs: [],
    tags: [],
    photos: [],
    videoUrl: '',
    videoTitle: '',
    links: [],
  }
}

export function isAboutEmpty(about: AboutProfile | null | undefined): boolean {
  if (!about) return true
  return (
    !about.title.trim() &&
    !about.subtitle.trim() &&
    !about.avatarUrl.trim() &&
    about.bioParagraphs.filter((p) => p.trim()).length === 0 &&
    about.tags.filter((t) => t.trim()).length === 0 &&
    about.photos.filter((p) => p.src.trim()).length === 0 &&
    !about.videoUrl.trim() &&
    about.links.filter((l) => l.label.trim() && l.url.trim()).length === 0
  )
}

export function resolveAboutProfile(about: AboutProfile | null | undefined): AboutProfile {
  const def = createDefaultAboutProfile()
  if (isAboutEmpty(about) || !about) return def
  return {
    ...about,
    title: about.title.trim() || def.title,
    avatarUrl: about.avatarUrl.trim() || def.avatarUrl,
    bioParagraphs:
      about.bioParagraphs.filter((p) => p.trim()).length > 0
        ? about.bioParagraphs
        : def.bioParagraphs,
  }
}

function isApiAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:')
  )
}

export function loadCachedCmsContent(): CmsContentPayload {
  try {
    const raw = localStorage.getItem(CMS_CACHE_KEY)
    if (!raw) return { posts: [], hiddenIds: [], about: null, updatedAt: '' }
    const parsed = JSON.parse(raw) as Partial<CmsContentPayload>
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
      about: parsed.about ?? null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    }
  } catch {
    return { posts: [], hiddenIds: [], about: null, updatedAt: '' }
  }
}

export function saveCachedCmsContent(data: CmsContentPayload): void {
  try {
    localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(data))
  } catch {
    // ignore
  }
}

export async function fetchCmsContent(): Promise<CmsContentPayload> {
  const cached = loadCachedCmsContent()
  if (!isApiAvailable()) return cached
  try {
    const res = await fetch('/api/cms/content', { cache: 'no-store' })
    if (!res.ok) return cached
    const data = (await res.json()) as {
      ok?: boolean
      posts?: BlogPost[]
      hiddenIds?: string[]
      about?: AboutProfile | null
      updatedAt?: string
    }
    if (data.ok) {
      const next: CmsContentPayload = {
        posts: Array.isArray(data.posts) ? data.posts : [],
        hiddenIds: Array.isArray(data.hiddenIds) ? data.hiddenIds : [],
        about: data.about ?? null,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
      }
      saveCachedCmsContent(next)
      return next
    }
  } catch {
    // fallback to cached
  }
  return cached
}

/**
 * 合并内置文章与云端 CMS 文章：
 * - 同 id 云端记录覆盖内置文章
 * - 新 id 云端文章按日期倒序排在前列
 * - 前台访客视图自动过滤 hiddenIds
 */
export function mergeBlogPosts(
  builtInPosts: BlogPost[],
  cmsPosts: BlogPost[],
  hiddenIds: string[],
  includeHidden = false,
): BlogPost[] {
  const hiddenSet = new Set(hiddenIds)
  const cmsById = new Map<string, BlogPost>()
  for (const p of cmsPosts) {
    if (p && typeof p.id === 'string') {
      cmsById.set(p.id, p)
    }
  }

  const builtInIds = new Set(builtInPosts.map((p) => p.id))
  const customOnly = cmsPosts.filter((p) => p && !builtInIds.has(p.id))
  const mergedBuiltIn = builtInPosts.map((p) => cmsById.get(p.id) ?? p)
  const combined = [...customOnly, ...mergedBuiltIn]

  if (includeHidden) return combined
  return combined.filter((p) => !hiddenSet.has(p.id))
}

export function createDraftPost(category: BlogCategory, existingPosts: BlogPost[]): BlogPost {
  const prefixMap: Record<BlogCategory, string> = {
    技术心得: 'TECH',
    游戏娱乐: 'PLAY',
    效率工具: 'TOOL',
    游记见闻: 'TRIP',
    个人生活: 'LIFE',
    心情随笔: 'MOOD',
  }
  const accentMap: Record<BlogCategory, BlogPost['accent']> = {
    技术心得: 'emerald',
    游戏娱乐: 'amber',
    效率工具: 'violet',
    游记见闻: 'sky',
    个人生活: 'violet',
    心情随笔: 'coral',
  }
  const prefix = prefixMap[category]
  const sameCatCount = existingPosts.filter((p) => p.category === category).length
  const code = `${prefix}-${String(sameCatCount + 1).padStart(2, '0')}`
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')

  return {
    id: `${prefix.toLowerCase()}-${Date.now().toString(36)}`,
    code,
    title: '',
    subtitle: '',
    summary: '',
    category,
    seriesBadge: '',
    platformBadge: '',
    memeTag: '',
    date: `${y}-${m}-${d}`,
    readTime: '3 分钟',
    location: '',
    mood: '',
    tags: [],
    accent: accentMap[category],
    coverImage: '',
    sections: [
      {
        heading: '',
        paragraphs: [''],
        images: [],
      },
    ],
    screenshots: [],
  }
}

export async function saveCmsPost(
  secret: string,
  post: BlogPost,
): Promise<{ posts: BlogPost[]; hiddenIds: string[]; updatedAt: string }> {
  const res = await fetch('/api/admin/cms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret.trim()}`,
    },
    body: JSON.stringify({ action: 'savePost', post }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    posts?: BlogPost[]
    hiddenIds?: string[]
    updatedAt?: string
    error?: string
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `保存失败 (HTTP ${res.status})`)
  }
  return {
    posts: data.posts ?? [],
    hiddenIds: data.hiddenIds ?? [],
    updatedAt: data.updatedAt ?? '',
  }
}

export async function deleteCmsPost(
  secret: string,
  id: string,
): Promise<{ posts: BlogPost[]; hiddenIds: string[]; updatedAt: string }> {
  const res = await fetch('/api/admin/cms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret.trim()}`,
    },
    body: JSON.stringify({ action: 'deletePost', id }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    posts?: BlogPost[]
    hiddenIds?: string[]
    updatedAt?: string
    error?: string
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `操作失败 (HTTP ${res.status})`)
  }
  return {
    posts: data.posts ?? [],
    hiddenIds: data.hiddenIds ?? [],
    updatedAt: data.updatedAt ?? '',
  }
}

export async function toggleCmsPostHidden(
  secret: string,
  id: string,
  hidden: boolean,
): Promise<{ posts: BlogPost[]; hiddenIds: string[]; updatedAt: string }> {
  const res = await fetch('/api/admin/cms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret.trim()}`,
    },
    body: JSON.stringify({ action: 'toggleHidden', id, hidden }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    posts?: BlogPost[]
    hiddenIds?: string[]
    updatedAt?: string
    error?: string
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `切换失败 (HTTP ${res.status})`)
  }
  return {
    posts: data.posts ?? [],
    hiddenIds: data.hiddenIds ?? [],
    updatedAt: data.updatedAt ?? '',
  }
}

export async function saveCmsAbout(secret: string, about: AboutProfile): Promise<AboutProfile> {
  const res = await fetch('/api/admin/cms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret.trim()}`,
    },
    body: JSON.stringify({ action: 'saveAbout', about }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    about?: AboutProfile
    error?: string
  }
  if (!res.ok || !data.ok || !data.about) {
    throw new Error(data.error || `保存失败 (HTTP ${res.status})`)
  }
  return data.about
}

/**
 * 若手机照片过大（> 1.5MB 且非 GIF），自动在本地 Canvas 等比缩放至 1920px 宽内并转为高效 JPEG，
 * 既大幅加快上传与访问速度，也节省 KV 配额。
 */
async function compressImageIfNeeded(file: File): Promise<{ blob: Blob; contentType: string }> {
  const mime = (file.type || '').toLowerCase()
  if (!mime.startsWith('image/') || mime === 'image/gif' || file.size <= 1.5 * 1024 * 1024) {
    return { blob: file, contentType: mime || 'application/octet-stream' }
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const maxSide = 1920
        let w = img.naturalWidth
        let h = img.naturalHeight
        if (w > maxSide || h > maxSide) {
          const scale = maxSide / Math.max(w, h)
          w = Math.round(w * scale)
          h = Math.round(h * scale)
        }
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(url)
          resolve({ blob: file, contentType: mime })
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        canvas.toBlob(
          (out) => {
            URL.revokeObjectURL(url)
            if (out && out.size < file.size) {
              resolve({ blob: out, contentType: 'image/jpeg' })
            } else {
              resolve({ blob: file, contentType: mime })
            }
          },
          'image/jpeg',
          0.86,
        )
      } catch {
        URL.revokeObjectURL(url)
        resolve({ blob: file, contentType: mime })
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ blob: file, contentType: mime })
    }
    img.src = url
  })
}

export async function uploadCmsMedia(
  secret: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<{ url: string; id: string; size: number; contentType: string }> {
  const prepared = await compressImageIfNeeded(file)
  if (prepared.blob.size > 22 * 1024 * 1024) {
    throw new Error('文件超过 22 MB 上限；大体积视频建议压至 20 MB 内上传或直接粘贴视频外链')
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/media')
    xhr.setRequestHeader('Authorization', `Bearer ${secret.trim()}`)
    xhr.setRequestHeader('Content-Type', prepared.contentType)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)))
      }
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as {
          ok?: boolean
          url?: string
          id?: string
          size?: number
          contentType?: string
          error?: string
        }
        if (xhr.status >= 200 && xhr.status < 300 && data.ok && data.url) {
          onProgress?.(100)
          resolve({
            url: data.url,
            id: data.id || '',
            size: data.size || prepared.blob.size,
            contentType: data.contentType || prepared.contentType,
          })
        } else {
          reject(new Error(data.error || `上传失败 (HTTP ${xhr.status})`))
        }
      } catch {
        reject(new Error(`上传失败 (HTTP ${xhr.status})`))
      }
    }

    xhr.onerror = () => reject(new Error('网络错误，上传失败（请确保访问的是 Cloudflare Pages 线上站点）'))
    xhr.send(prepared.blob)
  })
}

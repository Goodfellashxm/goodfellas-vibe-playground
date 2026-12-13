/**
 * 前端静默访客上报 + 博文花式表情点赞 API 客户端
 * - 在线上 Cloudflare Pages 环境自动连接同域 /api/* 接口实现真实全网汇总
 * - 在本地离线单文件版 (file://) 或无后端环境自动平滑降级为 localStorage 本地计数
 */

export type PostReactionId = 'like' | 'haha' | 'flower' | 'rocket' | 'fire' | 'love' | 'wow'

export interface PostReactionDef {
  id: PostReactionId
  emoji: string
  label: string
}

export const POST_REACTION_DEFS: PostReactionDef[] = [
  { id: 'like', emoji: '👍', label: '赞' },
  { id: 'haha', emoji: '😂', label: '笑死' },
  { id: 'flower', emoji: '💐', label: '献花' },
  { id: 'rocket', emoji: '🚀', label: '起飞' },
  { id: 'fire', emoji: '🔥', label: '硬核' },
  { id: 'love', emoji: '❤️', label: '爱了' },
  { id: 'wow', emoji: '🤯', label: '震撼' },
]

export type ReactionCounts = Record<PostReactionId, number>

export function createEmptyReactionCounts(): ReactionCounts {
  return {
    like: 0,
    haha: 0,
    flower: 0,
    rocket: 0,
    fire: 0,
    love: 0,
    wow: 0,
  }
}

function isApiAvailable(): boolean {
  return typeof window !== 'undefined' && (window.location.protocol === 'https:' || window.location.protocol === 'http:')
}

function getOrCreateVisitorId(): string {
  const key = 'goodfellas_anon_vid'
  try {
    const existing = localStorage.getItem(key)
    if (existing && existing.length >= 8) return existing
    const fresh =
      'v_' +
      Date.now().toString(36) +
      '_' +
      Math.random().toString(36).slice(2, 10)
    localStorage.setItem(key, fresh)
    return fresh
  } catch {
    return 'v_ephemeral_' + Math.random().toString(36).slice(2, 10)
  }
}

/** 静默上报一次页面或博文访问（绝不向前端暴露任何统计数字） */
export function recordSilentVisit(postId?: string | null): void {
  if (!isApiAvailable()) return
  const payload = JSON.stringify({
    postId: postId || undefined,
    visitorId: getOrCreateVisitorId(),
  })
  try {
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // 静默忽略，不影响页面浏览
  }
}

function localCountsKey(postId: string): string {
  return `goodfellas_post_reactions_${postId}`
}

function localPickedKey(postId: string): string {
  return `goodfellas_post_picked_${postId}`
}

export function loadLocalPicked(postId: string): PostReactionId[] {
  try {
    const raw = localStorage.getItem(localPickedKey(postId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as PostReactionId[]) : []
  } catch {
    return []
  }
}

export function saveLocalPicked(postId: string, picked: PostReactionId[]): void {
  try {
    localStorage.setItem(localPickedKey(postId), JSON.stringify(picked))
  } catch {
    // ignore
  }
}

export function loadLocalCounts(postId: string): ReactionCounts {
  try {
    const raw = localStorage.getItem(localCountsKey(postId))
    if (!raw) return createEmptyReactionCounts()
    return { ...createEmptyReactionCounts(), ...(JSON.parse(raw) as Partial<ReactionCounts>) }
  } catch {
    return createEmptyReactionCounts()
  }
}

export function saveLocalCounts(postId: string, counts: ReactionCounts): void {
  try {
    localStorage.setItem(localCountsKey(postId), JSON.stringify(counts))
  } catch {
    // ignore
  }
}

export async function fetchPostReactions(
  postId: string,
): Promise<{ counts: ReactionCounts; synced: boolean }> {
  const local = loadLocalCounts(postId)
  if (!isApiAvailable()) return { counts: local, synced: false }
  try {
    const res = await fetch(`/api/reactions?postId=${encodeURIComponent(postId)}`, {
      cache: 'no-store',
    })
    if (!res.ok) return { counts: local, synced: false }
    const data = (await res.json()) as { ok?: boolean; counts?: Partial<ReactionCounts> }
    if (data.ok && data.counts) {
      const merged = { ...createEmptyReactionCounts(), ...data.counts }
      saveLocalCounts(postId, merged)
      return { counts: merged, synced: true }
    }
  } catch {
    // fallback to local
  }
  return { counts: local, synced: false }
}

export async function fetchBatchPostReactions(
  postIds: string[],
): Promise<Record<string, ReactionCounts>> {
  const fallback: Record<string, ReactionCounts> = {}
  for (const id of postIds) {
    fallback[id] = loadLocalCounts(id)
  }
  if (!isApiAvailable() || postIds.length === 0) return fallback
  try {
    const res = await fetch(
      `/api/reactions?postIds=${encodeURIComponent(postIds.join(','))}`,
      { cache: 'no-store' },
    )
    if (!res.ok) return fallback
    const data = (await res.json()) as {
      ok?: boolean
      byPost?: Record<string, Partial<ReactionCounts>>
    }
    if (data.ok && data.byPost) {
      for (const id of postIds) {
        if (data.byPost[id]) {
          const merged = { ...createEmptyReactionCounts(), ...data.byPost[id] }
          fallback[id] = merged
          saveLocalCounts(id, merged)
        }
      }
    }
  } catch {
    // fallback
  }
  return fallback
}

export async function togglePostReaction(
  postId: string,
  emojiId: PostReactionId,
  delta: 1 | -1,
): Promise<{ counts: ReactionCounts | null; synced: boolean }> {
  if (!isApiAvailable()) return { counts: null, synced: false }
  try {
    const res = await fetch('/api/reactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, emojiId, delta }),
    })
    if (!res.ok) return { counts: null, synced: false }
    const data = (await res.json()) as { ok?: boolean; counts?: Partial<ReactionCounts> }
    if (data.ok && data.counts) {
      const merged = { ...createEmptyReactionCounts(), ...data.counts }
      saveLocalCounts(postId, merged)
      return { counts: merged, synced: true }
    }
  } catch {
    // ignore
  }
  return { counts: null, synced: false }
}

export interface AdminStatsResponse {
  ok: boolean
  today: string
  totalPv: number
  todayPv: number
  totalUv: number
  todayUv: number
  totalReactions: number
  last7Days: { date: string; pv: number; uv: number }[]
  postViews: Record<string, number>
  reactionsByPost: Record<string, ReactionCounts>
  updatedAt: string
  error?: string
}

export async function fetchOwnerStats(
  secret: string,
  postIds: string[],
): Promise<AdminStatsResponse> {
  const res = await fetch(
    `/api/admin/stats?postIds=${encodeURIComponent(postIds.join(','))}`,
    {
      headers: { Authorization: `Bearer ${secret.trim()}` },
      cache: 'no-store',
    },
  )
  const data = (await res.json().catch(() => ({}))) as Partial<AdminStatsResponse>
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `请求失败 (HTTP ${res.status})`)
  }
  return data as AdminStatsResponse
}

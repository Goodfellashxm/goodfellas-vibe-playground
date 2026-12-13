export interface KVValueWithMetadata<T = ArrayBuffer> {
  value: T | null
  metadata: Record<string, unknown> | null
}

export interface KVNamespaceLike {
  get(key: string): Promise<string | null>
  get(key: string, options: { type: 'text' }): Promise<string | null>
  get(key: string, options: { type: 'arrayBuffer' }): Promise<ArrayBuffer | null>
  getWithMetadata(
    key: string,
    options: { type: 'arrayBuffer' },
  ): Promise<KVValueWithMetadata<ArrayBuffer>>
  put(
    key: string,
    value: string | ArrayBuffer,
    options?: { expirationTtl?: number; metadata?: Record<string, unknown> },
  ): Promise<void>
  delete(key: string): Promise<void>
}

export interface Env {
  PLAYGROUND_KV?: KVNamespaceLike
  ADMIN_SECRET?: string
}

export const ALLOWED_REACTIONS = ['like', 'haha', 'flower', 'rocket', 'fire', 'love', 'wow'] as const
export type ReactionKey = (typeof ALLOWED_REACTIONS)[number]

export interface StatsRecord {
  totalPv: number
  totalUv: number
  dailyPv: Record<string, number>
  dailyUv: Record<string, number>
  postViews: Record<string, number>
  updatedAt: string
}

export function getBeijingDateString(date = new Date()): string {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60_000
  const bj = new Date(utcMs + 8 * 3600_000)
  const y = bj.getUTCFullYear()
  const m = String(bj.getUTCMonth() + 1).padStart(2, '0')
  const d = String(bj.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export function verifyAdminRequest(request: Request, env: Env): Response | null {
  const expected = env.ADMIN_SECRET?.trim()
  if (!expected) {
    return jsonResponse({ ok: false, error: 'ADMIN_SECRET not configured on server' }, 503)
  }
  const authHeader = request.headers.get('Authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!token || !timingSafeEqual(token, expected)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' }, 401)
  }
  return null
}

export function emptyStats(): StatsRecord {
  return {
    totalPv: 0,
    totalUv: 0,
    dailyPv: {},
    dailyUv: {},
    postViews: {},
    updatedAt: new Date().toISOString(),
  }
}

export function emptyReactions(): Record<ReactionKey, number> {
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

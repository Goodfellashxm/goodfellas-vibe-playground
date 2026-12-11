import {
  ALLOWED_REACTIONS,
  emptyReactions,
  emptyStats,
  getBeijingDateString,
  jsonResponse,
  timingSafeEqual,
  type Env,
  type ReactionKey,
  type StatsRecord,
} from '../_shared'

/**
 * 站长私密统计查询接口（GET /api/admin/stats）
 * 必须携带与 Cloudflare 加密环境变量 ADMIN_SECRET 一致的 Bearer 口令
 */
export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const expected = context.env.ADMIN_SECRET?.trim()
  if (!expected) {
    return jsonResponse({ ok: false, error: 'ADMIN_SECRET not configured' }, 503)
  }

  const authHeader = context.request.headers.get('Authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''

  if (!token || !timingSafeEqual(token, expected)) {
    return jsonResponse({ ok: false, error: '口令不正确' }, 401)
  }

  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, error: 'PLAYGROUND_KV not bound' }, 503)
  }

  const raw = await kv.get('stats:v1')
  let stats: StatsRecord = emptyStats()
  if (raw) {
    try {
      stats = { ...emptyStats(), ...(JSON.parse(raw) as Partial<StatsRecord>) }
    } catch {
      stats = emptyStats()
    }
  }

  const url = new URL(context.request.url)
  const postIds = (url.searchParams.get('postIds') || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[a-z0-9-]{2,64}$/i.test(s))
    .slice(0, 30)

  const reactionsByPost: Record<string, Record<ReactionKey, number>> = {}
  let totalReactions = 0
  await Promise.all(
    postIds.map(async (id) => {
      const rRaw = await kv.get(`reactions:${id}`)
      const base = emptyReactions()
      if (rRaw) {
        try {
          const parsed = JSON.parse(rRaw) as Partial<Record<ReactionKey, number>>
          for (const k of ALLOWED_REACTIONS) {
            const v = Number(parsed[k] ?? 0)
            base[k] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0
            totalReactions += base[k]
          }
        } catch {
          // ignore
        }
      }
      reactionsByPost[id] = base
    }),
  )

  const today = getBeijingDateString()
  // 生成最近 7 天（北京时间）每日序列
  const last7Days: { date: string; pv: number; uv: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000)
    const key = getBeijingDateString(d)
    last7Days.push({
      date: key,
      pv: stats.dailyPv[key] ?? 0,
      uv: stats.dailyUv[key] ?? 0,
    })
  }

  return jsonResponse({
    ok: true,
    today,
    totalPv: stats.totalPv,
    todayPv: stats.dailyPv[today] ?? 0,
    totalUv: stats.totalUv,
    todayUv: stats.dailyUv[today] ?? 0,
    totalReactions,
    last7Days,
    postViews: stats.postViews,
    reactionsByPost,
    updatedAt: stats.updatedAt,
  })
}

import {
  emptyStats,
  getBeijingDateString,
  jsonResponse,
  type Env,
  type StatsRecord,
} from './_shared'

interface VisitPayload {
  postId?: string
  visitorId?: string
}

/**
 * 静默访客上报接口（POST /api/visit）
 * 仅写入统计数据，严禁向普通访客返回任何计数值
 */
export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, reason: 'kv_not_bound' }, 200)
  }

  let body: VisitPayload = {}
  try {
    body = (await context.request.json()) as VisitPayload
  } catch {
    body = {}
  }

  const today = getBeijingDateString()
  const raw = await kv.get('stats:v1')
  let stats: StatsRecord = emptyStats()
  if (raw) {
    try {
      stats = { ...emptyStats(), ...(JSON.parse(raw) as Partial<StatsRecord>) }
    } catch {
      stats = emptyStats()
    }
  }

  // 累计总 PV 与当日 PV
  stats.totalPv += 1
  stats.dailyPv[today] = (stats.dailyPv[today] ?? 0) + 1

  // 仅保留最近 30 天日统计，防止对象无限增长
  const dayKeys = Object.keys(stats.dailyPv).sort()
  if (dayKeys.length > 30) {
    for (const oldKey of dayKeys.slice(0, dayKeys.length - 30)) {
      delete stats.dailyPv[oldKey]
      delete stats.dailyUv[oldKey]
    }
  }

  // 文章阅读量统计
  const postId = typeof body.postId === 'string' ? body.postId.trim().slice(0, 64) : ''
  if (postId && /^[a-z0-9-]+$/i.test(postId)) {
    stats.postViews[postId] = (stats.postViews[postId] ?? 0) + 1
  }

  // 匿名去重 UV（基于本地随机 visitorId 或访客 IP 哈希，不保存明文 IP）
  const rawVisitor =
    typeof body.visitorId === 'string' && body.visitorId.trim().length >= 8
      ? body.visitorId.trim().slice(0, 48)
      : context.request.headers.get('CF-Connecting-IP') || 'anon'
  const cleanId = rawVisitor.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'anon'

  const allUvKey = `uv:all:${cleanId}`
  const dayUvKey = `uv:day:${today}:${cleanId}`

  const [seenAll, seenToday] = await Promise.all([kv.get(allUvKey), kv.get(dayUvKey)])
  if (!seenAll) {
    stats.totalUv += 1
    await kv.put(allUvKey, '1')
  }
  if (!seenToday) {
    stats.dailyUv[today] = (stats.dailyUv[today] ?? 0) + 1
    await kv.put(dayUvKey, '1', { expirationTtl: 172800 })
  }

  stats.updatedAt = new Date().toISOString()
  await kv.put('stats:v1', JSON.stringify(stats))

  // 严格不返回任何统计数字
  return jsonResponse({ ok: true })
}

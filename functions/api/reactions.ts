import {
  ALLOWED_REACTIONS,
  emptyReactions,
  jsonResponse,
  type Env,
  type ReactionKey,
} from './_shared'

interface ReactionPostBody {
  postId?: string
  emojiId?: string
  delta?: number
}

const VALID_POST_ID = /^[a-z0-9-]{2,64}$/i

async function readPostReactions(
  kv: NonNullable<Env['PLAYGROUND_KV']>,
  postId: string,
): Promise<Record<ReactionKey, number>> {
  const raw = await kv.get(`reactions:${postId}`)
  const base = emptyReactions()
  if (!raw) return base
  try {
    const parsed = JSON.parse(raw) as Partial<Record<ReactionKey, number>>
    for (const k of ALLOWED_REACTIONS) {
      const val = Number(parsed[k] ?? 0)
      base[k] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0
    }
  } catch {
    // ignore
  }
  return base
}

/**
 * 读取博文花式表情计数
 * - GET /api/reactions?postId=xxx         -> 单篇文章
 * - GET /api/reactions?postIds=a,b,c      -> 批量读取多篇文章
 */
export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const kv = context.env.PLAYGROUND_KV
  const url = new URL(context.request.url)
  const postId = url.searchParams.get('postId')?.trim()
  const postIdsRaw = url.searchParams.get('postIds')?.trim()

  if (!kv) {
    return jsonResponse({ ok: false, reason: 'kv_not_bound', counts: emptyReactions(), byPost: {} })
  }

  if (postId && VALID_POST_ID.test(postId)) {
    const counts = await readPostReactions(kv, postId)
    return jsonResponse({ ok: true, postId, counts })
  }

  if (postIdsRaw) {
    const ids = postIdsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => VALID_POST_ID.test(s))
      .slice(0, 30)
    const entries = await Promise.all(
      ids.map(async (id) => [id, await readPostReactions(kv, id)] as const),
    )
    return jsonResponse({ ok: true, byPost: Object.fromEntries(entries) })
  }

  return jsonResponse({ ok: false, error: 'Missing postId or postIds' }, 400)
}

/**
 * 更新博文花式表情点赞计数（POST /api/reactions）
 * 严格限定白名单表情与单步 +1 / -1
 */
export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, reason: 'kv_not_bound' }, 503)
  }

  let body: ReactionPostBody
  try {
    body = (await context.request.json()) as ReactionPostBody
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400)
  }

  const postId = typeof body.postId === 'string' ? body.postId.trim() : ''
  const emojiId = typeof body.emojiId === 'string' ? body.emojiId.trim() : ''
  const delta = body.delta === -1 ? -1 : body.delta === 1 ? 1 : 0

  if (!VALID_POST_ID.test(postId)) {
    return jsonResponse({ ok: false, error: 'Invalid postId' }, 400)
  }
  if (!ALLOWED_REACTIONS.includes(emojiId as ReactionKey)) {
    return jsonResponse({ ok: false, error: 'Invalid emojiId' }, 400)
  }
  if (delta === 0) {
    return jsonResponse({ ok: false, error: 'delta must be 1 or -1' }, 400)
  }

  const counts = await readPostReactions(kv, postId)
  const key = emojiId as ReactionKey
  counts[key] = Math.max(0, (counts[key] ?? 0) + delta)

  await kv.put(`reactions:${postId}`, JSON.stringify(counts))
  return jsonResponse({ ok: true, postId, counts })
}

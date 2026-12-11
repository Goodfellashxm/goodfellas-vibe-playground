import { jsonResponse, verifyAdminRequest, type Env } from '../_shared'

interface StoredPost {
  id: string
  title: string
  category: string
  [key: string]: unknown
}

interface CmsPostsStore {
  posts: StoredPost[]
  hiddenIds: string[]
  updatedAt: string
}

async function readPostsStore(kv: NonNullable<Env['PLAYGROUND_KV']>): Promise<CmsPostsStore> {
  const raw = await kv.get('cms:posts')
  if (!raw) {
    return { posts: [], hiddenIds: [], updatedAt: '' }
  }
  try {
    const parsed = JSON.parse(raw) as Partial<CmsPostsStore>
    return {
      posts: Array.isArray(parsed.posts) ? (parsed.posts as StoredPost[]) : [],
      hiddenIds: Array.isArray(parsed.hiddenIds)
        ? parsed.hiddenIds.filter((x): x is string => typeof x === 'string')
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    }
  } catch {
    return { posts: [], hiddenIds: [], updatedAt: '' }
  }
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const authErr = verifyAdminRequest(context.request, context.env)
  if (authErr) return authErr

  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, error: 'PLAYGROUND_KV binding missing' }, 503)
  }

  let body: {
    action?: string
    post?: StoredPost
    id?: string
    hidden?: boolean
    about?: Record<string, unknown>
  }
  try {
    body = (await context.request.json()) as typeof body
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400)
  }

  const now = new Date().toISOString()

  if (body.action === 'savePost') {
    const post = body.post
    if (
      !post ||
      typeof post.id !== 'string' ||
      !/^[a-zA-Z0-9_-]{2,80}$/.test(post.id) ||
      typeof post.title !== 'string' ||
      !post.title.trim() ||
      typeof post.category !== 'string'
    ) {
      return jsonResponse({ ok: false, error: '文章编号、标题或分类格式不合法' }, 400)
    }

    const store = await readPostsStore(kv)
    const idx = store.posts.findIndex((p) => p.id === post.id)
    if (idx >= 0) {
      store.posts[idx] = post
    } else {
      store.posts.unshift(post)
    }
    store.hiddenIds = store.hiddenIds.filter((hid) => hid !== post.id)
    store.updatedAt = now
    await kv.put('cms:posts', JSON.stringify(store))

    return jsonResponse({
      ok: true,
      posts: store.posts,
      hiddenIds: store.hiddenIds,
      updatedAt: store.updatedAt,
    })
  }

  if (body.action === 'deletePost') {
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    if (!id) {
      return jsonResponse({ ok: false, error: 'Missing post id' }, 400)
    }
    const store = await readPostsStore(kv)
    store.posts = store.posts.filter((p) => p.id !== id)
    store.hiddenIds = store.hiddenIds.filter((hid) => hid !== id)
    store.updatedAt = now
    await kv.put('cms:posts', JSON.stringify(store))

    return jsonResponse({
      ok: true,
      posts: store.posts,
      hiddenIds: store.hiddenIds,
      updatedAt: store.updatedAt,
    })
  }

  if (body.action === 'toggleHidden') {
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    if (!id) {
      return jsonResponse({ ok: false, error: 'Missing post id' }, 400)
    }
    const store = await readPostsStore(kv)
    const set = new Set(store.hiddenIds)
    if (body.hidden) set.add(id)
    else set.delete(id)
    store.hiddenIds = Array.from(set)
    store.updatedAt = now
    await kv.put('cms:posts', JSON.stringify(store))

    return jsonResponse({
      ok: true,
      posts: store.posts,
      hiddenIds: store.hiddenIds,
      updatedAt: store.updatedAt,
    })
  }

  if (body.action === 'saveAbout') {
    if (!body.about || typeof body.about !== 'object') {
      return jsonResponse({ ok: false, error: 'Invalid about payload' }, 400)
    }
    const nextAbout = {
      ...body.about,
      updatedAt: now,
    }
    await kv.put('cms:about', JSON.stringify(nextAbout))
    return jsonResponse({ ok: true, about: nextAbout })
  }

  return jsonResponse({ ok: false, error: 'Unsupported action' }, 400)
}

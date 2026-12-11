import { jsonResponse, type Env } from '../_shared'

interface CmsPostsStore {
  posts: unknown[]
  hiddenIds: string[]
  updatedAt: string
}

export const onRequestGet = async (context: { env: Env }): Promise<Response> => {
  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({
      ok: true,
      posts: [],
      hiddenIds: [],
      about: null,
      updatedAt: '',
      warning: 'KV not bound',
    })
  }

  try {
    const [postsRaw, aboutRaw] = await Promise.all([kv.get('cms:posts'), kv.get('cms:about')])
    let postsStore: CmsPostsStore = { posts: [], hiddenIds: [], updatedAt: '' }
    if (postsRaw) {
      const parsed = JSON.parse(postsRaw) as Partial<CmsPostsStore>
      postsStore = {
        posts: Array.isArray(parsed.posts) ? parsed.posts : [],
        hiddenIds: Array.isArray(parsed.hiddenIds)
          ? parsed.hiddenIds.filter((x): x is string => typeof x === 'string')
          : [],
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      }
    }

    let about: unknown = null
    if (aboutRaw) {
      about = JSON.parse(aboutRaw)
    }

    return jsonResponse({
      ok: true,
      posts: postsStore.posts,
      hiddenIds: postsStore.hiddenIds,
      about,
      updatedAt: postsStore.updatedAt,
    })
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load CMS content' }, 500)
  }
}

import { jsonResponse, verifyAdminRequest, type Env } from '../_shared'

const MAX_BYTES = 22 * 1024 * 1024 // 22 MiB（安全低于 Cloudflare KV 单值 25 MiB 上限）

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mp4',
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const authErr = verifyAdminRequest(context.request, context.env)
  if (authErr) return authErr

  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, error: 'PLAYGROUND_KV binding missing' }, 503)
  }

  const rawContentType = (context.request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase()
  const ext = ALLOWED_TYPES[rawContentType]
  if (!ext) {
    return jsonResponse(
      { ok: false, error: `不支持的媒体格式 (${rawContentType || 'unknown'})，请上传 JPG/PNG/WebP/GIF 或 MP4/WebM` },
      400,
    )
  }

  const buf = await context.request.arrayBuffer()
  if (!buf || buf.byteLength === 0) {
    return jsonResponse({ ok: false, error: '上传文件为空' }, 400)
  }
  if (buf.byteLength > MAX_BYTES) {
    return jsonResponse(
      { ok: false, error: '单文件超过 22 MB 上限；大体积视频建议压缩后上传或直接填写视频外链' },
      413,
    )
  }

  const rand = Math.random().toString(36).slice(2, 10)
  const id = `m_${Date.now().toString(36)}_${rand}.${ext}`
  const contentType = rawContentType === 'video/quicktime' ? 'video/mp4' : rawContentType

  await kv.put(`media:${id}`, buf, {
    metadata: {
      contentType,
      size: buf.byteLength,
      createdAt: new Date().toISOString(),
    },
  })

  return jsonResponse({
    ok: true,
    id,
    url: `/api/media/${id}`,
    contentType,
    size: buf.byteLength,
  })
}

export const onRequestDelete = async (context: { request: Request; env: Env }): Promise<Response> => {
  const authErr = verifyAdminRequest(context.request, context.env)
  if (authErr) return authErr

  const kv = context.env.PLAYGROUND_KV
  if (!kv) {
    return jsonResponse({ ok: false, error: 'PLAYGROUND_KV binding missing' }, 503)
  }

  const url = new URL(context.request.url)
  const id = (url.searchParams.get('id') || '').trim()
  if (!/^[a-zA-Z0-9._-]{4,80}$/.test(id)) {
    return jsonResponse({ ok: false, error: 'Invalid media id' }, 400)
  }

  await kv.delete(`media:${id}`)
  return jsonResponse({ ok: true, id })
}

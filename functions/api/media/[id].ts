import type { Env } from '../_shared'

function guessMimeFromId(id: string): string {
  const lower = id.toLowerCase()
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.gif')) return 'image/gif'
  if (lower.endsWith('.mp4')) return 'video/mp4'
  if (lower.endsWith('.webm')) return 'video/webm'
  return 'application/octet-stream'
}

export const onRequestGet = async (context: {
  request: Request
  env: Env
  params: { id?: string }
}): Promise<Response> => {
  const kv = context.env.PLAYGROUND_KV
  const id = (context.params?.id || '').trim()

  if (!kv || !/^[a-zA-Z0-9._-]{4,80}$/.test(id)) {
    return new Response('Not Found', { status: 404 })
  }

  const { value, metadata } = await kv.getWithMetadata(`media:${id}`, { type: 'arrayBuffer' })
  if (!value) {
    return new Response('Not Found', { status: 404 })
  }

  const contentType =
    metadata && typeof metadata.contentType === 'string'
      ? metadata.contentType
      : guessMimeFromId(id)

  const total = value.byteLength
  const rangeHeader = context.request.headers.get('Range')

  if (rangeHeader && rangeHeader.startsWith('bytes=')) {
    const spec = rangeHeader.slice(6).split(',')[0].trim()
    const [startStr, endStr] = spec.split('-')
    let start = startStr ? Number.parseInt(startStr, 10) : 0
    let end = endStr ? Number.parseInt(endStr, 10) : total - 1

    if (!startStr && endStr) {
      const suffix = Number.parseInt(endStr, 10)
      start = Math.max(0, total - suffix)
      end = total - 1
    }

    if (
      Number.isNaN(start) ||
      Number.isNaN(end) ||
      start < 0 ||
      start >= total ||
      end < start
    ) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      })
    }

    end = Math.min(end, total - 1)
    const slice = value.slice(start, end + 1)
    return new Response(slice, {
      status: 206,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(slice.byteLength),
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }

  return new Response(value, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(total),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}

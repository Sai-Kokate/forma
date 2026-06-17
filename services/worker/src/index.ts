interface Env {
  R2_BUCKET: R2Bucket
  ALLOWED_ORIGIN: string
  R2_PUBLIC_BASE_URL: string
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? ''
    const corsHeaders: Record<string, string> = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }

    // Allow localhost in dev
    if (origin.includes('localhost')) {
      corsHeaders['Access-Control-Allow-Origin'] = origin
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    // Check origin
    if (origin !== env.ALLOWED_ORIGIN && !origin.includes('localhost')) {
      return new Response('Forbidden', { status: 403 })
    }

    const url = new URL(request.url)

    // POST /presign — returns the upload URL + public URL
    if (url.pathname === '/presign' && request.method === 'POST') {
      const body = await request.json<{ filename: string; contentType: string }>()

      if (!body.filename || !body.contentType?.startsWith('image/')) {
        return json({ error: 'Valid filename and image contentType required' }, 400, corsHeaders)
      }

      const r2Key = `uploads/${body.filename}`
      return json({
        presignedUrl: `${url.origin}/upload/${r2Key}`,
        r2Key,
        publicUrl: `${env.R2_PUBLIC_BASE_URL}/${r2Key}`,
      }, 200, corsHeaders)
    }

    // PUT /upload/* — receives file body, writes to R2
    if (url.pathname.startsWith('/upload/') && request.method === 'PUT') {
      const r2Key = url.pathname.slice('/upload/'.length)
      const contentType = request.headers.get('Content-Type') ?? 'image/jpeg'

      await env.R2_BUCKET.put(r2Key, request.body, {
        httpMetadata: { contentType },
      })

      return json({ success: true, publicUrl: `${env.R2_PUBLIC_BASE_URL}/${r2Key}` }, 200, corsHeaders)
    }

    // GET /file/* — serve files from R2 (for local dev or if no custom domain)
    if (url.pathname.startsWith('/file/') && request.method === 'GET') {
      const r2Key = url.pathname.slice('/file/'.length)
      const object = await env.R2_BUCKET.get(r2Key)
      if (!object) return new Response('Not found', { status: 404, headers: corsHeaders })
      const headers = new Headers(corsHeaders)
      headers.set('Content-Type', object.httpMetadata?.contentType ?? 'image/jpeg')
      headers.set('Cache-Control', 'public, max-age=31536000')
      return new Response(object.body, { headers })
    }

    // DELETE /object/:key — delete file from R2
    if (url.pathname.startsWith('/object/') && request.method === 'DELETE') {
      const r2Key = decodeURIComponent(url.pathname.slice('/object/'.length))
      await env.R2_BUCKET.delete(r2Key)
      return json({ success: true }, 200, corsHeaders)
    }

    return new Response('Not found', { status: 404, headers: corsHeaders })
  },
}

function json(data: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  })
}

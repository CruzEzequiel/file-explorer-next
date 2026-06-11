import { b2DownloadFileById, b2DownloadFileByName } from '@/server/b2/client'
import { errorMessage, errorStatus } from '@/lib/errors'

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams
  const fileId = params.get('id')
  const fileName = params.get('file')
  if (!fileName) return Response.json({ error: 'Missing file param' }, { status: 400 })
  try {
    const upstream = fileId
      ? await b2DownloadFileById(fileId)
      : await b2DownloadFileByName(fileName)
    const headers = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
    })
    const contentLength = upstream.headers.get('content-length')
    if (contentLength) headers.set('Content-Length', contentLength)

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    })
  } catch (err) {
    return Response.json({ error: errorMessage(err) }, { status: errorStatus(err) })
  }
}

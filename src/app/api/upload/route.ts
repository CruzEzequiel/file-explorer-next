import { b2GetUploadUrl } from '@/server/b2/client'
import { errorMessage } from '@/lib/errors'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')
    const prefix = formData.get('prefix') || ''
    if (!(file instanceof File)) return Response.json({ error: 'No file provided' }, { status: 400 })
    if (typeof prefix !== 'string') return Response.json({ error: 'Invalid prefix' }, { status: 400 })

    const { uploadUrl, authorizationToken } = await b2GetUploadUrl()
    const fileName = prefix + file.name
    const buffer = Buffer.from(await file.arrayBuffer())

    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: authorizationToken,
        'X-Bz-File-Name': encodeURIComponent(fileName),
        'Content-Type': file.type || 'application/octet-stream',
        'Content-Length': String(buffer.length),
        'X-Bz-Content-Sha1': 'do_not_verify',
      },
      body: buffer,
    })

    const data = await res.json() as { message?: string }
    if (!res.ok) return Response.json({ error: data.message }, { status: res.status })
    return Response.json(data)
  } catch (err) {
    return Response.json({ error: errorMessage(err) }, { status: 500 })
  }
}

import { b2DeleteFile } from '@/server/b2/client'
import { errorMessage, errorStatus } from '@/lib/errors'

export async function POST(req: Request) {
  try {
    const { fileId, fileName } = await req.json() as { fileId?: string; fileName?: string }
    if (!fileId || !fileName) {
      return Response.json({ error: 'Missing fileId or fileName' }, { status: 400 })
    }

    const data = await b2DeleteFile(fileId, fileName)
    return Response.json(data)
  } catch (err) {
    return Response.json({ error: errorMessage(err) }, { status: errorStatus(err) })
  }
}

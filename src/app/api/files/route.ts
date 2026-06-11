import { b2ListFiles } from '@/server/b2/client'
import { errorMessage, errorStatus } from '@/lib/errors'

export async function GET(req: Request) {
  const prefix = new URL(req.url).searchParams.get('prefix') || ''
  try {
    const data = await b2ListFiles(prefix)
    return Response.json(data)
  } catch (err) {
    return Response.json({ error: errorMessage(err) }, { status: errorStatus(err) })
  }
}

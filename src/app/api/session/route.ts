import { getSession } from '@/server/b2/client'
import { errorMessage } from '@/lib/errors'

export async function GET() {
  try {
    const { bucket } = await getSession()
    // Only expose non-sensitive data to the client
    return Response.json({ bucket })
  } catch (err) {
    return Response.json({ error: errorMessage(err) }, { status: 500 })
  }
}

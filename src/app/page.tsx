'use client'
import { useState, useEffect } from 'react'
import { errorMessage } from '@/lib/errors'
import { initSession } from '@/lib/api-client'
import Explorer from '@/features/explorer/Explorer'
import { AlertCircle } from 'lucide-react'
import type { ClientSession } from '@/lib/types'

export default function Home() {
  const [session, setSession] = useState<ClientSession | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    initSession()
      .then(setSession)
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="flex items-start gap-3 text-red-400 bg-red-950/40 border border-red-900 rounded-xl px-6 py-4 max-w-md">
          <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">Connection failed</p>
            <p className="text-sm mt-1 text-red-300">{error}</p>
            <p className="text-xs mt-2 text-red-500">Check B2_KEY_ID, B2_APP_KEY and B2_BUCKET_NAME environment variables.</p>
          </div>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center gap-3 text-gray-500">
        <span className="h-3 w-3 rounded-full bg-orange-400" />
        <span className="h-4 w-4 rounded-full border-2 border-gray-700 border-t-gray-400 animate-spin" />
        <span className="text-sm">Connecting to Backblaze B2…</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Explorer session={session} onLogout={() => window.location.reload()} />
    </div>
  )
}

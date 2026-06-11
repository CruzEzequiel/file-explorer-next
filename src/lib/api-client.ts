// Client-side API — calls Next.js API routes, never touches B2 directly

import type { ClientSession, FileListResponse } from './types'

async function parseError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({})) as { error?: string }
  return data.error || fallback
}

export async function initSession(): Promise<ClientSession> {
  const res = await fetch('/api/session')
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to connect'))
  }
  return res.json()
}

export async function listFiles(prefix = ''): Promise<FileListResponse> {
  const res = await fetch(`/api/files?prefix=${encodeURIComponent(prefix)}`)
  if (!res.ok) throw new Error(await parseError(res, 'Failed to list files'))
  return res.json()
}

export async function deleteFile(fileId: string, fileName: string): Promise<unknown> {
  const res = await fetch('/api/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, fileName }),
  })
  if (!res.ok) throw new Error(await parseError(res, 'Failed to delete file'))
  return res.json()
}

export async function uploadFiles(files: File[], prefix = ''): Promise<void> {
  for (const file of files) {
    const form = new FormData()
    form.append('file', file)
    form.append('prefix', prefix)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    if (!res.ok) throw new Error(await parseError(res, 'Failed to upload file'))
  }
}

export function getDownloadUrl(fileName: string, fileId?: string) {
  const params = new URLSearchParams({ file: fileName })
  if (fileId) params.set('id', fileId)
  return `/api/download?${params.toString()}`
}

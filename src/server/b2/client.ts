import 'server-only'

import type { AppError } from '@/lib/errors'
import type { B2File, B2Session, FileListResponse } from '@/lib/types'

// Server-only module — never imported from client components
// All HTTP calls go directly to B2, no proxy needed

type B2AuthorizeResponse = {
  authorizationToken: string
  accountId: string
  apiInfo?: {
    storageApi?: {
      apiUrl?: string
      downloadUrl?: string
      bucketId?: string
      allowed?: {
        buckets?: Array<{
          id?: string
          name?: string | null
        }>
      }
    }
  }
}

type B2ListBucketsResponse = {
  buckets?: Array<{ bucketId?: string }>
}

type B2ListFilesResponse = {
  files?: B2File[]
}

type B2UploadUrlResponse = {
  uploadUrl: string
  authorizationToken: string
}

let sessionCache: B2Session | null = null

async function b2fetch(url: string, options: RequestInit = {}) {
  let res: Response
  try {
    res = await fetch(url, options)
  } catch (err) {
    const host = new URL(url).host
    const error = new Error(`B2 request failed for ${host}`, { cause: err }) as AppError
    error.status = 502
    throw error
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { message?: string }
    const error = new Error(body.message || `B2 error ${res.status}`) as AppError
    error.status = res.status
    throw error
  }
  return res
}

export async function getSession(): Promise<B2Session> {
  if (sessionCache) return sessionCache

  const keyId = process.env.B2_KEY_ID
  const appKey = process.env.B2_APP_KEY
  const bucketName = process.env.B2_BUCKET_NAME

  if (!keyId || !appKey || !bucketName) {
    throw new Error('Missing B2 credentials: set B2_KEY_ID, B2_APP_KEY, B2_BUCKET_NAME')
  }

  const credentials = Buffer.from(`${keyId}:${appKey}`).toString('base64')
  const res = await b2fetch('https://api.backblazeb2.com/b2api/v4/b2_authorize_account', {
    headers: { Authorization: `Basic ${credentials}` },
  })
  const data = await res.json() as B2AuthorizeResponse
  const storageApi = data.apiInfo?.storageApi
  const apiUrl = storageApi?.apiUrl
  const downloadUrl = storageApi?.downloadUrl
  let bucketId = storageApi?.bucketId ?? null

  if (!apiUrl || !downloadUrl) {
    throw new Error('B2 authorization response is missing storage API URLs')
  }

  if (!bucketId) {
    const allowedBucket = storageApi?.allowed?.buckets?.find((bucket) => bucket.name === bucketName)
    bucketId = allowedBucket?.id ?? null
  }

  if (!bucketId) {
    const r = await b2fetch(`${apiUrl}/b2api/v4/b2_list_buckets`, {
      method: 'POST',
      headers: { Authorization: data.authorizationToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId: data.accountId, bucketName }),
    })
    const d = await r.json() as B2ListBucketsResponse
    bucketId = d.buckets?.[0]?.bucketId ?? null
    if (!bucketId) throw new Error(`Bucket "${bucketName}" not found`)
  }

  sessionCache = {
    authToken: data.authorizationToken,
    apiUrl,
    downloadUrl,
    accountId: data.accountId,
    bucket: { bucketId, bucketName },
  }
  return sessionCache
}

export function clearSession() {
  sessionCache = null
}

export async function b2ListFiles(prefix = ''): Promise<FileListResponse> {
  const { authToken, apiUrl, bucket } = await getSession()
  const res = await b2fetch(`${apiUrl}/b2api/v4/b2_list_file_names`, {
    method: 'POST',
    headers: { Authorization: authToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucketId: bucket.bucketId, prefix, delimiter: '/', maxFileCount: 1000 }),
  })
  const data = await res.json() as B2ListFilesResponse
  const b2Files = data.files || []
  return {
    folders: b2Files.filter((file) => file.action === 'folder'),
    files: b2Files.filter((file) => file.action !== 'folder'),
  }
}

export async function b2DeleteFile(fileId: string, fileName: string): Promise<unknown> {
  const { authToken, apiUrl } = await getSession()
  const res = await b2fetch(`${apiUrl}/b2api/v4/b2_delete_file_version`, {
    method: 'POST',
    headers: { Authorization: authToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, fileName }),
  })
  return res.json()
}

export async function b2GetUploadUrl(): Promise<B2UploadUrlResponse> {
  const { authToken, apiUrl, bucket } = await getSession()
  const res = await b2fetch(`${apiUrl}/b2api/v4/b2_get_upload_url`, {
    method: 'POST',
    headers: { Authorization: authToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucketId: bucket.bucketId }),
  })
  return res.json()
}

export async function b2DownloadFileById(fileId: string): Promise<Response> {
  const { authToken, apiUrl } = await getSession()
  const url = `${apiUrl}/b2api/v4/b2_download_file_by_id?fileId=${encodeURIComponent(fileId)}`
  const res = await b2fetch(url, { headers: { Authorization: authToken } })
  return res
}

export async function b2DownloadFileByName(fileName: string): Promise<Response> {
  const { authToken, downloadUrl, bucket } = await getSession()
  const bucketName = encodeURIComponent(bucket.bucketName)
  const path = fileName.split('/').map(encodeURIComponent).join('/')
  const url = `${downloadUrl}/file/${bucketName}/${path}`
  const res = await b2fetch(url, { headers: { Authorization: authToken } })
  return res
}

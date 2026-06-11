'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { errorMessage } from '@/lib/errors'
import { deleteFile, getDownloadUrl, listFiles, uploadFiles } from '@/lib/api-client'
import type { B2File, FileListResponse, PreviewState } from '@/lib/types'

export function useExplorer() {
  const [prefix, setPrefix] = useState('')
  const [files, setFiles] = useState<B2File[]>([])
  const [folders, setFolders] = useState<B2File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<PreviewState | null>(null)
  const [uploading, setUploading] = useState(false)

  const cache = useRef(new Map<string, FileListResponse>())

  const loadFiles = useCallback(async (nextPrefix: string, { force = false } = {}) => {
    if (!force && cache.current.has(nextPrefix)) {
      const cached = cache.current.get(nextPrefix)
      if (cached) {
        setFolders(cached.folders)
        setFiles(cached.files)
        return
      }
    }

    setLoading(true)
    setError('')

    try {
      const data = await listFiles(nextPrefix)
      cache.current.set(nextPrefix, data)
      setFolders(data.folders || [])
      setFiles(data.files || [])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFiles('')
  }, [loadFiles])

  const breadcrumbs = useMemo(() => {
    if (!prefix) return []

    return prefix.split('/').filter(Boolean).map((part, index, parts) => ({
      label: part,
      prefix: parts.slice(0, index + 1).join('/') + '/',
    }))
  }, [prefix])

  function navigateToPrefix(nextPrefix: string) {
    setPrefix(nextPrefix)
    loadFiles(nextPrefix)
  }

  function reload() {
    cache.current.delete(prefix)
    loadFiles(prefix, { force: true })
  }

  async function remove(file: B2File) {
    if (!confirm(`Delete "${file.fileName}"?`)) return

    try {
      await deleteFile(file.fileId, file.fileName)
      cache.current.delete(prefix)
      loadFiles(prefix, { force: true })
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function upload(fileList: File[]) {
    setUploading(true)
    setError('')

    try {
      await uploadFiles(fileList, prefix)
      cache.current.delete(prefix)
      loadFiles(prefix, { force: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  function openPreview(file: B2File) {
    setPreview({ file, url: getDownloadUrl(file.fileName, file.fileId) })
  }

  function closePreview() {
    setPreview(null)
  }

  return {
    breadcrumbs,
    error,
    files,
    folders,
    loading,
    prefix,
    preview,
    uploading,
    closePreview,
    navigateToPrefix,
    openPreview,
    reload,
    remove,
    upload,
  }
}

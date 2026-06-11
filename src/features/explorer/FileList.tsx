'use client'
import { KeyboardEvent } from 'react'
import { Folder, File, Trash2, Download, Loader2 } from 'lucide-react'
import { getDownloadUrl } from '@/lib/api-client'
import type { B2File } from '@/lib/types'
import { AUDIO_EXT, IMAGE_EXT, PDF_EXT, VIDEO_EXT, canPreview, extension, formatBytes, formatDate, shortName } from './fileTypes'

function FileIcon({ name }: { name: string }) {
  const e = extension(name)
  if (IMAGE_EXT.includes(e)) return <span>🖼</span>
  if (VIDEO_EXT.includes(e)) return <span>🎬</span>
  if (AUDIO_EXT.includes(e)) return <span>🎵</span>
  if (PDF_EXT.includes(e)) return <span>📄</span>
  return <File className="w-4 h-4 text-gray-500" />
}

type FileListProps = {
  folders: B2File[]
  files: B2File[]
  loading: boolean
  prefix: string
  onOpenFolder: (prefix: string) => void
  onDelete: (file: B2File) => void
  onPreview: (file: B2File) => void
}

export default function FileList({ folders, files, loading, prefix, onOpenFolder, onDelete, onPreview }: FileListProps) {
  function openPreviewFromKeyboard(event: KeyboardEvent<HTMLDivElement>, file: B2File, previewable: boolean) {
    if (!previewable) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onPreview(file)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading…
      </div>
    )
  }

  if (!folders.length && !files.length) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-600">
        <File className="w-12 h-12 mb-3 opacity-20" />
        <p>Empty folder</p>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <p className="text-xs text-gray-600 mb-3">{folders.length + files.length} items</p>

      {folders.map((folder) => (
        <button
          key={folder.fileName}
          onClick={() => onOpenFolder(folder.fileName)}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-800 transition text-left"
        >
          <Folder className="w-4 h-4 text-yellow-400 shrink-0" />
          <span className="flex-1 text-sm text-gray-300 truncate">
            {shortName(folder.fileName, prefix)}
          </span>
        </button>
      ))}

      {files.map((file) => {
        const name = shortName(file.fileName, prefix)
        const downloadUrl = getDownloadUrl(file.fileName, file.fileId)
        const previewable = canPreview(name)
        return (
          <div
            key={file.fileId}
            role={previewable ? 'button' : undefined}
            tabIndex={previewable ? 0 : undefined}
            onClick={() => previewable && onPreview(file)}
            onKeyDown={(event) => openPreviewFromKeyboard(event, file, previewable)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-800 transition group ${
              previewable ? 'cursor-pointer focus:outline-none focus:ring-1 focus:ring-orange-500/60' : ''
            }`}
          >
            <span className="w-4 h-4 shrink-0 flex items-center justify-center text-sm">
              <FileIcon name={name} />
            </span>
            <span className="flex-1 text-sm text-gray-300 truncate" title={name}>{name}</span>
            <span className="text-xs text-gray-600 shrink-0 w-20 text-right">{formatBytes(file.contentLength)}</span>
            <span className="text-xs text-gray-600 shrink-0 hidden lg:block w-40 text-right">{formatDate(file.uploadTimestamp)}</span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
              <a
                href={downloadUrl}
                download={name}
                title="Download"
                onClick={(event) => event.stopPropagation()}
                className="p-1.5 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition"
              >
                <Download className="w-4 h-4" />
              </a>
              <button
                onClick={(event) => {
                  event.stopPropagation()
                  onDelete(file)
                }}
                title="Delete"
                className="p-1.5 rounded-lg hover:bg-red-900 text-gray-400 hover:text-red-400 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

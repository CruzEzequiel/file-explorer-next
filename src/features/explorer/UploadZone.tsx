'use client'
import { useRef } from 'react'
import { Upload, Loader2 } from 'lucide-react'

type UploadZoneProps = {
  onUpload: (files: File[]) => void
  uploading: boolean
}

export default function UploadZone({ onUpload, uploading }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(files: FileList | null) {
    if (files && files.length > 0) {
      onUpload(Array.from(files))
    }
  }

  return (
    <div className="fixed right-6 bottom-6 z-30">
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        disabled={uploading}
      />
      <button
        type="button"
        onClick={() => !uploading && inputRef.current?.click()}
        disabled={uploading}
        className="flex h-12 items-center gap-3 rounded-2xl bg-orange-500 px-5 text-sm font-medium text-gray-950 shadow-lg shadow-black/30 transition hover:bg-orange-400 disabled:cursor-wait disabled:opacity-70"
      >
        {uploading ? (
          <Loader2 className="h-5 w-5 animate-spin shrink-0" />
        ) : (
          <Upload className="h-5 w-5 shrink-0" />
        )}
        <span>{uploading ? 'Uploading...' : 'Upload'}</span>
      </button>
    </div>
  )
}

'use client'
import { LogOut, HardDrive, ChevronRight, RefreshCw } from 'lucide-react'
import FileList from './FileList'
import PreviewModal from './PreviewModal'
import UploadZone from './UploadZone'
import { useExplorer } from './useExplorer'
import type { ClientSession } from '@/lib/types'

type ExplorerProps = {
  session: ClientSession
  onLogout: () => void
}

export default function Explorer({ session, onLogout }: ExplorerProps) {
  const { bucket } = session
  const explorer = useExplorer()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900 shrink-0">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <HardDrive className="w-4 h-4 text-orange-400" />
          <button onClick={() => explorer.navigateToPrefix('')} className="hover:text-white transition font-medium">
            {bucket.bucketName}
          </button>
          {explorer.breadcrumbs.map((crumb) => (
            <span key={crumb.prefix} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-gray-600" />
              <button onClick={() => explorer.navigateToPrefix(crumb.prefix)} className="hover:text-white transition">
                {crumb.label}
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={explorer.reload}
            disabled={explorer.loading}
            title="Reload current folder"
            className="text-gray-500 hover:text-white disabled:opacity-30 transition"
          >
            <RefreshCw className={`w-4 h-4 ${explorer.loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-400 transition"
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </button>
        </div>
      </header>

      {explorer.error && (
        <div className="mx-6 mt-4 text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-lg px-4 py-3 shrink-0">
          {explorer.error}
        </div>
      )}

      <UploadZone onUpload={explorer.upload} uploading={explorer.uploading} />

      <div className="flex-1 overflow-y-auto px-6 py-4 pb-24">
        <FileList
          folders={explorer.folders}
          files={explorer.files}
          loading={explorer.loading}
          prefix={explorer.prefix}
          onOpenFolder={explorer.navigateToPrefix}
          onDelete={explorer.remove}
          onPreview={explorer.openPreview}
        />
      </div>

      {explorer.preview && (
        <PreviewModal
          key={explorer.preview.file.fileId}
          file={explorer.preview.file}
          url={explorer.preview.url}
          onClose={explorer.closePreview}
        />
      )}
    </div>
  )
}

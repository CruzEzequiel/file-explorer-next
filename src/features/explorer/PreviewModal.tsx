'use client'
import { MouseEvent, WheelEvent, useEffect, useRef, useState } from 'react'
import { X, Download, Loader2, AlertCircle, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { errorMessage } from '@/lib/errors'
import type { B2File } from '@/lib/types'
import { AUDIO_EXT, IMAGE_EXT, PDF_EXT, TEXT_EXT, VIDEO_EXT, extension, fileName, formatBytes } from './fileTypes'

type PreviewModalProps = {
  file: B2File
  url: string
  onClose: () => void
}

export default function PreviewModal({ file, url, onClose }: PreviewModalProps) {
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [zoom, setZoom] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ pointerX: 0, pointerY: 0, x: 0, y: 0 })

  const name = fileName(file.fileName)
  const e = extension(name)
  const isImage = IMAGE_EXT.includes(e)
  const isVideo = VIDEO_EXT.includes(e)
  const isAudio = AUDIO_EXT.includes(e)
  const isText = TEXT_EXT.includes(e)
  const isPdf = PDF_EXT.includes(e)

  function changeZoom(nextZoom: number) {
    const clamped = Math.min(4, Math.max(0.5, Number(nextZoom.toFixed(2))))
    setZoom(clamped)
    if (clamped === 1) setPosition({ x: 0, y: 0 })
  }

  function resetImageView() {
    setZoom(1)
    setPosition({ x: 0, y: 0 })
  }

  useEffect(() => {
    let objectUrl: string | null = null

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(url)
        if (!res.ok) {
          const data = await res.json().catch(() => null) as { error?: string } | null
          throw new Error(data?.error || `HTTP ${res.status}`)
        }

        if (isText) {
          const text = await res.text()
          setContent(text)
        } else if (isImage || isVideo || isAudio || isPdf) {
          const blob = await res.blob()
          objectUrl = URL.createObjectURL(blob)
          setContent(objectUrl)
        }
      } catch (err) {
        setError(errorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [isAudio, isImage, isPdf, isText, isVideo, url])

  function handleImageWheel(e: WheelEvent<HTMLDivElement>) {
    e.preventDefault()
    changeZoom(zoom + (e.deltaY < 0 ? 0.2 : -0.2))
  }

  function handlePointerDown(e: MouseEvent<HTMLDivElement>) {
    if (zoom <= 1) return
    setDragging(true)
    dragStart.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      x: position.x,
      y: position.y,
    }
  }

  function handlePointerMove(e: MouseEvent<HTMLDivElement>) {
    if (!dragging) return
    setPosition({
      x: dragStart.current.x + e.clientX - dragStart.current.pointerX,
      y: dragStart.current.y + e.clientY - dragStart.current.pointerY,
    })
  }

  function handlePointerUp() {
    setDragging(false)
  }

  function handleBackdropClick(e: MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 shrink-0">
          <div>
            <p className="text-sm font-medium text-white truncate max-w-md" title={name}>{name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{file.contentLength ? formatBytes(file.contentLength) : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            {isImage && content && !loading && !error && (
              <div className="flex items-center gap-1 border-r border-gray-800 pr-2">
                <button
                  onClick={() => changeZoom(zoom - 0.2)}
                  title="Zoom out"
                  className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-xs text-gray-500">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => changeZoom(zoom + 0.2)}
                  title="Zoom in"
                  className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={resetImageView}
                  title="Reset zoom"
                  className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
            <a
              href={url}
              download={name}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition px-3 py-1.5 rounded-lg hover:bg-gray-800"
            >
              <Download className="w-4 h-4" />
              Download
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-4">
          {loading && (
            <div className="flex flex-col items-center gap-3 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-sm">Loading preview…</span>
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center gap-3 text-red-400">
              <AlertCircle className="w-8 h-8" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          {!loading && !error && content && (
            <>
              {isImage && (
                <div
                  className={`w-full h-full min-h-[60vh] overflow-hidden flex items-center justify-center rounded-lg ${
                    zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
                  }`}
                  onWheel={handleImageWheel}
                  onMouseDown={handlePointerDown}
                  onMouseMove={handlePointerMove}
                  onMouseUp={handlePointerUp}
                  onMouseLeave={handlePointerUp}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content}
                    alt={name}
                    draggable={false}
                    className="max-w-full max-h-full object-contain rounded-lg select-none transition-transform"
                    style={{
                      transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                    }}
                  />
                </div>
              )}
              {isVideo && (
                <video src={content} controls className="max-w-full max-h-full rounded-lg" />
              )}
              {isAudio && (
                <audio src={content} controls className="w-full" />
              )}
              {isPdf && (
                <iframe src={content} title={name} className="w-full h-full min-h-[60vh] rounded-lg" />
              )}
              {isText && (
                <pre className="w-full text-xs text-gray-300 bg-gray-950 rounded-lg p-4 overflow-auto whitespace-pre-wrap break-words max-h-[65vh]">
                  {content}
                </pre>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

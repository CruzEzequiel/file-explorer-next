export const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp']
export const VIDEO_EXT = ['mp4', 'webm', 'ogg', 'mov']
export const AUDIO_EXT = ['mp3', 'wav', 'ogg', 'flac', 'm4a']
export const TEXT_EXT = ['txt', 'md', 'json', 'xml', 'csv', 'log', 'yaml', 'yml', 'toml', 'html', 'css', 'js', 'ts', 'jsx', 'tsx']
export const PDF_EXT = ['pdf']

export function extension(name: string) {
  return (name.split('.').pop() ?? '').toLowerCase()
}

export function canPreview(name: string) {
  const ext = extension(name)
  return [...IMAGE_EXT, ...VIDEO_EXT, ...AUDIO_EXT, ...TEXT_EXT, ...PDF_EXT].includes(ext)
}

export function fileName(fullPath: string) {
  return fullPath.split('/').pop() ?? fullPath
}

export function shortName(fullName: string, prefix: string) {
  return fullName.startsWith(prefix) ? fullName.slice(prefix.length) : fullName
}

export function formatBytes(bytes?: number) {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const index = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, index)).toFixed(1))} ${sizes[index]}`
}

export function formatDate(timestamp?: number) {
  if (!timestamp) return ''

  return new Date(timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

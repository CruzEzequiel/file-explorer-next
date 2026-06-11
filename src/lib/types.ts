export type B2Bucket = {
  bucketId: string
  bucketName: string
}

export type B2Session = {
  authToken: string
  apiUrl: string
  downloadUrl: string
  accountId: string
  bucket: B2Bucket
}

export type ClientSession = {
  bucket: B2Bucket
}

export type B2File = {
  fileId: string
  fileName: string
  action?: string
  contentLength?: number
  uploadTimestamp?: number
}

export type FileListResponse = {
  folders: B2File[]
  files: B2File[]
}

export type PreviewState = {
  file: B2File
  url: string
}


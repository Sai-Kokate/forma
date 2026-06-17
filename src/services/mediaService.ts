import imageCompression from 'browser-image-compression'
import { db } from '@/db'
import { queueSync } from './syncEngine'
import type { SessionMedia, MediaTag } from '@/types'

const CF_WORKER_URL = import.meta.env.VITE_CF_WORKER_URL as string
const R2_PUBLIC_URL = import.meta.env.VITE_R2_PUBLIC_URL as string

interface PresignResponse {
  presignedUrl: string
  r2Key: string
}

async function compressImage(file: File): Promise<File> {
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
  })
}

async function getPresignedUrl(filename: string, contentType: string): Promise<PresignResponse> {
  const res = await fetch(`${CF_WORKER_URL}/presign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename, contentType }),
  })
  if (!res.ok) throw new Error('Presign failed')
  return res.json()
}

async function uploadToR2(presignedUrl: string, file: File): Promise<void> {
  const res = await fetch(presignedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  if (!res.ok) throw new Error('Upload failed')
}

export async function uploadPhoto(file: File, sessionId: string, tag: MediaTag): Promise<SessionMedia> {
  const compressed = await compressImage(file)
  const ext = compressed.name.split('.').pop() ?? 'jpg'
  const filename = `${sessionId}/${crypto.randomUUID()}.${ext}`

  const { presignedUrl, r2Key } = await getPresignedUrl(filename, compressed.type)
  await uploadToR2(presignedUrl, compressed)

  const publicUrl = `${R2_PUBLIC_URL}/${r2Key}`

  const media: SessionMedia = {
    id: crypto.randomUUID(),
    sessionId,
    mediaType: 'image',
    storageType: 'r2',
    url: publicUrl,
    r2Key,
    tag,
    caption: null,
    capturedAt: new Date().toISOString(),
  }

  await db.sessionMedia.add(media)
  await queueSync('session_media', 'INSERT', media.id, media as unknown as Record<string, unknown>)
  return media
}

export async function getSessionMedia(sessionId: string): Promise<SessionMedia[]> {
  return db.sessionMedia.where('sessionId').equals(sessionId).toArray()
}

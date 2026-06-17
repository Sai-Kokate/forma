import { db } from '@/db'
import { queueSync } from './syncEngine'
import { supabase } from '@/lib/supabase'
import type { ProgressMedia, MediaCategoryTag, BodyPartTagMedia, AngleTag, ProgressMediaType, StorageTypeMedia } from '@/types'

// ── Image Compression ─────────────────────────────────────────────
export async function compressImage(file: File, maxWidth = 1600, quality = 0.8): Promise<File> {
  const img = await loadImage(file)
  const scale = Math.min(maxWidth / img.width, 1)
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await canvasToBlob(canvas, 'image/jpeg', quality)
  return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' })
}

export async function generateThumbnail(file: File, maxSize = 400): Promise<File> {
  const img = await loadImage(file)
  const scale = Math.min(maxSize / img.width, maxSize / img.height, 1)
  const canvas = document.createElement('canvas')
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.7)
  return new File([blob], 'thumb.jpg', { type: 'image/jpeg' })
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Failed to load image')) }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(new Error('toBlob failed')), type, quality))
}

// ── R2 Upload ─────────────────────────────────────────────────────
const CF_WORKER_URL = import.meta.env.VITE_CF_WORKER_URL as string
const R2_PUBLIC_URL = import.meta.env.VITE_R2_PUBLIC_URL as string

async function uploadToR2(file: File, path: string): Promise<string> {
  const presignRes = await fetch(`${CF_WORKER_URL}/presign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: path, contentType: file.type }),
  })
  if (!presignRes.ok) throw new Error('Presign failed')
  const { presignedUrl, r2Key } = await presignRes.json() as { presignedUrl: string; r2Key: string }

  const uploadRes = await fetch(presignedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  if (!uploadRes.ok) throw new Error('Upload failed')

  return `${R2_PUBLIC_URL}/${r2Key}`
}

async function deleteFromR2(r2Key: string): Promise<void> {
  await fetch(`${CF_WORKER_URL}/object/${encodeURIComponent(r2Key)}`, { method: 'DELETE' })
}

// ── CRUD ──────────────────────────────────────────────────────────
export interface SaveMediaOpts {
  file?: File
  externalUrl?: string
  mediaDate: string
  mediaType: ProgressMediaType
  categoryTag: MediaCategoryTag
  bodyPartTag?: BodyPartTagMedia | null
  angleTag?: AngleTag | null
  exerciseName?: string | null
  caption?: string | null
  sessionId?: string | null
}

export async function saveProgressMedia(opts: SaveMediaOpts): Promise<ProgressMedia> {
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const month = opts.mediaDate.slice(0, 7).replace('-', '/')

  let url: string
  let thumbnailUrl: string | null = null
  let r2Key: string | null = null
  let fileSizeBytes: number | null = null
  let storageType: StorageTypeMedia

  if (opts.file) {
    const compressed = await compressImage(opts.file)
    fileSizeBytes = compressed.size

    r2Key = `${userId}/progress/${month}/${id}.jpg`
    url = await uploadToR2(compressed, r2Key)
    storageType = 'r2'

    const thumb = await generateThumbnail(opts.file)
    const thumbKey = `${userId}/thumbnails/${id}_thumb.jpg`
    thumbnailUrl = await uploadToR2(thumb, thumbKey)
  } else if (opts.externalUrl) {
    url = opts.externalUrl
    storageType = 'external_link'
  } else {
    throw new Error('Either file or externalUrl required')
  }

  const record: ProgressMedia = {
    id,
    userId,
    mediaDate: opts.mediaDate,
    mediaType: opts.mediaType,
    storageType,
    url,
    thumbnailUrl,
    r2Key,
    fileSizeBytes,
    categoryTag: opts.categoryTag,
    bodyPartTag: opts.bodyPartTag ?? null,
    angleTag: opts.angleTag ?? null,
    exerciseName: opts.exerciseName ?? null,
    caption: opts.caption ?? null,
    sessionId: opts.sessionId ?? null,
    uploadedAt: now,
    createdAt: now,
    updatedAt: now,
  }

  await db.progressMedia.add(record)
  await queueSync('progress_media', 'INSERT', id, record as unknown as Record<string, unknown>)
  return record
}

export async function getProgressMedia(opts?: { categoryTag?: MediaCategoryTag; bodyPartTag?: BodyPartTagMedia }): Promise<ProgressMedia[]> {
  let items: ProgressMedia[]
  if (opts?.categoryTag) {
    items = await db.progressMedia.where('categoryTag').equals(opts.categoryTag).toArray()
  } else if (opts?.bodyPartTag) {
    items = await db.progressMedia.where('bodyPartTag').equals(opts.bodyPartTag).toArray()
  } else {
    items = await db.progressMedia.toArray()
  }
  return items.sort((a, b) => b.mediaDate.localeCompare(a.mediaDate))
}

export async function getMediaBySession(sessionId: string): Promise<ProgressMedia[]> {
  return db.progressMedia.where('sessionId').equals(sessionId).toArray()
}

export async function deleteProgressMedia(id: string): Promise<void> {
  const record = await db.progressMedia.get(id)
  if (record) {
    if (record.storageType === 'r2' && record.r2Key) {
      await deleteFromR2(record.r2Key)
      const thumbKey = record.r2Key.replace('/progress/', '/thumbnails/').replace(/\.\w+$/, '_thumb.jpg')
      await deleteFromR2(thumbKey)
    }
  }
  await db.progressMedia.delete(id)
  await queueSync('progress_media', 'DELETE', id, {})
}

export async function updateProgressMedia(id: string, data: Partial<Pick<ProgressMedia, 'caption' | 'categoryTag' | 'bodyPartTag' | 'angleTag' | 'exerciseName'>>): Promise<void> {
  await db.progressMedia.update(id, { ...data, updatedAt: new Date().toISOString() })
  await queueSync('progress_media', 'UPDATE', id, data as Record<string, unknown>)
}

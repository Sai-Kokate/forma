import type { URLMetadata, LearningSourceType } from '@/types'

export function detectURLType(url: string): LearningSourceType {
  try {
    const { hostname } = new URL(url)
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) return 'youtube'
    if (hostname.includes('instagram.com')) return 'instagram'
    if (hostname.includes('drive.google.com')) return 'google_drive'
    return 'article'
  } catch {
    return 'article'
  }
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&\n?#]+)/)
  return match?.[1] ?? null
}

async function fetchYouTubeMetadata(url: string): Promise<URLMetadata> {
  const videoId = extractYouTubeId(url)
  const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`)
  if (!res.ok) throw new Error('YouTube oEmbed failed')
  const data = await res.json()

  return {
    type: 'youtube',
    title: data.title ?? 'YouTube Video',
    thumbnailUrl: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : data.thumbnail_url,
    authorName: data.author_name ?? null,
    description: null,
    rawUrl: url,
    embedUrl: videoId ? `https://www.youtube.com/embed/${videoId}` : null,
  }
}

async function fetchArticleMetadata(url: string): Promise<URLMetadata> {
  // Use a CORS proxy or just return basic info
  // In production, this would go through our CF Worker
  return {
    type: 'article',
    title: new URL(url).hostname.replace('www.', ''),
    thumbnailUrl: null,
    authorName: null,
    description: null,
    rawUrl: url,
    embedUrl: null,
  }
}

export async function fetchURLMetadata(url: string): Promise<URLMetadata> {
  const type = detectURLType(url)

  switch (type) {
    case 'youtube':
      return fetchYouTubeMetadata(url)
    case 'instagram':
      return { type: 'instagram', title: 'Instagram Post', thumbnailUrl: null, authorName: null, description: null, rawUrl: url, embedUrl: null }
    case 'google_drive':
      return { type: 'google_drive', title: 'Google Drive Video', thumbnailUrl: null, authorName: null, description: null, rawUrl: url, embedUrl: null }
    default:
      return fetchArticleMetadata(url)
  }
}

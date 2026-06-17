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

function extractInstagramShortcode(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:p|reel|reels)\/([^/?#]+)/)
  return match?.[1] ?? null
}

function extractInstagramPathAsTitle(url: string): string {
  const shortcode = extractInstagramShortcode(url)
  return shortcode ? `Instagram Post (${shortcode})` : 'Instagram Post'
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

async function fetchInstagramMetadata(url: string): Promise<URLMetadata> {
  const shortcode = extractInstagramShortcode(url)

  // Try oEmbed via Facebook Graph API
  try {
    const oembedUrl = `https://graph.facebook.com/v12.0/instagram_oembed?url=${encodeURIComponent(url)}&access_token=${import.meta.env.VITE_FB_APP_ID || ''}`
    const res = await fetch(oembedUrl)
    if (res.ok) {
      const data = await res.json()
      if (data.thumbnail_url) {
        return {
          type: 'instagram',
          title: data.title ?? extractInstagramPathAsTitle(url),
          thumbnailUrl: data.thumbnail_url,
          authorName: data.author_name ?? null,
          description: null,
          rawUrl: url,
          embedUrl: shortcode ? `https://www.instagram.com/p/${shortcode}/embed/` : null,
        }
      }
    }
  } catch { /* fall through to embed scrape */ }

  // Fallback: try embed page OG tags via CORS proxy
  if (shortcode) {
    try {
      const embedUrl = `https://www.instagram.com/p/${shortcode}/embed/`
      const res = await fetch(embedUrl)
      if (res.ok) {
        const html = await res.text()
        const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)
        const ogTitle = html.match(/<meta property="og:title" content="([^"]+)"/)
        if (ogImage?.[1]) {
          return {
            type: 'instagram',
            title: ogTitle?.[1] ?? extractInstagramPathAsTitle(url),
            thumbnailUrl: ogImage[1],
            authorName: null,
            description: null,
            rawUrl: url,
            embedUrl,
          }
        }
      }
    } catch { /* fall through to graceful default */ }
  }

  // Graceful fallback — don't crash, return what we can
  return {
    type: 'instagram',
    title: extractInstagramPathAsTitle(url),
    thumbnailUrl: null,
    authorName: null,
    description: null,
    rawUrl: url,
    embedUrl: shortcode ? `https://www.instagram.com/p/${shortcode}/embed/` : null,
  }
}

async function fetchArticleMetadata(url: string): Promise<URLMetadata> {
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
      return fetchInstagramMetadata(url)
    case 'google_drive':
      return { type: 'google_drive', title: 'Google Drive Video', thumbnailUrl: null, authorName: null, description: null, rawUrl: url, embedUrl: null }
    default:
      return fetchArticleMetadata(url)
  }
}

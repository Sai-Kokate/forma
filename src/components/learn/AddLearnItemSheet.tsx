import { useState, type FormEvent } from 'react'
import { Button, Input, Badge } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { fetchURLMetadata } from '@/services/urlMetadata'
import { addLearningItem } from '@/services/learningItems'
import type { BodyPartTag, LearningSourceType, URLMetadata } from '@/types'

const BODY_PARTS: BodyPartTag[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'core_abs', 'glutes', 'quads', 'hamstrings', 'calves', 'full_body', 'cardio', 'general',
]

interface AddLearnItemSheetProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function AddLearnItemSheet({ open, onClose, onSaved }: AddLearnItemSheetProps) {
  const [mode, setMode] = useState<'url' | 'note'>('url')
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [tags, setTags] = useState<BodyPartTag[]>([])
  const [metadata, setMetadata] = useState<URLMetadata | null>(null)
  const [loading, setLoading] = useState(false)

  const toggleTag = (tag: BodyPartTag) =>
    setTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])

  const handleUrlBlur = async () => {
    if (!url.trim()) return
    setLoading(true)
    try {
      const meta = await fetchURLMetadata(url.trim())
      setMetadata(meta)
      if (!title) setTitle(meta.title)
    } catch { /* ignore */ }
    setLoading(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    const sourceType: LearningSourceType = mode === 'note' ? 'note' : (metadata?.type ?? 'article')

    await addLearningItem({
      id: crypto.randomUUID(),
      userId: '',
      title: title || (mode === 'note' ? 'Note' : url),
      contentType: 'other',
      sourceType,
      url: mode === 'url' ? url : null,
      thumbnailUrl: metadata?.thumbnailUrl ?? null,
      personalNote: note || null,
      bodyPartTags: tags,
      contentTypeTags: [],
      textContent: mode === 'note' ? note : null,
      viewCount: 0,
      savedAt: now,
      updatedAt: now,
    })

    // Reset
    setUrl(''); setTitle(''); setNote(''); setTags([]); setMetadata(null)
    onSaved()
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <h2 className="text-lg font-semibold">Save Learning Item</h2>

        {/* Mode toggle */}
        <div className="flex gap-2">
          <Button type="button" variant={mode === 'url' ? 'primary' : 'secondary'} className="!w-auto !h-9" onClick={() => setMode('url')}>URL</Button>
          <Button type="button" variant={mode === 'note' ? 'primary' : 'secondary'} className="!w-auto !h-9" onClick={() => setMode('note')}>Note</Button>
        </div>

        {mode === 'url' ? (
          <Input placeholder="Paste URL..." value={url} onChange={(e) => setUrl(e.target.value)} onBlur={handleUrlBlur} required />
        ) : null}

        <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />

        {mode === 'note' || mode === 'url' ? (
          <textarea
            className="w-full h-20 bg-surface-700 border border-surface-500 focus:border-brand-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted resize-none"
            placeholder={mode === 'note' ? 'Write your note...' : 'Personal note (optional)'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            required={mode === 'note'}
          />
        ) : null}

        {/* Thumbnail preview */}
        {metadata?.thumbnailUrl && (
          <img src={metadata.thumbnailUrl} alt="" className="w-full h-32 object-cover rounded-xl" />
        )}

        {/* Body part tags */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Body Part Tags</p>
          <div className="flex flex-wrap gap-2">
            {BODY_PARTS.map((tag) => (
              <button key={tag} type="button" onClick={() => toggleTag(tag)}>
                <Badge variant={tags.includes(tag) ? 'tag' : 'neutral'}>{tag.replace('_', ' ')}</Badge>
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={loading || (mode === 'url' && !url) || (mode === 'note' && !note)}>
          {loading ? 'Fetching...' : 'Save'}
        </Button>
      </form>
    </BottomSheet>
  )
}

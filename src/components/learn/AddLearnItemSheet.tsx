import { useState, useEffect, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Button, Input, Badge } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { fetchURLMetadata } from '@/services/urlMetadata'
import { addLearningItem } from '@/services/learningItems'
import { getCollections, createCollection, addItemToCollection } from '@/services/collections'
import type { BodyPartTag, ContentTypeTag, ExerciseTypeTag, LearningSourceType, URLMetadata, Collection } from '@/types'

const BODY_PARTS: BodyPartTag[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'core_abs', 'glutes', 'quads', 'hamstrings', 'calves', 'full_body', 'cardio', 'general',
]

const CONTENT_TYPES: ContentTypeTag[] = [
  'form_tip', 'exercise_demo', 'machine_guide', 'nutrition', 'recovery', 'motivation',
]

const EXERCISE_TYPES: ExerciseTypeTag[] = [
  'warmup', 'cooldown', 'mobility', 'activation', 'compound', 'isolation',
  'push', 'pull', 'hinge', 'squat', 'core', 'carry', 'cardio', 'full_body',
  'upper_body', 'lower_body',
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
  const [typeTags, setTypeTags] = useState<ContentTypeTag[]>([])
  const [exerciseTypeTags, setExerciseTypeTags] = useState<ExerciseTypeTag[]>([])
  const [metadata, setMetadata] = useState<URLMetadata | null>(null)
  const [loading, setLoading] = useState(false)
  const [fetchFailed, setFetchFailed] = useState(false)

  // Collections
  const [collections, setCollections] = useState<Collection[]>([])
  const [selectedCollections, setSelectedCollections] = useState<string[]>([])
  const [newCollectionName, setNewCollectionName] = useState('')

  useEffect(() => {
    if (open) getCollections().then(setCollections)
  }, [open])

  const toggleTag = (tag: BodyPartTag) =>
    setTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])

  const toggleTypeTag = (tag: ContentTypeTag) =>
    setTypeTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])

  const toggleExerciseType = (tag: ExerciseTypeTag) =>
    setExerciseTypeTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])

  const toggleCollection = (id: string) =>
    setSelectedCollections((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id])

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) return
    const col = await createCollection(newCollectionName.trim())
    setCollections((prev) => [...prev, col])
    setSelectedCollections((prev) => [...prev, col.id])
    setNewCollectionName('')
  }

  const handleUrlBlur = async () => {
    if (!url.trim()) return
    setLoading(true)
    setFetchFailed(false)
    try {
      const meta = await fetchURLMetadata(url.trim())
      setMetadata(meta)
      if (!title) setTitle(meta.title)
      if (!meta.thumbnailUrl && !meta.title) setFetchFailed(true)
    } catch {
      setFetchFailed(true)
      if (!title) {
        try { setTitle(new URL(url.trim()).pathname.slice(1, 40) || url.trim().slice(0, 40)) } catch { setTitle(url.trim().slice(0, 40)) }
      }
    }
    setLoading(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    const sourceType: LearningSourceType = mode === 'note' ? 'note' : (metadata?.type ?? 'article')
    const itemId = crypto.randomUUID()

    // Merge exercise type tags into body part tags (as type_ prefixed) for backward compat
    const mergedBodyParts: BodyPartTag[] = [...tags]
    for (const et of exerciseTypeTags) {
      const mapped = `type_${et}` as BodyPartTag
      if (!mergedBodyParts.includes(mapped)) mergedBodyParts.push(mapped)
    }

    await addLearningItem({
      id: itemId,
      userId: '',
      title: title || (mode === 'note' ? 'Note' : url),
      contentType: 'other',
      sourceType,
      url: mode === 'url' ? url : null,
      thumbnailUrl: metadata?.thumbnailUrl ?? null,
      personalNote: note || null,
      bodyPartTags: mergedBodyParts,
      contentTypeTags: typeTags,
      textContent: mode === 'note' ? note : null,
      viewCount: 0,
      savedAt: now,
      updatedAt: now,
    })

    // Add to selected collections
    for (const colId of selectedCollections) {
      await addItemToCollection(colId, itemId)
    }

    // Reset
    setUrl(''); setTitle(''); setNote(''); setTags([]); setTypeTags([]); setExerciseTypeTags([]); setMetadata(null); setSelectedCollections([])
    onSaved()
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
        <h2 className="text-lg font-semibold">Save Learning Item</h2>

        {/* Mode toggle */}
        <div className="flex gap-2">
          <Button type="button" variant={mode === 'url' ? 'primary' : 'secondary'} className="!w-auto !h-9" onClick={() => setMode('url')}>URL</Button>
          <Button type="button" variant={mode === 'note' ? 'primary' : 'secondary'} className="!w-auto !h-9" onClick={() => setMode('note')}>Note</Button>
        </div>

        {mode === 'url' && (
          <Input placeholder="Paste URL..." value={url} onChange={(e) => setUrl(e.target.value)} onBlur={handleUrlBlur} required />
        )}

        <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />

        {fetchFailed && mode === 'url' && (
          <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
            <span>Couldn't fetch metadata.</span>
            <button type="button" onClick={handleUrlBlur} className="underline font-medium">Retry</button>
          </div>
        )}

        <textarea
          className="w-full h-20 bg-surface-700 border border-surface-500 focus:border-brand-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted resize-none"
          placeholder={mode === 'note' ? 'Write your note...' : 'Personal note (optional)'}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          required={mode === 'note'}
        />

        {metadata?.thumbnailUrl && (
          <img src={metadata.thumbnailUrl} alt="" className="w-full h-32 object-cover rounded-xl" />
        )}

        {/* Body part tags */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Body Part</p>
          <div className="flex flex-wrap gap-1.5">
            {BODY_PARTS.map((tag) => (
              <button key={tag} type="button" onClick={() => toggleTag(tag)}>
                <Badge variant={tags.includes(tag) ? 'tag' : 'neutral'}>{tag.replace('_', ' ')}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Exercise type tags */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Exercise Type</p>
          <div className="flex flex-wrap gap-1.5">
            {EXERCISE_TYPES.map((tag) => (
              <button key={tag} type="button" onClick={() => toggleExerciseType(tag)}>
                <Badge variant={exerciseTypeTags.includes(tag) ? 'warning' : 'neutral'}>{tag.replace('_', ' ')}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Content type tags */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Content Type</p>
          <div className="flex flex-wrap gap-1.5">
            {CONTENT_TYPES.map((tag) => (
              <button key={tag} type="button" onClick={() => toggleTypeTag(tag)}>
                <Badge variant={typeTags.includes(tag) ? 'info' : 'neutral'}>{tag.replace('_', ' ')}</Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Collections */}
        <div>
          <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Add to Collections</p>
          <div className="flex flex-wrap gap-1.5">
            {collections.map((col) => (
              <button key={col.id} type="button" onClick={() => toggleCollection(col.id)}>
                <Badge variant={selectedCollections.includes(col.id) ? 'success' : 'neutral'}>{col.name}</Badge>
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <Input placeholder="New collection..." value={newCollectionName} onChange={(e) => setNewCollectionName(e.target.value)} className="flex-1 !h-8 text-xs" />
            <button type="button" onClick={handleCreateCollection} className="h-8 w-8 bg-surface-700 rounded-lg flex items-center justify-center text-text-muted">
              <Plus size={14} />
            </button>
          </div>
        </div>

        <Button type="submit" disabled={loading || (mode === 'url' && !url) || (mode === 'note' && !note)}>
          {loading ? 'Fetching...' : 'Save'}
        </Button>
      </form>
    </BottomSheet>
  )
}

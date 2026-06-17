import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, SlidersHorizontal, Film } from 'lucide-react'
import { Badge, Button, Input } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { MediaPicker } from '@/components/progress/MediaPicker'
import { MediaTaggingSheet, type TagData } from '@/components/progress/MediaTaggingSheet'
import { getProgressMedia, saveProgressMedia } from '@/services/progressMedia'
import { db } from '@/db'
import type { ProgressMedia, MediaCategoryTag } from '@/types'

const FILTER_PILLS: { value: MediaCategoryTag | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'body_progress', label: 'Body' },
  { value: 'form_check', label: 'Form Check' },
  { value: 'pump_shot', label: 'Pump' },
  { value: 'session_moment', label: 'Session' },
]

export default function MediaGalleryPage() {
  const navigate = useNavigate()
  const [media, setMedia] = useState<ProgressMedia[]>([])
  const [filter, setFilter] = useState<MediaCategoryTag | 'all'>('all')
  const [grouped, setGrouped] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [pendingLink, setPendingLink] = useState<string | null>(null)
  const [taggingOpen, setTaggingOpen] = useState(false)
  const [currentFileIndex, setCurrentFileIndex] = useState(0)

  const load = async () => {
    const items = await getProgressMedia()
    setMedia(items)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    if (filter === 'all') return media
    return media.filter(m => m.categoryTag === filter)
  }, [media, filter])

  const monthGroups = useMemo(() => {
    const groups: Record<string, ProgressMedia[]> = {}
    for (const m of filtered) {
      const key = m.mediaDate.slice(0, 7)
      ;(groups[key] ??= []).push(m)
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
  }, [filtered])

  // Media capture flow
  const [datePickerOpen, setDatePickerOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10))
  const [dateSessions, setDateSessions] = useState<{ id: string; label: string }[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)

  const handlePhotos = (files: File[]) => {
    setPendingFiles(files)
    setCurrentFileIndex(0)
    setSelectedDate(new Date().toISOString().slice(0, 10))
    setSelectedSessionId(null)
    setDatePickerOpen(true)
  }

  const handleVideoLink = (url: string) => {
    setPendingLink(url)
    setSelectedDate(new Date().toISOString().slice(0, 10))
    setSelectedSessionId(null)
    setDatePickerOpen(true)
  }

  const handleDateConfirm = async () => {
    // Find sessions on that date for optional linking
    const sessions = await db.sessions.where('sessionDate').equals(selectedDate).toArray()
    setDateSessions(sessions.map(s => ({ id: s.id, label: s.splitLabel || 'Workout' })))
    setDatePickerOpen(false)
    setTaggingOpen(true)
  }

  const handleTagSave = async (tags: TagData) => {
    if (pendingFiles.length > 0) {
      const file = pendingFiles[currentFileIndex]
      await saveProgressMedia({
        file,
        mediaDate: selectedDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_photo' : 'body_photo',
        sessionId: selectedSessionId,
        ...tags,
      })
      if (currentFileIndex < pendingFiles.length - 1) {
        setCurrentFileIndex(i => i + 1)
        return
      }
      setPendingFiles([])
    } else if (pendingLink) {
      await saveProgressMedia({
        externalUrl: pendingLink,
        mediaDate: selectedDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_video' : 'progress_video',
        sessionId: selectedSessionId,
        ...tags,
      })
      setPendingLink(null)
    }

    setTaggingOpen(false)
    setSelectedSessionId(null)
    load()
  }

  const previewUrl = pendingFiles[currentFileIndex]
    ? URL.createObjectURL(pendingFiles[currentFileIndex])
    : null

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Media Gallery</h2>
        <div className="flex items-center gap-2">
          <button onClick={() => setGrouped(!grouped)} className={`h-8 w-8 rounded-lg flex items-center justify-center ${grouped ? 'bg-brand-500/20 text-brand-400' : 'bg-surface-700 text-text-muted'}`}>
            <SlidersHorizontal size={14} />
          </button>
          <button onClick={() => setPickerOpen(true)} className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Plus size={16} className="text-white" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTER_PILLS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}>
            <Badge variant={filter === f.value ? 'tag' : 'neutral'}>{f.label}</Badge>
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-text-muted text-sm">No media yet. Tap + to add your first photo.</p>
        </div>
      ) : grouped ? (
        // Monthly groups
        monthGroups.map(([month, items]) => (
          <div key={month}>
            <p className="text-xs text-text-muted font-medium mb-2">
              {new Date(month + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} · {items.length} items
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {items.map(m => (
                <MediaThumbnail key={m.id} media={m} onClick={() => navigate(`/progress/media/${m.id}`)} />
              ))}
            </div>
          </div>
        ))
      ) : (
        // Flat grid
        <div className="grid grid-cols-3 gap-1.5">
          {filtered.map(m => (
            <MediaThumbnail key={m.id} media={m} onClick={() => navigate(`/progress/media/${m.id}`)} />
          ))}
        </div>
      )}

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPhotos={handlePhotos} onVideoLink={handleVideoLink} />

      {/* Date picker + session linker */}
      <BottomSheet open={datePickerOpen} onClose={() => { setDatePickerOpen(false); setPendingFiles([]); setPendingLink(null) }}>
        <div className="p-5 space-y-4">
          <h2 className="text-lg font-semibold">When was this taken?</h2>
          <Input
            type="date"
            value={selectedDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <Button onClick={handleDateConfirm}>Continue</Button>
        </div>
      </BottomSheet>

      <MediaTaggingSheet
        open={taggingOpen}
        onClose={() => { setTaggingOpen(false); setPendingFiles([]); setPendingLink(null) }}
        onSave={handleTagSave}
        previewUrl={previewUrl}
        batchInfo={pendingFiles.length > 1 ? { current: currentFileIndex + 1, total: pendingFiles.length } : undefined}
      >
        {/* Session linker inside tagging sheet context */}
        {dateSessions.length > 0 && (
          <div className="px-5 pb-3">
            <p className="text-xs text-text-muted mb-2 uppercase tracking-wider font-medium">Link to session (optional)</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setSelectedSessionId(null)}>
                <Badge variant={!selectedSessionId ? 'tag' : 'neutral'}>None</Badge>
              </button>
              {dateSessions.map(s => (
                <button key={s.id} onClick={() => setSelectedSessionId(s.id)}>
                  <Badge variant={selectedSessionId === s.id ? 'tag' : 'neutral'}>{s.label}</Badge>
                </button>
              ))}
            </div>
          </div>
        )}
      </MediaTaggingSheet>
    </div>
  )
}

function MediaThumbnail({ media, onClick }: { media: ProgressMedia; onClick: () => void }) {
  const src = media.thumbnailUrl ?? media.url
  const isVideo = media.mediaType.includes('video')

  return (
    <button onClick={onClick} className="relative aspect-square rounded-xl overflow-hidden bg-surface-700">
      {media.storageType === 'external_link' ? (
        <div className="w-full h-full flex items-center justify-center"><Film size={24} className="text-text-muted" /></div>
      ) : (
        <img src={src} alt="" className="w-full h-full object-cover" />
      )}
      {isVideo && (
        <div className="absolute top-1 right-1 bg-black/60 rounded px-1">
          <Film size={10} className="text-white" />
        </div>
      )}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
        <span className="text-[8px] text-white/80">{media.mediaDate.slice(5)}</span>
      </div>
    </button>
  )
}

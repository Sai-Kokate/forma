import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Trash2, Pencil, Download, GitCompare } from 'lucide-react'
import { Button, ConfirmDialog } from '@/components/ui'
import { getProgressMedia, deleteProgressMedia, updateProgressMedia } from '@/services/progressMedia'
import { MediaTaggingSheet, type TagData } from '@/components/progress/MediaTaggingSheet'
import type { ProgressMedia } from '@/types'

export default function MediaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [media, setMedia] = useState<ProgressMedia | null>(null)
  const [allMedia, setAllMedia] = useState<ProgressMedia[]>([])
  const [editOpen, setEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    getProgressMedia().then(all => {
      setAllMedia(all)
      setMedia(all.find(m => m.id === id) ?? null)
    })
  }, [id])

  const currentIndex = allMedia.findIndex(m => m.id === id)

  const handleSwipe = (dir: 'left' | 'right') => {
    const next = dir === 'left' ? currentIndex + 1 : currentIndex - 1
    if (next >= 0 && next < allMedia.length) {
      navigate(`/progress/media/${allMedia[next].id}`, { replace: true })
    }
  }

  const handleDelete = async () => {
    if (!id) return
    await deleteProgressMedia(id)
    navigate('/progress/media', { replace: true })
  }

  const handleEditSave = async (tags: TagData) => {
    if (!id) return
    await updateProgressMedia(id, tags)
    setEditOpen(false)
    const all = await getProgressMedia()
    setAllMedia(all)
    setMedia(all.find(m => m.id === id) ?? null)
  }

  const handleDownload = () => {
    if (!media) return
    const a = document.createElement('a')
    a.href = media.url
    a.download = `forma-${media.mediaDate}-${media.id.slice(0, 8)}.jpg`
    a.click()
  }

  if (!media) return <div className="p-4 text-text-muted">Loading...</div>

  return (
    <div className="min-h-screen bg-surface-900">
      {/* Full image */}
      <div
        className="relative w-full aspect-[3/4] bg-black flex items-center justify-center"
        onTouchStart={(e) => {
          const startX = e.touches[0].clientX
          const handleEnd = (ev: TouchEvent) => {
            const dx = ev.changedTouches[0].clientX - startX
            if (Math.abs(dx) > 60) handleSwipe(dx < 0 ? 'left' : 'right')
            document.removeEventListener('touchend', handleEnd)
          }
          document.addEventListener('touchend', handleEnd)
        }}
      >
        {media.storageType === 'external_link' ? (
          <div className="text-text-muted text-center p-4">
            <p className="text-sm mb-2">External video</p>
            <a href={media.url} target="_blank" rel="noopener" className="text-brand-400 underline text-sm">Open link</a>
          </div>
        ) : (
          <img src={media.url} alt="" className="w-full h-full object-contain" />
        )}

        {/* Back button */}
        <button onClick={() => navigate('/progress/media')} className="absolute top-4 left-4 h-9 w-9 bg-black/50 rounded-full flex items-center justify-center">
          <ArrowLeft size={18} className="text-white" />
        </button>

        {/* Nav indicator */}
        {allMedia.length > 1 && (
          <p className="absolute top-4 right-4 text-[10px] text-white/60 bg-black/50 rounded-full px-2 py-1">
            {currentIndex + 1} / {allMedia.length}
          </p>
        )}
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-text-muted">{new Date(media.mediaDate).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
          <span className="text-[10px] px-2 py-0.5 bg-brand-500/10 text-brand-400 rounded-full">{media.categoryTag.replace('_', ' ')}</span>
          {media.bodyPartTag && <span className="text-[10px] px-2 py-0.5 bg-surface-700 text-text-muted rounded-full">{media.bodyPartTag.replace('_', ' ')}</span>}
          {media.angleTag && <span className="text-[10px] px-2 py-0.5 bg-surface-700 text-text-muted rounded-full">{media.angleTag.replace('_', ' ')}</span>}
          {media.exerciseName && <span className="text-[10px] px-2 py-0.5 bg-surface-700 text-text-muted rounded-full">{media.exerciseName}</span>}
        </div>

        {media.caption && <p className="text-sm text-text-secondary italic">"{media.caption}"</p>}

        <p className="text-[10px] text-text-muted">{media.storageType === 'r2' ? '☁️ Stored in cloud' : '🔗 External link'}</p>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2 !h-10" onClick={() => setEditOpen(true)}>
            <Pencil size={14} /> Edit
          </Button>
          <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2 !h-10" onClick={() => navigate(`/progress/compare?left=${media.id}`)}>
            <GitCompare size={14} /> Compare
          </Button>
          <Button variant="secondary" className="!w-10 !h-10 flex items-center justify-center" onClick={handleDownload}>
            <Download size={14} />
          </Button>
          <Button variant="danger" className="!w-10 !h-10 flex items-center justify-center" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} />
          </Button>
        </div>
      </div>

      <MediaTaggingSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleEditSave}
        previewUrl={media.url}
        defaultCategory={media.categoryTag}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Media"
        message="Delete this media permanently?"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => { setConfirmDelete(false); handleDelete() }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

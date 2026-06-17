import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trash2, ExternalLink, FolderPlus } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { AssignCollectionSheet } from '@/components/learn/Collections'
import { db } from '@/db'
import { deleteLearningItem } from '@/services/learningItems'
import type { LearningItem } from '@/types'

function YouTubeEmbed({ url }: { url: string }) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&\n?#]+)/)
  const videoId = match?.[1]
  if (!videoId) return null
  return (
    <iframe
      className="w-full aspect-video rounded-xl"
      src={`https://www.youtube.com/embed/${videoId}`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      title="YouTube video"
    />
  )
}

export default function LearnItemDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [item, setItem] = useState<LearningItem | null>(null)
  const [showCollection, setShowCollection] = useState(false)

  useEffect(() => {
    if (!id) return
    db.learningItems.get(id).then((i) => setItem(i ?? null))
  }, [id])

  if (!item) {
    return <div className="p-4 text-text-muted">Loading...</div>
  }

  const handleDelete = async () => {
    await deleteLearningItem(item.id)
    navigate('/learn')
  }

  const handleOpen = () => {
    if (item.url) window.open(item.url, '_blank')
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/learn')} className="text-text-muted">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-semibold flex-1 line-clamp-1">{item.title}</h1>
      </div>

      {/* Content */}
      {item.sourceType === 'youtube' && item.url && <YouTubeEmbed url={item.url} />}

      {item.sourceType !== 'youtube' && item.thumbnailUrl && (
        <img src={item.thumbnailUrl} alt="" className="w-full rounded-xl" />
      )}

      {item.textContent && (
        <div className="bg-surface-800 border border-surface-600 rounded-2xl p-4">
          <p className="text-sm text-text-primary whitespace-pre-wrap">{item.textContent}</p>
        </div>
      )}

      {item.personalNote && !item.textContent && (
        <div className="bg-surface-700 rounded-xl p-3">
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-1">Note</p>
          <p className="text-sm text-text-secondary">{item.personalNote}</p>
        </div>
      )}

      {/* Tags */}
      {item.bodyPartTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {item.bodyPartTags.map((tag) => (
            <Badge key={tag} variant="tag">{tag.replace('_', ' ')}</Badge>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {item.url && (
          <Button variant="secondary" className="flex-1 !h-11 flex items-center justify-center gap-2" onClick={handleOpen}>
            <ExternalLink size={16} /> Open
          </Button>
        )}
        <Button variant="secondary" className="!h-11 !px-4 flex items-center justify-center gap-2" onClick={() => setShowCollection(true)}>
          <FolderPlus size={16} /> Collection
        </Button>
        <Button variant="danger" className="!h-11 !w-11 !px-0 flex items-center justify-center" onClick={handleDelete}>
          <Trash2 size={16} />
        </Button>
      </div>

      <AssignCollectionSheet open={showCollection} onClose={() => setShowCollection(false)} itemId={item.id} />
    </div>
  )
}

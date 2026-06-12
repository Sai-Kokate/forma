import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Video, FileText, Globe, Trash2 } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { AddLearnItemSheet } from '@/components/learn/AddLearnItemSheet'
import { CollectionsRow } from '@/components/learn/Collections'
import { getLearningItems, deleteLearningItem } from '@/services/learningItems'
import { getCollectionItems } from '@/services/collections'
import { db } from '@/db'
import type { LearningItem, BodyPartTag } from '@/types'

const FILTER_TAGS: BodyPartTag[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps',
  'core_abs', 'glutes', 'quads', 'hamstrings', 'calves', 'full_body', 'general',
]

function SourceIcon({ type }: { type: string }) {
  switch (type) {
    case 'youtube': return <Video size={14} className="text-red-400" />
    case 'note': return <FileText size={14} className="text-brand-300" />
    default: return <Globe size={14} className="text-blue-400" />
  }
}

export default function LearnPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<LearningItem[]>([])
  const [filter, setFilter] = useState<BodyPartTag | null>(null)
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const loadItems = useCallback(async () => {
    if (collectionFilter) {
      const itemIds = await getCollectionItems(collectionFilter)
      const results = await Promise.all(itemIds.map((id) => db.learningItems.get(id)))
      setItems(results.filter(Boolean) as LearningItem[])
    } else {
      const result = await getLearningItems(filter ? { bodyPart: filter } : undefined)
      setItems(result)
    }
  }, [filter, collectionFilter])

  useEffect(() => { loadItems() }, [loadItems])

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    await deleteLearningItem(id)
    loadItems()
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Learn</h1>
        <button onClick={() => setSheetOpen(true)} className="h-9 w-9 bg-brand-500 rounded-xl flex items-center justify-center active:bg-brand-600">
          <Plus size={20} className="text-white" />
        </button>
      </div>

      {/* Collections */}
      <CollectionsRow selectedId={collectionFilter} onSelect={(id) => { setCollectionFilter(id || null); setFilter(null) }} />

      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        <button onClick={() => { setFilter(null); setCollectionFilter(null) }}>
          <Badge variant={filter === null && !collectionFilter ? 'tag' : 'neutral'}>All</Badge>
        </button>
        {FILTER_TAGS.map((tag) => (
          <button key={tag} onClick={() => { setFilter(tag); setCollectionFilter(null) }}>
            <Badge variant={filter === tag ? 'tag' : 'neutral'}>{tag.replace('_', ' ')}</Badge>
          </button>
        ))}
      </div>

      {/* Card grid */}
      {items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-muted">No items saved yet.</p>
          <p className="text-text-muted text-sm mt-1">Tap + to save a video, article, or note.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <Card key={item.id} className="relative overflow-hidden !p-0 cursor-pointer" onClick={() => navigate(`/learn/${item.id}`)}>
              {item.thumbnailUrl ? (
                <img src={item.thumbnailUrl} alt="" className="w-full h-24 object-cover" />
              ) : (
                <div className="w-full h-24 bg-surface-700 flex items-center justify-center">
                  <SourceIcon type={item.sourceType} />
                </div>
              )}
              <div className="p-3 space-y-1.5">
                <div className="flex items-center gap-1">
                  <SourceIcon type={item.sourceType} />
                  <p className="text-xs text-text-primary font-medium line-clamp-2 leading-tight">{item.title}</p>
                </div>
                {item.bodyPartTags[0] && (
                  <Badge variant="tag" className="!text-[10px] !px-1.5">{item.bodyPartTags[0].replace('_', ' ')}</Badge>
                )}
              </div>
              <button onClick={(e) => handleDelete(e, item.id)} className="absolute top-1 right-1 h-6 w-6 bg-black/50 rounded-full flex items-center justify-center">
                <Trash2 size={12} className="text-red-400" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <AddLearnItemSheet open={sheetOpen} onClose={() => setSheetOpen(false)} onSaved={loadItems} />
    </div>
  )
}

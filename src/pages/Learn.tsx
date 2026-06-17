import { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Video, FileText, Globe, Filter, X, LayoutGrid, List, MoreVertical, Image, FolderOpen } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { AddLearnItemSheet } from '@/components/learn/AddLearnItemSheet'
import { CollectionsRow, AssignCollectionSheet } from '@/components/learn/Collections'
import { getLearningItems, deleteLearningItem } from '@/services/learningItems'
import { getCollectionItems } from '@/services/collections'
import { db } from '@/db'
import type { LearningItem, BodyPartTag, LearningContentType } from '@/types'

const BODY_PART_TAGS: BodyPartTag[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'core_abs', 'glutes', 'quads', 'hamstrings', 'calves', 'full_body', 'cardio', 'general',
]

const CONTENT_TYPES: LearningContentType[] = [
  'form_tip', 'exercise_demo', 'machine_guide', 'nutrition', 'recovery', 'motivation', 'program',
]

const EXERCISE_TYPE_TAGS: BodyPartTag[] = [
  'type_warmup', 'type_cooldown', 'type_mobility',
  'type_upper_warmup', 'type_shoulder_warmup', 'type_lower_warmup',
  'type_activation', 'type_stretch',
]

const CONTENT_TYPE_COLORS: Record<string, string> = {
  form_tip: 'bg-violet-500/20 text-violet-300',
  exercise_demo: 'bg-blue-500/20 text-blue-300',
  machine_guide: 'bg-cyan-500/20 text-cyan-300',
  nutrition: 'bg-green-500/20 text-green-300',
  recovery: 'bg-teal-500/20 text-teal-300',
  motivation: 'bg-amber-500/20 text-amber-300',
  program: 'bg-brand-500/20 text-brand-300',
  other: 'bg-surface-600 text-text-muted',
}

const SOURCE_LABELS: Record<string, string> = {
  youtube: 'YT', instagram: 'IG', article: 'Article', note: 'Note',
  image_upload: 'Photo', in_app_photo: 'Photo', google_drive: 'Drive',
}

function SourceIcon({ type }: { type: string }) {
  switch (type) {
    case 'youtube': return <Video size={14} className="text-red-400" />
    case 'instagram': return <Image size={14} className="text-pink-400" />
    case 'note': return <FileText size={14} className="text-brand-300" />
    default: return <Globe size={14} className="text-blue-400" />
  }
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return <span>{text}</span>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <span>{text}</span>
  return (
    <span>
      {text.slice(0, idx)}
      <mark className="bg-brand-500/30 text-brand-300 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </span>
  )
}

export default function LearnPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<LearningItem[]>([])
  const [bodyPartFilters, setBodyPartFilters] = useState<BodyPartTag[]>([])
  const [contentTypeFilter, setContentTypeFilter] = useState<LearningContentType[]>([])
  const [exerciseTypeFilters, setExerciseTypeFilters] = useState<BodyPartTag[]>([])
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [contextMenu, setContextMenu] = useState<{ itemId: string; x: number; y: number } | null>(null)
  const [assignItemId, setAssignItemId] = useState<string | null>(null)

  const loadItems = useCallback(async () => {
    if (collectionFilter) {
      const itemIds = await getCollectionItems(collectionFilter)
      const results = await Promise.all(itemIds.map((id) => db.learningItems.get(id)))
      setItems(results.filter(Boolean) as LearningItem[])
    } else {
      const result = await getLearningItems()
      setItems(result)
    }
  }, [collectionFilter])

  useEffect(() => { loadItems() }, [loadItems])

  const activeFilterCount = bodyPartFilters.length + contentTypeFilter.length + exerciseTypeFilters.length

  const filteredItems = useMemo(() => {
    let result = items
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((i) => i.title.toLowerCase().includes(q))
    }
    if (bodyPartFilters.length > 0) {
      result = result.filter((i) => bodyPartFilters.some((t) => i.bodyPartTags.includes(t)))
    }
    if (contentTypeFilter.length > 0) {
      result = result.filter((i) => contentTypeFilter.includes(i.contentType))
    }
    if (exerciseTypeFilters.length > 0) {
      result = result.filter((i) => exerciseTypeFilters.some((t) => i.bodyPartTags.includes(t)))
    }
    return result
  }, [items, searchQuery, bodyPartFilters, contentTypeFilter, exerciseTypeFilters])

  const handleDelete = async (id: string) => {
    await deleteLearningItem(id)
    setContextMenu(null)
    loadItems()
  }

  const clearFilters = () => {
    setBodyPartFilters([])
    setContentTypeFilter([])
    setExerciseTypeFilters([])
    setCollectionFilter(null)
  }

  const toggleBodyPart = (t: BodyPartTag) =>
    setBodyPartFilters((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])
  const toggleContentType = (t: LearningContentType) =>
    setContentTypeFilter((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])
  const toggleExerciseType = (t: BodyPartTag) =>
    setExerciseTypeFilters((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Learn</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/learn/collections')} className="h-9 px-3 bg-surface-700 rounded-xl flex items-center justify-center gap-1.5 text-xs text-text-muted">
            <FolderOpen size={14} /> Collections
          </button>
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="h-9 w-9 bg-surface-700 rounded-xl flex items-center justify-center">
            {viewMode === 'grid' ? <List size={18} className="text-text-muted" /> : <LayoutGrid size={18} className="text-text-muted" />}
          </button>
          <button onClick={() => setSheetOpen(true)} className="h-9 w-9 bg-brand-500 rounded-xl flex items-center justify-center active:bg-brand-600">
            <Plus size={20} className="text-white" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <div className={`flex items-center gap-2 bg-surface-700 border border-surface-500 rounded-2xl px-3 transition-all duration-200 ${searchFocused ? 'border-brand-500' : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted shrink-0"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            className="flex-1 h-11 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
            placeholder="Search your library…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-text-muted"><X size={16} /></button>
          )}
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="relative h-8 px-2 bg-surface-600 rounded-lg flex items-center gap-1 text-xs text-text-muted">
            <Filter size={14} />
            {activeFilterCount > 0 && <span className="text-brand-300 font-medium">{activeFilterCount}</span>}
          </button>
        </div>
      </div>

      {/* Active filter chips (removable) */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {bodyPartFilters.map((t) => (
            <button key={t} onClick={() => toggleBodyPart(t)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-500/20 text-brand-300 border border-brand-500/40">
              {t.replace('_', ' ')} <X size={10} />
            </button>
          ))}
          {contentTypeFilter.map((t) => (
            <button key={t} onClick={() => toggleContentType(t)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-500/20 text-brand-300 border border-brand-500/40">
              {t.replace('_', ' ')} <X size={10} />
            </button>
          ))}
          {exerciseTypeFilters.map((t) => (
            <button key={t} onClick={() => toggleExerciseType(t)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-500/20 text-brand-300 border border-brand-500/40">
              {t.replace('type_', '')} <X size={10} />
            </button>
          ))}
          <button onClick={clearFilters} className="text-xs text-text-muted underline">Clear all</button>
        </div>
      )}

      {/* Filter panel */}
      {filtersOpen && (
        <div className="bg-surface-800 border border-surface-600 rounded-2xl p-4 space-y-3">
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1.5">Body Part</p>
            <div className="flex flex-wrap gap-1.5">
              {BODY_PART_TAGS.map((t) => (
                <button key={t} onClick={() => toggleBodyPart(t)}>
                  <Badge variant={bodyPartFilters.includes(t) ? 'tag' : 'neutral'} className="!text-[10px]">{t.replace('_', ' ')}</Badge>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1.5">Content Type</p>
            <div className="flex flex-wrap gap-1.5">
              {CONTENT_TYPES.map((t) => (
                <button key={t} onClick={() => toggleContentType(t)}>
                  <Badge variant={contentTypeFilter.includes(t) ? 'info' : 'neutral'} className="!text-[10px]">{t.replace('_', ' ')}</Badge>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1.5">Exercise Type</p>
            <div className="flex flex-wrap gap-1.5">
              {EXERCISE_TYPE_TAGS.map((t) => (
                <button key={t} onClick={() => toggleExerciseType(t)}>
                  <Badge variant={exerciseTypeFilters.includes(t) ? 'warning' : 'neutral'} className="!text-[10px]">{t.replace('type_', '')}</Badge>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Collections */}
      <CollectionsRow selectedId={collectionFilter} onSelect={(id) => { setCollectionFilter(id || null); clearFilters() }} />

      {/* Content */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-text-muted">No items saved yet.</p>
          <p className="text-text-muted text-sm mt-1">Tap + to save a video, article, or note.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 gap-3">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              className="relative overflow-hidden !p-0 cursor-pointer"
              onClick={() => navigate(`/learn/${item.id}`)}
              onContextMenu={(e) => { e.preventDefault(); setContextMenu({ itemId: item.id, x: e.clientX, y: e.clientY }) }}
            >
              {item.thumbnailUrl ? (
                <div className="relative w-full aspect-[4/3]">
                  <img src={item.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  <div className="absolute bottom-1 left-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${CONTENT_TYPE_COLORS[item.contentType] ?? CONTENT_TYPE_COLORS.other}`}>
                      {item.contentType.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="absolute bottom-1 right-1">
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-black/60 text-white">{SOURCE_LABELS[item.sourceType] ?? 'Link'}</span>
                  </div>
                </div>
              ) : (
                <div className={`w-full aspect-[4/3] flex items-center justify-center ${CONTENT_TYPE_COLORS[item.contentType]?.split(' ')[0] ?? 'bg-surface-700'}`}>
                  <SourceIcon type={item.sourceType} />
                </div>
              )}
              <div className="p-3 space-y-1.5">
                <p className="text-xs text-text-primary font-medium line-clamp-2 leading-tight">
                  {highlightMatch(item.title, searchQuery)}
                </p>
                {item.bodyPartTags[0] && (
                  <Badge variant="tag" className="!text-[10px] !px-1.5">{item.bodyPartTags[0].replace('_', ' ')}</Badge>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setContextMenu({ itemId: item.id, x: e.clientX, y: e.clientY }) }}
                className="absolute top-1 right-1 h-6 w-6 bg-black/50 rounded-full flex items-center justify-center"
              >
                <MoreVertical size={12} className="text-white" />
              </button>
            </Card>
          ))}
        </div>
      ) : (
        /* List view */
        <div className="space-y-2">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/learn/${item.id}`)}
              onContextMenu={(e) => { e.preventDefault(); setContextMenu({ itemId: item.id, x: e.clientX, y: e.clientY }) }}
              className="w-full flex items-center gap-3 bg-surface-800 rounded-xl p-2 text-left active:bg-surface-700"
            >
              {item.thumbnailUrl ? (
                <img src={item.thumbnailUrl} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-surface-700 flex items-center justify-center shrink-0">
                  <SourceIcon type={item.sourceType} />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text-primary font-medium line-clamp-1">{highlightMatch(item.title, searchQuery)}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {item.bodyPartTags.slice(0, 2).map((t) => (
                    <span key={t} className="text-[10px] text-text-muted">{t.replace('_', ' ')}</span>
                  ))}
                </div>
                <p className="text-[10px] text-text-muted mt-0.5">{new Date(item.savedAt).toLocaleDateString()}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Context menu (long-press action sheet) */}
      {contextMenu && (
        <div className="fixed inset-0 z-50" onClick={() => setContextMenu(null)}>
          <div className="absolute bg-surface-800 border border-surface-600 rounded-xl shadow-lg p-2 w-44" style={{ top: contextMenu.y, left: Math.min(contextMenu.x, window.innerWidth - 200) }}>
            <button onClick={() => { navigate(`/learn/${contextMenu.itemId}`) }} className="w-full text-left px-3 py-2.5 text-sm text-text-primary rounded-lg hover:bg-surface-700">Edit</button>
            <button onClick={() => { setAssignItemId(contextMenu.itemId); setContextMenu(null) }} className="w-full text-left px-3 py-2.5 text-sm text-text-primary rounded-lg hover:bg-surface-700">Add to Collection</button>
            <button onClick={() => handleDelete(contextMenu.itemId)} className="w-full text-left px-3 py-2.5 text-sm text-red-400 rounded-lg hover:bg-surface-700">Delete</button>
          </div>
        </div>
      )}

      <AddLearnItemSheet open={sheetOpen} onClose={() => setSheetOpen(false)} onSaved={loadItems} />
      {assignItemId && <AssignCollectionSheet open={!!assignItemId} onClose={() => setAssignItemId(null)} itemId={assignItemId} />}
    </div>
  )
}

export { SourceIcon }

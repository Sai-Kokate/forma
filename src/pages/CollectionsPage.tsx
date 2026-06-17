import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Search, FolderOpen } from 'lucide-react'
import { Button, Card, Input, Badge } from '@/components/ui'
import { getCollections, createCollection, deleteCollection, getCollectionItems } from '@/services/collections'
import { db } from '@/db'
import type { Collection, LearningItem, BodyPartTag, ContentTypeTag } from '@/types'

export default function CollectionsPage() {
  const navigate = useNavigate()
  const [collections, setCollections] = useState<Collection[]>([])
  const [newName, setNewName] = useState('')
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null)
  const [items, setItems] = useState<LearningItem[]>([])
  const [search, setSearch] = useState('')
  const [filterTag, setFilterTag] = useState<string | null>(null)

  const load = () => getCollections().then(setCollections)
  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createCollection(newName.trim())
    setNewName('')
    load()
  }

  const handleDelete = async (id: string) => {
    await deleteCollection(id)
    if (selectedCollection?.id === id) { setSelectedCollection(null); setItems([]) }
    load()
  }

  const handleOpenCollection = async (col: Collection) => {
    setSelectedCollection(col)
    setSearch('')
    setFilterTag(null)
    const itemIds = await getCollectionItems(col.id)
    const allItems = await Promise.all(itemIds.map(id => db.learningItems.get(id)))
    setItems(allItems.filter(Boolean) as LearningItem[])
  }

  const handleBack = () => {
    setSelectedCollection(null)
    setItems([])
  }

  // Filter and search items
  const filteredItems = items.filter(item => {
    const matchesSearch = !search || item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.personalNote?.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = !filterTag ||
      item.bodyPartTags.includes(filterTag as BodyPartTag) ||
      item.contentTypeTags.includes(filterTag as ContentTypeTag)
    return matchesSearch && matchesFilter
  })

  // Get all unique tags from items in this collection
  const allTags = [...new Set(items.flatMap(i => [...i.bodyPartTags, ...i.contentTypeTags]))]

  // ── Collection Detail View ──
  if (selectedCollection) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={handleBack} className="text-text-muted"><ArrowLeft size={22} /></button>
          <div>
            <h1 className="text-xl font-semibold">{selectedCollection.name}</h1>
            <p className="text-xs text-text-muted">{items.length} items</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <Input
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!pl-9"
          />
        </div>

        {/* Filter tags */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setFilterTag(null)}>
              <Badge variant={!filterTag ? 'tag' : 'neutral'}>All</Badge>
            </button>
            {allTags.map(tag => (
              <button key={tag} onClick={() => setFilterTag(filterTag === tag ? null : tag)}>
                <Badge variant={filterTag === tag ? 'tag' : 'neutral'}>{tag.replace(/_/g, ' ')}</Badge>
              </button>
            ))}
          </div>
        )}

        {/* Items list */}
        {filteredItems.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-8">
            {items.length === 0 ? 'No items in this collection yet.' : 'No items match your search.'}
          </p>
        ) : (
          <div className="space-y-2">
            {filteredItems.map(item => (
              <Card key={item.id} className="cursor-pointer" onClick={() => navigate(`/learn/${item.id}`)}>
                <div className="flex gap-3">
                  {item.thumbnailUrl && (
                    <img src={item.thumbnailUrl} alt="" className="w-16 h-12 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-[10px] text-text-muted">{item.sourceType} · {item.savedAt.slice(0, 10)}</p>
                    {item.bodyPartTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {item.bodyPartTags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[9px] px-1.5 py-0.5 bg-surface-600 rounded text-text-muted">{tag.replace(/_/g, ' ')}</span>
                        ))}
                        {item.bodyPartTags.length > 3 && <span className="text-[9px] text-text-muted">+{item.bodyPartTags.length - 3}</span>}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Collections List View ──
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/learn')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-xl font-semibold">Collections</h1>
      </div>

      {/* Create */}
      <div className="flex gap-2">
        <Input placeholder="New collection name" value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1" />
        <Button variant="primary" className="!w-auto !h-12 !px-4" onClick={handleCreate}><Plus size={18} /></Button>
      </div>

      {/* List */}
      {collections.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen size={32} className="text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">No collections yet.</p>
          <p className="text-text-muted text-sm mt-1">Create one to organize your learning materials.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {collections.map(col => (
            <Card key={col.id} className="flex items-center justify-between">
              <button onClick={() => handleOpenCollection(col)} className="flex-1 text-left">
                <p className="text-sm font-medium">{col.name}</p>
                <p className="text-[10px] text-text-muted">{col.itemCount} items · Created {col.createdAt.slice(0, 10)}</p>
              </button>
              <button onClick={() => handleDelete(col.id)} className="text-text-muted p-2"><Trash2 size={14} /></button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

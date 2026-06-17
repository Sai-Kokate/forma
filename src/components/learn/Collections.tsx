import { useEffect, useState } from 'react'
import { Plus, FolderOpen, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Input, Button } from '@/components/ui'
import { getCollections, createCollection, deleteCollection, addItemToCollection, removeItemFromCollection, getCollectionItems } from '@/services/collections'
import type { Collection } from '@/types'

const GHOST_SUGGESTIONS = ['Squat University', 'Jeff Nippard Chest Series', 'Pre-Leg Day Warmups']
const COLLECTION_DESCRIPTION = 'A Collection is a curated playlist of learning items — like a folder, but ordered. Use it to group a YouTube series, all your squat tutorials, or everything you want to watch before leg day.'

interface CollectionsRowProps {
  onSelect: (collectionId: string) => void
  selectedId: string | null
}

export function CollectionsRow({ onSelect, selectedId }: CollectionsRowProps) {
  const [collections, setCollections] = useState<Collection[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')

  const load = () => getCollections().then(setCollections)
  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createCollection(newName.trim())
    setNewName('')
    setShowCreate(false)
    load()
  }

  const handleDelete = async (id: string) => {
    await deleteCollection(id)
    load()
  }

  if (collections.length === 0 && !showCreate) {
    return (
      <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 text-text-muted text-xs">
        <FolderOpen size={14} /> Create collection
      </button>
    )
  }

  return (
    <div className="space-y-2">
      {/* Horizontal scroll of collection cards */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 items-center">
        {collections.map((c) => (
          <div key={c.id} className="flex items-center gap-1 shrink-0">
            <button onClick={() => onSelect(selectedId === c.id ? '' : c.id)}>
              <Badge variant={selectedId === c.id ? 'tag' : 'neutral'}>
                {c.name} ({c.itemCount})
              </Badge>
            </button>
            <button onClick={() => handleDelete(c.id)} className="text-text-muted">
              <Trash2 size={10} />
            </button>
          </div>
        ))}
        <button onClick={() => setShowCreate(true)} className="shrink-0 h-6 w-6 bg-surface-700 rounded-full flex items-center justify-center">
          <Plus size={12} className="text-text-muted" />
        </button>
      </div>

      {/* Create collection sheet */}
      {showCreate && (
        <div className="bg-surface-800 border border-surface-600 rounded-2xl p-4 space-y-3">
          <p className="text-xs text-text-muted italic leading-relaxed">{COLLECTION_DESCRIPTION}</p>
          <Input placeholder="Collection name" value={newName} onChange={(e) => setNewName(e.target.value)} className="!h-9 text-xs" />
          <div className="flex gap-1.5 flex-wrap">
            {GHOST_SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => setNewName(s)} className="text-[10px] px-2 py-1 bg-surface-700 rounded-full text-text-muted">
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="primary" className="!w-auto !h-9 !px-3" onClick={handleCreate}>Create</Button>
            <Button variant="ghost" className="!h-9" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Sheet to assign an item to collections
interface AssignCollectionSheetProps {
  open: boolean
  onClose: () => void
  itemId: string
}

export function AssignCollectionSheet({ open, onClose, itemId }: AssignCollectionSheetProps) {
  const [collections, setCollections] = useState<Collection[]>([])
  const [assigned, setAssigned] = useState<Set<string>>(new Set())
  const [newName, setNewName] = useState('')

  useEffect(() => {
    if (!open) return
    getCollections().then(async (cols) => {
      setCollections(cols)
      const assignedIds = new Set<string>()
      for (const col of cols) {
        const items = await getCollectionItems(col.id)
        if (items.includes(itemId)) assignedIds.add(col.id)
      }
      setAssigned(assignedIds)
    })
  }, [open, itemId])

  const toggle = async (colId: string) => {
    if (assigned.has(colId)) {
      await removeItemFromCollection(colId, itemId)
      setAssigned((prev) => { const n = new Set(prev); n.delete(colId); return n })
    } else {
      await addItemToCollection(colId, itemId)
      setAssigned((prev) => new Set(prev).add(colId))
    }
  }

  const handleCreateAndAdd = async () => {
    if (!newName.trim()) return
    const col = await createCollection(newName.trim())
    await addItemToCollection(col.id, itemId)
    setNewName('')
    setCollections((prev) => [...prev, col])
    setAssigned((prev) => new Set(prev).add(col.id))
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="p-5 space-y-3">
        <h2 className="text-lg font-semibold">Add to Collection</h2>
        {collections.length === 0 && <p className="text-sm text-text-muted">No collections yet.</p>}
        {collections.map((col) => (
          <button key={col.id} onClick={() => toggle(col.id)} className="w-full flex items-center justify-between bg-surface-700 rounded-xl px-4 py-3">
            <span className="text-sm">{col.name}</span>
            <span className={assigned.has(col.id) ? 'text-brand-500 text-sm font-medium' : 'text-text-muted text-sm'}>
              {assigned.has(col.id) ? '✓ Added' : 'Add'}
            </span>
          </button>
        ))}
        <div className="flex gap-2 pt-2">
          <Input placeholder="Create new collection..." value={newName} onChange={(e) => setNewName(e.target.value)} className="!h-9 text-xs" />
          <Button variant="primary" className="!w-auto !h-9 !px-3" onClick={handleCreateAndAdd} disabled={!newName.trim()}>
            <Plus size={14} />
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}

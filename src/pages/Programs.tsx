import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Link } from 'lucide-react'
import { Button, Card, Input, Badge } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { getPrograms, createProgram, deleteProgram, setActiveProgram, getProgramSplits, addSplit, deleteSplit, attachTemplate } from '@/services/programs'
import { getTemplates } from '@/services/templates'
import type { Program, ProgramSplit, Template } from '@/types'

export default function ProgramsPage() {
  const navigate = useNavigate()
  const [programs, setPrograms] = useState<Program[]>([])
  const [newName, setNewName] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [splits, setSplits] = useState<ProgramSplit[]>([])
  const [newSplitLabel, setNewSplitLabel] = useState('')
  const [templates, setTemplates] = useState<Template[]>([])
  const [attachingId, setAttachingId] = useState<string | null>(null)

  const load = () => getPrograms().then(setPrograms)
  useEffect(() => { load(); getTemplates().then(setTemplates) }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    await createProgram(newName.trim())
    setNewName('')
    load()
  }

  const handleExpand = async (id: string) => {
    if (expandedId === id) { setExpandedId(null); return }
    setExpandedId(id)
    setSplits(await getProgramSplits(id))
  }

  const handleAddSplit = async () => {
    if (!newSplitLabel.trim() || !expandedId) return
    await addSplit(expandedId, newSplitLabel.trim())
    setNewSplitLabel('')
    setSplits(await getProgramSplits(expandedId))
  }

  const handleAttach = async (templateId: string) => {
    if (!attachingId) return
    await attachTemplate(attachingId, templateId)
    setAttachingId(null)
    if (expandedId) setSplits(await getProgramSplits(expandedId))
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/settings')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-xl font-semibold">Programs</h1>
      </div>

      {/* Create */}
      <div className="flex gap-2">
        <Input placeholder="Program name" value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1" />
        <Button variant="primary" className="!w-auto !h-12 !px-4" onClick={handleCreate}><Plus size={18} /></Button>
      </div>

      {/* List */}
      {programs.map((p) => (
        <Card key={p.id}>
          <div className="flex items-center justify-between">
            <button onClick={() => handleExpand(p.id)} className="flex-1 text-left">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-text-muted">{p.startedAt}</p>
            </button>
            <div className="flex items-center gap-2">
              {p.isActive ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <button onClick={async () => { await setActiveProgram(p.id); load() }} className="text-xs text-brand-400">Activate</button>
              )}
              <button onClick={async () => { await deleteProgram(p.id); load() }} className="text-text-muted"><Trash2 size={14} /></button>
            </div>
          </div>

          {/* Splits (expanded) */}
          {expandedId === p.id && (
            <div className="mt-3 pt-3 border-t border-surface-600 space-y-2">
              {splits.map((s) => (
                <div key={s.id} className="flex items-center justify-between bg-surface-700 rounded-xl px-3 py-2">
                  <span className="text-sm">{s.label}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setAttachingId(s.id)} className="text-text-muted"><Link size={12} /></button>
                    {s.defaultTemplateId && <Badge variant="info" className="!text-[9px]">linked</Badge>}
                    <button onClick={async () => { await deleteSplit(s.id); setSplits(await getProgramSplits(p.id)) }} className="text-text-muted"><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Input placeholder="Split label (e.g. Push)" value={newSplitLabel} onChange={(e) => setNewSplitLabel(e.target.value)} className="flex-1 !h-9 text-xs" />
                <Button variant="secondary" className="!w-auto !h-9 !px-3" onClick={handleAddSplit}>Add</Button>
              </div>
            </div>
          )}
        </Card>
      ))}

      {programs.length === 0 && <p className="text-sm text-text-muted text-center py-8">No programs yet. Create one above.</p>}

      {/* Attach template sheet */}
      <BottomSheet open={!!attachingId} onClose={() => setAttachingId(null)}>
        <div className="p-5 space-y-3">
          <h2 className="text-lg font-semibold">Attach Template</h2>
          {templates.length === 0 && <p className="text-sm text-text-muted">No templates available.</p>}
          {templates.map((t) => (
            <button key={t.id} onClick={() => handleAttach(t.id)} className="w-full text-left bg-surface-700 rounded-xl px-4 py-3 text-sm">{t.name}</button>
          ))}
          <Button variant="ghost" onClick={() => { if (attachingId) attachTemplate(attachingId, null); setAttachingId(null) }}>Remove link</Button>
        </div>
      </BottomSheet>
    </div>
  )
}

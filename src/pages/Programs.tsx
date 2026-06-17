import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Copy, Pencil, Dumbbell, ChevronDown } from 'lucide-react'
import { Button, Card, Input, Badge } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ExerciseSearch } from '@/components/log/ExerciseSearch'
import { getPrograms, createProgram, deleteProgram, renameProgram, duplicateProgram, setActiveProgram, getProgramSplits, addSplit, deleteSplit } from '@/services/programs'
import { getTemplateExercises, addExerciseToTemplate, removeExerciseFromTemplate } from '@/services/templates'
import { db } from '@/db'
import type { Program, ProgramSplit, TemplateExercise, Exercise } from '@/types'

export default function ProgramsPage() {
  const navigate = useNavigate()
  const [programs, setPrograms] = useState<Program[]>([])
  const [newName, setNewName] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [splits, setSplits] = useState<ProgramSplit[]>([])
  const [newSplitLabel, setNewSplitLabel] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  // Split exercise editing
  const [editingSplitId, setEditingSplitId] = useState<string | null>(null)
  const [splitExercises, setSplitExercises] = useState<(TemplateExercise & { exerciseName: string })[]>([])
  const [showExercisePicker, setShowExercisePicker] = useState(false)
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null)

  const load = () => getPrograms().then(setPrograms)
  useEffect(() => { load() }, [])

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
    setEditingSplitId(null)
  }

  const handleAddSplit = async () => {
    if (!newSplitLabel.trim() || !expandedId) return
    await addSplit(expandedId, newSplitLabel.trim())
    setNewSplitLabel('')
    setSplits(await getProgramSplits(expandedId))
  }

  const handleRename = async () => {
    if (!editingId || !editName.trim()) return
    await renameProgram(editingId, editName.trim())
    setEditingId(null)
    setEditName('')
    load()
  }

  const handleDuplicate = async (id: string) => {
    await duplicateProgram(id)
    load()
  }

  const handleEditSplitExercises = async (split: ProgramSplit) => {
    if (!split.defaultTemplateId) return
    setEditingSplitId(split.id)
    setActiveTemplateId(split.defaultTemplateId)
    await loadSplitExercises(split.defaultTemplateId)
  }

  const loadSplitExercises = async (templateId: string) => {
    const tes = await getTemplateExercises(templateId)
    const enriched = await Promise.all(tes.map(async (te) => {
      const ex = await db.exercises.get(te.exerciseId)
      return { ...te, exerciseName: ex?.name ?? 'Unknown' }
    }))
    setSplitExercises(enriched)
  }

  const handleAddExerciseToSplit = async (exercise: Exercise) => {
    if (!activeTemplateId) return
    await addExerciseToTemplate(activeTemplateId, exercise.id)
    await loadSplitExercises(activeTemplateId)
    setShowExercisePicker(false)
  }

  const handleRemoveExerciseFromSplit = async (teId: string) => {
    if (!activeTemplateId) return
    await removeExerciseFromTemplate(teId)
    await loadSplitExercises(activeTemplateId)
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/settings')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-xl font-semibold">Programs</h1>
      </div>

      {/* Create */}
      <div className="flex gap-2">
        <Input placeholder="New program name" value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1" />
        <Button variant="primary" className="!w-auto !h-12 !px-4" onClick={handleCreate}><Plus size={18} /></Button>
      </div>

      {/* List */}
      {programs.map((p) => (
        <Card key={p.id}>
          <div className="flex items-center justify-between">
            <button onClick={() => handleExpand(p.id)} className="flex-1 text-left flex items-center gap-2">
              <ChevronDown size={14} className={`text-text-muted transition-transform ${expandedId === p.id ? '' : '-rotate-90'}`} />
              <div>
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="text-[10px] text-text-muted">{p.description?.slice(0, 60) || `Started ${p.startedAt}`}</p>
              </div>
            </button>
            <div className="flex items-center gap-1">
              {p.isActive ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <button onClick={async () => { await setActiveProgram(p.id); load() }} className="text-[10px] text-brand-400 px-2 py-1 border border-brand-500/30 rounded-lg">Activate</button>
              )}
              <button onClick={() => { setEditingId(p.id); setEditName(p.name) }} className="text-text-muted p-1"><Pencil size={12} /></button>
              <button onClick={() => handleDuplicate(p.id)} className="text-text-muted p-1"><Copy size={12} /></button>
              <button onClick={async () => { await deleteProgram(p.id); load() }} className="text-text-muted p-1"><Trash2 size={12} /></button>
            </div>
          </div>

          {/* Splits */}
          {expandedId === p.id && (
            <div className="mt-3 pt-3 border-t border-surface-600 space-y-2">
              {splits.map((s) => (
                <div key={s.id} className="bg-surface-700 rounded-xl px-3 py-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <button onClick={() => handleEditSplitExercises(s)} className="flex items-center gap-2 text-left flex-1">
                      <Dumbbell size={12} className="text-brand-400" />
                      <span className="text-sm font-medium">{s.label}</span>
                    </button>
                    <button onClick={async () => { await deleteSplit(s.id); setSplits(await getProgramSplits(p.id)); if (editingSplitId === s.id) setEditingSplitId(null) }} className="text-text-muted p-1"><Trash2 size={12} /></button>
                  </div>

                  {/* Inline exercise list when editing this split */}
                  {editingSplitId === s.id && (
                    <div className="pl-4 space-y-1.5 border-l-2 border-brand-500/30">
                      {splitExercises.length === 0 && <p className="text-[10px] text-text-muted">No exercises yet. Add some below.</p>}
                      {splitExercises.map((te) => (
                        <div key={te.id} className="flex items-center justify-between">
                          <span className="text-xs text-text-secondary">{te.exerciseName} <span className="text-text-muted">{te.defaultSets}×{te.defaultReps ?? 'AMRAP'}</span></span>
                          <button onClick={() => handleRemoveExerciseFromSplit(te.id)} className="text-text-muted"><Trash2 size={10} /></button>
                        </div>
                      ))}
                      <button onClick={() => setShowExercisePicker(true)} className="text-xs text-brand-400 flex items-center gap-1 mt-1">
                        <Plus size={10} /> Add Exercise
                      </button>
                    </div>
                  )}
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

      {/* Rename sheet */}
      <BottomSheet open={!!editingId} onClose={() => setEditingId(null)}>
        <div className="p-5 space-y-3">
          <h2 className="text-lg font-semibold">Rename Program</h2>
          <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Program name" />
          <Button variant="primary" onClick={handleRename}>Save</Button>
        </div>
      </BottomSheet>

      {/* Exercise picker */}
      <BottomSheet open={showExercisePicker} onClose={() => setShowExercisePicker(false)}>
        <div className="p-5">
          <h2 className="text-lg font-semibold mb-3">Add Exercise to Split</h2>
          <ExerciseSearch onSelect={handleAddExerciseToSplit} />
        </div>
      </BottomSheet>
    </div>
  )
}

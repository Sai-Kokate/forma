import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { Button, Card, Input } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ExerciseSearch } from '@/components/log/ExerciseSearch'
import { getAllExerciseDefaults, setExerciseDefault } from '@/services/exerciseDefaults'
import { queueSync } from '@/services/syncEngine'
import { getPrograms } from '@/services/programs'
import { db } from '@/db'
import type { ExerciseDefault, Exercise, Program } from '@/types'

export default function ExerciseDefaultsPage() {
  const navigate = useNavigate()
  const [defaults, setDefaults] = useState<(ExerciseDefault & { exerciseName?: string; programName?: string })[]>([])
  const [programs, setPrograms] = useState<Program[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [globalReps, setGlobalReps] = useState('')

  // Add form state
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [selectedProgramId, setSelectedProgramId] = useState<string>('')
  const [reps, setReps] = useState('')
  const [weight, setWeight] = useState('')
  const [showExercisePicker, setShowExercisePicker] = useState(false)

  const load = async () => {
    const all = await getAllExerciseDefaults()
    const enriched = await Promise.all(all.map(async (d) => {
      const exerciseName = d.exerciseId && d.exerciseId !== '__global__' ? (await db.exercises.get(d.exerciseId))?.name ?? 'Unknown' : 'All Exercises (Global)'
      const programName = d.programId ? (await db.programs.get(d.programId))?.name ?? '' : 'All Programs'
      return { ...d, exerciseName, programName }
    }))
    setDefaults(enriched)
    const globalDef = all.find(d => d.exerciseId === '__global__' && !d.programId)
    setGlobalReps(globalDef?.defaultReps?.toString() ?? '')
    setPrograms(await getPrograms())
  }

  useEffect(() => { load() }, [])

  const handleSaveGlobal = async () => {
    const r = parseInt(globalReps)
    if (!r) return
    await setExerciseDefault({ exerciseId: null, programId: null, defaultReps: r, defaultWeightKg: null })
    load()
  }

  const handleAdd = async () => {
    const r = parseInt(reps)
    if (!r) return
    await setExerciseDefault({
      exerciseId: selectedExercise?.id ?? null,
      programId: selectedProgramId || null,
      defaultReps: r,
      defaultWeightKg: weight ? parseFloat(weight) : null,
    })
    setShowAdd(false)
    setSelectedExercise(null)
    setSelectedProgramId('')
    setReps('')
    setWeight('')
    load()
  }

  const handleDelete = async (id: string) => {
    await db.exerciseDefaults.delete(id)
    await queueSync('exercise_defaults', 'DELETE', id, {})
    load()
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/settings')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-xl font-semibold">Default Reps & Weight</h1>
      </div>

      {/* Global default */}
      <Card>
        <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-2">Global Default Reps</p>
        <div className="flex gap-2">
          <Input type="number" placeholder="e.g. 10" value={globalReps} onChange={(e) => setGlobalReps(e.target.value)} className="flex-1" />
          <Button variant="primary" className="!w-auto !h-12 !px-4" onClick={handleSaveGlobal}>Save</Button>
        </div>
        <p className="text-[10px] text-text-muted mt-1">Applied when no exercise-specific or program-specific default exists</p>
      </Card>

      {/* Per-exercise defaults */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Exercise & Program Defaults</p>
        <button onClick={() => setShowAdd(true)} className="h-8 w-8 bg-brand-500 rounded-lg flex items-center justify-center">
          <Plus size={16} className="text-white" />
        </button>
      </div>

      {defaults.filter(d => d.exerciseId && d.exerciseId !== '__global__').map(d => (
        <Card key={d.id} variant="flat" className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{d.exerciseName}</p>
            <p className="text-[10px] text-text-muted">{d.programName} · {d.defaultReps} reps{d.defaultWeightKg ? ` · ${d.defaultWeightKg}kg` : ''}</p>
          </div>
          <button onClick={() => handleDelete(d.id)} className="text-text-muted"><Trash2 size={14} /></button>
        </Card>
      ))}

      {defaults.filter(d => d.exerciseId && d.exerciseId !== '__global__').length === 0 && (
        <p className="text-sm text-text-muted text-center py-4">No exercise-specific defaults set.</p>
      )}

      {/* Add default sheet */}
      <BottomSheet open={showAdd} onClose={() => setShowAdd(false)}>
        <div className="p-5 space-y-4">
          <h2 className="text-lg font-semibold">Add Default</h2>

          {selectedExercise ? (
            <Card variant="flat" className="flex items-center justify-between">
              <p className="text-sm">{selectedExercise.name}</p>
              <button onClick={() => setSelectedExercise(null)} className="text-xs text-brand-400">Change</button>
            </Card>
          ) : (
            <Button variant="secondary" onClick={() => setShowExercisePicker(true)}>Select Exercise</Button>
          )}

          <div>
            <label className="text-xs text-text-muted">Program (optional)</label>
            <select
              value={selectedProgramId}
              onChange={(e) => setSelectedProgramId(e.target.value)}
              className="w-full h-11 bg-surface-700 border border-surface-500 rounded-xl px-3 text-sm text-text-primary mt-1"
            >
              <option value="">All Programs</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-text-muted">Default Reps</label>
              <Input type="number" placeholder="10" value={reps} onChange={(e) => setReps(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-text-muted">Default Weight (kg)</label>
              <Input type="number" placeholder="Optional" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </div>
          </div>

          <Button variant="primary" onClick={handleAdd} disabled={!selectedExercise || !reps}>Save Default</Button>
        </div>
      </BottomSheet>

      {/* Exercise picker sub-sheet */}
      <BottomSheet open={showExercisePicker} onClose={() => setShowExercisePicker(false)}>
        <div className="p-5">
          <h2 className="text-lg font-semibold mb-3">Pick Exercise</h2>
          <ExerciseSearch onSelect={(ex) => { setSelectedExercise(ex); setShowExercisePicker(false) }} />
        </div>
      </BottomSheet>
    </div>
  )
}

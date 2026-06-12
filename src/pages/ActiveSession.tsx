import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Check, Minus, Activity } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ExerciseSearch } from '@/components/log/ExerciseSearch'
import { CardioEntrySheet } from '@/components/log/CardioEntrySheet'
import { useSessionStore } from '@/store/useSessionStore'
import type { Exercise } from '@/types'

export default function ActiveSessionPage() {
  const navigate = useNavigate()
  const { exercises, addExercise, removeExercise, addSet, updateSet, endSession, startRestTimer } = useSessionStore()
  const [showSearch, setShowSearch] = useState(false)
  const [showCardio, setShowCardio] = useState(false)

  const handleAddExercise = (exercise: Exercise) => {
    addExercise(exercise)
    setShowSearch(false)
  }

  const handleEnd = async () => {
    const sessionId = await endSession()
    if (sessionId) navigate(`/log/summary/${sessionId}`)
    else navigate('/log')
  }

  return (
    <div className="p-4 space-y-4 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Active Session</h1>
        <Button variant="primary" className="!w-auto !h-10 !px-4" onClick={handleEnd}>Finish</Button>
      </div>

      {/* Exercise cards */}
      {exercises.map((ex) => (
        <Card key={ex.logId}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold">{ex.exerciseName}</p>
            <button onClick={() => removeExercise(ex.logId)} className="text-text-muted"><Trash2 size={16} /></button>
          </div>

          {/* Header row */}
          <div className="grid grid-cols-[2rem_1fr_1fr_2.5rem] gap-2 mb-1 text-[10px] text-text-muted uppercase tracking-wider font-medium">
            <span>Set</span><span>kg</span><span>Reps</span><span></span>
          </div>

          {/* Set rows */}
          {ex.sets.map((s) => (
            <div key={s.id} className={`grid grid-cols-[2rem_1fr_1fr_2.5rem] gap-2 items-center py-1.5 ${s.completed ? 'opacity-50' : ''}`}>
              <span className="text-xs text-text-muted font-mono">{s.setNumber}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => updateSet(ex.logId, s.id, { weightKg: Math.max(0, s.weightKg - 2.5) })} className="h-7 w-7 bg-surface-700 rounded-lg flex items-center justify-center active:bg-surface-500"><Minus size={12} /></button>
                <span className="text-sm font-mono w-10 text-center">{s.weightKg}</span>
                <button onClick={() => updateSet(ex.logId, s.id, { weightKg: s.weightKg + 2.5 })} className="h-7 w-7 bg-surface-700 rounded-lg flex items-center justify-center active:bg-surface-500"><Plus size={12} /></button>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateSet(ex.logId, s.id, { reps: Math.max(0, s.reps - 1) })} className="h-7 w-7 bg-surface-700 rounded-lg flex items-center justify-center active:bg-surface-500"><Minus size={12} /></button>
                <span className="text-sm font-mono w-8 text-center">{s.reps}</span>
                <button onClick={() => updateSet(ex.logId, s.id, { reps: s.reps + 1 })} className="h-7 w-7 bg-surface-700 rounded-lg flex items-center justify-center active:bg-surface-500"><Plus size={12} /></button>
              </div>
              <button
                onClick={() => { updateSet(ex.logId, s.id, { completed: !s.completed }); if (!s.completed) startRestTimer() }}
                className={`h-8 w-8 rounded-lg flex items-center justify-center ${s.completed ? 'bg-green-500/20 text-green-400' : 'bg-surface-700 text-text-muted'}`}
              >
                <Check size={16} />
              </button>
            </div>
          ))}

          <button onClick={() => addSet(ex.logId)} className="text-xs text-brand-400 mt-2 flex items-center gap-1">
            <Plus size={12} /> Add Set
          </button>
        </Card>
      ))}

      {/* Add exercise button */}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => setShowSearch(true)}>
          <Plus size={18} /> Exercise
        </Button>
        <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => setShowCardio(true)}>
          <Activity size={18} /> Cardio
        </Button>
      </div>

      {/* Exercise search sheet */}
      <BottomSheet open={showSearch} onClose={() => setShowSearch(false)}>
        <div className="p-5">
          <h2 className="text-lg font-semibold mb-3">Add Exercise</h2>
          <ExerciseSearch onSelect={handleAddExercise} />
        </div>
      </BottomSheet>

      <CardioEntrySheet open={showCardio} onClose={() => setShowCardio(false)} />
    </div>
  )
}

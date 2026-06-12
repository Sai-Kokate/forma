import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { Card, Badge } from '@/components/ui'
import { db } from '@/db'
import type { Session, ExerciseLog, SetLog, CardioLog } from '@/types'

interface ExerciseWithSets extends ExerciseLog {
  sets: SetLog[]
}

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [exercises, setExercises] = useState<ExerciseWithSets[]>([])
  const [cardio, setCardio] = useState<CardioLog[]>([])

  useEffect(() => {
    if (!id) return
    db.sessions.get(id).then((s) => setSession(s ?? null))
    db.exercisesLog.where('sessionId').equals(id).sortBy('orderIndex').then(async (logs) => {
      const withSets = await Promise.all(logs.map(async (log) => ({
        ...log,
        sets: await db.setsLog.where('exerciseLogId').equals(log.id).sortBy('setNumber'),
      })))
      setExercises(withSets)
    })
    db.cardioLog.where('sessionId').equals(id).toArray().then(setCardio)
  }, [id])

  if (!session) return <div className="p-4 text-text-muted">Loading...</div>

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/log')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <div>
          <h1 className="text-lg font-semibold">{session.splitLabel || 'Workout'}</h1>
          <p className="text-xs text-text-muted">{session.sessionDate} · {session.durationMinutes ?? 0} min</p>
        </div>
      </div>

      {/* Exercises */}
      {exercises.map((ex) => (
        <Card key={ex.id}>
          <p className="text-sm font-semibold mb-2">{ex.exerciseName}</p>
          <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1">
            <span>Set</span><span>kg</span><span>Reps</span><span></span>
          </div>
          {ex.sets.map((s) => (
            <div key={s.id} className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 items-center py-1">
              <span className="text-xs text-text-muted font-mono">{s.setNumber}</span>
              <span className="text-sm font-mono">{s.weightKg}</span>
              <span className="text-sm font-mono">{s.reps}</span>
              {s.completed && <Check size={14} className="text-green-400" />}
            </div>
          ))}
        </Card>
      ))}

      {/* Cardio */}
      {cardio.map((c) => (
        <Card key={c.id}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold capitalize">{c.cardioType.replace('_', ' ')}</p>
            <Badge variant="info">{c.intensity}</Badge>
          </div>
          <p className="text-xs text-text-muted mt-1">{c.durationMinutes} min{c.distanceKm ? ` · ${c.distanceKm} km` : ''}</p>
          {c.notes && <p className="text-xs text-text-secondary mt-1">{c.notes}</p>}
        </Card>
      ))}

      {exercises.length === 0 && cardio.length === 0 && (
        <p className="text-sm text-text-muted text-center py-8">No data recorded for this session.</p>
      )}
    </div>
  )
}

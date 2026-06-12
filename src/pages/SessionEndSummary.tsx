import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Button, Card, Badge } from '@/components/ui'
import { checkSessionPRs, type PRResult } from '@/services/prEngine'
import { db } from '@/db'
import type { Session } from '@/types'

export default function SessionEndSummary() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [prs, setPrs] = useState<PRResult[]>([])
  const [totalVolume, setTotalVolume] = useState(0)
  const [totalSets, setTotalSets] = useState(0)
  const [exerciseCount, setExerciseCount] = useState(0)

  useEffect(() => {
    if (!id) return

    db.sessions.get(id).then((s) => setSession(s ?? null))

    checkSessionPRs(id).then((results) => {
      setPrs(results)
      if (results.length > 0) {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.65 }, colors: ['#6C63FF', '#9D96FF', '#FFFFFF', '#7C72FF'] })
      }
    })

    // Calculate stats
    db.exercisesLog.where('sessionId').equals(id).toArray().then(async (logs) => {
      setExerciseCount(logs.length)
      let vol = 0
      let sets = 0
      for (const log of logs) {
        const logSets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
        for (const s of logSets) {
          if (s.completed) {
            vol += s.weightKg * s.reps
            sets++
          }
        }
      }
      setTotalVolume(vol)
      setTotalSets(sets)
    })
  }, [id])

  if (!session) return <div className="p-4 text-text-muted">Loading...</div>

  return (
    <div className="p-4 space-y-6">
      <div className="text-center space-y-2 pt-4">
        <h1 className="text-2xl font-bold">Session Complete 🎉</h1>
        <p className="text-text-secondary text-sm">{session.splitLabel || 'Workout'} · {session.sessionDate}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card variant="flat" className="text-center">
          <p className="text-lg font-bold font-mono">{session.durationMinutes ?? 0}</p>
          <p className="text-[10px] text-text-muted uppercase">Minutes</p>
        </Card>
        <Card variant="flat" className="text-center">
          <p className="text-lg font-bold font-mono">{totalSets}</p>
          <p className="text-[10px] text-text-muted uppercase">Sets</p>
        </Card>
        <Card variant="flat" className="text-center">
          <p className="text-lg font-bold font-mono">{Math.round(totalVolume)}</p>
          <p className="text-[10px] text-text-muted uppercase">Volume (kg)</p>
        </Card>
      </div>

      <Card variant="flat" className="text-center">
        <p className="text-sm text-text-muted">{exerciseCount} exercises performed</p>
      </Card>

      {/* PRs */}
      {prs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Trophy size={18} className="text-yellow-400" />
            <p className="text-sm font-semibold">New Personal Records!</p>
          </div>
          {prs.map((pr, i) => (
            <Card key={i} variant="accent">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{pr.exerciseName}</p>
                <Badge variant="warning">{pr.weightKg}kg × {pr.reps}</Badge>
              </div>
              <p className="text-xs text-text-muted mt-1">Est. 1RM: {pr.estimated1RM}kg {pr.previousBest ? `(was ${pr.previousBest}kg)` : ''}</p>
            </Card>
          ))}
        </div>
      )}

      <Button onClick={() => navigate('/log')}>Done</Button>
    </div>
  )
}

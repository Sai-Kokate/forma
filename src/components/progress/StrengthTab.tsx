import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, Input } from '@/components/ui'
import { db } from '@/db'

interface DataPoint {
  date: string
  est1RM: number
}

export function StrengthTab() {
  const [exerciseNames, setExerciseNames] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [data, setData] = useState<DataPoint[]>([])

  useEffect(() => {
    db.exercisesLog.orderBy('exerciseName').uniqueKeys().then((keys) => {
      setExerciseNames(keys as string[])
      if (keys.length > 0 && !selected) setSelected(keys[0] as string)
    })
  }, [])

  useEffect(() => {
    if (!selected) return
    ;(async () => {
      const logs = await db.exercisesLog.where('exerciseName').equals(selected).toArray()
      const points: DataPoint[] = []

      for (const log of logs) {
        const session = await db.sessions.get(log.sessionId)
        const sets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
        const bestSet = sets.filter((s) => s.completed && s.weightKg > 0).sort((a, b) => {
          const aRM = a.weightKg * (1 + a.reps / 30)
          const bRM = b.weightKg * (1 + b.reps / 30)
          return bRM - aRM
        })[0]

        if (bestSet && session) {
          points.push({
            date: session.sessionDate.slice(5),
            est1RM: Math.round(bestSet.weightKg * (1 + bestSet.reps / 30) * 10) / 10,
          })
        }
      }

      points.sort((a, b) => a.date.localeCompare(b.date))
      setData(points)
    })()
  }, [selected])

  return (
    <div className="space-y-4">
      <Input variant="search" placeholder="Search exercise..." value={selected} onChange={(e) => setSelected(e.target.value)} list="ex-list" />
      <datalist id="ex-list">
        {exerciseNames.map((n) => <option key={n} value={n} />)}
      </datalist>

      {data.length >= 2 ? (
        <Card>
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-2">Est. 1RM — {selected}</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} width={35} />
              <Tooltip contentStyle={{ background: '#17171F', border: '1px solid #2A2A38', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="est1RM" stroke="#22C55E" strokeWidth={2} dot={{ r: 3, fill: '#22C55E' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      ) : (
        <Card variant="flat" className="text-center py-8">
          <p className="text-sm text-text-muted">{selected ? 'Need 2+ sessions to show chart' : 'Select an exercise'}</p>
        </Card>
      )}
    </div>
  )
}

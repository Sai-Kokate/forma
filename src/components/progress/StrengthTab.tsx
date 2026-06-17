import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card } from '@/components/ui'
import { Info } from 'lucide-react'
import { db } from '@/db'

interface DataPoint {
  date: string
  [exercise: string]: number | string
}

const COLORS = [
  '#22C55E', '#6C63FF', '#F59E0B', '#EC4899', '#06B6D4',
  '#EF4444', '#8B5CF6', '#14B8A6', '#F97316', '#84CC16',
]

export function StrengthTab() {
  const [exerciseNames, setExerciseNames] = useState<string[]>([])
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set())
  const [chartData, setChartData] = useState<DataPoint[]>([])
  const [showInfo, setShowInfo] = useState(false)

  // Load exercises performed 2+ times
  useEffect(() => {
    ;(async () => {
      const allLogs = await db.exercisesLog.toArray()
      const counts = new Map<string, number>()
      for (const log of allLogs) {
        counts.set(log.exerciseName, (counts.get(log.exerciseName) ?? 0) + 1)
      }
      const names = [...counts.entries()]
        .filter(([, c]) => c >= 2)
        .map(([name]) => name)
        .sort()
      setExerciseNames(names)
      setSelectedExercises(new Set(names))
    })()
  }, [])

  // Load chart data for all selected exercises
  useEffect(() => {
    if (selectedExercises.size === 0) { setChartData([]); return }
    ;(async () => {
      const dateMap = new Map<string, DataPoint>()

      for (const exerciseName of selectedExercises) {
        const logs = await db.exercisesLog.where('exerciseName').equals(exerciseName).toArray()

        for (const log of logs) {
          const session = await db.sessions.get(log.sessionId)
          const sets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
          const bestSet = sets.filter((s) => s.completed && s.weightKg > 0).sort((a, b) => {
            const aRM = a.weightKg * (1 + a.reps / 30)
            const bRM = b.weightKg * (1 + b.reps / 30)
            return bRM - aRM
          })[0]

          if (bestSet && session) {
            const date = session.sessionDate.slice(5)
            if (!dateMap.has(date)) dateMap.set(date, { date })
            const point = dateMap.get(date)!
            point[exerciseName] = Math.round(bestSet.weightKg * (1 + bestSet.reps / 30) * 10) / 10
          }
        }
      }

      const points = [...dateMap.values()].sort((a, b) => (a.date as string).localeCompare(b.date as string))
      setChartData(points)
    })()
  }, [selectedExercises])

  const toggleExercise = (name: string) => {
    setSelectedExercises((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const selectAll = () => setSelectedExercises(new Set(exerciseNames))
  const deselectAll = () => setSelectedExercises(new Set())

  return (
    <div className="space-y-4">
      {/* Info section */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-text-secondary">Strength Progression</h3>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="h-7 w-7 rounded-full flex items-center justify-center bg-surface-700 text-text-muted hover:text-text-primary"
          aria-label="About this chart"
        >
          <Info size={14} />
        </button>
      </div>

      {showInfo && (
        <div className="bg-surface-700 border border-surface-500 rounded-xl px-3 py-2.5 text-xs text-text-secondary">
          Shows estimated one-rep max (1RM) progression over time using the Epley formula. Select exercises below to compare their strength trends.
        </div>
      )}

      {/* Chart */}
      {chartData.length >= 2 ? (
        <Card>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#5A5A7A' }} axisLine={false} tickLine={false} width={35} />
              <Tooltip contentStyle={{ background: '#17171F', border: '1px solid #2A2A38', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {[...selectedExercises].map((name, i) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Card>
      ) : (
        <Card variant="flat" className="text-center py-8">
          <p className="text-sm text-text-muted">
            {exerciseNames.length === 0 ? 'Need 2+ sessions to show chart' : 'Select exercises to see trends'}
          </p>
        </Card>
      )}

      {/* Exercise toggles */}
      {exerciseNames.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Exercises</p>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-xs text-brand-400 active:text-brand-300">All</button>
              <button onClick={deselectAll} className="text-xs text-text-muted active:text-text-secondary">None</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {exerciseNames.map((name, i) => (
              <button
                key={name}
                onClick={() => toggleExercise(name)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                  selectedExercises.has(name) ? 'bg-surface-700 text-text-primary' : 'bg-surface-800 text-text-muted border border-surface-600'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedExercises.has(name) ? COLORS[i % COLORS.length] : '#3A3A50' }}
                />
                <span className="truncate">{name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

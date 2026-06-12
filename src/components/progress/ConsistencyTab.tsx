import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Card } from '@/components/ui'
import { db } from '@/db'
import { format, subDays, startOfWeek, differenceInCalendarDays } from 'date-fns'

interface WeekVolume {
  week: string
  volume: number
}

export function ConsistencyTab() {
  const [heatmap, setHeatmap] = useState<{ date: string; level: number }[]>([])
  const [weeklyVolume, setWeeklyVolume] = useState<WeekVolume[]>([])
  const [stats, setStats] = useState({ monthCount: 0, monthName: '' })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const sessions = await db.sessions.where('status').equals('completed').toArray()
    const workoutDates = new Set(sessions.map((s) => s.sessionDate))
    const today = new Date()

    // Heatmap: last 90 days
    const days: { date: string; level: number }[] = []
    for (let i = 89; i >= 0; i--) {
      const d = format(subDays(today, i), 'yyyy-MM-dd')
      days.push({ date: d, level: workoutDates.has(d) ? 2 : 0 })
    }
    setHeatmap(days)

    // Monthly count
    const monthStr = format(today, 'yyyy-MM')
    const monthCount = sessions.filter((s) => s.sessionDate.startsWith(monthStr)).length
    setStats({ monthCount, monthName: format(today, 'MMMM') })

    // Weekly volume (last 8 weeks)
    const volumes: WeekVolume[] = []
    for (let w = 7; w >= 0; w--) {
      const weekStart = startOfWeek(subDays(today, w * 7), { weekStartsOn: 1 })
      const weekLabel = format(weekStart, 'MMM d')
      let vol = 0

      for (const session of sessions) {
        const sd = new Date(session.sessionDate)
        if (differenceInCalendarDays(sd, weekStart) >= 0 && differenceInCalendarDays(sd, weekStart) < 7) {
          const logs = await db.exercisesLog.where('sessionId').equals(session.id).toArray()
          for (const log of logs) {
            const sets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
            for (const s of sets) {
              if (s.completed) vol += s.weightKg * s.reps
            }
          }
        }
      }
      volumes.push({ week: weekLabel, volume: Math.round(vol) })
    }
    setWeeklyVolume(volumes)
  }

  return (
    <div className="space-y-4">
      {/* Heatmap */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Last 90 Days</p>
          <p className="text-sm font-medium">{stats.monthCount} workouts in {stats.monthName}</p>
        </div>
        <div className="grid grid-cols-[repeat(13,1fr)] gap-[3px]">
          {heatmap.map((day) => (
            <div
              key={day.date}
              title={day.date}
              className={`aspect-square rounded-sm ${day.level > 0 ? 'bg-green-500' : 'bg-surface-600'}`}
            />
          ))}
        </div>
      </Card>

      {/* Weekly Volume */}
      <Card>
        <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-2">Weekly Volume (kg)</p>
        {weeklyVolume.some((w) => w.volume > 0) ? (
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={weeklyVolume}>
              <XAxis dataKey="week" tick={{ fontSize: 9, fill: '#5A5A7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#5A5A7A' }} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={{ background: '#17171F', border: '1px solid #2A2A38', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="volume" fill="#6C63FF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-text-muted text-center py-6">No volume data yet</p>
        )}
      </Card>
    </div>
  )
}

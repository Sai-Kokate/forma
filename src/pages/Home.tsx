import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, Trophy, BookOpen, Dumbbell, Sparkles } from 'lucide-react'
import { Card, Badge, Button } from '@/components/ui'
import { getStreakData, type StreakData } from '@/services/streakEngine'
import { db } from '@/db'
import type { PersonalRecord } from '@/types'

export default function HomePage() {
  const navigate = useNavigate()
  const [streak, setStreak] = useState<StreakData | null>(null)
  const [recentPRs, setRecentPRs] = useState<PersonalRecord[]>([])

  useEffect(() => {
    getStreakData().then(setStreak)
    db.personalRecords.orderBy('achievedDate').reverse().limit(3).toArray().then(setRecentPRs)
  }, [])

  return (
    <div className="p-4 space-y-5">
      {/* Today Card */}
      <Card variant="accent">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={18} className="text-brand-400" />
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Today</p>
        </div>
        {streak?.suggestedNext ? (
          <>
            <p className="text-sm text-text-secondary">Last: <span className="text-text-primary font-medium">{streak.lastSplitLabel}</span></p>
            <p className="text-lg font-bold mt-1">Suggested: {streak.suggestedNext}</p>
          </>
        ) : (
          <p className="text-sm text-text-secondary">Start your first session!</p>
        )}
        <Button className="mt-3 !h-11" onClick={() => navigate('/log')}>Start Session</Button>
      </Card>

      {/* Streak */}
      {streak && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Flame size={18} className="text-orange-400" />
              <p className="text-sm font-semibold">{streak.currentStreak} day streak</p>
            </div>
            <p className="text-xs text-text-muted">Best: {streak.longestStreak}</p>
          </div>
          {/* 7-day dots */}
          <div className="flex justify-between">
            {streak.last7Days.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <div className={`h-3 w-3 rounded-full ${day.worked ? 'bg-green-500' : 'bg-surface-600'}`} />
                <span className="text-[9px] text-text-muted">{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recent PRs */}
      {recentPRs.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Trophy size={16} className="text-yellow-400" />
            <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Recent PRs</p>
          </div>
          <div className="space-y-2">
            {recentPRs.map((pr) => (
              <Card key={pr.id} variant="flat" className="flex items-center justify-between">
                <p className="text-sm">{pr.exerciseName}</p>
                <Badge variant="warning">{pr.weightKg}kg × {pr.reps}</Badge>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {streak && (
        <div className="grid grid-cols-3 gap-3">
          <Card variant="flat" className="text-center">
            <p className="text-lg font-bold font-mono">{streak.thisWeekCount}</p>
            <p className="text-[10px] text-text-muted uppercase">This week</p>
          </Card>
          <Card variant="flat" className="text-center">
            <p className="text-lg font-bold font-mono">{streak.totalWorkouts}</p>
            <p className="text-[10px] text-text-muted uppercase">Total</p>
          </Card>
          <Card variant="flat" className="text-center">
            <p className="text-lg font-bold font-mono">{streak.daysSinceStart}</p>
            <p className="text-[10px] text-text-muted uppercase">Days in</p>
          </Card>
        </div>
      )}

      {/* Quick-add buttons */}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => navigate('/log')}>
          <Dumbbell size={16} /> Log Workout
        </Button>
        <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2" onClick={() => navigate('/learn')}>
          <BookOpen size={16} /> Save Learning
        </Button>
      </div>
    </div>
  )
}

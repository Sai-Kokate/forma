import { db } from '@/db'
import { format, subDays, differenceInCalendarDays } from 'date-fns'

export interface StreakData {
  currentStreak: number
  longestStreak: number
  thisWeekCount: number
  totalWorkouts: number
  last7Days: { date: string; worked: boolean }[]
  lastSplitLabel: string | null
  suggestedNext: string | null
  daysSinceStart: number
}

export async function getStreakData(): Promise<StreakData> {
  const sessions = await db.sessions.where('status').equals('completed').sortBy('sessionDate')
  const today = new Date()

  // Unique workout dates
  const workoutDates = new Set(sessions.map((s) => s.sessionDate))

  // Current streak
  let currentStreak = 0
  let d = today
  while (workoutDates.has(format(d, 'yyyy-MM-dd'))) {
    currentStreak++
    d = subDays(d, 1)
  }

  // Longest streak
  let longestStreak = 0
  let streak = 0
  const sortedDates = [...workoutDates].sort()
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0 || differenceInCalendarDays(new Date(sortedDates[i]), new Date(sortedDates[i - 1])) === 1) {
      streak++
    } else {
      streak = 1
    }
    longestStreak = Math.max(longestStreak, streak)
  }

  // This week count
  let thisWeekCount = 0
  for (let i = 0; i < 7; i++) {
    if (workoutDates.has(format(subDays(today, today.getDay() === 0 ? 6 - i : today.getDay() - 1 - i + (i > today.getDay() - 1 ? 7 : 0)), 'yyyy-MM-dd'))) {
      thisWeekCount++
    }
  }
  // Simpler: count sessions this week
  thisWeekCount = sessions.filter((s) => {
    const sd = new Date(s.sessionDate)
    return differenceInCalendarDays(today, sd) < 7
  }).length

  // Last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(today, 6 - i), 'yyyy-MM-dd')
    return { date, worked: workoutDates.has(date) }
  })

  // Suggested next split
  const lastSession = sessions[sessions.length - 1]
  const lastSplitLabel = lastSession?.splitLabel ?? null
  let suggestedNext: string | null = null
  if (lastSplitLabel) {
    const map: Record<string, string> = { Push: 'Pull', Pull: 'Legs', Legs: 'Push', Upper: 'Lower', Lower: 'Upper' }
    suggestedNext = map[lastSplitLabel] ?? null
  }

  // Days since start
  const firstSession = sessions[0]
  const daysSinceStart = firstSession ? differenceInCalendarDays(today, new Date(firstSession.sessionDate)) : 0

  return {
    currentStreak,
    longestStreak,
    thisWeekCount,
    totalWorkouts: sessions.length,
    last7Days,
    lastSplitLabel,
    suggestedNext,
    daysSinceStart,
  }
}

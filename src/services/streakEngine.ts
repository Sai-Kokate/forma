import { db } from '@/db'
import { format, subDays, differenceInCalendarDays } from 'date-fns'

export interface SuggestionData {
  activeProgramId: string | null
  activeProgramName: string | null
  suggestedSplitId: string | null
  suggestedSplitLabel: string | null
  suggestedTemplateId: string | null
  lastSplitLabel: string | null
  lastSessionDate: string | null
}

export async function getSuggestion(): Promise<SuggestionData> {
  const activeProgram = await db.programs.where('isActive').equals(1).first()
  if (!activeProgram) {
    return { activeProgramId: null, activeProgramName: null, suggestedSplitId: null, suggestedSplitLabel: null, suggestedTemplateId: null, lastSplitLabel: null, lastSessionDate: null }
  }

  const splits = await db.programSplits.where('programId').equals(activeProgram.id).sortBy('displayOrder')
  if (splits.length === 0) {
    return { activeProgramId: activeProgram.id, activeProgramName: activeProgram.name, suggestedSplitId: null, suggestedSplitLabel: null, suggestedTemplateId: null, lastSplitLabel: null, lastSessionDate: null }
  }

  // Find last completed session for this program
  const programSessions = await db.sessions
    .where('programId').equals(activeProgram.id)
    .filter(s => s.status === 'completed')
    .toArray()
  programSessions.sort((a, b) => b.sessionDate.localeCompare(a.sessionDate) || b.startedAt.localeCompare(a.startedAt))

  const lastSession = programSessions[0] ?? null
  let suggestedIndex = 0

  if (lastSession?.programSplitId) {
    const lastSplitIndex = splits.findIndex(s => s.id === lastSession.programSplitId)
    if (lastSplitIndex >= 0) {
      suggestedIndex = (lastSplitIndex + 1) % splits.length
    }
  }

  const suggested = splits[suggestedIndex]
  return {
    activeProgramId: activeProgram.id,
    activeProgramName: activeProgram.name,
    suggestedSplitId: suggested.id,
    suggestedSplitLabel: suggested.label,
    suggestedTemplateId: suggested.defaultTemplateId,
    lastSplitLabel: lastSession?.splitLabel ?? null,
    lastSessionDate: lastSession?.sessionDate ?? null,
  }
}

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
  const thisWeekCount = sessions.filter((s) => differenceInCalendarDays(today, new Date(s.sessionDate)) < 7).length

  // Last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(today, 6 - i), 'yyyy-MM-dd')
    return { date, worked: workoutDates.has(date) }
  })

  // Suggestion from active program
  const suggestion = await getSuggestion()

  // Days since start
  const firstSession = sessions[0]
  const daysSinceStart = firstSession ? differenceInCalendarDays(today, new Date(firstSession.sessionDate)) : 0

  return {
    currentStreak,
    longestStreak,
    thisWeekCount,
    totalWorkouts: sessions.length,
    last7Days,
    lastSplitLabel: suggestion.lastSplitLabel,
    suggestedNext: suggestion.suggestedSplitLabel,
    daysSinceStart,
  }
}

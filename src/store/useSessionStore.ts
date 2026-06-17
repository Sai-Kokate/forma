import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { db } from '@/db'
import { queueSync } from '@/services/syncEngine'
import { getTemplateExercises } from '@/services/templates'
import { getExerciseDefault, getLastPerformance } from '@/services/exerciseDefaults'
import { deleteProgressMedia, getMediaBySession } from '@/services/progressMedia'
import type { Exercise, EquipmentType, UUID, SessionStartSource } from '@/types'

interface ActiveSet {
  id: string
  setNumber: number
  weightKg: number
  reps: number
  completed: boolean
}

interface ActiveExercise {
  logId: string
  exerciseId: string | null
  exerciseName: string
  equipmentType: EquipmentType
  sets: ActiveSet[]
}

interface SessionState {
  sessionId: string | null
  splitLabel: string
  sessionDate: string
  programId: string | null
  programSplitId: string | null
  exercises: ActiveExercise[]
  startedAt: string | null
  isBackdated: boolean
  startSource: SessionStartSource
  restTimer: { running: boolean; secondsLeft: number; intervalId: number | null }

  startSession: (splitLabel?: string, startSource?: SessionStartSource) => void
  startFromTemplate: (templateId: string, opts?: { programId?: string; splitId?: string; splitLabel?: string; startSource?: SessionStartSource }) => Promise<void>
  setSessionDate: (date: string) => void
  setIsBackdated: (v: boolean) => void
  addExercise: (exercise: Exercise) => Promise<void>
  removeExercise: (logId: string) => void
  addSet: (logId: string) => void
  deleteSet: (logId: string, setId: string) => void
  updateSet: (logId: string, setId: string, data: Partial<Pick<ActiveSet, 'weightKg' | 'reps' | 'completed'>>) => void
  startRestTimer: (seconds?: number) => void
  stopRestTimer: () => void
  endSession: (durationOverride?: number) => Promise<string | null>
  discardSession: () => void
}

export const useSessionStore = create<SessionState>()(persist((set, get) => ({
  sessionId: null,
  splitLabel: '',
  sessionDate: new Date().toISOString().slice(0, 10),
  programId: null,
  programSplitId: null,
  exercises: [],
  startedAt: null,
  isBackdated: false,
  startSource: 'scratch',
  restTimer: { running: false, secondsLeft: 0, intervalId: null },

  startSession: (splitLabel = '', startSource = 'scratch') => {
    set({
      sessionId: crypto.randomUUID(),
      splitLabel,
      sessionDate: new Date().toISOString().slice(0, 10),
      programId: null,
      programSplitId: null,
      exercises: [],
      startedAt: new Date().toISOString(),
      isBackdated: false,
      startSource,
    })
  },

  setSessionDate: (date) => set({ sessionDate: date }),
  setIsBackdated: (v) => set({ isBackdated: v }),

  startFromTemplate: async (templateId, opts) => {
    const templateExercises = await getTemplateExercises(templateId)
    const template = await db.templates.get(templateId)
    const exercises: ActiveExercise[] = []

    for (const te of templateExercises) {
      const exercise = await db.exercises.get(te.exerciseId)
      const exerciseName = exercise?.name ?? 'Unknown'
      const lastPerf = await getLastPerformance(exerciseName)
      const userDefault = await getExerciseDefault(te.exerciseId, opts?.programId)
      const fallbackReps = te.defaultReps ?? userDefault?.reps ?? 0
      const fallbackWeight = te.defaultWeightKg ?? userDefault?.weightKg ?? 0

      let sets: ActiveSet[]
      if (lastPerf && lastPerf.sets.length > 0) {
        sets = lastPerf.sets.map((s, i) => ({
          id: crypto.randomUUID(),
          setNumber: i + 1,
          weightKg: s.weightKg,
          reps: s.reps,
          completed: false,
        }))
      } else {
        sets = Array.from({ length: te.defaultSets }, (_, i) => ({
          id: crypto.randomUUID(),
          setNumber: i + 1,
          weightKg: fallbackWeight,
          reps: fallbackReps,
          completed: false,
        }))
      }
      exercises.push({
        logId: crypto.randomUUID(),
        exerciseId: te.exerciseId,
        exerciseName,
        equipmentType: exercise?.defaultEquipment ?? 'barbell',
        sets,
      })
    }

    set({
      sessionId: crypto.randomUUID(),
      splitLabel: opts?.splitLabel ?? template?.name ?? '',
      programId: opts?.programId ?? null,
      programSplitId: opts?.splitId ?? null,
      exercises,
      startedAt: new Date().toISOString(),
      isBackdated: false,
      startSource: opts?.startSource ?? 'template',
    })
  },

  addExercise: async (exercise) => {
    const { programId } = get()
    const lastPerf = await getLastPerformance(exercise.name)
    const defaults = await getExerciseDefault(exercise.id, programId)
    const logId = crypto.randomUUID()

    let sets: ActiveSet[]
    if (lastPerf && lastPerf.sets.length > 0) {
      // Pre-fill from last session's performance
      sets = lastPerf.sets.map((s, i) => ({
        id: crypto.randomUUID(),
        setNumber: i + 1,
        weightKg: s.weightKg,
        reps: s.reps,
        completed: false,
      }))
    } else {
      const firstSet: ActiveSet = { id: crypto.randomUUID(), setNumber: 1, weightKg: defaults?.weightKg ?? 0, reps: defaults?.reps ?? 0, completed: false }
      sets = [firstSet]
    }

    set((s) => ({
      exercises: [...s.exercises, {
        logId,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        equipmentType: exercise.defaultEquipment,
        sets,
      }],
    }))
  },

  removeExercise: (logId) => {
    set((s) => ({ exercises: s.exercises.filter((e) => e.logId !== logId) }))
  },

  addSet: (logId) => {
    set((s) => ({
      exercises: s.exercises.map((ex) => {
        if (ex.logId !== logId) return ex
        const lastSet = ex.sets[ex.sets.length - 1]
        const num = ex.sets.length + 1
        return { ...ex, sets: [...ex.sets, { id: crypto.randomUUID(), setNumber: num, weightKg: lastSet?.weightKg ?? 0, reps: lastSet?.reps ?? 0, completed: false }] }
      }),
    }))
  },

  deleteSet: (logId, setId) => {
    set((s) => ({
      exercises: s.exercises.map((ex) => {
        if (ex.logId !== logId) return ex
        const filtered = ex.sets.filter((st) => st.id !== setId).map((st, i) => ({ ...st, setNumber: i + 1 }))
        return { ...ex, sets: filtered }
      }),
    }))
  },

  updateSet: (logId, setId, data) => {
    set((s) => ({
      exercises: s.exercises.map((ex) => {
        if (ex.logId !== logId) return ex
        return { ...ex, sets: ex.sets.map((st) => st.id === setId ? { ...st, ...data } : st) }
      }),
    }))
  },

  startRestTimer: (seconds = 90) => {
    const { restTimer } = get()
    if (restTimer.intervalId) clearInterval(restTimer.intervalId)
    const id = window.setInterval(() => {
      const { restTimer } = get()
      if (restTimer.secondsLeft <= 1) {
        clearInterval(restTimer.intervalId!)
        set({ restTimer: { running: false, secondsLeft: 0, intervalId: null } })
        if (navigator.vibrate) navigator.vibrate([100, 50, 100])
      } else {
        set({ restTimer: { ...restTimer, secondsLeft: restTimer.secondsLeft - 1 } })
      }
    }, 1000)
    set({ restTimer: { running: true, secondsLeft: seconds, intervalId: id } })
  },

  stopRestTimer: () => {
    const { restTimer } = get()
    if (restTimer.intervalId) clearInterval(restTimer.intervalId)
    set({ restTimer: { running: false, secondsLeft: 0, intervalId: null } })
  },

  endSession: async (durationOverride?: number) => {
    const { sessionId, splitLabel, sessionDate, exercises, startedAt, programId, programSplitId, isBackdated, startSource } = get()
    if (!sessionId || !startedAt) return null

    const now = new Date().toISOString()
    const start = new Date(startedAt)
    const duration = durationOverride ?? Math.round((Date.now() - start.getTime()) / 60000)

    const finalStartSource: SessionStartSource = isBackdated ? 'backdated' : startSource
    const sessionStartedAt = isBackdated ? `${sessionDate}T00:00:00.000Z` : startedAt
    const sessionCompletedAt = isBackdated ? `${sessionDate}T00:00:00.000Z` : now

    const sessionRecord = {
      id: sessionId,
      userId: '',
      programId,
      programSplitId,
      templateUsedId: null,
      sessionDate,
      splitLabel,
      sessionType: 'strength' as const,
      startSource: finalStartSource,
      durationMinutes: duration,
      energyLevel: null,
      rating: null,
      notes: null,
      gymLocation: null,
      startedAt: sessionStartedAt,
      completedAt: sessionCompletedAt,
      status: 'completed' as const,
      synced: false,
    }
    await db.sessions.add(sessionRecord)
    await queueSync('sessions', 'INSERT', sessionId, sessionRecord as unknown as Record<string, unknown>)

    for (let i = 0; i < exercises.length; i++) {
      const ex = exercises[i]
      const logRecord = {
        id: ex.logId,
        sessionId,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        equipmentType: ex.equipmentType,
        orderIndex: i,
        notes: null,
      }
      await db.exercisesLog.add(logRecord)
      await queueSync('exercises_log', 'INSERT', ex.logId, logRecord as unknown as Record<string, unknown>)
      for (const s of ex.sets) {
        if (!s.completed) continue
        const setRecord = {
          id: s.id,
          exerciseLogId: ex.logId,
          setNumber: s.setNumber,
          isWarmup: false,
          weightKg: s.weightKg,
          reps: s.reps,
          rpe: null,
          rir: null,
          completed: true,
          notes: null,
          loggedAt: now,
        }
        await db.setsLog.add(setRecord)
        await queueSync('sets_log', 'INSERT', s.id, setRecord as unknown as Record<string, unknown>)
      }
    }

    set({ sessionId: null, splitLabel: '', sessionDate: new Date().toISOString().slice(0, 10), programId: null, programSplitId: null, exercises: [], startedAt: null, isBackdated: false, startSource: 'scratch', restTimer: { running: false, secondsLeft: 0, intervalId: null } })
    return sessionId as UUID
  },

  discardSession: () => {
    const { restTimer } = get()
    if (restTimer.intervalId) clearInterval(restTimer.intervalId)
    set({ sessionId: null, splitLabel: '', sessionDate: new Date().toISOString().slice(0, 10), programId: null, programSplitId: null, exercises: [], startedAt: null, isBackdated: false, startSource: 'scratch', restTimer: { running: false, secondsLeft: 0, intervalId: null } })
  },
}), {
  name: 'forma-active-session',
  partialize: (state) => ({
    sessionId: state.sessionId,
    splitLabel: state.splitLabel,
    sessionDate: state.sessionDate,
    programId: state.programId,
    programSplitId: state.programSplitId,
    exercises: state.exercises,
    startedAt: state.startedAt,
    isBackdated: state.isBackdated,
    startSource: state.startSource,
  }),
}))

// ── Hard delete a completed session + cascade ──────────────────────
export async function deleteSession(sessionId: string): Promise<void> {
  // Delete sets
  const logs = await db.exercisesLog.where('sessionId').equals(sessionId).toArray()
  for (const log of logs) {
    const sets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
    for (const s of sets) {
      await db.setsLog.delete(s.id)
      await queueSync('sets_log', 'DELETE', s.id, {})
    }
    await db.exercisesLog.delete(log.id)
    await queueSync('exercises_log', 'DELETE', log.id, {})
  }

  // Delete cardio
  const cardio = await db.cardioLog.where('sessionId').equals(sessionId).toArray()
  for (const c of cardio) {
    await db.cardioLog.delete(c.id)
    await queueSync('cardio_log', 'DELETE', c.id, {})
  }

  // Delete associated media
  const media = await getMediaBySession(sessionId)
  for (const m of media) {
    await deleteProgressMedia(m.id)
  }

  // Delete session media (legacy)
  const sessionMedia = await db.sessionMedia.where('sessionId').equals(sessionId).toArray()
  for (const sm of sessionMedia) {
    await db.sessionMedia.delete(sm.id)
    await queueSync('session_media', 'DELETE', sm.id, {})
  }

  // Delete PRs linked to this session
  const prs = await db.personalRecords.where('sessionId').equals(sessionId).toArray()
  for (const pr of prs) {
    await db.personalRecords.delete(pr.id)
    await queueSync('personal_records', 'DELETE', pr.id, {})
  }

  // Delete session
  await db.sessions.delete(sessionId)
  await queueSync('sessions', 'DELETE', sessionId, {})
}

import { create } from 'zustand'
import { db } from '@/db'
import { getTemplateExercises } from '@/services/templates'
import type { Exercise, EquipmentType, UUID } from '@/types'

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
  exercises: ActiveExercise[]
  startedAt: string | null
  restTimer: { running: boolean; secondsLeft: number; intervalId: number | null }

  startSession: (splitLabel?: string) => void
  startFromTemplate: (templateId: string) => Promise<void>
  addExercise: (exercise: Exercise) => void
  removeExercise: (logId: string) => void
  addSet: (logId: string) => void
  updateSet: (logId: string, setId: string, data: Partial<Pick<ActiveSet, 'weightKg' | 'reps' | 'completed'>>) => void
  startRestTimer: (seconds?: number) => void
  stopRestTimer: () => void
  endSession: () => Promise<string | null>
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessionId: null,
  splitLabel: '',
  exercises: [],
  startedAt: null,
  restTimer: { running: false, secondsLeft: 0, intervalId: null },

  startSession: (splitLabel = '') => {
    set({
      sessionId: crypto.randomUUID(),
      splitLabel,
      exercises: [],
      startedAt: new Date().toISOString(),
    })
  },

  startFromTemplate: async (templateId) => {
    const templateExercises = await getTemplateExercises(templateId)
    const template = await db.templates.get(templateId)
    const exercises: ActiveExercise[] = []

    for (const te of templateExercises) {
      const exercise = await db.exercises.get(te.exerciseId)
      const sets: ActiveSet[] = Array.from({ length: te.defaultSets }, (_, i) => ({
        id: crypto.randomUUID(),
        setNumber: i + 1,
        weightKg: te.defaultWeightKg ?? 0,
        reps: te.defaultReps ?? 0,
        completed: false,
      }))
      exercises.push({
        logId: crypto.randomUUID(),
        exerciseId: te.exerciseId,
        exerciseName: exercise?.name ?? 'Unknown',
        equipmentType: exercise?.defaultEquipment ?? 'barbell',
        sets,
      })
    }

    set({
      sessionId: crypto.randomUUID(),
      splitLabel: template?.name ?? '',
      exercises,
      startedAt: new Date().toISOString(),
    })
  },

  addExercise: (exercise) => {
    const logId = crypto.randomUUID()
    const firstSet: ActiveSet = { id: crypto.randomUUID(), setNumber: 1, weightKg: 0, reps: 0, completed: false }
    set((s) => ({
      exercises: [...s.exercises, {
        logId,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        equipmentType: exercise.defaultEquipment,
        sets: [firstSet],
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
        const num = ex.sets.length + 1
        return { ...ex, sets: [...ex.sets, { id: crypto.randomUUID(), setNumber: num, weightKg: 0, reps: 0, completed: false }] }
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

  endSession: async () => {
    const { sessionId, splitLabel, exercises, startedAt } = get()
    if (!sessionId || !startedAt) return null

    const now = new Date().toISOString()
    const start = new Date(startedAt)
    const duration = Math.round((Date.now() - start.getTime()) / 60000)

    // Save session
    await db.sessions.add({
      id: sessionId,
      userId: '',
      programId: null,
      programSplitId: null,
      templateUsedId: null,
      sessionDate: startedAt.slice(0, 10),
      splitLabel,
      sessionType: 'strength',
      startSource: 'scratch',
      durationMinutes: duration,
      energyLevel: null,
      rating: null,
      notes: null,
      gymLocation: null,
      startedAt,
      completedAt: now,
      status: 'completed',
      synced: false,
    })

    // Save exercise logs + sets
    for (let i = 0; i < exercises.length; i++) {
      const ex = exercises[i]
      await db.exercisesLog.add({
        id: ex.logId,
        sessionId,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        equipmentType: ex.equipmentType,
        orderIndex: i,
        notes: null,
      })
      for (const s of ex.sets) {
        if (!s.completed) continue
        await db.setsLog.add({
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
        })
      }
    }

    // Reset store
    set({ sessionId: null, splitLabel: '', exercises: [], startedAt: null, restTimer: { running: false, secondsLeft: 0, intervalId: null } })
    return sessionId as UUID
  },
}))

import { db } from '@/db'
import { queueSync } from './syncEngine'
import { supabase } from '@/lib/supabase'
import type { ExerciseDefault } from '@/types'

const GLOBAL_KEY = '__global__'

/**
 * Get the effective default reps/weight for an exercise.
 * Priority: program-specific > exercise-level > global
 */
export async function getExerciseDefault(exerciseId: string, programId?: string | null): Promise<{ reps: number; weightKg: number | null } | null> {
  // Program-specific default
  if (programId) {
    const programDefault = await db.exerciseDefaults
      .where('exerciseId').equals(exerciseId)
      .filter(d => d.programId === programId)
      .first()
    if (programDefault) return { reps: programDefault.defaultReps, weightKg: programDefault.defaultWeightKg }
  }

  // Exercise-level default (no program)
  const exerciseDefault = await db.exerciseDefaults
    .where('exerciseId').equals(exerciseId)
    .filter(d => d.programId === null)
    .first()
  if (exerciseDefault) return { reps: exerciseDefault.defaultReps, weightKg: exerciseDefault.defaultWeightKg }

  // Global default (no exercise, no program)
  const globalDefault = await db.exerciseDefaults
    .where('exerciseId').equals(GLOBAL_KEY)
    .first()
  if (globalDefault) return { reps: globalDefault.defaultReps, weightKg: globalDefault.defaultWeightKg }

  return null
}

export async function setExerciseDefault(opts: {
  exerciseId: string | null
  programId: string | null
  defaultReps: number
  defaultWeightKg: number | null
}): Promise<void> {
  const exerciseId = opts.exerciseId ?? GLOBAL_KEY
  const programId = opts.programId ?? null

  const existing = await db.exerciseDefaults
    .where('exerciseId').equals(exerciseId)
    .filter(d => d.programId === programId)
    .first()

  if (existing) {
    await db.exerciseDefaults.update(existing.id, { defaultReps: opts.defaultReps, defaultWeightKg: opts.defaultWeightKg })
    await queueSync('exercise_defaults', 'UPDATE', existing.id, { defaultReps: opts.defaultReps, defaultWeightKg: opts.defaultWeightKg })
  } else {
    const { data: { user } } = await supabase.auth.getUser()
    const record: ExerciseDefault = {
      id: crypto.randomUUID(),
      userId: user?.id ?? '',
      exerciseId,
      programId,
      defaultReps: opts.defaultReps,
      defaultWeightKg: opts.defaultWeightKg,
      createdAt: new Date().toISOString(),
    }
    await db.exerciseDefaults.add(record)
    await queueSync('exercise_defaults', 'INSERT', record.id, record as unknown as Record<string, unknown>)
  }
}

export async function getGlobalDefaultReps(): Promise<number | null> {
  const d = await db.exerciseDefaults.where('exerciseId').equals(GLOBAL_KEY).first()
  return d?.defaultReps ?? null
}

export async function getAllExerciseDefaults(): Promise<ExerciseDefault[]> {
  return db.exerciseDefaults.toArray()
}

export async function getLastPerformance(exerciseName: string): Promise<{ sets: { weightKg: number; reps: number }[] } | null> {
  // Find the most recent exercise log for this exercise
  const logs = await db.exercisesLog.where('exerciseName').equals(exerciseName).toArray()
  if (logs.length === 0) return null

  // Get session dates to find the most recent one
  const logsWithDate = await Promise.all(logs.map(async (log) => {
    const session = await db.sessions.get(log.sessionId)
    return { log, date: session?.sessionDate ?? '' }
  }))

  logsWithDate.sort((a, b) => b.date.localeCompare(a.date))
  const latest = logsWithDate[0]
  if (!latest) return null

  const sets = await db.setsLog.where('exerciseLogId').equals(latest.log.id).sortBy('setNumber')
  const completedSets = sets.filter(s => s.completed)
  if (completedSets.length === 0) return null

  return { sets: completedSets.map(s => ({ weightKg: s.weightKg, reps: s.reps })) }
}

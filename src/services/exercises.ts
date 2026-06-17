import { db } from '@/db'
import { queueSync } from './syncEngine'
import type { Exercise, MuscleGroup } from '@/types'

export async function searchExercises(query: string): Promise<Exercise[]> {
  if (!query.trim()) return db.exercises.toArray()
  const q = query.toLowerCase()
  return db.exercises.filter((e) => e.name.toLowerCase().includes(q) || e.canonicalName.includes(q)).toArray()
}

export async function filterByMuscle(muscle: MuscleGroup): Promise<Exercise[]> {
  return db.exercises.where('primaryMuscles').equals(muscle).toArray()
}

export async function addCustomExercise(exercise: Omit<Exercise, 'id' | 'createdAt' | 'isCustom' | 'source'>): Promise<Exercise> {
  const record: Exercise = {
    ...exercise,
    id: crypto.randomUUID(),
    isCustom: true,
    source: 'user_added',
    createdAt: new Date().toISOString(),
  }
  await db.exercises.add(record)
  await queueSync('exercises', 'INSERT', record.id, record as unknown as Record<string, unknown>)
  return record
}

export async function deleteCustomExercise(id: string): Promise<void> {
  const exercise = await db.exercises.get(id)
  if (!exercise || !exercise.isCustom) return // Only allow deleting user-created exercises
  await db.exercises.delete(id)
  await queueSync('exercises', 'DELETE', id, {})
}

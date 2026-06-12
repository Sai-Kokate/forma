import { db } from '@/db'
import { seedExercises } from '@/db/seed'
import type { Exercise, MuscleGroup } from '@/types'

let initialized = false

async function ensureSeeded() {
  if (initialized) return
  await seedExercises()
  initialized = true
}

export async function searchExercises(query: string): Promise<Exercise[]> {
  await ensureSeeded()
  if (!query.trim()) return db.exercises.toArray()
  const q = query.toLowerCase()
  return db.exercises.filter((e) => e.name.toLowerCase().includes(q) || e.canonicalName.includes(q)).toArray()
}

export async function filterByMuscle(muscle: MuscleGroup): Promise<Exercise[]> {
  await ensureSeeded()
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
  return record
}

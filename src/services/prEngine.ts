import { db } from '@/db'
import { queueSync } from './syncEngine'
import { supabase } from '@/lib/supabase'
import type { PersonalRecord, UUID } from '@/types'

export interface PRResult {
  exerciseName: string
  weightKg: number
  reps: number
  estimated1RM: number
  isPR: boolean
  previousBest: number | null
}

function calculateEst1RM(weight: number, reps: number): number {
  if (reps === 1) return weight
  return Math.round((weight * (1 + reps / 30)) * 10) / 10 // Epley
}

export async function checkPR(exerciseName: string, weightKg: number, reps: number, sessionId: UUID): Promise<PRResult> {
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id ?? ''
  const est1RM = calculateEst1RM(weightKg, reps)

  const existing = await db.personalRecords
    .where('[userId+exerciseName]')
    .equals([userId, exerciseName])
    .first()

  const previousBest = existing?.estimated1RM ?? null
  const isPR = !existing || est1RM > existing.estimated1RM

  if (isPR) {
    const now = new Date().toISOString()
    const record: PersonalRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      userId,
      sessionId,
      exerciseName,
      weightKg,
      reps,
      estimated1RM: est1RM,
      achievedDate: now.slice(0, 10),
      createdAt: now,
    }

    if (existing) {
      await db.personalRecords.update(existing.id, record)
      await queueSync('personal_records', 'UPDATE', existing.id, record as unknown as Record<string, unknown>)
    } else {
      await db.personalRecords.add(record)
      await queueSync('personal_records', 'INSERT', record.id, record as unknown as Record<string, unknown>)
    }
  }

  return { exerciseName, weightKg, reps, estimated1RM: est1RM, isPR, previousBest }
}

export async function checkSessionPRs(sessionId: UUID): Promise<PRResult[]> {
  const logs = await db.exercisesLog.where('sessionId').equals(sessionId).toArray()
  const results: PRResult[] = []

  for (const log of logs) {
    const sets = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
    for (const set of sets) {
      if (!set.completed || set.weightKg === 0) continue
      const result = await checkPR(log.exerciseName, set.weightKg, set.reps, sessionId)
      if (result.isPR) results.push(result)
    }
  }

  return results
}

export async function deletePR(id: string): Promise<void> {
  await db.personalRecords.delete(id)
  await queueSync('personal_records', 'DELETE', id, {})
}

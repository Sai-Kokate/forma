import { db } from '@/db'
import type { Program, ProgramSplit } from '@/types'

export async function getPrograms(): Promise<Program[]> {
  return db.programs.toArray()
}

export async function getActiveProgram(): Promise<Program | null> {
  return (await db.programs.where('isActive').equals(1).first()) ?? null
}

export async function createProgram(name: string, description?: string): Promise<Program> {
  const now = new Date().toISOString()
  const program: Program = {
    id: crypto.randomUUID(),
    userId: '',
    name,
    description: description ?? null,
    isActive: false,
    startedAt: now.slice(0, 10),
    pausedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  await db.programs.add(program)
  return program
}

export async function setActiveProgram(programId: string): Promise<void> {
  const all = await db.programs.toArray()
  for (const p of all) {
    if (p.id === programId) {
      await db.programs.update(p.id, { isActive: true, pausedAt: null })
    } else if (p.isActive) {
      await db.programs.update(p.id, { isActive: false, pausedAt: new Date().toISOString() })
    }
  }
}

export async function deleteProgram(id: string): Promise<void> {
  await db.programSplits.where('programId').equals(id).delete()
  await db.programs.delete(id)
}

export async function getProgramSplits(programId: string): Promise<ProgramSplit[]> {
  return db.programSplits.where('programId').equals(programId).sortBy('displayOrder')
}

export async function addSplit(programId: string, label: string): Promise<ProgramSplit> {
  const count = await db.programSplits.where('programId').equals(programId).count()
  const split: ProgramSplit = {
    id: crypto.randomUUID(),
    programId,
    label,
    notes: null,
    displayOrder: count,
    defaultTemplateId: null,
  }
  await db.programSplits.add(split)
  return split
}

export async function deleteSplit(id: string): Promise<void> {
  await db.programSplits.delete(id)
}

export async function attachTemplate(splitId: string, templateId: string | null): Promise<void> {
  await db.programSplits.update(splitId, { defaultTemplateId: templateId })
}

import { db } from '@/db'
import { queueSync } from './syncEngine'
import { supabase } from '@/lib/supabase'
import type { Program, ProgramSplit } from '@/types'

async function getUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id ?? ''
}

export async function getPrograms(): Promise<Program[]> {
  return db.programs.toArray()
}

export async function getActiveProgram(): Promise<Program | null> {
  return (await db.programs.where('isActive').equals(1).first()) ?? null
}

export async function createProgram(name: string, description?: string): Promise<Program> {
  const userId = await getUserId()
  const now = new Date().toISOString()
  const program: Program = {
    id: crypto.randomUUID(),
    userId,
    name,
    description: description ?? null,
    isActive: false,
    startedAt: now.slice(0, 10),
    pausedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  await db.programs.add(program)
  await queueSync('programs', 'INSERT', program.id, program as unknown as Record<string, unknown>)
  return program
}

export async function setActiveProgram(programId: string): Promise<void> {
  const all = await db.programs.toArray()
  for (const p of all) {
    if (p.id === programId) {
      await db.programs.update(p.id, { isActive: true, pausedAt: null })
      await queueSync('programs', 'UPDATE', p.id, { isActive: true, pausedAt: null })
    } else if (p.isActive) {
      const pausedAt = new Date().toISOString()
      await db.programs.update(p.id, { isActive: false, pausedAt })
      await queueSync('programs', 'UPDATE', p.id, { isActive: false, pausedAt })
    }
  }
}

export async function deleteProgram(id: string): Promise<void> {
  const splits = await db.programSplits.where('programId').equals(id).toArray()
  for (const split of splits) {
    if (split.defaultTemplateId) {
      const texs = await db.templateExercises.where('templateId').equals(split.defaultTemplateId).toArray()
      for (const te of texs) {
        await db.templateExercises.delete(te.id)
        await queueSync('template_exercises', 'DELETE', te.id, {})
      }
      await db.templates.delete(split.defaultTemplateId)
      await queueSync('templates', 'DELETE', split.defaultTemplateId, {})
    }
    await db.programSplits.delete(split.id)
    await queueSync('program_splits', 'DELETE', split.id, {})
  }
  await db.programs.delete(id)
  await queueSync('programs', 'DELETE', id, {})
}

export async function renameProgram(id: string, name: string): Promise<void> {
  const updatedAt = new Date().toISOString()
  await db.programs.update(id, { name, updatedAt })
  await queueSync('programs', 'UPDATE', id, { name, updatedAt })
}

export async function duplicateProgram(id: string): Promise<Program> {
  const userId = await getUserId()
  const source = await db.programs.get(id)
  if (!source) throw new Error('Program not found')
  const now = new Date().toISOString()
  const newId = crypto.randomUUID()

  const program: Program = {
    ...source,
    id: newId,
    userId,
    name: `${source.name} (Copy)`,
    isActive: false,
    createdAt: now,
    updatedAt: now,
  }
  await db.programs.add(program)
  await queueSync('programs', 'INSERT', program.id, program as unknown as Record<string, unknown>)

  const splits = await db.programSplits.where('programId').equals(id).sortBy('displayOrder')
  for (const split of splits) {
    const newSplitId = crypto.randomUUID()
    let newTemplateId: string | null = null

    if (split.defaultTemplateId) {
      newTemplateId = crypto.randomUUID()
      const template = await db.templates.get(split.defaultTemplateId)
      if (template) {
        const newTemplate = { ...template, id: newTemplateId, userId, programSplitId: newSplitId, createdAt: now, updatedAt: now }
        await db.templates.add(newTemplate)
        await queueSync('templates', 'INSERT', newTemplateId, newTemplate as unknown as Record<string, unknown>)
        const exercises = await db.templateExercises.where('templateId').equals(split.defaultTemplateId).toArray()
        for (const te of exercises) {
          const newTe = { ...te, id: crypto.randomUUID(), templateId: newTemplateId }
          await db.templateExercises.add(newTe)
          await queueSync('template_exercises', 'INSERT', newTe.id, newTe as unknown as Record<string, unknown>)
        }
      }
    }

    const newSplit = { ...split, id: newSplitId, programId: newId, defaultTemplateId: newTemplateId }
    await db.programSplits.add(newSplit)
    await queueSync('program_splits', 'INSERT', newSplitId, newSplit as unknown as Record<string, unknown>)
  }

  return program
}

export async function getProgramSplits(programId: string): Promise<ProgramSplit[]> {
  return db.programSplits.where('programId').equals(programId).sortBy('displayOrder')
}

export async function addSplit(programId: string, label: string): Promise<ProgramSplit> {
  const userId = await getUserId()
  const count = await db.programSplits.where('programId').equals(programId).count()
  const now = new Date().toISOString()
  const templateId = crypto.randomUUID()
  const splitId = crypto.randomUUID()

  const template = {
    id: templateId,
    userId,
    programSplitId: splitId,
    name: label,
    isPinned: false,
    createdAt: now,
    updatedAt: now,
  }
  await db.templates.add(template)
  await queueSync('templates', 'INSERT', templateId, template as unknown as Record<string, unknown>)

  const split: ProgramSplit = {
    id: splitId,
    programId,
    label,
    notes: null,
    displayOrder: count,
    defaultTemplateId: templateId,
  }
  await db.programSplits.add(split)
  await queueSync('program_splits', 'INSERT', splitId, split as unknown as Record<string, unknown>)
  return split
}

export async function deleteSplit(id: string): Promise<void> {
  await db.programSplits.delete(id)
  await queueSync('program_splits', 'DELETE', id, {})
}

export async function attachTemplate(splitId: string, templateId: string | null): Promise<void> {
  await db.programSplits.update(splitId, { defaultTemplateId: templateId })
  await queueSync('program_splits', 'UPDATE', splitId, { defaultTemplateId: templateId })
}

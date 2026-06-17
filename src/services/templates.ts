import { db } from '@/db'
import { queueSync } from './syncEngine'
import { supabase } from '@/lib/supabase'
import type { Template, TemplateExercise } from '@/types'

async function getUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id ?? ''
}

export async function getTemplates(): Promise<Template[]> {
  return db.templates.toArray()
}

export async function createTemplate(name: string, exercises: Omit<TemplateExercise, 'id' | 'templateId'>[]): Promise<Template> {
  const userId = await getUserId()
  const now = new Date().toISOString()
  const template: Template = {
    id: crypto.randomUUID(),
    userId,
    programSplitId: null,
    name,
    isPinned: false,
    createdAt: now,
    updatedAt: now,
  }
  await db.templates.add(template)
  await queueSync('templates', 'INSERT', template.id, template as unknown as Record<string, unknown>)

  for (const ex of exercises) {
    const te = { ...ex, id: crypto.randomUUID(), templateId: template.id }
    await db.templateExercises.add(te)
    await queueSync('template_exercises', 'INSERT', te.id, te as unknown as Record<string, unknown>)
  }
  return template
}

export async function deleteTemplate(id: string): Promise<void> {
  const texs = await db.templateExercises.where('templateId').equals(id).toArray()
  for (const te of texs) {
    await db.templateExercises.delete(te.id)
    await queueSync('template_exercises', 'DELETE', te.id, {})
  }
  await db.templates.delete(id)
  await queueSync('templates', 'DELETE', id, {})
}

export async function renameTemplate(id: string, name: string): Promise<void> {
  const updatedAt = new Date().toISOString()
  await db.templates.update(id, { name, updatedAt })
  await queueSync('templates', 'UPDATE', id, { name, updatedAt })
}

export async function duplicateTemplate(id: string): Promise<Template> {
  const userId = await getUserId()
  const source = await db.templates.get(id)
  if (!source) throw new Error('Template not found')
  const now = new Date().toISOString()
  const newId = crypto.randomUUID()

  const template: Template = { ...source, id: newId, userId, name: `${source.name} (Copy)`, programSplitId: null, createdAt: now, updatedAt: now }
  await db.templates.add(template)
  await queueSync('templates', 'INSERT', template.id, template as unknown as Record<string, unknown>)

  const exercises = await db.templateExercises.where('templateId').equals(id).toArray()
  for (const te of exercises) {
    const newTe = { ...te, id: crypto.randomUUID(), templateId: newId }
    await db.templateExercises.add(newTe)
    await queueSync('template_exercises', 'INSERT', newTe.id, newTe as unknown as Record<string, unknown>)
  }
  return template
}

export async function getTemplateExercises(templateId: string): Promise<TemplateExercise[]> {
  return db.templateExercises.where('templateId').equals(templateId).sortBy('orderIndex')
}

export async function addExerciseToTemplate(templateId: string, exerciseId: string, opts?: { sets?: number; reps?: number }): Promise<void> {
  const count = await db.templateExercises.where('templateId').equals(templateId).count()
  const te = {
    id: crypto.randomUUID(),
    templateId,
    exerciseId,
    orderIndex: count,
    defaultSets: opts?.sets ?? 3,
    defaultWeightKg: null,
    defaultReps: opts?.reps ?? 10,
    notes: null,
  }
  await db.templateExercises.add(te)
  await queueSync('template_exercises', 'INSERT', te.id, te as unknown as Record<string, unknown>)
}

export async function removeExerciseFromTemplate(templateExerciseId: string): Promise<void> {
  await db.templateExercises.delete(templateExerciseId)
  await queueSync('template_exercises', 'DELETE', templateExerciseId, {})
}

export async function saveSessionAsTemplate(name: string, sessionId: string): Promise<Template> {
  const logs = await db.exercisesLog.where('sessionId').equals(sessionId).sortBy('orderIndex')
  const exercises: Omit<TemplateExercise, 'id' | 'templateId'>[] = logs.map((log, i) => ({
    exerciseId: log.exerciseId ?? '',
    orderIndex: i,
    defaultSets: 3,
    defaultWeightKg: null,
    defaultReps: null,
    notes: null,
  }))
  return createTemplate(name, exercises)
}

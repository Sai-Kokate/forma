import { db } from '@/db'
import type { Template, TemplateExercise } from '@/types'

export async function getTemplates(): Promise<Template[]> {
  return db.templates.toArray()
}

export async function createTemplate(name: string, exercises: Omit<TemplateExercise, 'id' | 'templateId'>[]): Promise<Template> {
  const now = new Date().toISOString()
  const template: Template = {
    id: crypto.randomUUID(),
    userId: '',
    programSplitId: null,
    name,
    isPinned: false,
    createdAt: now,
    updatedAt: now,
  }
  await db.templates.add(template)

  for (const ex of exercises) {
    await db.templateExercises.add({
      ...ex,
      id: crypto.randomUUID(),
      templateId: template.id,
    })
  }
  return template
}

export async function deleteTemplate(id: string): Promise<void> {
  await db.templateExercises.where('templateId').equals(id).delete()
  await db.templates.delete(id)
}

export async function getTemplateExercises(templateId: string): Promise<TemplateExercise[]> {
  return db.templateExercises.where('templateId').equals(templateId).sortBy('orderIndex')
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

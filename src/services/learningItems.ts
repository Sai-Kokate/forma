import { db } from '@/db'
import { queueSync } from './syncEngine'
import type { LearningItem, BodyPartTag } from '@/types'

export async function addLearningItem(item: LearningItem): Promise<void> {
  await db.learningItems.add(item)
  await queueSync('learning_items', 'INSERT', item.id, item as unknown as Record<string, unknown>)
}

export async function getLearningItems(filter?: { bodyPart?: BodyPartTag }): Promise<LearningItem[]> {
  if (filter?.bodyPart) {
    return db.learningItems.where('bodyPartTags').equals(filter.bodyPart).reverse().sortBy('savedAt')
  }
  return db.learningItems.orderBy('savedAt').reverse().toArray()
}

export async function deleteLearningItem(id: string): Promise<void> {
  await db.learningItems.delete(id)
  await queueSync('learning_items', 'DELETE', id, {})
}

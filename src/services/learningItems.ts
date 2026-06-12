import { db } from '@/db'
import type { LearningItem, BodyPartTag } from '@/types'

export async function addLearningItem(item: LearningItem): Promise<void> {
  await db.learningItems.add(item)
}

export async function getLearningItems(filter?: { bodyPart?: BodyPartTag }): Promise<LearningItem[]> {
  let items: LearningItem[]

  if (filter?.bodyPart) {
    items = await db.learningItems
      .where('bodyPartTags')
      .equals(filter.bodyPart)
      .reverse()
      .sortBy('savedAt')
  } else {
    items = await db.learningItems
      .orderBy('savedAt')
      .reverse()
      .toArray()
  }

  return items
}

export async function deleteLearningItem(id: string): Promise<void> {
  await db.learningItems.delete(id)
}

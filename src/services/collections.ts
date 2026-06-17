import { db } from '@/db'
import { queueSync } from './syncEngine'
import type { Collection } from '@/types'

export async function getCollections(): Promise<Collection[]> {
  return db.collections.toArray()
}

export async function createCollection(name: string): Promise<Collection> {
  const collection: Collection = {
    id: crypto.randomUUID(),
    userId: '',
    name,
    description: null,
    itemCount: 0,
    createdAt: new Date().toISOString(),
  }
  await db.collections.add(collection)
  await queueSync('collections', 'INSERT', collection.id, collection as unknown as Record<string, unknown>)
  return collection
}

export async function deleteCollection(id: string): Promise<void> {
  await db.collectionItems.where('collectionId').equals(id).delete()
  await db.collections.delete(id)
  await queueSync('collections', 'DELETE', id, {})
}

export async function addItemToCollection(collectionId: string, learningItemId: string): Promise<void> {
  const existing = await db.collectionItems.get([collectionId, learningItemId])
  if (existing) return
  const count = await db.collectionItems.where('collectionId').equals(collectionId).count()
  await db.collectionItems.add({ collectionId, learningItemId, orderIndex: count })
  await db.collections.update(collectionId, { itemCount: count + 1 })
  await queueSync('collection_items', 'INSERT', `${collectionId}:${learningItemId}`, { collectionId, learningItemId, orderIndex: count })
}

export async function removeItemFromCollection(collectionId: string, learningItemId: string): Promise<void> {
  await db.collectionItems.delete([collectionId, learningItemId])
  const count = await db.collectionItems.where('collectionId').equals(collectionId).count()
  await db.collections.update(collectionId, { itemCount: count })
  await queueSync('collection_items', 'DELETE', `${collectionId}:${learningItemId}`, { collectionId, learningItemId })
}

export async function getCollectionItems(collectionId: string): Promise<string[]> {
  const items = await db.collectionItems.where('collectionId').equals(collectionId).toArray()
  return items.map((i) => i.learningItemId)
}

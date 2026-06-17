import { seedExercises } from './seed'
import { seedPrograms } from './seedPrograms'

let initPromise: Promise<void> | null = null

export async function initDatabase() {
  if (!initPromise) {
    initPromise = (async () => {
      await seedExercises()
      await seedPrograms()
    })()
  }
  return initPromise
}

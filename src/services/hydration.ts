import { db } from '@/db'
import { supabase } from '@/lib/supabase'
import { queueSync } from './syncEngine'

/**
 * Hydrates IndexedDB with user data from Supabase.
 * Called after login/signup to ensure local cache matches server.
 * Only fetches data that belongs to the current user.
 * Global/seeded data (exercises, programs with no user_id) is handled by seedExercises/seedPrograms.
 */
export async function hydrateUserData(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await Promise.all([
    hydrateSessions(user.id),
    hydrateExerciseLogs(user.id),
    hydrateSetLogs(user.id),
    hydratePersonalRecords(user.id),
    hydrateBodyStats(user.id),
    hydrateLearningItems(user.id),
    hydrateCollections(user.id),
    hydrateProgressMedia(user.id),
    hydrateUserPrograms(user.id),
    hydrateExerciseDefaults(user.id),
  ])

  // Backfill any local records that were never synced (userId was empty)
  await backfillUnsyncedRecords(user.id)
}

// ── Helper: fetch and merge ─────────────────────────────────────────
function toCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
}

function convertRow(row: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    result[toCamel(key)] = value
  }
  return result
}

async function fetchAndMerge<T extends { id: string }>(
  table: string,
  dexieTable: { get: (id: string) => Promise<T | undefined>; put: (item: T) => Promise<unknown>; toArray: () => Promise<T[]>; delete: (id: string) => Promise<void> },
  filter?: { column: string; value: string },
): Promise<void> {
  let query = supabase.from(table).select('*')
  if (filter) query = query.eq(filter.column, filter.value)

  const { data, error } = await query
  if (error) {
    console.warn(`[Hydration] Failed to fetch ${table}:`, error.message)
    return
  }
  if (!data) return

  const remoteIds = new Set<string>()

  for (const row of data) {
    const converted = convertRow(row as Record<string, unknown>) as unknown as T
    remoteIds.add(converted.id)
    await dexieTable.put(converted)
  }

  // Remove local records that no longer exist in remote (deleted on another device)
  const localRecords = await dexieTable.toArray()
  for (const local of localRecords) {
    if (!remoteIds.has(local.id)) {
      await dexieTable.delete(local.id)
    }
  }
}

// ── Per-table hydrators ─────────────────────────────────────────────
async function hydrateSessions(userId: string) {
  const { data, error } = await supabase.from('sessions').select('*').eq('user_id', userId)
  if (error) { console.warn('[Hydration] Failed to fetch sessions:', error.message); return }
  if (!data) return
  const remoteIds = new Set<string>()
  for (const row of data) {
    const record = convertRow(row) as unknown as { id: string; [k: string]: unknown }
    remoteIds.add(record.id)
    await db.sessions.put({ ...record, synced: true } as never)
  }
  const local = await db.sessions.where('userId').equals(userId).toArray()
  for (const s of local) {
    if (!remoteIds.has(s.id)) await db.sessions.delete(s.id)
  }
}

async function hydrateExerciseLogs(userId: string) {
  const { data, error } = await supabase
    .from('exercises_log')
    .select('*, sessions!inner(user_id)')
    .eq('sessions.user_id', userId)
  if (error) { console.warn('[Hydration] Failed to fetch exercises_log:', error.message); return }
  if (!data) return
  const remoteIds = new Set<string>()
  for (const row of data) {
    const { sessions: _, ...rest } = row as Record<string, unknown> & { sessions: unknown }
    const record = convertRow(rest) as unknown as { id: string }
    remoteIds.add(record.id)
    await db.exercisesLog.put(record as never)
  }
  // Reconcile: get all local exercise logs for user's sessions
  const userSessions = await db.sessions.where('userId').equals(userId).primaryKeys()
  for (const sessionId of userSessions) {
    const locals = await db.exercisesLog.where('sessionId').equals(sessionId as string).toArray()
    for (const l of locals) {
      if (!remoteIds.has(l.id)) await db.exercisesLog.delete(l.id)
    }
  }
}

async function hydrateSetLogs(userId: string) {
  const { data, error } = await supabase
    .from('sets_log')
    .select('*, exercises_log!inner(session_id, sessions!inner(user_id))')
    .eq('exercises_log.sessions.user_id', userId)
  if (error) { console.warn('[Hydration] Failed to fetch sets_log:', error.message); return }
  if (!data) return
  const remoteIds = new Set<string>()
  for (const row of data) {
    const { exercises_log: _, ...rest } = row as Record<string, unknown> & { exercises_log: unknown }
    const record = convertRow(rest) as unknown as { id: string }
    remoteIds.add(record.id)
    await db.setsLog.put(record as never)
  }
  // Reconcile via local exercise logs
  const allLogs = await db.exercisesLog.toArray()
  for (const log of allLogs) {
    const locals = await db.setsLog.where('exerciseLogId').equals(log.id).toArray()
    for (const l of locals) {
      if (!remoteIds.has(l.id)) await db.setsLog.delete(l.id)
    }
  }
}

async function hydratePersonalRecords(userId: string) {
  await fetchAndMerge('personal_records', db.personalRecords, { column: 'user_id', value: userId })
}

async function hydrateBodyStats(userId: string) {
  await fetchAndMerge('body_stats', db.bodyStats, { column: 'user_id', value: userId })
}

async function hydrateLearningItems(userId: string) {
  await fetchAndMerge('learning_items', db.learningItems, { column: 'user_id', value: userId })
}

async function hydrateCollections(userId: string) {
  const { data, error } = await supabase.from('collections').select('*').eq('user_id', userId)
  if (error) { console.warn('[Hydration] Failed to fetch collections:', error.message); return }
  if (!data) return
  const remoteIds = new Set<string>()
  for (const row of data) {
    const record = convertRow(row) as unknown as { id: string }
    remoteIds.add(record.id)
    await db.collections.put(record as never)
  }
  const local = await db.collections.where('userId').equals(userId).toArray()
  for (const c of local) {
    if (!remoteIds.has(c.id)) await db.collections.delete(c.id)
  }

  // Collection items
  const { data: items, error: err2 } = await supabase
    .from('collection_items')
    .select('*, collections!inner(user_id)')
    .eq('collections.user_id', userId)
  if (err2) { console.warn('[Hydration] Failed to fetch collection_items:', err2.message); return }
  if (!items) return
  const remoteItemKeys = new Set<string>()
  for (const row of items) {
    const { collections: _, ...rest } = row as Record<string, unknown> & { collections: unknown }
    const record = convertRow(rest) as unknown as { collectionId: string; learningItemId: string }
    remoteItemKeys.add(`${record.collectionId}|${record.learningItemId}`)
    await db.collectionItems.put(record as never)
  }
  const localItems = await db.collectionItems.toArray()
  for (const item of localItems) {
    if (!remoteItemKeys.has(`${item.collectionId}|${item.learningItemId}`)) {
      await db.collectionItems.delete([item.collectionId, item.learningItemId])
    }
  }
}

async function hydrateProgressMedia(userId: string) {
  await fetchAndMerge('progress_media', db.progressMedia, { column: 'user_id', value: userId })
}

async function hydrateUserPrograms(userId: string) {
  const { data: programs, error } = await supabase.from('programs').select('*').eq('user_id', userId)
  if (error) { console.warn('[Hydration] Failed to fetch programs:', error.message); return }
  if (!programs) return
  const remoteProgramIds = new Set<string>()
  for (const row of programs) {
    const record = convertRow(row) as unknown as { id: string }
    remoteProgramIds.add(record.id)
    await db.programs.put(record as never)
  }
  // Remove local user programs not in remote (skip seeded)
  const local = await db.programs.where('userId').equals(userId).toArray()
  for (const p of local) {
    if (!remoteProgramIds.has(p.id)) await db.programs.delete(p.id)
  }

  // Fetch splits for those programs
  const remoteSplitIds = new Set<string>()
  for (const prog of programs) {
    const { data: splits } = await supabase.from('program_splits').select('*').eq('program_id', prog.id)
    if (!splits) continue
    for (const row of splits) {
      const record = convertRow(row) as unknown as { id: string }
      remoteSplitIds.add(record.id)
      await db.programSplits.put(record as never)
    }
  }
  // Remove local splits for user programs not in remote
  for (const progId of remoteProgramIds) {
    const localSplits = await db.programSplits.where('programId').equals(progId).toArray()
    for (const s of localSplits) {
      if (!remoteSplitIds.has(s.id)) await db.programSplits.delete(s.id)
    }
  }

  // Fetch templates for the user
  const remoteTemplateIds = new Set<string>()
  const { data: templates } = await supabase.from('templates').select('*').eq('user_id', userId)
  if (templates) {
    for (const row of templates) {
      const record = convertRow(row) as unknown as { id: string }
      remoteTemplateIds.add(record.id)
      await db.templates.put(record as never)
    }
  }
  const localTemplates = await db.templates.where('userId').equals(userId).toArray()
  for (const t of localTemplates) {
    if (!remoteTemplateIds.has(t.id)) await db.templates.delete(t.id)
  }
}

async function hydrateExerciseDefaults(userId: string) {
  await fetchAndMerge('exercise_defaults', db.exerciseDefaults, { column: 'user_id', value: userId })
}

/**
 * Backfills records that were created locally with userId='' before sync was added.
 * Fixes them locally (sets real userId) and queues them for sync to Supabase.
 */
async function backfillUnsyncedRecords(userId: string): Promise<void> {
  // Personal Records
  const prs = await db.personalRecords.where('userId').equals('').toArray()
  for (const pr of prs) {
    const fixed = { ...pr, userId }
    await db.personalRecords.put(fixed)
    await queueSync('personal_records', 'INSERT', pr.id, fixed as unknown as Record<string, unknown>)
  }

  // Body Stats
  const stats = await db.bodyStats.where('userId').equals('').toArray()
  for (const stat of stats) {
    const fixed = { ...stat, userId }
    await db.bodyStats.put(fixed)
    await queueSync('body_stats', 'INSERT', stat.id, fixed as unknown as Record<string, unknown>)
  }

  // Programs
  const programs = await db.programs.where('userId').equals('').toArray()
  for (const p of programs) {
    // Skip seeded programs (they have seed- prefix IDs)
    if (p.id.startsWith('seed-')) continue
    const fixed = { ...p, userId }
    await db.programs.put(fixed)
    await queueSync('programs', 'INSERT', p.id, fixed as unknown as Record<string, unknown>)
  }

  // Templates
  const templates = await db.templates.where('userId').equals('').toArray()
  for (const t of templates) {
    if (t.id.startsWith('seed-')) continue
    const fixed = { ...t, userId }
    await db.templates.put(fixed)
    await queueSync('templates', 'INSERT', t.id, fixed as unknown as Record<string, unknown>)
  }
}

import { db } from '@/db'
import { supabase } from '@/lib/supabase'
import type { SyncQueueItem, UUID } from '@/types'

let online = navigator.onLine
let syncing = false
let userId: string | null = null
const listeners = new Set<(status: SyncStatus) => void>()

export type SyncStatus = 'online' | 'offline' | 'syncing'

export function getSyncStatus(): SyncStatus {
  if (syncing) return 'syncing'
  return online ? 'online' : 'offline'
}

export function onSyncStatusChange(fn: (status: SyncStatus) => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

function notify() {
  const status = getSyncStatus()
  listeners.forEach((fn) => fn(status))
}

// ── Queue a write for sync ──────────────────────────────────────────
export async function queueSync(table: string, operation: 'INSERT' | 'UPDATE' | 'DELETE', recordId: UUID, payload: Record<string, unknown>) {
  await db.syncQueue.add({
    table,
    operation,
    recordId,
    payload,
    queuedAt: new Date().toISOString(),
    attempts: 0,
    lastError: null,
  })
  if (online) replayQueue()
}

// ── Replay queued writes to Supabase ────────────────────────────────
async function replayQueue() {
  if (syncing || !online) return
  syncing = true
  notify()

  if (!userId) {
    const { data } = await supabase.auth.getUser()
    userId = data.user?.id ?? null
  }
  if (!userId) { syncing = false; notify(); return }

  const items = await db.syncQueue.orderBy('queuedAt').toArray()

  for (const item of items) {
    try {
      await syncItem(item)
      await db.syncQueue.delete(item.id!)
    } catch (err) {
      await db.syncQueue.update(item.id!, {
        attempts: item.attempts + 1,
        lastError: err instanceof Error ? err.message : 'Unknown error',
      })
      if (item.attempts >= 5) await db.syncQueue.delete(item.id!)
    }
  }

  syncing = false
  notify()
}

// ── camelCase → snake_case conversion ───────────────────────────────
// Explicit overrides for keys that don't convert cleanly
const SNAKE_OVERRIDES: Record<string, string> = {
  estimated1RM: 'estimated_1rm',
}

function toSnakeCase(str: string): string {
  if (SNAKE_OVERRIDES[str]) return SNAKE_OVERRIDES[str]
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
}

// Fields that exist only in local Dexie, not in Supabase
const LOCAL_ONLY_FIELDS = new Set(['synced'])

// FK columns that reference tables with UUID PKs — seed-* IDs are local-only
const UUID_FK_FIELDS = new Set([
  'program_id', 'program_split_id', 'template_used_id', 'exercise_id',
])

function isSeedId(value: unknown): boolean {
  return typeof value === 'string' && value.startsWith('seed-')
}

function convertPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(payload)) {
    if (LOCAL_ONLY_FIELDS.has(key)) continue
    const snakeKey = toSnakeCase(key)
    if (snakeKey === 'user_id' && (!value || value === '')) {
      result[snakeKey] = userId
    } else if (UUID_FK_FIELDS.has(snakeKey) && isSeedId(value)) {
      result[snakeKey] = null
    } else {
      result[snakeKey] = value
    }
  }
  return result
}

async function syncItem(item: SyncQueueItem) {
  const { table, operation, payload, recordId } = item
  const snakePayload = convertPayload(payload)

  switch (operation) {
    case 'INSERT': {
      const { error } = await supabase.from(table).insert(snakePayload)
      if (error) throw new Error(error.message)
      break
    }
    case 'UPDATE': {
      const { error } = await supabase.from(table).update(snakePayload).eq('id', recordId)
      if (error) throw new Error(error.message)
      break
    }
    case 'DELETE': {
      const { error } = await supabase.from(table).delete().eq('id', recordId)
      if (error) throw new Error(error.message)
      break
    }
  }
}

// ── Online/offline detection ────────────────────────────────────────
function handleOnline() {
  online = true
  notify()
  replayQueue()
}

function handleOffline() {
  online = false
  notify()
}

export function initSyncEngine() {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  if (online) replayQueue()
}

export { replayQueue }

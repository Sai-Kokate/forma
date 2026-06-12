import { db } from '@/db'
import { supabase } from '@/lib/supabase'
import type { SyncQueueItem, UUID } from '@/types'

let online = navigator.onLine
let syncing = false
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

async function syncItem(item: SyncQueueItem) {
  const { table, operation, payload, recordId } = item

  switch (operation) {
    case 'INSERT': {
      const { error } = await supabase.from(table).insert(payload)
      if (error) throw new Error(error.message)
      break
    }
    case 'UPDATE': {
      const { error } = await supabase.from(table).update(payload).eq('id', recordId)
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

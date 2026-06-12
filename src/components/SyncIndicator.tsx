import { useEffect, useState } from 'react'
import { WifiOff, RefreshCw } from 'lucide-react'
import { getSyncStatus, onSyncStatusChange, type SyncStatus } from '@/services/syncEngine'

export function SyncIndicator() {
  const [status, setStatus] = useState<SyncStatus>(getSyncStatus())

  useEffect(() => onSyncStatusChange(setStatus), [])

  if (status === 'online') return null

  return (
    <div className={`fixed top-0 inset-x-0 z-50 h-6 flex items-center justify-center gap-1.5 text-[11px] font-medium ${status === 'offline' ? 'bg-yellow-400/10 text-yellow-400' : 'bg-brand-500/10 text-brand-400'}`}>
      {status === 'offline' && <><WifiOff size={12} /> Offline — saved locally</>}
      {status === 'syncing' && <><RefreshCw size={12} className="animate-spin" /> Syncing...</>}
    </div>
  )
}

import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { BottomNav } from '@/components/BottomNav'
import { RestTimerBanner } from '@/components/log/RestTimerBanner'
import { SyncIndicator } from '@/components/SyncIndicator'
import { initSyncEngine } from '@/services/syncEngine'

export function AppShell() {
  useEffect(() => { initSyncEngine() }, [])

  return (
    <div className="min-h-screen bg-surface-900 text-text-primary pb-20">
      <SyncIndicator />
      <main>
        <Outlet />
      </main>
      <RestTimerBanner />
      <BottomNav />
    </div>
  )
}

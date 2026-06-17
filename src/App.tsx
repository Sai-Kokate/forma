import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { useAuth } from '@/hooks/useAuth'
import { initDatabase } from '@/db/init'
import { hydrateUserData } from '@/services/hydration'
import { initSyncEngine } from '@/services/syncEngine'
import LoginPage from '@/pages/Login'
import HomePage from '@/pages/Home'
import LearnPage from '@/pages/Learn'
import LearnItemDetail from '@/pages/LearnItemDetail'
import LogPage from '@/pages/Log'
import ActiveSessionPage from '@/pages/ActiveSession'
import SessionEndSummary from '@/pages/SessionEndSummary'
import SessionDetail from '@/pages/SessionDetail'
import ProgressPage from '@/pages/Progress'
import SettingsPage from '@/pages/Settings'
import ProgramsPage from '@/pages/Programs'
import ExerciseDefaultsPage from '@/pages/ExerciseDefaults'
import CollectionsPage from '@/pages/CollectionsPage'
import MediaGalleryPage from '@/pages/MediaGallery'
import MediaDetailPage from '@/pages/MediaDetail'
import ComparePage from '@/pages/ComparePage'

function App() {
  const { session, loading, login, signup, logout } = useAuth()
  const [dbReady, setDbReady] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  // Initialize DB (seed global data)
  useEffect(() => {
    initDatabase().then(async () => {
      setDbReady(true)
      initSyncEngine()
    })
  }, [])

  // When user logs in, pull their data from Supabase before showing UI
  useEffect(() => {
    if (session && dbReady) {
      setHydrated(false)
      hydrateUserData().then(() => setHydrated(true))
    } else if (!session) {
      setHydrated(false)
    }
  }, [session, dbReady])

  // Re-hydrate when app regains focus (pull changes from other devices)
  useEffect(() => {
    if (!session || !dbReady || !hydrated) return
    const handleFocus = () => { hydrateUserData() }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') handleFocus()
    })
    return () => {
      document.removeEventListener('visibilitychange', handleFocus)
    }
  }, [session, dbReady, hydrated])

  if (loading || !dbReady) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <p className="text-text-muted animate-pulse-soft">Loading...</p>
      </div>
    )
  }

  if (!session) {
    return <LoginPage onLogin={login} onSignup={signup} />
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <p className="text-text-muted animate-pulse-soft">Syncing your data...</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="learn/:id" element={<LearnItemDetail />} />
          <Route path="learn/collections" element={<CollectionsPage />} />
          <Route path="log" element={<LogPage />} />
          <Route path="log/active" element={<ActiveSessionPage />} />
          <Route path="log/summary/:id" element={<SessionEndSummary />} />
          <Route path="log/session/:id" element={<SessionDetail />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="progress/media" element={<MediaGalleryPage />} />
          <Route path="progress/media/:id" element={<MediaDetailPage />} />
          <Route path="progress/compare" element={<ComparePage />} />
          <Route path="settings" element={<SettingsPage logout={logout} />} />
          <Route path="settings/programs" element={<ProgramsPage />} />
          <Route path="settings/defaults" element={<ExerciseDefaultsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

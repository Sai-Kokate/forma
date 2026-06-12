import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { useAuth } from '@/hooks/useAuth'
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

function App() {
  const { session, loading, login, logout } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <p className="text-text-muted animate-pulse-soft">Loading...</p>
      </div>
    )
  }

  if (!session) {
    return <LoginPage onLogin={login} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="learn/:id" element={<LearnItemDetail />} />
          <Route path="log" element={<LogPage />} />
          <Route path="log/active" element={<ActiveSessionPage />} />
          <Route path="log/summary/:id" element={<SessionEndSummary />} />
          <Route path="log/session/:id" element={<SessionDetail />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="settings" element={<SettingsPage logout={logout} />} />
          <Route path="settings/programs" element={<ProgramsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

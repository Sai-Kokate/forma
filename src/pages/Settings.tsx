import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Download, Upload, Bell, Smartphone } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { usePWAInstall } from '@/hooks/usePWAInstall'
import { requestNotificationPermission, scheduleDailyReminder } from '@/services/notifications'
import { db } from '@/db'

interface SettingsPageProps {
  logout: () => Promise<{ error: { message: string } | null }>
}

export default function SettingsPage({ logout }: SettingsPageProps) {
  const navigate = useNavigate()
  const { canInstall, install } = usePWAInstall()
  const [notifEnabled, setNotifEnabled] = useState(Notification.permission === 'granted')

  const handleExport = async () => {
    const data = {
      sessions: await db.sessions.toArray(),
      exercisesLog: await db.exercisesLog.toArray(),
      setsLog: await db.setsLog.toArray(),
      cardioLog: await db.cardioLog.toArray(),
      personalRecords: await db.personalRecords.toArray(),
      bodyStats: await db.bodyStats.toArray(),
      learningItems: await db.learningItems.toArray(),
      templates: await db.templates.toArray(),
      programs: await db.programs.toArray(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `forma-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const data = JSON.parse(text)
    if (data.sessions) await db.sessions.bulkPut(data.sessions)
    if (data.exercisesLog) await db.exercisesLog.bulkPut(data.exercisesLog)
    if (data.setsLog) await db.setsLog.bulkPut(data.setsLog)
    if (data.cardioLog) await db.cardioLog.bulkPut(data.cardioLog)
    if (data.personalRecords) await db.personalRecords.bulkPut(data.personalRecords)
    if (data.bodyStats) await db.bodyStats.bulkPut(data.bodyStats)
    if (data.learningItems) await db.learningItems.bulkPut(data.learningItems)
    if (data.templates) await db.templates.bulkPut(data.templates)
    if (data.programs) await db.programs.bulkPut(data.programs)
    alert('Data imported successfully!')
  }

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission()
    if (granted) {
      scheduleDailyReminder(18, 0)
      setNotifEnabled(true)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>

      {/* Programs */}
      <Card className="cursor-pointer" onClick={() => navigate('/settings/programs')}>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Programs</p>
          <ChevronRight size={16} className="text-text-muted" />
        </div>
      </Card>

      {/* PWA Install */}
      {canInstall && (
        <Card className="cursor-pointer" onClick={install}>
          <div className="flex items-center gap-3">
            <Smartphone size={18} className="text-brand-400" />
            <div>
              <p className="text-sm font-medium">Install Forma</p>
              <p className="text-xs text-text-muted">Add to home screen for quick access</p>
            </div>
          </div>
        </Card>
      )}

      {/* Notifications */}
      <Card className="cursor-pointer" onClick={!notifEnabled ? handleEnableNotifications : undefined}>
        <div className="flex items-center gap-3">
          <Bell size={18} className="text-yellow-400" />
          <div>
            <p className="text-sm font-medium">Workout Reminders</p>
            <p className="text-xs text-text-muted">{notifEnabled ? 'Enabled — daily at 6 PM' : 'Tap to enable'}</p>
          </div>
        </div>
      </Card>

      {/* Data export/import */}
      <div className="space-y-2">
        <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Data</p>
        <Button variant="secondary" className="flex items-center justify-center gap-2" onClick={handleExport}>
          <Download size={16} /> Export Data (JSON)
        </Button>
        <label>
          <Button variant="secondary" className="flex items-center justify-center gap-2 w-full" onClick={() => document.getElementById('import-file')?.click()}>
            <Upload size={16} /> Import Data
          </Button>
          <input id="import-file" type="file" accept=".json" className="hidden" onChange={handleImport} />
        </label>
      </div>

      {/* Sign out */}
      <Button variant="danger" onClick={() => logout()}>Sign out</Button>
    </div>
  )
}

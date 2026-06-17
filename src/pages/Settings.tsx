import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Bell, Smartphone } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { usePWAInstall } from '@/hooks/usePWAInstall'
import { requestNotificationPermission, scheduleDailyReminder } from '@/services/notifications'

interface SettingsPageProps {
  logout: () => Promise<{ error: { message: string } | null }>
}

export default function SettingsPage({ logout }: SettingsPageProps) {
  const navigate = useNavigate()
  const { canInstall, install } = usePWAInstall()
  const [notifEnabled, setNotifEnabled] = useState(Notification.permission === 'granted')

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

      {/* Exercise Defaults */}
      <Card className="cursor-pointer" onClick={() => navigate('/settings/defaults')}>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Default Reps & Weight</p>
          <ChevronRight size={16} className="text-text-muted" />
        </div>
        <p className="text-xs text-text-muted mt-0.5">Global, per-exercise, and per-program defaults</p>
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

      {/* Sign out */}
      <Button variant="danger" onClick={() => logout()}>Sign out</Button>
    </div>
  )
}

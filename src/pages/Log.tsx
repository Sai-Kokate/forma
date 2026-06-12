import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Dumbbell } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { SplitPickerSheet } from '@/components/log/SplitPickerSheet'
import { useSessionStore } from '@/store/useSessionStore'
import { db } from '@/db'
import type { Session } from '@/types'

export default function LogPage() {
  const navigate = useNavigate()
  const { sessionId, startSession, startFromTemplate } = useSessionStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)

  useEffect(() => {
    db.sessions.orderBy('sessionDate').reverse().toArray().then(setSessions)
  }, [])

  const handleStartEmpty = () => {
    startSession()
    navigate('/log/active')
  }

  const handleSelectTemplate = async (templateId: string) => {
    await startFromTemplate(templateId)
    navigate('/log/active')
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Log</h1>
        {sessionId ? (
          <Button variant="primary" className="!w-auto !h-10 !px-4" onClick={() => navigate('/log/active')}>
            Resume Session
          </Button>
        ) : (
          <button onClick={() => setPickerOpen(true)} className="h-9 w-9 bg-brand-500 rounded-xl flex items-center justify-center active:bg-brand-600">
            <Plus size={20} className="text-white" />
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-16">
          <Dumbbell size={32} className="text-text-muted mx-auto mb-3" />
          <p className="text-text-muted">No sessions yet.</p>
          <p className="text-text-muted text-sm mt-1">Tap + to start your first workout.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card key={s.id} className="cursor-pointer" onClick={() => navigate(`/log/session/${s.id}`)}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{s.splitLabel || 'Workout'}</p>
                  <p className="text-xs text-text-muted">{s.sessionDate} · {s.durationMinutes ?? 0} min</p>
                </div>
                <span className="text-xs text-text-muted capitalize">{s.status}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SplitPickerSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelectTemplate={handleSelectTemplate}
        onStartEmpty={handleStartEmpty}
      />
    </div>
  )
}

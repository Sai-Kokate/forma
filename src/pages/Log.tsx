import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Dumbbell, Calendar } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { SplitPickerSheet } from '@/components/log/SplitPickerSheet'
import { useSessionStore } from '@/store/useSessionStore'
import { db } from '@/db'
import type { Session, SessionStartSource } from '@/types'

export default function LogPage() {
  const navigate = useNavigate()
  const { sessionId, startSession, startFromTemplate, setSessionDate, setIsBackdated } = useSessionStore()
  const [sessions, setSessions] = useState<Session[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [backdatedPicker, setBackdatedPicker] = useState(false)
  const [backdatedDate, setBackdatedDate] = useState('')

  useEffect(() => {
    db.sessions.orderBy('sessionDate').reverse().toArray().then(setSessions)
  }, [])

  const handleStartEmpty = () => {
    startSession('', 'scratch')
    navigate('/log/active')
  }

  const handleSelectTemplate = async (templateId: string, opts?: { programId?: string; splitId?: string; splitLabel?: string; startSource?: SessionStartSource }) => {
    await startFromTemplate(templateId, opts)
    navigate('/log/active')
  }

  const handleStartBackdated = () => {
    setBackdatedPicker(true)
  }

  const handleBackdatedDateConfirm = () => {
    if (!backdatedDate) return
    setBackdatedPicker(false)
    setSessionDate(backdatedDate)
    setIsBackdated(true)
    setPickerOpen(true)
  }

  const minDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const maxDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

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

      {!sessionId && (
        <button onClick={handleStartBackdated} className="flex items-center gap-2 text-xs text-text-muted bg-surface-800 border border-surface-600 rounded-xl px-3 py-2.5 w-full">
          <Calendar size={14} /> Log past workout
        </button>
      )}

      {backdatedPicker && (
        <div className="bg-surface-800 border border-surface-600 rounded-2xl p-4 space-y-3">
          <p className="text-sm font-medium">Pick a date (last 90 days)</p>
          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={backdatedDate}
            onChange={(e) => setBackdatedDate(e.target.value)}
            className="w-full h-11 bg-surface-700 border border-surface-500 rounded-xl px-4 text-sm text-text-primary"
          />
          <div className="flex gap-2">
            <Button variant="primary" className="!w-auto !h-9 !px-4" onClick={handleBackdatedDateConfirm} disabled={!backdatedDate}>Continue</Button>
            <Button variant="ghost" className="!h-9" onClick={() => setBackdatedPicker(false)}>Cancel</Button>
          </div>
        </div>
      )}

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
                  <p className="text-sm font-semibold flex items-center gap-1.5">
                    {s.startSource === 'backdated' && <span title="Backdated">📅</span>}
                    {s.splitLabel || 'Workout'}
                  </p>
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
        sessionDate={backdatedDate || undefined}
      />
    </div>
  )
}

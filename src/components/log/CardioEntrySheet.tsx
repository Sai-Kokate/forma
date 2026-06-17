import { useState, type FormEvent } from 'react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button, Input, Badge } from '@/components/ui'
import { db } from '@/db'
import { useSessionStore } from '@/store/useSessionStore'
import type { CardioType, CardioIntensity } from '@/types'

const CARDIO_TYPES: CardioType[] = ['treadmill', 'cycling', 'elliptical', 'rowing', 'jump_rope', 'hiit', 'walk', 'run', 'other']
const INTENSITIES: CardioIntensity[] = ['low', 'moderate', 'high', 'max']

interface CardioEntrySheetProps {
  open: boolean
  onClose: () => void
  sessionIdOverride?: string
}

export function CardioEntrySheet({ open, onClose, sessionIdOverride }: CardioEntrySheetProps) {
  const { sessionId: storeSessionId } = useSessionStore()
  const sessionId = sessionIdOverride ?? storeSessionId
  const [cardioType, setCardioType] = useState<CardioType>('treadmill')
  const [duration, setDuration] = useState('')
  const [distance, setDistance] = useState('')
  const [intensity, setIntensity] = useState<CardioIntensity>('moderate')
  const [notes, setNotes] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!sessionId || !duration) return

    await db.cardioLog.add({
      id: crypto.randomUUID(),
      sessionId,
      cardioType,
      durationMinutes: Number(duration),
      distanceKm: distance ? Number(distance) : null,
      intensity,
      levelSetting: null,
      notes: notes || null,
    })

    setDuration(''); setDistance(''); setNotes('')
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <h2 className="text-lg font-semibold">Log Cardio</h2>

        {/* Type */}
        <div className="flex flex-wrap gap-2">
          {CARDIO_TYPES.map((t) => (
            <button key={t} type="button" onClick={() => setCardioType(t)}>
              <Badge variant={cardioType === t ? 'tag' : 'neutral'}>{t.replace('_', ' ')}</Badge>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input type="number" placeholder="Duration (min)" value={duration} onChange={(e) => setDuration(e.target.value)} required />
          <Input type="number" placeholder="Distance (km)" value={distance} onChange={(e) => setDistance(e.target.value)} step="0.1" />
        </div>

        {/* Intensity */}
        <div className="flex gap-2">
          {INTENSITIES.map((i) => (
            <button key={i} type="button" onClick={() => setIntensity(i)} className="flex-1">
              <Badge variant={intensity === i ? 'tag' : 'neutral'} className="w-full justify-center">{i}</Badge>
            </button>
          ))}
        </div>

        <Input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

        <Button type="submit" disabled={!duration}>Save Cardio</Button>
      </form>
    </BottomSheet>
  )
}

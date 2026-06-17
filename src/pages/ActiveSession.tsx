import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Check, Minus, Activity, X, Camera } from 'lucide-react'
import { Button, Card, ConfirmDialog } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ExerciseSearch } from '@/components/log/ExerciseSearch'
import { CardioEntrySheet } from '@/components/log/CardioEntrySheet'
import { MediaPicker } from '@/components/progress/MediaPicker'
import { MediaTaggingSheet, type TagData } from '@/components/progress/MediaTaggingSheet'
import { saveProgressMedia } from '@/services/progressMedia'
import { useSessionStore } from '@/store/useSessionStore'
import type { Exercise } from '@/types'

export default function ActiveSessionPage() {
  const navigate = useNavigate()
  const { exercises, addExercise, removeExercise, addSet, deleteSet, updateSet, endSession, discardSession, splitLabel, isBackdated, sessionDate } = useSessionStore()
  const [showSearch, setShowSearch] = useState(false)
  const [showCardio, setShowCardio] = useState(false)
  const [durationInput, setDurationInput] = useState('')
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null)
  const [pendingLink, setPendingLink] = useState<string | null>(null)
  const [showTagging, setShowTagging] = useState(false)
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg')
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  const toDisplay = (kg: number) => unit === 'lbs' ? Math.round(kg * 2.20462 * 10) / 10 : kg
  const toKg = (val: number) => unit === 'lbs' ? Math.round(val / 2.20462 * 10) / 10 : val
  const increment = unit === 'lbs' ? 5 : 2.5

  const handleAddExercise = async (exercise: Exercise) => {
    await addExercise(exercise)
    setShowSearch(false)
  }

  const handleMediaPhotos = (files: File[]) => {
    setPendingPhoto(files[0])
    setShowTagging(true)
  }

  const handleVideoLink = (url: string) => {
    setPendingLink(url)
    setShowMediaPicker(false)
    setShowTagging(true)
  }

  const handleMediaTag = async (tags: TagData) => {
    const sid = useSessionStore.getState().sessionId ?? undefined
    if (pendingPhoto) {
      await saveProgressMedia({
        file: pendingPhoto,
        mediaDate: sessionDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_photo' : 'body_photo',
        sessionId: sid,
        ...tags,
      })
      setPendingPhoto(null)
    } else if (pendingLink) {
      await saveProgressMedia({
        externalUrl: pendingLink,
        mediaDate: sessionDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_video' : 'progress_video',
        sessionId: sid,
        ...tags,
      })
      setPendingLink(null)
    }
    setShowTagging(false)
  }

  const handleEnd = async () => {
    const duration = isBackdated ? (parseInt(durationInput) || 0) : undefined
    const sessionId = await endSession(duration)
    if (sessionId) navigate(`/log/summary/${sessionId}`)
    else navigate('/log')
  }

  return (
    <div className="p-4 space-y-4 pb-32">
      {isBackdated && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5 text-sm text-amber-300">
          📅 Logging for {new Date(sessionDate + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">{splitLabel || 'Active Session'}</h1>
          {isBackdated ? (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-text-muted">Duration:</span>
              <input
                type="number"
                placeholder="min"
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                className="w-16 h-7 bg-surface-700 border border-surface-500 rounded-lg px-2 text-xs text-text-primary font-mono text-center"
              />
              <span className="text-xs text-text-muted">min</span>
            </div>
          ) : (
            <p className="text-xs text-text-muted">{sessionDate}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setUnit(u => u === 'kg' ? 'lbs' : 'kg')}
            className="h-8 px-3 bg-surface-700 border border-surface-500 rounded-lg text-xs font-medium text-text-secondary active:bg-surface-600"
          >
            {unit}
          </button>
          <Button variant="primary" className="!w-auto !h-10 !px-4" onClick={handleEnd}>
            {isBackdated ? 'Save Past Session' : 'Finish'}
          </Button>
        </div>
      </div>

      {/* Camera shortcut */}
      <button onClick={() => setShowMediaPicker(true)} className="fixed bottom-24 right-5 h-14 w-14 bg-brand-500 rounded-full flex items-center justify-center shadow-lg z-30 active:bg-brand-600 active:scale-95 transition-transform">
        <Camera size={24} className="text-white" />
      </button>

      {exercises.map((ex) => (
        <Card key={ex.logId}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold">{ex.exerciseName}</p>
            <button onClick={() => removeExercise(ex.logId)} className="text-text-muted"><Trash2 size={16} /></button>
          </div>

          <div className="grid grid-cols-[2rem_1fr_1fr_2.5rem_1.5rem] gap-1.5 mb-1 text-[10px] text-text-muted uppercase tracking-wider font-medium">
            <span>Set</span><span>{unit}</span><span>Reps</span><span></span><span></span>
          </div>

          {ex.sets.map((s) => (
            <div key={s.id} className={`grid grid-cols-[2rem_1fr_1fr_2.5rem_1.5rem] gap-1.5 items-center py-1.5 ${s.completed ? 'opacity-50' : ''}`}>
              <span className="text-xs text-text-muted font-mono">{s.setNumber}</span>
              <div className="flex items-center gap-0.5">
                <button onClick={() => updateSet(ex.logId, s.id, { weightKg: Math.max(0, s.weightKg - toKg(increment)) })} className="h-7 w-6 bg-surface-700 rounded-l-lg flex items-center justify-center active:bg-surface-500"><Minus size={10} /></button>
                <input
                  type="number"
                  value={toDisplay(s.weightKg) || ''}
                  placeholder="0"
                  onChange={(e) => updateSet(ex.logId, s.id, { weightKg: toKg(parseFloat(e.target.value) || 0) })}
                  className="h-7 w-12 bg-surface-700 border-x border-surface-600 text-center text-sm font-mono text-text-primary outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button onClick={() => updateSet(ex.logId, s.id, { weightKg: s.weightKg + toKg(increment) })} className="h-7 w-6 bg-surface-700 rounded-r-lg flex items-center justify-center active:bg-surface-500"><Plus size={10} /></button>
              </div>
              <div className="flex items-center gap-0.5">
                <button onClick={() => updateSet(ex.logId, s.id, { reps: Math.max(0, s.reps - 1) })} className="h-7 w-6 bg-surface-700 rounded-l-lg flex items-center justify-center active:bg-surface-500"><Minus size={10} /></button>
                <input
                  type="number"
                  value={s.reps || ''}
                  placeholder="0"
                  onChange={(e) => updateSet(ex.logId, s.id, { reps: parseInt(e.target.value) || 0 })}
                  className="h-7 w-10 bg-surface-700 border-x border-surface-600 text-center text-sm font-mono text-text-primary outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button onClick={() => updateSet(ex.logId, s.id, { reps: s.reps + 1 })} className="h-7 w-6 bg-surface-700 rounded-r-lg flex items-center justify-center active:bg-surface-500"><Plus size={10} /></button>
              </div>
              <button
                onClick={() => updateSet(ex.logId, s.id, { completed: !s.completed })}
                className={`h-7 w-7 rounded-lg flex items-center justify-center ${s.completed ? 'bg-green-500/20 text-green-400' : 'bg-surface-700 text-text-muted'}`}
              >
                <Check size={14} />
              </button>
              <button
                onClick={() => deleteSet(ex.logId, s.id)}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-text-muted active:text-red-400"
              >
                <X size={12} />
              </button>
            </div>
          ))}

          <button onClick={() => addSet(ex.logId)} className="text-xs text-brand-400 mt-2 flex items-center gap-1">
            <Plus size={12} /> Add Set
          </button>
        </Card>
      ))}

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1 !flex !items-center !justify-center gap-2" onClick={() => setShowSearch(true)}>
          <Plus size={18} className="shrink-0" /> <span>Exercise</span>
        </Button>
        <Button variant="secondary" className="flex-1 !flex !items-center !justify-center gap-2" onClick={() => setShowCardio(true)}>
          <Activity size={18} className="shrink-0" /> <span>Cardio</span>
        </Button>
      </div>

      <Button variant="danger" className="!h-10 !text-xs" onClick={() => setConfirmDiscard(true)}>
        Discard Session
      </Button>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard Session"
        message="Discard this session? All logged sets will be lost."
        confirmLabel="Discard"
        variant="danger"
        onConfirm={() => { setConfirmDiscard(false); discardSession(); navigate('/log') }}
        onCancel={() => setConfirmDiscard(false)}
      />

      <BottomSheet open={showSearch} onClose={() => setShowSearch(false)}>
        <div className="p-5">
          <h2 className="text-lg font-semibold mb-3">Add Exercise</h2>
          <ExerciseSearch onSelect={handleAddExercise} />
        </div>
      </BottomSheet>

      <CardioEntrySheet open={showCardio} onClose={() => setShowCardio(false)} />

      <MediaPicker open={showMediaPicker} onClose={() => setShowMediaPicker(false)} onPhotos={handleMediaPhotos} onVideoLink={handleVideoLink} />
      <MediaTaggingSheet
        open={showTagging}
        onClose={() => { setShowTagging(false); setPendingPhoto(null); setPendingLink(null) }}
        onSave={handleMediaTag}
        previewUrl={pendingPhoto ? URL.createObjectURL(pendingPhoto) : null}
        defaultCategory="session_moment"
      />
    </div>
  )
}

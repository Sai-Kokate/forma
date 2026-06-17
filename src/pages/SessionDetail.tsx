import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Camera, Trash2, Film, Pencil, Plus, Minus, X, Activity } from 'lucide-react'
import { Card, Badge, Button, ConfirmDialog } from '@/components/ui'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { ExerciseSearch } from '@/components/log/ExerciseSearch'
import { CardioEntrySheet } from '@/components/log/CardioEntrySheet'
import { db } from '@/db'
import { queueSync } from '@/services/syncEngine'
import { MediaPicker } from '@/components/progress/MediaPicker'
import { MediaTaggingSheet, type TagData } from '@/components/progress/MediaTaggingSheet'
import { getMediaBySession, saveProgressMedia } from '@/services/progressMedia'
import { deleteSession } from '@/store/useSessionStore'
import type { Session, ExerciseLog, SetLog, CardioLog, ProgressMedia, Exercise } from '@/types'

interface ExerciseWithSets extends ExerciseLog {
  sets: SetLog[]
}

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [exercises, setExercises] = useState<ExerciseWithSets[]>([])
  const [cardio, setCardio] = useState<CardioLog[]>([])
  const [media, setMedia] = useState<(ProgressMedia & { displayUrl?: string })[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [taggingOpen, setTaggingOpen] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [pendingLink, setPendingLink] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showExerciseSearch, setShowExerciseSearch] = useState(false)
  const [showCardio, setShowCardio] = useState(false)

  const loadData = async () => {
    if (!id) return
    const s = await db.sessions.get(id)
    setSession(s ?? null)
    const logs = await db.exercisesLog.where('sessionId').equals(id).sortBy('orderIndex')
    const withSets = await Promise.all(logs.map(async (log) => ({
      ...log,
      sets: await db.setsLog.where('exerciseLogId').equals(log.id).sortBy('setNumber'),
    })))
    setExercises(withSets)
    setCardio(await db.cardioLog.where('sessionId').equals(id).toArray())
  }

  const loadMedia = async () => {
    if (!id) return
    const items = await getMediaBySession(id)
    setMedia(items.map(m => ({ ...m, displayUrl: m.thumbnailUrl ?? m.url })))
  }

  useEffect(() => { loadData(); loadMedia() }, [id])

  // ── Edit actions ──────────────────────────────────────────────────
  const updateSetField = async (setLog: SetLog, field: 'weightKg' | 'reps', delta: number) => {
    const newVal = Math.max(0, setLog[field] + delta)
    await db.setsLog.update(setLog.id, { [field]: newVal })
    await queueSync('sets_log', 'UPDATE', setLog.id, { [field]: newVal })
    loadData()
  }

  const addSetToExercise = async (ex: ExerciseWithSets) => {
    const lastSet = ex.sets[ex.sets.length - 1]
    const newSet: SetLog = {
      id: crypto.randomUUID(),
      exerciseLogId: ex.id,
      setNumber: ex.sets.length + 1,
      isWarmup: false,
      weightKg: lastSet?.weightKg ?? 0,
      reps: lastSet?.reps ?? 0,
      rpe: null,
      rir: null,
      completed: true,
      notes: null,
      loggedAt: new Date().toISOString(),
    }
    await db.setsLog.add(newSet)
    await queueSync('sets_log', 'INSERT', newSet.id, newSet as unknown as Record<string, unknown>)
    loadData()
  }

  const deleteSetFromExercise = async (setId: string) => {
    await db.setsLog.delete(setId)
    await queueSync('sets_log', 'DELETE', setId, {})
    loadData()
  }

  const addExerciseToSession = async (exercise: Exercise) => {
    if (!id) return
    const logId = crypto.randomUUID()
    const logRecord: ExerciseLog = {
      id: logId,
      sessionId: id,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      equipmentType: exercise.defaultEquipment,
      orderIndex: exercises.length,
      notes: null,
    }
    await db.exercisesLog.add(logRecord)
    await queueSync('exercises_log', 'INSERT', logId, logRecord as unknown as Record<string, unknown>)

    const setId = crypto.randomUUID()
    const setRecord: SetLog = {
      id: setId,
      exerciseLogId: logId,
      setNumber: 1,
      isWarmup: false,
      weightKg: 0,
      reps: 0,
      rpe: null,
      rir: null,
      completed: true,
      notes: null,
      loggedAt: new Date().toISOString(),
    }
    await db.setsLog.add(setRecord)
    await queueSync('sets_log', 'INSERT', setId, setRecord as unknown as Record<string, unknown>)
    setShowExerciseSearch(false)
    loadData()
  }

  const removeExerciseFromSession = async (ex: ExerciseWithSets) => {
    for (const s of ex.sets) {
      await db.setsLog.delete(s.id)
      await queueSync('sets_log', 'DELETE', s.id, {})
    }
    await db.exercisesLog.delete(ex.id)
    await queueSync('exercises_log', 'DELETE', ex.id, {})
    loadData()
  }

  // ── Media handlers ────────────────────────────────────────────────
  const handlePhotos = (files: File[]) => {
    setPendingFile(files[0])
    setPickerOpen(false)
    setTaggingOpen(true)
  }

  const handleVideoLink = (url: string) => {
    setPendingLink(url)
    setPickerOpen(false)
    setTaggingOpen(true)
  }

  const handleTagSave = async (tags: TagData) => {
    if (!session) return
    if (pendingFile) {
      await saveProgressMedia({
        file: pendingFile,
        mediaDate: session.sessionDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_photo' : 'body_photo',
        sessionId: session.id,
        ...tags,
      })
      setPendingFile(null)
    } else if (pendingLink) {
      await saveProgressMedia({
        externalUrl: pendingLink,
        mediaDate: session.sessionDate,
        mediaType: tags.categoryTag === 'form_check' ? 'form_check_video' : 'progress_video',
        sessionId: session.id,
        ...tags,
      })
      setPendingLink(null)
    }
    setTaggingOpen(false)
    loadMedia()
  }

  const handleDelete = async () => {
    if (!id) return
    await deleteSession(id)
    navigate('/log', { replace: true })
  }

  if (!session) return <div className="p-4 text-text-muted">Loading...</div>

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/log')} className="text-text-muted"><ArrowLeft size={22} /></button>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">{session.splitLabel || 'Workout'}</h1>
          <p className="text-xs text-text-muted">{session.sessionDate} · {session.durationMinutes ?? 0} min</p>
        </div>
        <button onClick={() => setEditing(!editing)} className={`${editing ? 'text-brand-400' : 'text-text-muted'} hover:text-brand-400`}><Pencil size={18} /></button>
        <button onClick={() => setConfirmDelete(true)} className="text-text-muted hover:text-red-400"><Trash2 size={18} /></button>
      </div>

      {/* Exercises */}
      {exercises.map((ex) => (
        <Card key={ex.id}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold">{ex.exerciseName}</p>
            {editing && (
              <button onClick={() => removeExerciseFromSession(ex)} className="text-red-400"><X size={16} /></button>
            )}
          </div>
          <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1">
            <span>Set</span><span>kg</span><span>Reps</span><span></span>
          </div>
          {ex.sets.map((s) => (
            <div key={s.id} className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 items-center py-1">
              <span className="text-xs text-text-muted font-mono">{s.setNumber}</span>
              {editing ? (
                <>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateSetField(s, 'weightKg', -2.5)} className="text-text-muted"><Minus size={14} /></button>
                    <span className="text-sm font-mono w-10 text-center">{s.weightKg}</span>
                    <button onClick={() => updateSetField(s, 'weightKg', 2.5)} className="text-text-muted"><Plus size={14} /></button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateSetField(s, 'reps', -1)} className="text-text-muted"><Minus size={14} /></button>
                    <span className="text-sm font-mono w-8 text-center">{s.reps}</span>
                    <button onClick={() => updateSetField(s, 'reps', 1)} className="text-text-muted"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => deleteSetFromExercise(s.id)} className="text-red-400"><Trash2 size={12} /></button>
                </>
              ) : (
                <>
                  <span className="text-sm font-mono">{s.weightKg}</span>
                  <span className="text-sm font-mono">{s.reps}</span>
                  {s.completed && <Check size={14} className="text-green-400" />}
                </>
              )}
            </div>
          ))}
          {editing && (
            <button onClick={() => addSetToExercise(ex)} className="mt-2 text-xs text-brand-400 flex items-center gap-1">
              <Plus size={12} /> Add Set
            </button>
          )}
        </Card>
      ))}

      {/* Add exercise/cardio buttons in edit mode */}
      {editing && (
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1 gap-2" onClick={() => setShowExerciseSearch(true)}>
            <Plus size={18} className="shrink-0" /> <span>Exercise</span>
          </Button>
          <Button variant="secondary" className="flex-1 gap-2" onClick={() => setShowCardio(true)}>
            <Activity size={18} className="shrink-0" /> <span>Cardio</span>
          </Button>
        </div>
      )}

      {/* Cardio */}
      {cardio.map((c) => (
        <Card key={c.id}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold capitalize">{c.cardioType.replace('_', ' ')}</p>
            <Badge variant="info">{c.intensity}</Badge>
          </div>
          <p className="text-xs text-text-muted mt-1">{c.durationMinutes} min{c.distanceKm ? ` · ${c.distanceKm} km` : ''}</p>
          {c.notes && <p className="text-xs text-text-secondary mt-1">{c.notes}</p>}
        </Card>
      ))}

      {exercises.length === 0 && cardio.length === 0 && !editing && (
        <p className="text-sm text-text-muted text-center py-8">No data recorded for this session.</p>
      )}

      {/* Media section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium">Media</p>
          <button onClick={() => setPickerOpen(true)} className="flex items-center gap-1.5 text-sm text-brand-400 min-h-[36px] px-2 rounded-lg active:bg-brand-500/10">
            <Camera size={16} /> Add
          </button>
        </div>
        {media.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5">
            {media.map(m => (
              <div key={m.id} className="relative aspect-square rounded-xl overflow-hidden bg-surface-700" onClick={() => navigate(`/progress/media/${m.id}`)}>
                {m.storageType === 'external_link' ? (
                  <div className="w-full h-full flex items-center justify-center"><Film size={20} className="text-text-muted" /></div>
                ) : m.displayUrl ? (
                  <img src={m.displayUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted text-[10px]">Local</div>
                )}
                <span className="absolute bottom-1 left-1 text-[8px] text-white bg-black/50 rounded px-1">
                  {m.storageType === 'r2' ? '☁️' : '🔗'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted">No media for this session. Tap Add to attach photos or video links.</p>
        )}
      </div>

      {/* Exercise search sheet for adding exercises */}
      <BottomSheet open={showExerciseSearch} onClose={() => setShowExerciseSearch(false)}>
        <div className="p-4">
          <p className="text-sm font-semibold mb-3">Add Exercise</p>
          <ExerciseSearch onSelect={(ex) => addExerciseToSession(ex)} />
        </div>
      </BottomSheet>

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPhotos={handlePhotos} onVideoLink={handleVideoLink} />
      <CardioEntrySheet open={showCardio} onClose={() => { setShowCardio(false); loadData() }} sessionIdOverride={id} />
      <MediaTaggingSheet
        open={taggingOpen}
        onClose={() => { setTaggingOpen(false); setPendingFile(null); setPendingLink(null) }}
        onSave={handleTagSave}
        previewUrl={pendingFile ? URL.createObjectURL(pendingFile) : null}
        defaultCategory="session_moment"
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Session"
        message="Delete this session and all its data? This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => { setConfirmDelete(false); handleDelete() }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

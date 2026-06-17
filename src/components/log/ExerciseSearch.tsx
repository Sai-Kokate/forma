import { useState, useEffect, useMemo } from 'react'
import { Input, Badge } from '@/components/ui'
import { db } from '@/db'
import type { Exercise, MuscleGroup, ExerciseTypeTag } from '@/types'

const BODY_PARTS: MuscleGroup[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'core', 'glutes', 'quads', 'hamstrings', 'calves', 'full_body',
]

const EXERCISE_TYPES: ExerciseTypeTag[] = [
  'warmup', 'cooldown', 'compound', 'isolation', 'push', 'pull',
  'hinge', 'squat', 'cardio', 'core', 'mobility',
]

interface Preset { label: string; icon: string; types: ExerciseTypeTag[] }
const PRESETS: Preset[] = [
  { label: 'Warmup', icon: '🔥', types: ['warmup'] },
  { label: 'Cooldown & Stretches', icon: '🧊', types: ['cooldown'] },
  { label: 'Compounds Only', icon: '💪', types: ['compound'] },
  { label: 'Isolation Only', icon: '🎯', types: ['isolation'] },
]

const EQUIPMENT_ICONS: Record<string, string> = {
  barbell: '🏋️', dumbbell: '💪', cable: '🔗', machine: '⚙️',
  bodyweight: '🤸', smith_machine: '🏗️', resistance_band: '🔴', kettlebell: '🔔', other: '🔧',
}

interface ExerciseSearchProps {
  onSelect: (exercise: Exercise) => void
}

export function ExerciseSearch({ onSelect }: ExerciseSearchProps) {
  const [query, setQuery] = useState('')
  const [muscleFilters, setMuscleFilters] = useState<MuscleGroup[]>([])
  const [typeFilters, setTypeFilters] = useState<ExerciseTypeTag[]>([])
  const [allExercises, setAllExercises] = useState<Exercise[]>([])
  const [recentExercises, setRecentExercises] = useState<Exercise[]>([])
  const [favouriteExercises, setFavouriteExercises] = useState<Exercise[]>([])
  const [presetsVisible, setPresetsVisible] = useState(true)

  useEffect(() => {
    db.exercises.toArray().then(setAllExercises)
    loadRecentAndFavourites()
  }, [])

  const loadRecentAndFavourites = async () => {
    const logs = await db.exercisesLog.orderBy('sessionId').reverse().toArray()
    const seen = new Set<string>()
    const recentIds: string[] = []
    const freq = new Map<string, number>()

    for (const log of logs) {
      if (log.exerciseId) {
        freq.set(log.exerciseId, (freq.get(log.exerciseId) ?? 0) + 1)
        if (!seen.has(log.exerciseId) && recentIds.length < 8) {
          seen.add(log.exerciseId)
          recentIds.push(log.exerciseId)
        }
      }
    }

    const recent = (await Promise.all(recentIds.map((id) => db.exercises.get(id)))).filter(Boolean) as Exercise[]
    setRecentExercises(recent)

    const topIds = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id)
    const favs = (await Promise.all(topIds.map((id) => db.exercises.get(id)))).filter(Boolean) as Exercise[]
    setFavouriteExercises(favs)
  }

  const toggleMuscle = (m: MuscleGroup) =>
    setMuscleFilters((p) => p.includes(m) ? p.filter((x) => x !== m) : [...p, m])

  const toggleType = (t: ExerciseTypeTag) =>
    setTypeFilters((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])

  const applyPreset = (preset: Preset) => {
    setTypeFilters(preset.types)
    setMuscleFilters([])
    setPresetsVisible(false)
  }

  const results = useMemo(() => {
    let filtered = allExercises
    if (query.trim()) {
      const q = query.toLowerCase()
      filtered = filtered.filter((e) => e.name.toLowerCase().includes(q) || e.canonicalName.includes(q))
    }
    if (muscleFilters.length > 0) {
      filtered = filtered.filter((e) => muscleFilters.some((m) => e.primaryMuscles.includes(m)))
    }
    if (typeFilters.length > 0) {
      filtered = filtered.filter((e) => typeFilters.some((t) => e.exerciseType.includes(t)))
    }
    return filtered
  }, [allExercises, query, muscleFilters, typeFilters])

  const hasFilters = muscleFilters.length > 0 || typeFilters.length > 0 || query.trim()

  return (
    <div className="space-y-3">
      <Input variant="search" placeholder="Search exercises..." value={query} onChange={(e) => setQuery(e.target.value)} />

      {/* Presets */}
      {presetsVisible && !hasFilters && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {PRESETS.map((p) => (
            <button key={p.label} onClick={() => applyPreset(p)} className="shrink-0 h-9 px-3 bg-surface-700 rounded-full text-xs text-text-primary flex items-center gap-1.5 active:bg-surface-500">
              <span>{p.icon}</span><span>{p.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Body Part filter row */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {BODY_PARTS.map((m) => (
          <button key={m} onClick={() => toggleMuscle(m)} className="shrink-0 min-h-[36px] flex items-center">
            <Badge variant={muscleFilters.includes(m) ? 'tag' : 'neutral'} className="py-1.5 px-3 text-sm">{m.replace('_', ' ')}</Badge>
          </button>
        ))}
      </div>

      {/* Exercise Type filter row */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {EXERCISE_TYPES.map((t) => (
          <button key={t} onClick={() => toggleType(t)} className="shrink-0 min-h-[36px] flex items-center">
            <Badge variant={typeFilters.includes(t) ? 'info' : 'neutral'} className="py-1.5 px-3 text-sm">{t}</Badge>
          </button>
        ))}
      </div>

      {/* Recent & Favourites (only when no active filters) */}
      {!hasFilters && recentExercises.length > 0 && (
        <div>
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-1.5">Recent</p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {recentExercises.map((ex) => (
              <button key={ex.id} onClick={() => onSelect(ex)} className="shrink-0 px-3 py-2 bg-surface-700 rounded-xl text-xs text-text-primary active:bg-surface-500 min-w-[100px]">
                {ex.name}
              </button>
            ))}
          </div>
        </div>
      )}
      {!hasFilters && favouriteExercises.length > 0 && (
        <div>
          <p className="text-xs text-text-muted uppercase tracking-wider font-medium mb-1.5">Favourites</p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {favouriteExercises.map((ex) => (
              <button key={ex.id} onClick={() => onSelect(ex)} className="shrink-0 px-3 py-2 bg-surface-700 rounded-xl text-xs text-text-primary active:bg-surface-500 min-w-[100px]">
                {ex.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="max-h-64 overflow-y-auto space-y-1">
        {results.map((ex) => (
          <button key={ex.id} onClick={() => onSelect(ex)} className="w-full text-left px-3 py-2.5 rounded-xl bg-surface-700 active:bg-surface-500 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-text-primary">{ex.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs">{EQUIPMENT_ICONS[ex.defaultEquipment] ?? '🔧'}</span>
                <span className="text-xs text-text-muted">{ex.defaultEquipment.replace('_', ' ')}</span>
                <span className="text-xs text-text-muted">·</span>
                <span className="text-xs text-text-muted">{ex.primaryMuscles.slice(0, 2).join(', ')}{ex.primaryMuscles.length > 2 ? ` +${ex.primaryMuscles.length - 2}` : ''}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {ex.exerciseType.includes('warmup') && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300">Warmup</span>
              )}
              {ex.exerciseType.includes('cooldown') && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300">Cooldown</span>
              )}
              {!ex.exerciseType.includes('warmup') && !ex.exerciseType.includes('cooldown') && ex.exerciseType.slice(0, 2).map((t) => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-surface-600 text-text-muted capitalize">{t}</span>
              ))}
            </div>
          </button>
        ))}
        {results.length === 0 && <p className="text-sm text-text-muted text-center py-4">No exercises found</p>}
      </div>
    </div>
  )
}

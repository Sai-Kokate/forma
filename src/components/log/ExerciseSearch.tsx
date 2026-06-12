import { useState, useEffect } from 'react'
import { Input, Badge } from '@/components/ui'
import { searchExercises, filterByMuscle } from '@/services/exercises'
import type { Exercise, MuscleGroup } from '@/types'

const MUSCLES: MuscleGroup[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps',
  'quads', 'hamstrings', 'glutes', 'calves', 'core',
]

interface ExerciseSearchProps {
  onSelect: (exercise: Exercise) => void
}

export function ExerciseSearch({ onSelect }: ExerciseSearchProps) {
  const [query, setQuery] = useState('')
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | null>(null)
  const [results, setResults] = useState<Exercise[]>([])

  useEffect(() => {
    if (muscleFilter) {
      filterByMuscle(muscleFilter).then(setResults)
    } else {
      searchExercises(query).then(setResults)
    }
  }, [query, muscleFilter])

  return (
    <div className="space-y-3">
      <Input variant="search" placeholder="Search exercises..." value={query} onChange={(e) => { setQuery(e.target.value); setMuscleFilter(null) }} />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {MUSCLES.map((m) => (
          <button key={m} onClick={() => { setMuscleFilter(muscleFilter === m ? null : m); setQuery('') }}>
            <Badge variant={muscleFilter === m ? 'tag' : 'neutral'}>{m}</Badge>
          </button>
        ))}
      </div>

      <div className="max-h-64 overflow-y-auto space-y-1">
        {results.map((ex) => (
          <button key={ex.id} onClick={() => onSelect(ex)} className="w-full text-left px-3 py-2.5 rounded-xl bg-surface-700 active:bg-surface-500 flex items-center justify-between">
            <div>
              <p className="text-sm text-text-primary">{ex.name}</p>
              <p className="text-xs text-text-muted">{ex.primaryMuscles.join(', ')} · {ex.defaultEquipment}</p>
            </div>
            {ex.isCompound && <Badge variant="info" className="!text-[9px]">C</Badge>}
          </button>
        ))}
        {results.length === 0 && <p className="text-sm text-text-muted text-center py-4">No exercises found</p>}
      </div>
    </div>
  )
}

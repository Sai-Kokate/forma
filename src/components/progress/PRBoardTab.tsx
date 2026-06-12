import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { Card } from '@/components/ui'
import { db } from '@/db'
import type { PersonalRecord } from '@/types'
import { differenceInDays } from 'date-fns'

export function PRBoardTab() {
  const [prs, setPrs] = useState<PersonalRecord[]>([])

  useEffect(() => {
    db.personalRecords.toArray().then((records) => {
      setPrs(records.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName)))
    })
  }, [])

  if (prs.length === 0) {
    return (
      <Card variant="flat" className="text-center py-8">
        <p className="text-sm text-text-muted">No PRs yet. Complete a session to see records here.</p>
      </Card>
    )
  }

  const today = new Date()

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="grid grid-cols-[1fr_4rem_3rem_4.5rem] gap-2 px-2 py-1 text-[10px] text-text-muted uppercase tracking-wider font-medium">
        <span>Exercise</span><span>Weight</span><span>Reps</span><span>Est 1RM</span>
      </div>

      {prs.map((pr) => {
        const isRecent = differenceInDays(today, new Date(pr.achievedDate)) <= 14
        return (
          <div key={pr.id} className="grid grid-cols-[1fr_4rem_3rem_4.5rem] gap-2 items-center px-2 py-2 rounded-xl bg-surface-800">
            <div className="flex items-center gap-1.5">
              {isRecent && <Trophy size={12} className="text-yellow-400 shrink-0" />}
              <span className="text-sm truncate">{pr.exerciseName}</span>
            </div>
            <span className="text-sm font-mono">{pr.weightKg}</span>
            <span className="text-sm font-mono">{pr.reps}</span>
            <span className="text-sm font-mono text-brand-400">{pr.estimated1RM}</span>
          </div>
        )
      })}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Trophy, Trash2 } from 'lucide-react'
import { Card, Button, ConfirmDialog } from '@/components/ui'
import { db } from '@/db'
import { deletePR } from '@/services/prEngine'
import type { PersonalRecord } from '@/types'
import { differenceInDays } from 'date-fns'

export function PRBoardTab() {
  const [prs, setPrs] = useState<PersonalRecord[]>([])
  const [confirmOrphaned, setConfirmOrphaned] = useState(false)

  const load = () => db.personalRecords.toArray().then((records) => {
    setPrs(records.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName)))
  })

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    await deletePR(id)
    load()
  }

  const handleClearOrphaned = async () => {
    for (const pr of prs) {
      if (!pr.sessionId) continue
      const session = await db.sessions.get(pr.sessionId)
      if (!session) await deletePR(pr.id)
    }
    setConfirmOrphaned(false)
    load()
  }

  if (prs.length === 0) {
    return (
      <Card variant="flat" className="text-center py-8">
        <p className="text-sm text-text-muted">No PRs yet. Complete a session to see records here.</p>
      </Card>
    )
  }

  const today = new Date()

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="grid grid-cols-[1fr_3.5rem_2.5rem_3.5rem_1.5rem] gap-1 px-2 py-1 text-[10px] text-text-muted uppercase tracking-wider font-medium">
        <span>Exercise</span><span>Weight</span><span>Reps</span><span>Est 1RM</span><span></span>
      </div>

      {prs.map((pr) => {
        const isRecent = differenceInDays(today, new Date(pr.achievedDate)) <= 14
        return (
          <div key={pr.id} className="grid grid-cols-[1fr_3.5rem_2.5rem_3.5rem_1.5rem] gap-1 items-center px-2 py-2 rounded-xl bg-surface-800">
            <div className="flex items-center gap-1.5">
              {isRecent && <Trophy size={12} className="text-yellow-400 shrink-0" />}
              <span className="text-sm truncate">{pr.exerciseName}</span>
            </div>
            <span className="text-sm font-mono">{pr.weightKg}</span>
            <span className="text-sm font-mono">{pr.reps}</span>
            <span className="text-sm font-mono text-brand-400">
              {pr.estimated1RM ?? Math.round(pr.weightKg * (1 + pr.reps / 30) * 10) / 10}
            </span>
            <button onClick={() => handleDelete(pr.id)} className="text-text-muted hover:text-red-400">
              <Trash2 size={12} />
            </button>
          </div>
        )
      })}

      <Button variant="secondary" className="!text-xs !h-9 mt-3" onClick={() => setConfirmOrphaned(true)}>
        Clear orphaned PRs
      </Button>

      <ConfirmDialog
        open={confirmOrphaned}
        title="Clear Orphaned PRs"
        message="Delete all PRs whose source session no longer exists?"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleClearOrphaned}
        onCancel={() => setConfirmOrphaned(false)}
      />
    </div>
  )
}

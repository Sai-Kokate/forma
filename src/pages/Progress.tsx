import { useState } from 'react'
import { cn } from '@/lib/utils'
import { BodyStatsTab } from '@/components/progress/BodyStatsTab'
import { StrengthTab } from '@/components/progress/StrengthTab'
import { PRBoardTab } from '@/components/progress/PRBoardTab'
import { ConsistencyTab } from '@/components/progress/ConsistencyTab'

const TABS = ['Body', 'Strength', 'PRs', 'Consistency'] as const
type Tab = typeof TABS[number]

export default function ProgressPage() {
  const [tab, setTab] = useState<Tab>('Body')

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Progress</h1>

      <div className="flex gap-1 bg-surface-800 rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 py-2 text-xs font-medium rounded-lg transition-colors',
              tab === t ? 'bg-brand-500 text-white' : 'text-text-muted',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Body' && <BodyStatsTab />}
      {tab === 'Strength' && <StrengthTab />}
      {tab === 'PRs' && <PRBoardTab />}
      {tab === 'Consistency' && <ConsistencyTab />}
    </div>
  )
}

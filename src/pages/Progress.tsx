import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BodyStatsTab } from '@/components/progress/BodyStatsTab'
import { StrengthTab } from '@/components/progress/StrengthTab'
import { PRBoardTab } from '@/components/progress/PRBoardTab'
import { ConsistencyTab } from '@/components/progress/ConsistencyTab'
import { Card } from '@/components/ui'

const TABS = ['Consistency', 'PRs', 'Strength', 'Body'] as const
type Tab = typeof TABS[number]

export default function ProgressPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('Consistency')

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Progress</h1>

      {/* Media Gallery quick link */}
      <Card className="cursor-pointer" onClick={() => navigate('/progress/media')}>
        <div className="flex items-center gap-3">
          <Camera size={18} className="text-brand-400" />
          <div>
            <p className="text-sm font-medium">Media Gallery</p>
            <p className="text-[10px] text-text-muted">Progress photos, form checks, comparisons</p>
          </div>
        </div>
      </Card>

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

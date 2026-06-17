import { useEffect, useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { getProgressMedia } from '@/services/progressMedia'
import { db } from '@/db'
import type { ProgressMedia } from '@/types'

export default function ComparePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [allMedia, setAllMedia] = useState<ProgressMedia[]>([])
  const [leftId, setLeftId] = useState<string | null>(params.get('left'))
  const [rightId, setRightId] = useState<string | null>(null)
  const [mode, setMode] = useState<'side' | 'overlay'>('side')
  const [sliderPos, setSliderPos] = useState(50)
  const [picking, setPicking] = useState<'left' | 'right' | null>(rightId ? null : 'right')
  const [weightDelta, setWeightDelta] = useState<string | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => { getProgressMedia().then(setAllMedia) }, [])

  const left = allMedia.find(m => m.id === leftId)
  const right = allMedia.find(m => m.id === rightId)

  // Auto-filter picker to matching tags
  const pickerItems = allMedia.filter(m => {
    if (picking === 'right' && left) {
      return m.id !== left.id && m.categoryTag === left.categoryTag &&
        (!left.bodyPartTag || m.bodyPartTag === left.bodyPartTag)
    }
    if (picking === 'left' && right) {
      return m.id !== right.id && m.categoryTag === right.categoryTag
    }
    return m.id !== leftId && m.id !== rightId
  })

  // Weight delta
  useEffect(() => {
    if (!left || !right) { setWeightDelta(null); return }
    Promise.all([
      db.bodyStats.where('statDate').equals(left.mediaDate).first(),
      db.bodyStats.where('statDate').equals(right.mediaDate).first(),
    ]).then(([a, b]) => {
      if (a?.weightKg && b?.weightKg) {
        const delta = (b.weightKg - a.weightKg).toFixed(1)
        setWeightDelta(`${Number(delta) > 0 ? '+' : ''}${delta} kg (${a.weightKg} → ${b.weightKg})`)
      } else { setWeightDelta(null) }
    })
  }, [left, right])

  const handleSliderDrag = (e: React.TouchEvent | React.MouseEvent) => {
    if (!sliderRef.current) return
    const rect = sliderRef.current.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const pos = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setSliderPos(pos)
  }

  // Picker view
  if (picking) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => { setPicking(null); if (!rightId) navigate(-1) }} className="text-text-muted"><ArrowLeft size={22} /></button>
          <h1 className="text-lg font-semibold">Select {picking === 'left' ? 'first' : 'second'} photo</h1>
        </div>
        {pickerItems.length === 0 && <p className="text-sm text-text-muted text-center py-8">No matching photos found.</p>}
        <div className="grid grid-cols-3 gap-1.5">
          {pickerItems.map(m => (
            <button key={m.id} onClick={() => { if (picking === 'left') setLeftId(m.id); else setRightId(m.id); setPicking(null) }}
              className="relative aspect-square rounded-xl overflow-hidden bg-surface-700">
              <img src={m.thumbnailUrl ?? m.url} alt="" className="w-full h-full object-cover" />
              <span className="absolute bottom-1 left-1 text-[8px] text-white bg-black/50 rounded px-1">{m.mediaDate.slice(5)}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-lg font-semibold">Compare</h1>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setMode('side')}><Badge variant={mode === 'side' ? 'tag' : 'neutral'}>Side</Badge></button>
          <button onClick={() => setMode('overlay')}><Badge variant={mode === 'overlay' ? 'tag' : 'neutral'}>Overlay</Badge></button>
        </div>
      </div>

      {/* Compare display */}
      {mode === 'side' ? (
        <div className="flex gap-1.5">
          <div className="flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-surface-700">
            {left ? <img src={left.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">Select</div>}
          </div>
          <div className="flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-surface-700">
            {right ? <img src={right.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">Select</div>}
          </div>
        </div>
      ) : (
        <div ref={sliderRef} className="relative aspect-[3/4] rounded-xl overflow-hidden bg-surface-700"
          onTouchMove={handleSliderDrag} onMouseMove={(e) => { if (e.buttons) handleSliderDrag(e) }}>
          {left && <img src={left.url} alt="" className="absolute inset-0 w-full h-full object-cover" />}
          {right && (
            <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
              <img src={right.url} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ width: `${100 / (sliderPos / 100)}%` }} />
            </div>
          )}
          {/* Slider line */}
          <div className="absolute top-0 bottom-0 w-0.5 bg-white/80" style={{ left: `${sliderPos}%` }}>
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-white rounded-full border-2 border-brand-500 flex items-center justify-center">
              <span className="text-[8px] text-brand-500">◀▶</span>
            </div>
          </div>
        </div>
      )}

      {/* Date labels */}
      <div className="flex justify-between text-xs text-text-muted">
        <span>{left?.mediaDate ?? '—'}</span>
        <span>{right?.mediaDate ?? '—'}</span>
      </div>

      {/* Change buttons */}
      <div className="flex gap-3">
        <button onClick={() => setPicking('left')} className="flex-1 text-center text-xs text-brand-400 py-2 border border-brand-500/30 rounded-xl">Change left</button>
        <button onClick={() => setPicking('right')} className="flex-1 text-center text-xs text-brand-400 py-2 border border-brand-500/30 rounded-xl">Change right</button>
      </div>

      {/* Stats */}
      {left && right && (
        <Card variant="flat">
          <p className="text-xs text-text-muted">Time between: <span className="text-text-primary font-medium">{daysBetween(left.mediaDate, right.mediaDate)}</span></p>
          {weightDelta && <p className="text-xs text-text-muted mt-1">Weight change: <span className="text-text-primary font-medium">{weightDelta}</span></p>}
        </Card>
      )}
    </div>
  )
}

function daysBetween(a: string, b: string): string {
  const days = Math.abs(Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000))
  if (days < 30) return `${days} days`
  const months = Math.floor(days / 30)
  const remaining = days % 30
  return `${months} month${months > 1 ? 's' : ''}${remaining > 0 ? ` ${remaining} days` : ''}`
}

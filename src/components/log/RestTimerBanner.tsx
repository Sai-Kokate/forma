import { Timer, X } from 'lucide-react'
import { useSessionStore } from '@/store/useSessionStore'

export function RestTimerBanner() {
  const { sessionId, restTimer, startRestTimer, stopRestTimer } = useSessionStore()

  // Only show when in an active session
  if (!sessionId) return null

  // Show start button when not running
  if (!restTimer.running) {
    return (
      <div className="fixed inset-x-0 bottom-14 z-20 h-10 flex items-center justify-center px-4 bg-surface-800/90 border-t border-surface-600">
        <button onClick={() => startRestTimer()} className="flex items-center gap-2 text-xs text-text-muted active:text-brand-400">
          <Timer size={14} /> Tap to start rest timer
        </button>
      </div>
    )
  }

  const urgent = restTimer.secondsLeft <= 10
  const done = restTimer.secondsLeft === 0
  const colorClass = done ? 'text-green-400 bg-green-500/10' : urgent ? 'text-yellow-400 bg-yellow-400/10' : 'text-brand-400 bg-brand-500/10'
  const barColor = done ? 'bg-green-500' : urgent ? 'bg-yellow-400' : 'bg-brand-500'

  return (
    <div className={`fixed inset-x-0 bottom-14 z-20 h-10 flex items-center px-4 gap-3 ${colorClass} border-t border-surface-600`}>
      <div className="flex-1 h-1 bg-surface-600 rounded-full overflow-hidden">
        <div className={`h-full ${barColor} transition-all duration-1000 linear`} style={{ width: `${(restTimer.secondsLeft / 90) * 100}%` }} />
      </div>
      <span className="font-mono text-sm font-bold w-10 text-right">{restTimer.secondsLeft}s</span>
      <button onClick={stopRestTimer}><X size={16} /></button>
    </div>
  )
}

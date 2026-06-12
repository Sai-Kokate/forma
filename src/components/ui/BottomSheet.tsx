import { type ReactNode } from 'react'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}

export function BottomSheet({ open, onClose, children }: BottomSheetProps) {
  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed inset-x-0 bottom-0 z-50 bg-surface-800 rounded-t-3xl border-t border-surface-600 pb-[env(safe-area-inset-bottom)] max-h-[90dvh] overflow-y-auto animate-slide-up">
        <div className="w-10 h-1 bg-surface-500 rounded-full mx-auto mt-3 mb-1" />
        {children}
      </div>
    </>
  )
}

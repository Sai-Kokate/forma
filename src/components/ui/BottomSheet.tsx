import { type ReactNode, useEffect, useState } from 'react'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}

export function BottomSheet({ open, onClose, children }: BottomSheetProps) {
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  useEffect(() => {
    if (!open) return

    const viewport = window.visualViewport
    if (!viewport) return

    const onResize = () => {
      // Keyboard height is the difference between window height and visual viewport height
      const kbHeight = window.innerHeight - viewport.height
      setKeyboardHeight(kbHeight > 50 ? kbHeight : 0)
    }

    viewport.addEventListener('resize', onResize)
    viewport.addEventListener('scroll', onResize)
    return () => {
      viewport.removeEventListener('resize', onResize)
      viewport.removeEventListener('scroll', onResize)
    }
  }, [open])

  if (!open) return null

  // When keyboard is open: position sheet above the keyboard and shrink max-height to fit
  const sheetStyle: React.CSSProperties = keyboardHeight > 0
    ? { bottom: `${keyboardHeight}px`, maxHeight: `${window.innerHeight - keyboardHeight - 40}px` }
    : {}

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div
        className="fixed inset-x-0 bottom-0 z-50 bg-surface-800 rounded-t-3xl border-t border-surface-600 pb-[env(safe-area-inset-bottom)] max-h-[90dvh] overflow-y-auto animate-slide-up"
        style={sheetStyle}
      >
        <div className="w-10 h-1 bg-surface-500 rounded-full mx-auto mt-3 mb-1" />
        {children}
      </div>
    </>
  )
}

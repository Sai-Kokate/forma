import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Card, Button } from '@/components/ui'
import { getTemplates } from '@/services/templates'
import type { Template } from '@/types'

interface SplitPickerSheetProps {
  open: boolean
  onClose: () => void
  onSelectTemplate: (templateId: string) => void
  onStartEmpty: () => void
}

export function SplitPickerSheet({ open, onClose, onSelectTemplate, onStartEmpty }: SplitPickerSheetProps) {
  const [templates, setTemplates] = useState<Template[]>([])

  useEffect(() => {
    if (open) getTemplates().then(setTemplates)
  }, [open])

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="p-5 space-y-4">
        <h2 className="text-lg font-semibold">What are you training today?</h2>

        {templates.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-text-muted uppercase tracking-wider font-medium">My Templates</p>
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => { onSelectTemplate(t.id); onClose() }}
                className="w-full text-left"
              >
                <Card variant="flat" className="flex items-center gap-3">
                  <Sparkles size={16} className="text-brand-400 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    {t.isPinned && <span className="text-[10px] text-brand-300">Pinned</span>}
                  </div>
                </Card>
              </button>
            ))}
          </div>
        )}

        <Button variant="secondary" onClick={() => { onStartEmpty(); onClose() }}>
          Start Empty Session
        </Button>
      </div>
    </BottomSheet>
  )
}
